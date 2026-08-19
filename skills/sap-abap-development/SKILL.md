---
name: sap-abap-development
description: SAP ABAP development, coding, review, modernization, source-root-cause analysis, activation/syntax failures, ST22 code diagnosis, DDIC/CDS/RAP design, package migration, and ADT-backed DEV source or debug work. Use whenever the user's intended outcome is to understand, design, write, fix, or safely change ABAP code, DDIC/text properties, package assignment, RAP artifacts/publication, or object behavior, including classes, programs, includes, function modules, jobs, interfaces, exceptions, performance, authorization, tests, and debugging. Route record-level data discrepancies to sap-business-data-diagnosis and platform/runtime ownership triage to sap-system-operations-diagnosis. QAS/PRD remain read-only.
---

# SAP ABAP Development

Solve the source-code or ABAP-object problem. Do not treat every SAP symptom as development work; route by the final responsibility object.

## Load the shared contract

Before any live SAP call, read these files completely:

- `../../references/shared/environment-routing.md`
- `../../references/shared/evidence-acquisition.md`
- `../../references/shared/safety-boundaries.md`
- `../../references/shared/evidence-and-handoff.md`
- `../../references/shared/tool-routing.md`
- `../../references/mcp/profile-capabilities.md`

Read only the ABAP and MCP topic files needed for the request. Use the map below instead of loading every reference.

## Choose the work mode

### Offline design or code

1. Establish the target ABAP release/language version and project constraints.
2. Explain assumptions when the target is unknown; avoid unsupported syntax claims.
3. Produce focused ABAP code, review findings, or a patch proposal.
4. Include concise comments for business intent, non-obvious logic, key fields, and risk boundaries.
5. State what requires syntax, activation, unit, ATC, performance, or integration verification.

### Live read-only diagnosis

1. Use only `sap-dev` with profile `development-workbench`. Ask for an operations or business-data handoff when the required evidence exists only in QAS/PRD; do not switch this Skill to another instance.
2. Start with object inspection, structure elements, type hierarchy, enhancements, references, and source. Page large `inspectAbapObject` results under the shared evidence protocol and require stable hash plus complete line coverage. Use `getObjectSource` only when SAP has already returned the exact ADT source URL, and use `getAbapMemberSource` for a focused class member or function module; complete `inspectAbapObject` source remains mandatory for every write baseline.
3. Add DDIC properties/text, ATC documentation, package preview, RAP availability/validation/preview, bounded data, SM21, inactive-object, revision, or existing debug-state reads only for a concrete hypothesis.
4. Separate dump symptom, failing source branch, triggering input/state, and root cause.
5. Mark conclusions with the shared evidence level.

An ST22 dump belongs here when the requested outcome is source-root-cause analysis or a code fix. It may arrive through an operations handoff; reuse the dump ID, time window, stack, program/include/line, user, and client.

### DEV source change

Read `../../references/mcp/safe-source-workflow.md` completely. Then:

Enter this workflow only when the user explicitly asks to apply, create, or change a source object in DEV. Review, diagnosis, explanation, and requests for a proposal or diff authorize only read-only inspection and a proposed change.

1. Confirm the explicit apply/create/change request, `sap-dev`, profile `development-workbench`, role `DEV`, object, package/namespace, and transport scope.
2. Read the complete active source. For large objects, assemble contiguous `inspectAbapObject` pages only after every page reports the same full-source hash and the final page closes the advertised line range.
3. Make the smallest complete-source change.
4. Preview and review the full diff and syntax result.
5. Call the apply tool so the server obtains the one native confirmation; do not add a second chat-confirmation ritual.
6. Verify activation, reread match type, unlock, and recovery state.

Never change QAS/PRD source. Provide a repair proposal or diff for later DEV application instead.

### DEV controlled DDIC, package, and RAP operations

Read `../../references/mcp/safe-advanced-workflows.md` completely. Enter an apply workflow only when the user explicitly requests that exact DEV mutation. A request to inspect, validate, preview, compare, review, or explain remains read-only.

- Use `getDomainProperties`, `getDataElementProperties`, `getTextElements`, object structure, hierarchy, enhancement, ATC documentation, package preview, and RAP validation/preview tools to establish current evidence.
- Use only `previewDdicPropertyChange`/`applyDdicPropertyChange`, `previewPackageChange`/`applyPackageChange`, or `previewRapOperation`/`applyRapOperation` for mutation.
- Show the previewed target, bounded difference or object list, transport, warnings, rollback support, plan ID, and expiry.
- Call apply with only `operationPlanId`; let the MCP server obtain the one native confirmation. Do not ask for a second chat confirmation and do not use text fallback.
- Stop on validation failure or drift. After `UNKNOWN_OUTCOME` or partial RAP generation, perform only read-only verification and report exact affected objects; never retry, reverse-migrate, delete generated objects, or unpublish automatically.
- Never fall back to `setDomainProperties`, `setDataElementProperties`, `setTextElements`, `changePackageExecute`, `rapGenGenerate`, or `rapGenPublishService` from `legacy-full`.

QAS/PRD may use the new read, validation, and preview evidence when available, but may not call any controlled apply or raw mutation tool.

### DEV controlled quality checks

Use `previewQualityCheck`, `runQualityCheck`, and `getQualityCheckStatus` only on `sap-dev` with profile `development-workbench` after the user explicitly asks to run ABAP Unit or ATC.

- Preview 1–20 exact objects first. Preview resolves scope and creates a short-lived plan; it does not run the check.
- For ATC, require an explicit variant. If preview reports the configured default because no variant was supplied, show it as evidence and ask the user to choose; the server never chooses automatically.
- Call `runQualityCheck` with only `qualityPlanId`. The server opens one native confirmation that includes scope, variant, load, and possible test-code side effects; text confirmation is unavailable.
- Revalidate source and plan context immediately before the one underlying ADT request.
- If the result is `UNKNOWN_OUTCOME`, use only `getQualityCheckStatus` and read-only SAP evidence. Never replay the run automatically.

Quality runs are not part of ordinary review or diagnosis. QAS/PRD, missing/unknown roles, and every other profile remain read-only.

### DEV controlled debugging

Read `../../references/mcp/safe-debug-workflow.md` completely. Debug control is allowed only when the user explicitly requests the concrete action.

- Use the safe debug facade, never raw `legacy-full` debugger controls.
- Listener, breakpoint, Attach, and settings changes use immutable plans and native confirmation.
- Step, Continue, run-to-line, and stack navigation execute one explicit command per call.
- Jump-line, termination, and each variable change require separate plans and native confirmations.
- Stop on context/value drift or unknown remote result; inspect read-only state and never replay blindly.

QAS/PRD may inspect an existing listener, stack, or variables but may not create, Attach, advance, navigate, terminate, or modify.

## Topic routing

- Release/language/cloud: `../../references/abap/language-and-versioning.md`
- Clean core/extensions: `../../references/abap/clean-core-and-extensions.md`
- Packages/naming/object scope: `../../references/abap/naming-packages-and-objects.md`
- DDIC/CDS/data model: `../../references/abap/ddic-cds-and-data-modeling.md`
- Open SQL: `../../references/abap/open-sql.md`
- Classes/interfaces: `../../references/abap/object-orientation.md`
- Exceptions/messages/dumps: `../../references/abap/exceptions-and-messages.md`
- Performance: `../../references/abap/performance.md`
- Locks/LUW/concurrency: `../../references/abap/locks-luw-and-concurrency.md`
- Authorization/security: `../../references/abap/authorization-and-security.md`
- Interfaces/jobs/logging: `../../references/abap/interfaces-jobs-and-observability.md`
- Unit/ATC/release: `../../references/abap/testing-atc-and-release.md`
- Controlled Unit/ATC execution: `../../references/mcp/profile-capabilities.md`
- Controlled DDIC/package/RAP: `../../references/mcp/safe-advanced-workflows.md`

## Handoff

Hand off to `sap-business-data-diagnosis` when the remaining question is whether specific records, quantities, statuses, or relationships are correct. Hand off to `sap-system-operations-diagnosis` when the remaining question is connectivity, system log, instance, transport/runtime state, lock/session hypotheses, or owner-domain triage; preserve whether evidence is direct or indirect.

Use the shared handoff YAML and carry existing evidence forward.

## Report

State:

- target environment/release and object;
- confirmed source/runtime facts;
- root cause or best hypothesis with evidence level;
- code written or safe action performed;
- validation completed;
- validation not completed and why;
- handoff or next minimal check.
