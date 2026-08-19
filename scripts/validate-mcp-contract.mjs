import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { probeRuntime } from './runtime-catalog-probe.mjs';

const MCP_VERSION = '0.4.0';
const WORKBENCH_VERSION = '0.3.0';
const DEV_COUNTS = {
  safe: 7,
  development: 119,
  'diagnostic-readonly': 99,
  'legacy-full': 161,
  'development-workbench': 82,
  'business-readonly': 17,
  'operations-readonly': 40
};
const NON_DEV_COUNTS = {
  safe: 5,
  development: 107,
  'diagnostic-readonly': 99,
  'legacy-full': 103,
  'development-workbench': 68,
  'business-readonly': 17,
  'operations-readonly': 40
};

const TASK_PROFILE_TOOLS = {
  'development-workbench': [
    'inspectAbapObject', 'previewAbapChange', 'applyAbapChange', 'getAbapChangeStatus',
    'previewAbapObjectCreation', 'applyAbapObjectCreation', 'getAbapObjectCreationStatus',
    'previewDebugOperation', 'applyDebugOperation', 'authorizeDebugSession', 'executeDebugCommand',
    'getDebugOperationStatus', 'revokeDebugSession', 'previewDebugVariableChange', 'applyDebugVariableChange',
    'previewDdicPropertyChange', 'applyDdicPropertyChange', 'previewPackageChange', 'applyPackageChange',
    'previewRapOperation', 'applyRapOperation', 'readRuntimeDumps', 'describeClassicTable', 'inspectSapSystem',
    'getAbapMemberSource', 'sm21Read', 'analyzeRuntimeErrors', 'healthcheck', 'transportInfo',
    'objectStructure', 'objectStructureElements', 'searchObject', 'findObjectPath', 'objectTypes',
    'classIncludes', 'classComponents', 'syntaxCheckCode', 'syntaxCheckCdsUrl', 'findDefinition',
    'usageReferences', 'usageReferenceSnippets', 'fragmentMappings', 'typeHierarchy', 'objectEnhancements',
    'getObjectSource', 'inactiveObjects', 'mainPrograms', 'annotationDefinitions', 'ddicElement', 'ddicRepositoryAccess',
    'packageSearchHelp', 'getDomainProperties', 'getDataElementProperties', 'getTextElements', 'bindingDetails',
    'tableContents', 'runQuery', 'debuggerListeners', 'debuggerStackTrace', 'debuggerVariables',
    'debuggerChildVariables', 'atcCustomizing', 'atcCheckVariant', 'atcWorklists', 'atcDocumentation',
    'tracesList', 'tracesListRequests', 'tracesHitList', 'tracesDbAccess', 'tracesStatements',
    'changePackagePreview', 'revisions', 'rapGenValidateInitial', 'rapGenGetSchema', 'rapGenGetContent',
    'rapGenGetUiConfig', 'rapGenValidateContent', 'rapGenPreview', 'rapGenIsAvailable',
    'previewQualityCheck', 'runQualityCheck', 'getQualityCheckStatus'
  ],
  'business-readonly': [
    'healthcheck', 'inspectSapSystem', 'describeClassicTable', 'searchObject', 'findObjectPath',
    'objectTypes', 'objectStructure', 'objectStructureElements', 'annotationDefinitions', 'ddicElement',
    'ddicRepositoryAccess', 'getDomainProperties', 'getDataElementProperties', 'getTextElements',
    'bindingDetails', 'tableContents', 'runQuery'
  ],
  'operations-readonly': [
    'healthcheck', 'inspectSapSystem', 'readRuntimeDumps', 'sm21Read', 'analyzeRuntimeErrors',
    'transportInfo', 'hasTransportConfig', 'transportConfigurations', 'getTransportConfiguration',
    'userTransports', 'transportsByConfig', 'systemUsers', 'transportReference', 'searchObject',
    'objectTypes', 'objectStructure', 'objectStructureElements', 'inactiveObjects', 'atcCustomizing',
    'atcCheckVariant', 'atcWorklists', 'atcDocumentation', 'tracesList', 'tracesListRequests',
    'tracesHitList', 'tracesDbAccess', 'tracesStatements', 'debuggerListeners', 'debuggerStackTrace',
    'debuggerVariables', 'debuggerChildVariables', 'objectEnhancements', 'revisions',
    'rapGenValidateInitial', 'rapGenGetSchema', 'rapGenGetContent', 'rapGenGetUiConfig',
    'rapGenValidateContent', 'rapGenPreview', 'rapGenIsAvailable'
  ]
};

const SAFE_TOOLS = [
  'inspectAbapObject', 'previewAbapChange', 'applyAbapChange', 'getAbapChangeStatus',
  'previewAbapObjectCreation', 'applyAbapObjectCreation', 'getAbapObjectCreationStatus'
];
const RAW_DANGEROUS_TOOLS = [
  'setObjectSource', 'deleteObject', 'activateObjects', 'activateByName', 'createObject',
  'unitTestRun', 'createAtcRun', 'debuggerListen', 'debuggerAttach', 'debuggerSetVariableValue',
  'setDomainProperties', 'setDataElementProperties', 'setTextElements', 'changePackageExecute',
  'rapGenGenerate', 'rapGenPublishService', 'transportRelease'
];
const POLICY_CLASSES = new Set([
  'local', 'read-only', 'source-mutation', 'debug-control',
  'advanced-mutation', 'quality-execution', 'other-mutation'
]);

const mcpRoot = path.resolve(process.argv[2] || '../mcp-abap-abap-adt-api');
const workbenchRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const readJson = filePath => JSON.parse(fs.readFileSync(filePath, 'utf8'));

validateVersions();
const probe = await probeRuntime(mcpRoot);
validateCatalogs(probe);
validateDispatchChecks(probe);

if (failures.length > 0) {
  for (const failure of failures) process.stderr.write(`FAIL ${failure}\n`);
  process.exit(1);
}

const devCatalogs = Object.fromEntries(
  probe.catalogs.filter(catalog => catalog.role === 'DEV').map(catalog => [catalog.profile, catalog])
);
process.stdout.write(`${JSON.stringify({
  status: 'passed',
  mcpRoot,
  mcpVersion: MCP_VERSION,
  workbenchVersion: WORKBENCH_VERSION,
  protocolVersion: probe.protocolVersion,
  runtimeCatalogs: Object.fromEntries(Object.entries(devCatalogs).map(([profile, catalog]) => [profile, {
    count: catalog.count,
    utf8Bytes: catalog.utf8Bytes
  }])),
  rolesVerified: probe.roles,
  runtimeSessions: probe.catalogs.length,
  directDispatchChecks: probe.dispatchChecks.length,
  nonDevPolicy: 'local-and-read-only',
  externalAbapAdtApiDependency: false
}, null, 2)}\n`);

function validateVersions() {
  const packageJson = readJson(path.join(mcpRoot, 'package.json'));
  const serverJson = readJson(path.join(mcpRoot, 'server.json'));
  const claudeManifest = readJson(path.join(workbenchRoot, '.claude-plugin', 'plugin.json'));
  const codexManifest = readJson(path.join(workbenchRoot, '.codex-plugin', 'plugin.json'));
  if (packageJson.version !== MCP_VERSION) failures.push(`Expected MCP package ${MCP_VERSION}, found ${packageJson.version}.`);
  if (serverJson.version !== MCP_VERSION) failures.push(`Expected server.json ${MCP_VERSION}, found ${serverJson.version}.`);
  for (const item of serverJson.packages || []) {
    if (item.version !== MCP_VERSION) failures.push(`Expected server package ${MCP_VERSION}, found ${item.version}.`);
  }
  if (claudeManifest.version !== WORKBENCH_VERSION) {
    failures.push(`Expected Claude plugin ${WORKBENCH_VERSION}, found ${claudeManifest.version}.`);
  }
  if (!String(codexManifest.version || '').startsWith(`${WORKBENCH_VERSION}+codex.`)) {
    failures.push(`Expected Codex plugin base ${WORKBENCH_VERSION}, found ${codexManifest.version}.`);
  }
  if (!fs.existsSync(path.join(mcpRoot, packageJson.main || ''))) failures.push(`Built MCP entry is missing: ${packageJson.main}.`);
  if (Object.prototype.hasOwnProperty.call(packageJson.dependencies || {}, 'abap-adt-api')) {
    failures.push('MCP must not depend on the external abap-adt-api package.');
  }
}

function validateCatalogs(probeResult) {
  const catalogByKey = new Map(probeResult.catalogs.map(catalog => [`${catalog.profile}:${catalog.role}`, catalog]));
  for (const profile of probeResult.profiles) {
    const dev = catalogByKey.get(`${profile}:DEV`);
    if (!dev) {
      failures.push(`Missing DEV runtime catalog for ${profile}.`);
      continue;
    }
    if (dev.count !== DEV_COUNTS[profile]) failures.push(`Expected DEV ${profile}=${DEV_COUNTS[profile]}, found ${dev.count}.`);
    validateTools(dev);
    for (const role of ['QAS', 'PRD', 'MISSING', 'UNKNOWN']) {
      const catalog = catalogByKey.get(`${profile}:${role}`);
      if (!catalog) {
        failures.push(`Missing ${role} runtime catalog for ${profile}.`);
        continue;
      }
      if (catalog.count !== NON_DEV_COUNTS[profile]) {
        failures.push(`Expected ${role} ${profile}=${NON_DEV_COUNTS[profile]}, found ${catalog.count}.`);
      }
      validateTools(catalog);
      if (catalog.tools.some(tool => !['local', 'read-only'].includes(tool.operationClass))) {
        failures.push(`${role} ${profile} exposes a non-read-only operation class.`);
      }
    }
    const qasNames = names(catalogByKey.get(`${profile}:QAS`));
    for (const role of ['PRD', 'MISSING', 'UNKNOWN']) {
      if (!sameArray(qasNames, names(catalogByKey.get(`${profile}:${role}`)))) {
        failures.push(`${role} ${profile} catalog differs from the QAS read-only boundary.`);
      }
    }
  }

  if (!sameArray(names(catalogByKey.get('safe:DEV')), SAFE_TOOLS)) failures.push('DEV safe catalog changed unexpectedly.');
  for (const [profile, expected] of Object.entries(TASK_PROFILE_TOOLS)) {
    const actual = names(catalogByKey.get(`${profile}:DEV`));
    if (!sameArray(actual, expected)) failures.push(`DEV ${profile} does not match the explicit Workbench tool contract.`);
    const dangerous = actual.filter(name => RAW_DANGEROUS_TOOLS.includes(name));
    if (dangerous.length > 0) failures.push(`${profile} exposes raw dangerous tools: ${dangerous.join(', ')}.`);
  }
  validateInspectPaging(catalogByKey.get('development-workbench:DEV'));

  const development = catalogByKey.get('development:DEV');
  const diagnostic = catalogByKey.get('diagnostic-readonly:DEV');
  if (catalogByKey.get('development-workbench:DEV').utf8Bytes >= development.utf8Bytes) {
    failures.push('development-workbench catalog is not smaller than development.');
  }
  for (const profile of ['business-readonly', 'operations-readonly']) {
    if (catalogByKey.get(`${profile}:DEV`).utf8Bytes >= diagnostic.utf8Bytes) {
      failures.push(`${profile} catalog is not smaller than diagnostic-readonly.`);
    }
  }
}

function validateInspectPaging(catalog) {
  const tool = catalog?.tools?.find(candidate => candidate.name === 'inspectAbapObject');
  const properties = tool?.inputSchema?.properties;
  if (!isObject(properties)) {
    failures.push('inspectAbapObject paging schema is unavailable.');
    return;
  }
  const required = tool.inputSchema.required || [];
  if (!sameArray(required, ['objectType', 'objectName'])) {
    failures.push('inspectAbapObject required fields changed unexpectedly.');
  }
  const startLine = properties.startLine;
  const maxLines = properties.maxLines;
  if (startLine?.type !== 'number' || startLine.minimum !== 1 || startLine.maximum !== 10_000_000) {
    failures.push('inspectAbapObject startLine paging contract changed unexpectedly.');
  }
  if (maxLines?.type !== 'number' || maxLines.minimum !== 1 || maxLines.maximum !== 1_000) {
    failures.push('inspectAbapObject maxLines paging contract changed unexpectedly.');
  }
}

function validateTools(catalog) {
  const toolNames = names(catalog);
  if (new Set(toolNames).size !== toolNames.length) failures.push(`${catalog.profile}:${catalog.role} has duplicate tool names.`);
  for (const tool of catalog.tools) {
    if (!tool.name || !tool.description) failures.push(`${catalog.profile}:${catalog.role} has an unnamed or undescribed tool.`);
    if (tool.inputSchema?.type !== 'object' || !isObject(tool.inputSchema.properties)) {
      failures.push(`${catalog.profile}:${catalog.role}:${tool.name} has an invalid input schema.`);
    }
    if (tool.inputSchema?.required && !Array.isArray(tool.inputSchema.required)) {
      failures.push(`${catalog.profile}:${catalog.role}:${tool.name} has a non-array required list.`);
    }
    for (const key of tool.inputSchema?.required || []) {
      if (!Object.prototype.hasOwnProperty.call(tool.inputSchema.properties, key)) {
        failures.push(`${catalog.profile}:${catalog.role}:${tool.name} requires undefined property ${key}.`);
      }
    }
    for (const hint of ['readOnlyHint', 'destructiveHint', 'idempotentHint', 'openWorldHint']) {
      if (typeof tool.annotations?.[hint] !== 'boolean') {
        failures.push(`${catalog.profile}:${catalog.role}:${tool.name} lacks boolean annotation ${hint}.`);
      }
    }
    if (!POLICY_CLASSES.has(tool.operationClass)) failures.push(`${tool.name} lacks a valid policy operation class.`);
    if (!['local-only', 'read-only tenant', 'mutating tenant'].includes(tool._meta?.operationClass)) {
      failures.push(`${tool.name} lacks a valid runtime operation class.`);
    }
    if (typeof tool._meta?.approvalRequired !== 'boolean') failures.push(`${tool.name} lacks approvalRequired metadata.`);
    if (tool.annotations?.readOnlyHint !== (tool._meta?.operationClass !== 'mutating tenant')) {
      failures.push(`${tool.name} readOnlyHint disagrees with runtime operation class.`);
    }
    if (tool._meta?.operationClass === 'local-only' && tool.annotations?.openWorldHint !== false) {
      failures.push(`${tool.name} marks a local-only operation as open-world.`);
    }
  }
}

function validateDispatchChecks(probeResult) {
  if (probeResult.dispatchChecks.length !== 14) {
    failures.push(`Expected 14 direct dispatch checks, found ${probeResult.dispatchChecks.length}.`);
  }
  for (const check of probeResult.dispatchChecks) {
    if (check.result?.isError !== true) failures.push(`${check.profile}:${check.role}:${check.tool} was not rejected.`);
    const text = check.result?.content?.[0]?.text;
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      failures.push(`${check.profile}:${check.role}:${check.tool} returned an unreadable rejection.`);
      continue;
    }
    const code = payload?.error?.code ?? payload?.code;
    const expectedCode = check.profile === 'business-readonly' ? -32601 : 'POLICY_DENIED';
    if (code !== expectedCode) failures.push(`${check.profile}:${check.role}:${check.tool} returned ${code}, expected ${expectedCode}.`);
    if (check.elapsedMs >= 5_000) failures.push(`${check.profile}:${check.role}:${check.tool} did not fail before the ADT timeout.`);
  }
}

function names(catalog) {
  return catalog?.tools?.map(tool => tool.name) || [];
}

function sameArray(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
