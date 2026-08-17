import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const PROFILES = [
  'safe',
  'development',
  'diagnostic-readonly',
  'legacy-full',
  'development-workbench',
  'business-readonly',
  'operations-readonly'
];

const ROLES = ['DEV', 'QAS', 'PRD', 'MISSING', 'UNKNOWN'];
const PROTOCOL_VERSION = '2025-11-25';
const REQUEST_TIMEOUT_MS = 5_000;

export async function probeRuntime(mcpRootInput) {
  const mcpRoot = path.resolve(mcpRootInput || '../mcp-abap-abap-adt-api');
  const entryPath = path.join(mcpRoot, 'dist', 'index.js');
  const policyPath = path.join(mcpRoot, 'dist', 'config', 'ToolOperationPolicy.js');
  if (!fs.existsSync(entryPath)) throw new Error(`Built MCP entry is missing: ${entryPath}`);
  if (!fs.existsSync(policyPath)) throw new Error(`Built operation policy is missing: ${policyPath}`);

  const require = createRequire(import.meta.url);
  const { toolOperationClass } = require(policyPath);
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sap-adt-runtime-probe-'));
  const emptyEnvironmentFile = path.join(temporaryRoot, 'probe.env');
  const auditPath = path.join(temporaryRoot, 'audit');
  fs.writeFileSync(emptyEnvironmentFile, '# Isolated runtime catalog probe.\n', 'utf8');
  fs.mkdirSync(auditPath);

  try {
    const catalogs = [];
    const dispatchChecks = [];
    for (const profile of PROFILES) {
      for (const role of ROLES) {
        const session = new McpStdioSession(entryPath, mcpRoot, probeEnvironment({
          profile,
          role,
          emptyEnvironmentFile,
          auditPath
        }));
        try {
          await session.start();
          const listed = await session.request('tools/list', {});
          const tools = listed.tools.map(tool => ({
            ...tool,
            operationClass: toolOperationClass(tool.name)
          }));
          catalogs.push({
            profile,
            role,
            count: tools.length,
            utf8Bytes: Buffer.byteLength(JSON.stringify({ tools: listed.tools }), 'utf8'),
            tools
          });

          for (const check of dispatchChecksFor(profile, role)) {
            const startedAt = Date.now();
            const result = await session.request('tools/call', {
              name: check.tool,
              arguments: check.arguments
            });
            dispatchChecks.push({
              profile,
              role,
              tool: check.tool,
              elapsedMs: Date.now() - startedAt,
              result
            });
          }
        } finally {
          await session.close();
        }
      }
    }

    return {
      mcpRoot,
      entryPath,
      protocolVersion: PROTOCOL_VERSION,
      generatedAt: new Date().toISOString(),
      profiles: PROFILES,
      roles: ROLES,
      catalogs,
      dispatchChecks
    };
  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

export class McpStdioSession {
  constructor(entryPath, cwd, environment, requestTimeoutMs = REQUEST_TIMEOUT_MS) {
    this.entryPath = entryPath;
    this.cwd = cwd;
    this.environment = environment;
    this.nextId = 1;
    this.pending = new Map();
    this.stdoutBuffer = '';
    this.stderr = '';
    this.requestTimeoutMs = requestTimeoutMs;
  }

  async start() {
    this.child = spawn(process.execPath, [this.entryPath], {
      cwd: this.cwd,
      env: this.environment,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });
    this.child.stdout.setEncoding('utf8');
    this.child.stderr.setEncoding('utf8');
    this.child.stdout.on('data', chunk => this.consumeStdout(chunk));
    this.child.stderr.on('data', chunk => {
      this.stderr = `${this.stderr}${chunk}`.slice(-8_000);
    });
    this.child.once('exit', (code, signal) => {
      const error = new Error(`MCP probe child exited before completing requests (code=${code}, signal=${signal}). ${this.stderr}`);
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    });
    this.child.once('error', error => {
      for (const pending of this.pending.values()) pending.reject(error);
      this.pending.clear();
    });

    await this.request('initialize', {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: 'sap-abap-adt-workbench-runtime-probe', version: '0.3.0' }
    });
    this.notify('notifications/initialized', {});
  }

  request(method, params) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP request timed out: ${method}. ${this.stderr}`));
      }, this.requestTimeoutMs);
      this.pending.set(id, {
        resolve: value => {
          clearTimeout(timeout);
          resolve(value);
        },
        reject: error => {
          clearTimeout(timeout);
          reject(error);
        }
      });
      this.write({ jsonrpc: '2.0', id, method, params });
    });
  }

  notify(method, params) {
    this.write({ jsonrpc: '2.0', method, params });
  }

  write(message) {
    if (!this.child?.stdin.writable) throw new Error('MCP probe child stdin is unavailable.');
    this.child.stdin.write(`${JSON.stringify(message)}\n`);
  }

  consumeStdout(chunk) {
    this.stdoutBuffer += chunk;
    for (;;) {
      const newline = this.stdoutBuffer.indexOf('\n');
      if (newline < 0) return;
      const line = this.stdoutBuffer.slice(0, newline).trim();
      this.stdoutBuffer = this.stdoutBuffer.slice(newline + 1);
      if (!line) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue;
      }
      if (message.id === undefined) continue;
      const pending = this.pending.get(message.id);
      if (!pending) continue;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(`MCP error ${message.error.code}: ${message.error.message}`));
      else pending.resolve(message.result);
    }
  }

  async close() {
    if (!this.child || this.child.exitCode !== null) return;
    this.child.stdin.end();
    this.child.kill();
    await Promise.race([
      new Promise(resolve => this.child.once('exit', resolve)),
      new Promise(resolve => setTimeout(resolve, 1_000))
    ]);
  }
}

function probeEnvironment({ profile, role, emptyEnvironmentFile, auditPath }) {
  const environment = {};
  for (const [name, value] of Object.entries(process.env)) {
    if (!name.startsWith('SAP_') && value !== undefined) environment[name] = value;
  }
  Object.assign(environment, {
    SAP_URL: 'https://127.0.0.1:9',
    SAP_USER: 'RUNTIME_PROBE',
    SAP_PASSWORD: 'not-used',
    SAP_CLIENT: '100',
    SAP_LANGUAGE: 'EN',
    SAP_MCP_ENV_FILE: emptyEnvironmentFile,
    SAP_MCP_TOOL_PROFILE: profile,
    SAP_MCP_ALLOWED_HOSTS: '127.0.0.1',
    SAP_MCP_ALLOWED_CLIENTS: '100',
    SAP_MCP_ALLOWED_NAMESPACES: 'Z,Y',
    SAP_MCP_ALLOWED_DEBUG_USERS: 'RUNTIME_PROBE',
    SAP_MCP_AUDIT_PATH: auditPath,
    SAP_MCP_ADT_TIMEOUT_MS: '5000',
    SAP_MCP_MAX_CONCURRENT_TOOLS: '1',
    SAP_MCP_MAX_QUEUED_TOOLS: '1'
  });
  if (role === 'MISSING') delete environment.SAP_MCP_SYSTEM_ROLE;
  else environment.SAP_MCP_SYSTEM_ROLE = role;
  return environment;
}

function dispatchChecksFor(profile, role) {
  const checks = [];
  if (profile === 'legacy-full' && role !== 'DEV') {
    checks.push({
      tool: 'setDomainProperties',
      arguments: { domainUrl: '/forged', properties: {}, metaData: {}, lockHandle: 'forged' }
    });
  }
  if (profile === 'development' && role !== 'DEV') {
    checks.push({ tool: 'applyRapOperation', arguments: { operationPlanId: 'forged-plan' } });
  }
  if (profile === 'development-workbench' && role !== 'DEV') {
    checks.push({ tool: 'runQualityCheck', arguments: { qualityPlanId: 'forged-plan' } });
  }
  if (profile === 'business-readonly' && role === 'DEV') {
    checks.push({
      tool: 'readRuntimeDumps',
      arguments: { from: '2026-08-17T00:00:00+08:00', to: '2026-08-17T01:00:00+08:00' }
    });
  }
  if (profile === 'diagnostic-readonly' && role === 'DEV') {
    checks.push({ tool: 'applyDdicPropertyChange', arguments: { operationPlanId: 'forged-plan' } });
  }
  return checks;
}

async function main() {
  const result = await probeRuntime(process.argv[2]);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch(error => {
    process.stderr.write(`${error.stack || error.message}\n`);
    process.exit(1);
  });
}
