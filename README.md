# SAP ABAP ADT Workbench

`sap-abap-adt-workbench` is a GPL-3.0 plugin intended for public release and contains three peer Skills:

- `sap-abap-development`: ABAP design, coding, review, source-root-cause analysis, DEV-safe source changes, and controlled DEV debugging.
- `sap-business-data-diagnosis`: read-only tracing of orders, documents, master data, interface payloads, statuses, and cross-table data chains.
- `sap-system-operations-diagnosis`: read-only diagnosis of ST22, SM21, authentication, ADT connectivity, transport/version state, inactive objects, traces, and existing debugger state; lock, session, and job state remain indirect unless another authorized source supplies direct evidence.

The plugin does not bundle credentials or an executable MCP configuration. It expects seven fixed MCP aliases over three SAP environments. Each alias starts a separate `@kylinyz/mcp-abap-abap-adt-api` process because the profile is fixed at startup. The MCP embeds its complete ADT client and does not require a separately installed `abap-adt-api` package:

| Alias | Profile | Role | Contract |
| --- | --- | --- | --- |
| `sap-dev` | `development-workbench` | `DEV` | Development, controlled quality checks, safe source/object changes, controlled DDIC/package/RAP operations, and controlled debugging |
| `sap-dev-business` | `business-readonly` | `DEV` | Bounded business-data diagnosis |
| `sap-dev-ops` | `operations-readonly` | `DEV` | Runtime/platform diagnosis |
| `sap-qas-business` | `business-readonly` | `QAS` | Bounded business-data diagnosis |
| `sap-qas-ops` | `operations-readonly` | `QAS` | Runtime/platform diagnosis |
| `sap-prd-business` | `business-readonly` | `PRD` | Bounded business-data diagnosis |
| `sap-prd-ops` | `operations-readonly` | `PRD` | Runtime/platform diagnosis |

See [three-environment setup](references/mcp/setup-three-instances.md) for JSONC/TOML templates. Plugin `0.3.0` targets MCP `0.4.0`, published on npm as `@kylinyz/mcp-abap-abap-adt-api`. Use a pinned npm version for normal runtime; use the reviewed source build and absolute `dist/index.js` path for local development and contract validation. MCP Registry and Marketplace availability remain separate from npm publication.

## Safety model

- Bind the environment once per task: prefer the current explicit target, then the confirmed task binding, then an explicit private routing default; otherwise ask once before the first live SAP call. Revalidate on context switches and before controlled DEV actions.
- QAS and PRD source and debugger access are always read-only.
- Business-data and operations diagnosis are read-only in every environment during phase one.
- DEV source changes use the server's preview, native confirmation, apply, activation, reread, verification, and recovery workflow.
- DEV DDIC property/text changes, package migration, and RAP generation/publication use their controlled preview/apply pairs. Apply accepts only a server plan ID and opens one native confirmation.
- DEV debug control uses only the eight high-level safe debug tools. It never uses raw `legacy-full` debug controls.
- QAS, PRD, missing, and unknown roles are local/read-only across every profile; a raw hidden tool name cannot bypass dispatch policy.
- A tool being present does not itself authorize its use. User intent, environment, server policy, and native confirmation all remain required.
- Timeout or connection uncertainty after a mutating request can produce `UNKNOWN_OUTCOME`; verify current state read-only and never replay blindly.

## Knowledge and evidence

- Large ABAP source is paged with a stable full-source hash and contiguous line coverage before it is treated as complete or used as a write baseline.
- Classic-table queries establish current-system DDIC/schema evidence before first use; verified schema may be reused only within the same task, alias, host, client, table, and covered field set.

Detailed rules live under `references/`. They distinguish:

- current-system evidence from general ABAP guidance;
- MCP capabilities from operations the Skills are authorized to perform;
- `CONFIRMED`, `CORRELATED`, `INFERRED`, and `UNVERIFIED` conclusions;
- automated/fake-ADT validation from real SAP validation.

Project-specific names, approval chains, accounts, hosts, clients, and internal security exceptions are intentionally excluded. Use [local overrides](references/shared/local-overrides.md) for private rules without modifying the public baseline.

## Verification status

- Run `node scripts/validate-mcp-contract.mjs <path-to-mcp-abap-abap-adt-api>` before packaging; it launches the real built server and fails when runtime catalogs, schemas, annotations, metadata, role filtering, or direct dispatch drift.
- The 2026-08-17 dynamic contract run passed 35 runtime sessions and 14 direct-dispatch rejection checks without calling SAP.
- DEV runtime catalogs are `safe=7`, `development=118`, `diagnostic-readonly=98`, `legacy-full=161`, `development-workbench=81`, `business-readonly=17`, and `operations-readonly=40`.
- Safe source workflows have partial real SAP DEV evidence documented by the MCP project.
- Safe debug control has fake-ADT automated coverage but no real SAP DEV control validation yet.
- Structured eval definitions are included for all three Skills and cross-Skill routing. Static contract results and generated review artifacts remain distinct from model benchmarks and live-SAP evidence.
- The retained `0.3.0` model benchmark scored 10/10 assertions against 4/10 for the frozen `0.2.0` baseline across two matched offline prompts. Timing and model-token metrics were unavailable; the user explicitly approved the official review page on 2026-08-17. See [the model benchmark summary](evals/model-benchmark-0.3.0-2026-08-17.md).
- A source-built MCP `0.4.0` read-only acceptance passed `inspectSapSystem`, bounded ST22, classic `T000` schema, member-source reads, and the applicable task-profile catalogs across DEV/QAS/PRD. See [current read-only acceptance](evals/live-sap-readonly-0.4.0-2026-08-17.md).
- The earlier MCP `0.3.0` acceptance remains historical evidence only and is not used to prove the current runtime catalog.
- Codex pickup of plugin `0.3.0` and the published MCP `0.4.0` remains unverified until a new task starts with the rebuilt plugin configuration. This plugin does not claim real ATC, ABAP Unit, SAP write, or debug-control execution for this release.

## License and attribution

This plugin is licensed under GPL-3.0. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
