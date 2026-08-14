# MCP profile capabilities

Baseline: source-built `https://github.com/KylinYZ/mcp-abap-adt.git`, source version `0.3.0`, reviewed commit `f7717fa7ec4dcf25610bedf87926ebdad3b98dd4`, inspected 2026-08-14. The MCP embeds the complete ADT client under `src/adt/`; it does not depend on an installed `abap-adt-api` package.

The counts below are the DEV source baselines. System role takes precedence over profile: QAS, PRD, missing, and unknown roles receive only local/read-only tools, so their filtered counts are intentionally not fixed here.

| Profile | Count | Composition |
| --- | ---: | --- |
| `safe` | 7 | Seven high-level source/object tools |
| `development` | 114 | 7 safe source/object + 8 safe debug + 2 runtime-log + 6 controlled advanced + 91 approved read-only ADT tools |
| `diagnostic-readonly` | 94 | 1 guarded source-read + 2 runtime-log + 91 approved read-only ADT tools |
| `legacy-full` | 157 | 7 safe + 2 runtime-log + 148 raw low-level tools |

## Embedded client additions

The 21 explicit raw additions are grouped as follows:

- Object and code analysis: `objectStructureElements`, `typeHierarchy`, `objectEnhancements`.
- DDIC and text: `getDomainProperties`, `setDomainProperties`, `getDataElementProperties`, `setDataElementProperties`, `getTextElements`, `setTextElements`.
- ATC: `atcDocumentation`.
- Package migration: `changePackagePreview`, `changePackageExecute`.
- RAP Generator: `rapGenValidateInitial`, `rapGenGetSchema`, `rapGenGetContent`, `rapGenGetUiConfig`, `rapGenValidateContent`, `rapGenPreview`, `rapGenGenerate`, `rapGenIsAvailable`, `rapGenPublishService`.

Fifteen read, validate, or preview tools are available in `development`, `diagnostic-readonly`, and `legacy-full`. Six raw writes are DEV `legacy-full` only: `setDomainProperties`, `setDataElementProperties`, `setTextElements`, `changePackageExecute`, `rapGenGenerate`, and `rapGenPublishService`.

## Safe source/object tools

- `inspectAbapObject`
- `previewAbapChange`
- `applyAbapChange`
- `getAbapChangeStatus`
- `previewAbapObjectCreation`
- `applyAbapObjectCreation`
- `getAbapObjectCreationStatus`

`diagnostic-readonly` includes only `inspectAbapObject` from this group.

## Controlled advanced tools

DEV `development` adds three guarded pairs:

- `previewDdicPropertyChange` / `applyDdicPropertyChange`
- `previewPackageChange` / `applyPackageChange`
- `previewRapOperation` / `applyRapOperation`

Preview performs no remote mutation and returns a server-managed `operationPlanId`. Apply accepts only that ID and requires native MCP form confirmation. The server rechecks role, target, transport, and drift; executes the write, migration, generation, or publication at most once; and performs read-only verification. Package and RAP flows do not auto-reverse. `UNKNOWN_OUTCOME` requires read-only state inspection before any new plan.

## Safe debug tools

- `previewDebugOperation`
- `applyDebugOperation`
- `getDebugOperationStatus`
- `authorizeDebugSession`
- `executeDebugCommand`
- `previewDebugVariableChange`
- `applyDebugVariableChange`
- `revokeDebugSession`

These register only in `development`, and server policy additionally requires `SAP_MCP_SYSTEM_ROLE=DEV`, allowed host/client, writable audit path, and an allowed target SAP user.

## Shared diagnostic tools

`development` and `diagnostic-readonly` expose approved read-only ADT tools including object discovery and structure elements, source and references, type hierarchy, enhancements, DDIC properties, text elements, `tableContents`, `runQuery`, dumps, existing debugger state, ATC metadata/documentation, trace results, revisions, package preview, RAP validation/preview, and `healthcheck`. `healthcheck` is local-only and reports configured identity with `sapConnectionVerified: false`; use `adtCoreDiscovery` for SAP/ADT reachability. The profiles also expose `sm21Read` and `analyzeRuntimeErrors` when SAP-side prerequisites are met.

## Compatibility warning

DEV `legacy-full` exposes raw low-level mutation and deletion tools that bypass controlled preview, native confirmation, drift detection, bounded verification, and recovery. The three Skills never fall back to those tools. On QAS/PRD, catalog filtering and dispatch policy both reject mutation regardless of the selected profile.

## Verification boundary

Counts and names are checked by `scripts/validate-mcp-contract.mjs` against the current MCP source. Runtime availability still depends on the installed build, SAP release, ADT discovery, authorization, and optional endpoints. Fake-client and static validation do not prove real SAP endpoint support or write success.
