import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const mcpRoot = path.resolve(process.argv[2] || '../mcp-abap-abap-adt-api');
const read = relativePath => fs.readFileSync(path.join(mcpRoot, relativePath), 'utf8');

function sourceFiles(relativeDirectory) {
  const directory = path.join(mcpRoot, relativeDirectory);
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const relative = path.join(relativeDirectory, entry.name);
    return entry.isDirectory() ? sourceFiles(relative) : [relative];
  });
}

const toolProfiles = read('src/config/ToolProfiles.ts');
const toolOperationPolicy = read('src/config/ToolOperationPolicy.ts');
const safeDebugHandlers = read('src/handlers/SafeDebugHandlers.ts');
const server = read('src/index.ts');
const packageJson = JSON.parse(read('package.json'));
const clientSurface = JSON.parse(read('src/__tests__/fixtures/adt-client-surface.json'));
const catalogIntegrityTest = read('src/__tests__/ToolCatalogIntegrity.test.ts');
const handlerSource = sourceFiles('src/handlers')
  .filter(file => file.endsWith('.ts'))
  .map(read)
  .join('\n');

const readOnlyBlock = toolProfiles.match(/READ_ONLY_LEGACY_TOOL_NAMES\s*=\s*new Set\(\[([\s\S]*?)\]\)/)?.[1];
if (!readOnlyBlock) throw new Error('Cannot locate READ_ONLY_LEGACY_TOOL_NAMES.');

const readOnlyTools = [...readOnlyBlock.matchAll(/'([^']+)'/g)].map(match => match[1]);
const requiredDebugTools = [
  'previewDebugOperation',
  'applyDebugOperation',
  'getDebugOperationStatus',
  'authorizeDebugSession',
  'executeDebugCommand',
  'previewDebugVariableChange',
  'applyDebugVariableChange',
  'revokeDebugSession'
];
const addedRawTools = [
  'objectStructureElements', 'typeHierarchy', 'objectEnhancements',
  'getDomainProperties', 'setDomainProperties',
  'getDataElementProperties', 'setDataElementProperties',
  'getTextElements', 'setTextElements', 'atcDocumentation',
  'changePackagePreview', 'changePackageExecute',
  'rapGenValidateInitial', 'rapGenGetSchema', 'rapGenGetContent',
  'rapGenGetUiConfig', 'rapGenValidateContent', 'rapGenPreview',
  'rapGenGenerate', 'rapGenIsAvailable', 'rapGenPublishService'
];
const rawAdvancedTools = [
  'setDomainProperties', 'setDataElementProperties', 'setTextElements',
  'changePackageExecute', 'rapGenGenerate', 'rapGenPublishService'
];
const controlledAdvancedTools = [
  'previewDdicPropertyChange', 'applyDdicPropertyChange',
  'previewPackageChange', 'applyPackageChange',
  'previewRapOperation', 'applyRapOperation'
];
const expectedProfileCounts = {
  safe: 7,
  development: 114,
  'diagnostic-readonly': 94,
  'legacy-full': 157
};

const failures = [];
if (packageJson.version !== '0.3.0') failures.push(`Expected MCP package version 0.3.0, found ${packageJson.version}.`);
if (Object.prototype.hasOwnProperty.call(packageJson.dependencies || {}, 'abap-adt-api')) {
  failures.push('MCP must not depend on the external abap-adt-api package.');
}
if (clientSurface.length !== 145 || new Set(clientSurface).size !== 145) {
  failures.push(`Expected 145 unique embedded ADT client callables, found ${clientSurface.length}.`);
}
if (readOnlyTools.length !== 91 || new Set(readOnlyTools).size !== 91) {
  failures.push(`Expected 91 unique approved read-only raw tools, found ${readOnlyTools.length}.`);
}
for (const tool of requiredDebugTools) {
  if (!safeDebugHandlers.includes(`tool('${tool}'`)) failures.push(`Missing safe debug tool ${tool}.`);
}
for (const tool of addedRawTools) {
  if (!handlerSource.includes(`'${tool}'`) && !handlerSource.includes(`"${tool}"`)) {
    failures.push(`Missing added raw tool registration ${tool}.`);
  }
}
for (const tool of rawAdvancedTools) {
  if (!toolOperationPolicy.includes(`'${tool}'`)) failures.push(`Missing raw advanced policy entry ${tool}.`);
}
for (const tool of controlledAdvancedTools) {
  if (!toolOperationPolicy.includes(`'${tool}'`)) failures.push(`Missing controlled advanced policy entry ${tool}.`);
}
for (const [profile, count] of Object.entries(expectedProfileCounts)) {
  if (!catalogIntegrityTest.includes(`['${profile}', ${count}]`)) {
    failures.push(`Missing runtime catalog assertion for ${profile}=${count}.`);
  }
}

const requiredServerFragments = [
  'process.env.SAP_MCP_ENV_FILE',
  "scope: 'mcp-process'",
  'sapConnectionVerified: false',
  'configuredTarget:'
];
for (const fragment of requiredServerFragments) {
  if (!server.includes(fragment)) failures.push(`Missing server contract fragment: ${fragment}`);
}

// The role gate must reject hidden writes before any handler or ADT call.
const requiredRolePolicyFragments = [
  "systemRole !== 'DEV' && operationClass !== 'local' && operationClass !== 'read-only'",
  'QAS, PRD, missing, and unknown system roles permit only local and read-only operations.',
  "profile !== 'legacy-full' || systemRole !== 'DEV'",
  "profile !== 'development' || systemRole !== 'DEV'"
];
for (const fragment of requiredRolePolicyFragments) {
  if (!toolOperationPolicy.includes(fragment)) failures.push(`Missing role-priority policy fragment: ${fragment}`);
}

if (failures.length > 0) {
  for (const failure of failures) process.stderr.write(`FAIL ${failure}\n`);
  process.exit(1);
}

process.stdout.write(`${JSON.stringify({
  status: 'passed',
  mcpRoot,
  packageVersion: packageJson.version,
  embeddedClientCallables: clientSurface.length,
  addedRawTools: addedRawTools.length,
  approvedReadOnlyTools: readOnlyTools.length,
  rawAdvancedTools: rawAdvancedTools.length,
  controlledAdvancedTools: controlledAdvancedTools.length,
  safeDebugTools: requiredDebugTools.length,
  profileCounts: expectedProfileCounts,
  externalAbapAdtApiDependency: false,
  nonDevPolicy: 'local-and-read-only'
}, null, 2)}\n`);
