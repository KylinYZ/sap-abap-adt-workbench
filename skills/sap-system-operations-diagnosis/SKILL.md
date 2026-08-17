---
name: sap-system-operations-diagnosis
description: Read-only SAP system-operations diagnosis for ST22 dumps, SM21 logs, MCP/ADT connectivity, authentication, authorization, transport/version state, inactive objects, revisions, ATC documentation, enhancements, RAP endpoint availability/validation/preview, existing traces, and existing debugger state. Use when the user asks why the SAP runtime or integration path is unhealthy, wants incident triage or owner-domain assignment, or needs ST22/SM21 correlation. Treat locks, sessions, and background-job state as indirect hypotheses unless another authorized source provides direct evidence. Do not change configuration, release transports, create traces, control debugging, modify source/DDIC, migrate packages, generate/publish RAP, or repair business data. Hand code/model fixes and active DEV debugging to sap-abap-development and record-level discrepancies to sap-business-data-diagnosis.
---

# SAP System Operations Diagnosis

Determine runtime condition, evidence gaps, and the responsible domain. Phase one is read-only in every environment.

## Load the shared contract

Before live SAP calls, read these files completely:

- `../../references/shared/environment-routing.md`
- `../../references/shared/evidence-acquisition.md`
- `../../references/shared/safety-boundaries.md`
- `../../references/shared/evidence-and-handoff.md`
- `../../references/shared/tool-routing.md`
- `../../references/mcp/profile-capabilities.md`
- `../../references/mcp/runtime-diagnostics.md`

Read ABAP exception, LUW, security, interface/job, or release references only when they explain the observed runtime domain.

## Workflow

1. Establish the task environment under the shared evidence protocol, reusing a confirmed task binding or explicit private routing default and otherwise asking once before the first live call. Ask for the remaining client, timezone, incident window, user, transaction/program, request ID, and business key only when they are needed for the hypothesis.
2. Use only `sap-dev-ops`, `sap-qas-ops`, or `sap-prd-ops`, each with profile `operations-readonly`. Start with `inspectSapSystem`; keep configured identity separate from each independently confirmed or failed SAP capability.
3. For runtime errors, call `readRuntimeDumps` with an explicit offset-aware `from`/`to` window and bounded `limit`; ST22 must not depend on SM21 or fall back to unbounded `dumps`.
4. Query `sm21Read` only when its service and authorization are available. If it fails, classify deployment, permission, input/time, communication, or empty-result causes separately.
5. Use `analyzeRuntimeErrors` only when both data sources work, and keep its result at `CORRELATED` unless independent evidence proves causality.
6. Inspect transports, inactive objects, revisions, ATC documentation, enhancement information, RAP availability/validation/preview, existing trace results, or existing debug state only when relevant to a named hypothesis. Infer lock, session, or background-job conditions only from named evidence sources and state when no direct query tool exists.
7. Build a timeline and assign the likely owner domain: source logic, business data/process, authorization, connectivity/session, SAP infrastructure, transport/version, or external integration.
8. Report confirmed facts, correlations, inferences, and unverified gaps separately.

## ST22 routing

- Stay in operations for collection, time/instance correlation, environmental causes, and owner triage.
- Hand off to `sap-abap-development` when the desired outcome is source-level root cause, code change, or active debugging.
- Use `atcDocumentation` only to explain a named ATC finding; do not modify source or request an exemption from it.
- Use RAP availability, validation, schema/content/UI config, and preview only as environment/compatibility evidence; do not generate or publish.
- Hand off to `sap-business-data-diagnosis` when the dump is secondary and the remaining question is a concrete record/data chain.

`readRuntimeDumps` returns bounded summary evidence: dump ID, author, categories, bounded text/type, and available published/updated timestamps plus feed counts/truncation. Do not claim transaction, source line, call stack, exception class, or full dump body unless another authorized evidence source actually returned it.

## Safety

Do not modify configuration, release/delete transports, activate objects, change DDIC/text, migrate packages, generate/publish RAP, execute any controlled apply, create or change traces, create listeners/breakpoints, Attach, Step/Continue, navigate stack control, terminate debuggees, change variables, write source, run repair programs, or modify data.

Existing debugger and trace state may be read. A request for active DEV debugging is handed to `sap-abap-development`; QAS/PRD remain read-only after handoff.

## Report

State:

- environment/client/time window and evidence sources;
- observed runtime facts and timeline;
- correlation versus proven cause;
- likely owner domain and evidence level;
- service/permission/data gaps;
- actions not performed because of the read-only boundary;
- minimal next check or structured handoff.
