# SAP ABAP ADT Workbench

`sap-abap-adt-workbench` is a GPL-3.0 plugin intended for public release and contains three peer Skills:

- `sap-abap-development`: ABAP design, coding, review, source-root-cause analysis, DEV-safe source changes, and controlled DEV debugging.
- `sap-business-data-diagnosis`: read-only tracing of orders, documents, master data, interface payloads, statuses, and cross-table data chains.
- `sap-system-operations-diagnosis`: read-only diagnosis of ST22, SM21, authentication, ADT connectivity, transport/version state, inactive objects, traces, and existing debugger state; lock, session, and job state remain indirect unless another authorized source supplies direct evidence.

The plugin does not bundle credentials or an executable MCP configuration. It expects three separately configured instances of the source-built `mcp-abap-abap-adt-api` server. The MCP embeds its complete ADT client and does not require a separately installed `abap-adt-api` package:

| Instance | Profile | Role | Contract |
| --- | --- | --- | --- |
| `sap-dev` | `development` | `DEV` | Read diagnosis, safe source/object changes, controlled DDIC/package/RAP operations, and controlled debugging |
| `sap-qas` | `diagnostic-readonly` | `QAS` | Read-only source, DDIC, data, runtime logs, and existing debug state |
| `sap-prd` | `diagnostic-readonly` | `PRD` | Read-only source, DDIC, data, runtime logs, and existing debug state |

See [three-instance setup](references/mcp/setup-three-instances.md) for JSONC/TOML templates. Plugin `0.2.0` targets MCP source version `0.3.0`; the reviewed local baseline is commit `f7717fa7ec4dcf25610bedf87926ebdad3b98dd4`. The MCP remains source-built at this point: build the reviewed source and start its absolute `dist/index.js` path. Do not assume an npm, MCP Registry, or Marketplace package already contains this baseline.

## Safety model

- Never infer an environment. Ask which of `sap-dev`, `sap-qas`, or `sap-prd` applies when it is missing.
- QAS and PRD source and debugger access are always read-only.
- Business-data and operations diagnosis are read-only in every environment during phase one.
- DEV source changes use the server's preview, native confirmation, apply, activation, reread, verification, and recovery workflow.
- DEV DDIC property/text changes, package migration, and RAP generation/publication use their controlled preview/apply pairs. Apply accepts only a server plan ID and opens one native confirmation.
- DEV debug control uses only the eight high-level safe debug tools. It never uses raw `legacy-full` debug controls.
- QAS, PRD, missing, and unknown roles are local/read-only across every profile; a raw hidden tool name cannot bypass dispatch policy.
- A tool being present does not itself authorize its use. User intent, environment, server policy, and native confirmation all remain required.
- Timeout or connection uncertainty after a mutating request can produce `UNKNOWN_OUTCOME`; verify current state read-only and never replay blindly.

## Knowledge and evidence

Detailed rules live under `references/`. They distinguish:

- current-system evidence from general ABAP guidance;
- MCP capabilities from operations the Skills are authorized to perform;
- `CONFIRMED`, `CORRELATED`, `INFERRED`, and `UNVERIFIED` conclusions;
- automated/fake-ADT validation from real SAP validation.

Project-specific names, approval chains, accounts, hosts, clients, and internal security exceptions are intentionally excluded. Use [local overrides](references/shared/local-overrides.md) for private rules without modifying the public baseline.

## Verification status

- Run `node scripts/validate-mcp-contract.mjs <path-to-mcp-abap-abap-adt-api>` before packaging; it fails when the reviewed profile/debug/environment/health contract drifts.
- The referenced MCP baseline passes 49 Jest suites and 353 automated tests plus a TypeScript build and ADT import audit.
- Static contract validation checks MCP version `0.3.0`, 145 embedded client callables, 21 raw additions, six controlled advanced tools, four DEV profile counts, and role-priority policy fragments.
- Safe source workflows have partial real SAP DEV evidence documented by the MCP project.
- Safe debug control has fake-ADT automated coverage but no real SAP DEV control validation yet.
- Structured eval definitions are included for all three Skills and cross-Skill routing. Static contract results and generated review artifacts remain distinct from model benchmarks and live-SAP evidence.
- A direct source-built MCP `0.3.0` read-only acceptance run passed the DEV/QAS/PRD catalog policy, new read surfaces, and the existing bounded-query/cache/queue smoke suite; RAP generation availability was `false` on the test system. See [current read-only acceptance](evals/live-sap-readonly-0.3.0-2026-08-14.md).
- The Codex session used during that acceptance still exposed the previous 93/79/79 catalogs, so in-app pickup of the rebuilt MCP and plugin remains unverified until the app processes are restarted. This plugin does not claim publication or QAS/PRD control capability.

## License and attribution

This plugin is licensed under GPL-3.0. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
