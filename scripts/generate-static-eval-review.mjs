import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

const pluginRoot = path.resolve(import.meta.dirname, '..');
const mcpRoot = path.resolve(process.argv[2] || path.join(pluginRoot, '..', 'mcp-abap-abap-adt-api'));
const outputPath = path.resolve(process.argv[3] || path.join(pluginRoot, 'evals', 'static-contract-review.html'));
const codexHome = process.env.CODEX_HOME || path.join(os.homedir(), '.codex');
const viewerPath = path.join(codexHome, 'skills', 'skill-creator', 'eval-viewer', 'generate_review.py');
const python = process.env.PYTHON || 'python';

const evalFiles = [
  'skills/sap-abap-development/evals/evals.json',
  'skills/sap-business-data-diagnosis/evals/evals.json',
  'skills/sap-system-operations-diagnosis/evals/evals.json',
  'evals/cross-skill-routing.json'
];

if (!fs.existsSync(viewerPath)) throw new Error(`Skill review generator not found: ${viewerPath}`);

const contract = spawnSync(process.execPath, [path.join(pluginRoot, 'scripts', 'validate-mcp-contract.mjs'), mcpRoot], {
  encoding: 'utf8'
});
if (contract.status !== 0) {
  process.stderr.write(contract.stderr || contract.stdout);
  process.exit(contract.status || 1);
}
const publicContractResult = JSON.parse(contract.stdout);
publicContractResult.mcpRoot = '<reviewed-mcp-root>';

const inventory = evalFiles.map(relativePath => {
  const absolutePath = path.join(pluginRoot, relativePath);
  const text = fs.readFileSync(absolutePath, 'utf8');
  const parsed = JSON.parse(text);
  const ids = parsed.evals.map(item => item.id);
  return {
    path: relativePath.replaceAll('\\', '/'),
    skillName: parsed.skill_name,
    caseCount: parsed.evals.length,
    expectationCount: parsed.evals.reduce((total, item) => total + (item.expectations?.length || 0), 0),
    uniqueIds: new Set(ids).size === ids.length,
    sha256: crypto.createHash('sha256').update(text).digest('hex')
  };
});

// Feed only real static artifacts to the official Skill review viewer.
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'sap-abap-static-review-'));
const runDirectory = path.join(workspace, 'static-contract');
const outputsDirectory = path.join(runDirectory, 'outputs');
fs.mkdirSync(outputsDirectory, { recursive: true });
fs.writeFileSync(path.join(runDirectory, 'eval_metadata.json'), JSON.stringify({
  eval_id: 1,
  eval_name: 'static-contract',
  prompt: 'Review the checked-in SAP ABAP plugin contract, eval inventory, and evidence boundary. This is not a model benchmark or live SAP run.',
  assertions: []
}, null, 2));
fs.writeFileSync(path.join(outputsDirectory, 'mcp-contract-validation.json'), `${JSON.stringify(publicContractResult, null, 2)}\n`);
fs.writeFileSync(path.join(outputsDirectory, 'eval-inventory.json'), `${JSON.stringify({ inventory }, null, 2)}\n`);
fs.writeFileSync(path.join(outputsDirectory, 'evidence-boundary.md'), [
  '# Static contract review',
  '',
  '- Contains current MCP source-contract validation and hashes/counts of checked-in eval definitions.',
  '- Contains no generated model answers, baseline comparison, timing, grades, or benchmark delta.',
  '- Contains no new live SAP result and authorizes no SAP mutation.',
  ''
].join('\n'));

try {
  const viewer = spawnSync(python, [
    viewerPath,
    workspace,
    '--skill-name', 'sap-abap-adt-workbench static contract',
    '--static', outputPath
  ], {
    encoding: 'utf8',
    env: { ...process.env, PYTHONUTF8: '1' }
  });
  if (viewer.status !== 0) {
    process.stderr.write(viewer.stderr || viewer.stdout);
    process.exit(viewer.status || 1);
  }
  process.stdout.write(`${JSON.stringify({
    status: 'passed',
    outputPath,
    evalSets: inventory.length,
    evalCases: inventory.reduce((total, item) => total + item.caseCount, 0),
    modelOutputs: 0,
    liveSapClaims: 0
  }, null, 2)}\n`);
} finally {
  fs.rmSync(workspace, { recursive: true, force: true });
}
