# MCP profile capabilities

Baseline: source-built MCP `0.4.0`, validated 2026-08-18 from the real built `dist/index.js`. The MCP embeds its ADT client and does not depend on an installed `abap-adt-api` package.

## Runtime catalogs

The values below are UTF-8 bytes for `JSON.stringify({ tools })` from a DEV `tools/list` response after canonical safety metadata is attached.

| Profile | Tools | UTF-8 bytes | Purpose |
| --- | ---: | ---: | --- |
| `safe` | 7 | 5,730 | Guarded source/object workflow |
| `development` | 119 | 76,077 | Backward-compatible broad development profile |
| `diagnostic-readonly` | 99 | 56,074 | Backward-compatible broad diagnosis profile |
| `legacy-full` | 161 | 97,429 | Expert low-level compatibility; raw writes exist only on DEV |
| `development-workbench` | 82 | 61,133 | Development Skill, safe debug, controlled advanced work, quality workflow |
| `business-readonly` | 17 | 8,553 | DDIC/schema and bounded business-data evidence |
| `operations-readonly` | 40 | 26,446 | System capability, ST22/SM21, transports, revisions, existing runtime state |

QAS, PRD, missing, and unknown roles are filtered to local/read-only tools before listing and are rejected again at dispatch. The dynamic validator verifies all seven profiles across five role states; it does not infer role safety from source strings.

## High-level reads

- `inspectAbapObject`: returns complete source by default and accepts optional `startLine`/`maxLines` paging for large source. Every page carries the full-source hash and line totals so the Skill can reject gaps or source drift without adding another tool.
- `getObjectSource`: reads an exact SAP-returned ADT source URL in development and diagnostic profiles. It is focused read evidence and never replaces the complete `inspectAbapObject` write baseline.
- `readRuntimeDumps`: requires an offset-aware bounded time range, accepts only supported filters, defaults to 20 and caps at 50 summaries, and never falls back to unbounded `dumps`.
- `describeClassicTable`: generates a zero-row metadata query for one validated classic table name and fails if SAP returns business rows.
- `inspectSapSystem`: independently captures ADT discovery, feed, and object-type capability as `CONFIRMED`, `UNAVAILABLE`, or `FAILED`; configured identity is not connection proof.
- `getAbapMemberSource`: uses SAP-returned ranges for class members or the exact function-module source URI. The returned fragment and full-source hash are read evidence, not a write baseline.

## Controlled quality workflow

`previewQualityCheck`, `runQualityCheck`, and `getQualityCheckStatus` exist only in DEV `development-workbench`.

1. Preview resolves 1–20 exact objects and creates a short-lived plan without running ATC or ABAP Unit.
2. ATC requires an explicit variant. Omission may return configured variant evidence, but the server does not choose it for execution.
3. Run accepts only `qualityPlanId`, opens one native MCP form, rechecks source/context drift, and submits exactly one ADT request.
4. Timeout or uncertain response becomes `UNKNOWN_OUTCOME`. Status may be read, but the server and Skill never replay automatically.

ATC exemptions, contact changes, program execution, trace creation, transport release, and source mutation are outside this workflow.

## Existing governed workflows

- Seven safe source/object tools use complete-source preview, server-managed plans, native confirmation, drift checks, and verification.
- Six controlled DDIC/package/RAP tools are available only in DEV `development` or `development-workbench`; raw setters/generation/publication remain DEV `legacy-full` only.
- Eight safe debug tools are available only in DEV `development` and `development-workbench`. Listener, Attach, breakpoint, settings, jump/terminate, and variable changes keep their operation-specific plan/authorization boundaries.

The three Workbench Skills never fall back to raw `legacy-full` mutations.

## Runtime metadata contract

Every listed tool publishes:

- an object input schema;
- `readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint`;
- runtime `operationClass` and `approvalRequired` metadata;
- a policy operation class used for role filtering and dispatch authorization.

`scripts/validate-mcp-contract.mjs` checks the real runtime catalogs, exact task-profile tool sets, schemas, annotations, operation classes, non-DEV filtering, direct forged-call rejection, versions, counts, and byte budgets.

## Verification boundary

Runtime child-process validation proves catalog and local authorization behavior without contacting SAP. The 2026-08-18 contract run passed 35 runtime sessions and 14 direct-dispatch checks. Live endpoint support and permissions require read-only target-system acceptance. Real ATC, ABAP Unit, source/DDIC/package/RAP writes, debug control, and transport release remain unverified unless separately authorized and recorded.
