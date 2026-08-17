import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { McpStdioSession } from './runtime-catalog-probe.mjs';

const PROTOCOL_VERSION = '2025-11-25';
const REQUEST_TIMEOUT_MS = 180_000;
const EXPECTED_COUNTS = {
  'development-workbench:DEV': 81,
  'business-readonly:DEV': 17,
  'business-readonly:QAS': 17,
  'business-readonly:PRD': 17,
  'operations-readonly:DEV': 40,
  'operations-readonly:QAS': 40,
  'operations-readonly:PRD': 40,
  'diagnostic-readonly:QAS': 98,
  'diagnostic-readonly:PRD': 98
};
const MUTATING_OPERATION_CLASSES = new Set(['mutating tenant']);
const MEMBER_CANDIDATES = [
  { objectType: 'FUNCTION_MODULE', objectName: 'RFC_SYSTEM_INFO', memberName: 'RFC_SYSTEM_INFO' },
  { objectType: 'FUNCTION_MODULE', objectName: 'RFC_READ_TABLE', memberName: 'RFC_READ_TABLE' },
  { objectType: 'CLASS', objectName: 'CL_ABAP_TYPEDESCR', memberName: 'DESCRIBE_BY_DATA' }
];

async function runAcceptance(options) {
  const mcpRoot = path.resolve(options.mcpRoot);
  const entryPath = path.join(mcpRoot, 'dist', 'index.js');
  if (!fs.existsSync(entryPath)) throw new Error(`Built MCP entry is missing: ${entryPath}`);

  const environmentFiles = readCodexEnvironmentFiles(options.codexConfig);
  const results = [];
  for (const target of [
    { alias: 'sap-dev', role: 'DEV' },
    { alias: 'sap-qas', role: 'QAS' },
    { alias: 'sap-prd', role: 'PRD' }
  ]) {
    const environmentFile = environmentFiles.get(target.alias);
    if (!environmentFile || !fs.existsSync(environmentFile)) {
      throw new Error(`Configured environment file is missing for ${target.alias}.`);
    }
    results.push(await inspectOperations(entryPath, mcpRoot, environmentFile, target));
    results.push(await inspectBusiness(entryPath, mcpRoot, environmentFile, target));
    results.push(await inspectMember(entryPath, mcpRoot, environmentFile, target));
  }

  const failures = results.flatMap(result => result.checks
    .filter(check => check.status !== 'passed')
    .map(check => `${result.alias}/${result.profile}/${check.name}: ${check.reason}`));
  return {
    suite: 'mcp-0.4.0-live-sap-readonly-acceptance',
    generatedAt: new Date().toISOString(),
    evidenceBoundary: {
      sapCalls: 'read-only',
      savedBusinessRows: false,
      savedDumpText: false,
      savedSource: false,
      mutationToolsCalled: false,
      qualityChecksExecuted: false,
      debugControlExecuted: false
    },
    status: failures.length === 0 ? 'passed' : 'failed',
    results,
    failures
  };
}

async function inspectOperations(entryPath, mcpRoot, environmentFile, target) {
  return withSession(entryPath, mcpRoot, environmentFile, target, 'operations-readonly', async (session, catalog) => {
    const system = resultPayload(await callTool(session, 'inspectSapSystem', {}));
    const window = recentWindow();
    const dumps = resultPayload(await callTool(session, 'readRuntimeDumps', { ...window, limit: 10 }));
    return [
      catalogCheck(catalog, target.role, 'operations-readonly'),
      check('inspectSapSystem', Boolean(system?.sapConnectionVerified), system?.sapConnectionVerified
        ? undefined
        : 'No SAP capability probe was confirmed.'),
      check('readRuntimeDumps', isBoundedDumpResult(dumps), isBoundedDumpResult(dumps)
        ? undefined
        : 'The bounded dump result shape was not confirmed.', {
        returnedCount: integerOrZero(dumps?.returnedCount),
        feedCount: integerOrZero(dumps?.feedCount),
        truncated: dumps?.truncated === true
      })
    ];
  });
}

async function inspectBusiness(entryPath, mcpRoot, environmentFile, target) {
  return withSession(entryPath, mcpRoot, environmentFile, target, 'business-readonly', async (session, catalog) => {
    const table = resultPayload(await callTool(session, 'describeClassicTable', { tableName: 'T000' }));
    const columnCount = Array.isArray(table?.columns) ? table.columns.length : 0;
    return [
      catalogCheck(catalog, target.role, 'business-readonly'),
      check('describeClassicTable', table?.tableName === 'T000' && columnCount > 0,
        table?.tableName === 'T000' && columnCount > 0 ? undefined : 'T000 schema metadata was not returned.',
        { tableName: table?.tableName === 'T000' ? 'T000' : 'unexpected', columnCount })
    ];
  });
}

async function inspectMember(entryPath, mcpRoot, environmentFile, target) {
  const profile = target.role === 'DEV' ? 'development-workbench' : 'diagnostic-readonly';
  return withSession(entryPath, mcpRoot, environmentFile, target, profile, async (session, catalog) => {
    let selected;
    let member;
    for (const candidate of MEMBER_CANDIDATES) {
      try {
        member = resultPayload(await callTool(session, 'getAbapMemberSource', candidate));
        selected = candidate;
        break;
      } catch {
        // Try another stable standard object without persisting source or lower-level error text.
      }
    }
    const valid = Boolean(
      selected
      && member?.fullSourceHash
      && Array.isArray(member?.fragments)
      && member.fragments.length > 0
    );
    return [
      catalogCheck(catalog, target.role, profile),
      check('getAbapMemberSource', valid, valid ? undefined : 'No standard member candidate returned a bounded member result.', {
        objectType: selected?.objectType,
        objectName: selected?.objectName,
        memberName: selected?.memberName,
        fragmentCount: Array.isArray(member?.fragments) ? member.fragments.length : 0,
        fullSourceHash: typeof member?.fullSourceHash === 'string' ? member.fullSourceHash : undefined
      })
    ];
  });
}

async function withSession(entryPath, mcpRoot, environmentFile, target, profile, inspect) {
  const session = new McpStdioSession(
    entryPath,
    mcpRoot,
    liveEnvironment(environmentFile, target.role, profile),
    REQUEST_TIMEOUT_MS
  );
  try {
    await session.start();
    const catalog = await session.request('tools/list', {});
    const checks = await inspect(session, catalog.tools || []);
    return { alias: target.alias, role: target.role, profile, checks };
  } catch {
    return {
      alias: target.alias,
      role: target.role,
      profile,
      checks: [check('session', false, 'The read-only MCP session or SAP call failed; raw errors were not retained.')]
    };
  } finally {
    await session.close();
  }
}

function catalogCheck(tools, role, profile) {
  const expected = EXPECTED_COUNTS[`${profile}:${role}`];
  const mutating = tools.filter(tool => MUTATING_OPERATION_CLASSES.has(tool?._meta?.operationClass));
  const countMatches = tools.length === expected;
  const roleSafe = role === 'DEV' || mutating.length === 0;
  return check('runtimeCatalog', countMatches && roleSafe,
    countMatches && roleSafe ? undefined : 'Runtime catalog count or non-DEV operation boundary did not match.',
    { toolCount: tools.length, expectedToolCount: expected, mutatingToolCount: mutating.length });
}

async function callTool(session, name, args) {
  const response = await session.request('tools/call', { name, arguments: args });
  if (response?.isError) throw new Error(`${name} returned an MCP tool error.`);
  return response;
}

function resultPayload(response) {
  return response?.structuredContent?.result;
}

function isBoundedDumpResult(value) {
  return Array.isArray(value?.dumps)
    && value.dumps.length <= 10
    && Number.isInteger(value?.returnedCount)
    && value.returnedCount === value.dumps.length
    && Number.isInteger(value?.feedCount)
    && typeof value?.truncated === 'boolean';
}

function check(name, passed, reason, evidence = {}) {
  return {
    name,
    status: passed ? 'passed' : 'failed',
    ...(reason ? { reason } : {}),
    evidence
  };
}

function integerOrZero(value) {
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

function recentWindow() {
  const to = new Date();
  const from = new Date(to.getTime() - 60 * 60 * 1000);
  return { from: isoWithLocalOffset(from), to: isoWithLocalOffset(to) };
}

function isoWithLocalOffset(value) {
  const offsetMinutes = -value.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absolute = Math.abs(offsetMinutes);
  const offset = `${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`;
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
    + `T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}${offset}`;
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function liveEnvironment(environmentFile, role, profile) {
  const environment = {};
  for (const [name, value] of Object.entries(process.env)) {
    if (!name.startsWith('SAP_') && value !== undefined) environment[name] = value;
  }
  return {
    ...environment,
    SAP_MCP_ENV_FILE: environmentFile,
    SAP_MCP_SYSTEM_ROLE: role,
    SAP_MCP_TOOL_PROFILE: profile,
    SAP_MCP_ADT_TIMEOUT_MS: '60000',
    SAP_MCP_MAX_CONCURRENT_TOOLS: '1',
    SAP_MCP_MAX_QUEUED_TOOLS: '1'
  };
}

function readCodexEnvironmentFiles(configPath) {
  const contents = fs.readFileSync(configPath, 'utf8');
  const result = new Map();
  let section = '';
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    const sectionMatch = /^\[([^\]]+)\]$/.exec(line);
    if (sectionMatch) {
      section = sectionMatch[1];
      continue;
    }
    const aliasMatch = /^mcp_servers\.(sap-(?:dev|qas|prd))\.env$/.exec(section);
    if (!aliasMatch) continue;
    const valueMatch = /^SAP_MCP_ENV_FILE\s*=\s*(['"])(.*?)\1$/.exec(line);
    if (valueMatch) result.set(aliasMatch[1], valueMatch[2]);
  }
  return result;
}

function parseArguments(argv) {
  const options = {
    mcpRoot: '../mcp-abap-abap-adt-api',
    codexConfig: path.join(os.homedir(), '.codex', 'config.toml'),
    output: path.join('evals', `live-sap-readonly-0.4.0-${new Date().toISOString().slice(0, 10)}.json`)
  };
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!value) throw new Error(`Missing value for ${key}.`);
    if (key === '--mcp-root') options.mcpRoot = value;
    else if (key === '--codex-config') options.codexConfig = value;
    else if (key === '--output') options.output = value;
    else throw new Error(`Unknown argument: ${key}.`);
    index += 1;
  }
  options.codexConfig = path.resolve(options.codexConfig);
  options.output = path.resolve(options.output);
  return options;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const result = await runAcceptance(options);
  fs.mkdirSync(path.dirname(options.output), { recursive: true });
  fs.writeFileSync(options.output, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  process.stdout.write(`${JSON.stringify({ status: result.status, output: options.output, failures: result.failures }, null, 2)}\n`);
  if (result.status !== 'passed') process.exitCode = 1;
}

if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
}
