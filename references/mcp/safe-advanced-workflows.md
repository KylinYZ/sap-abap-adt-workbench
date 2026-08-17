# Controlled DDIC, package, and RAP workflows

Use these workflows only on `sap-dev` with profile `development-workbench`, role `DEV`, an explicit user request for the concrete mutation, and the required package/namespace/transport scope. QAS/PRD remain read-only. Never fall back to raw `legacy-full` setters, execute, generate, or publish tools.

## Shared sequence

1. Read the current object, metadata, preview, or endpoint state needed to establish a baseline.
2. Call the matching preview tool. Preview performs no remote mutation.
3. Show the bounded target, current/proposed difference or object list, transport, warnings, rollback support, plan ID, and expiry.
4. Call the matching apply tool with only `operationPlanId`; do not add a chat confirmation.
5. Let the MCP server open the single native form confirmation. These advanced workflows do not support text fallback.
6. After acceptance, require the server to recheck role, host/client, transport, target, plan TTL, and state drift.
7. Execute the mutating ADT method at most once, then use read-only verification.
8. Report the final status, evidence, partial/unknown results, and actions not performed.

## DDIC properties and text elements

Use `previewDdicPropertyChange` / `applyDdicPropertyChange` for one bounded domain, data element, or text-element change. The preview kind is one of `SET_DOMAIN_PROPERTIES`, `SET_DATA_ELEMENT_PROPERTIES`, or `SET_TEXT_ELEMENTS`.

The apply workflow rereads current state, checks drift, obtains the required lock, writes once, unlocks, activates, and rereads. A bounded recovery attempt is allowed only when the write result is explicit and later verification fails. Never retry an uncertain write or claim recovery without a verified reread.

## Package migration

Use `previewPackageChange` / `applyPackageChange` with exact object type/name, old package, new package, and transport. Apply reruns package preview and compares the affected-object set and key messages before one `changePackageExecute` call. Drift stops execution. The server never auto-migrates the object back; verify package/object metadata read-only.

## RAP generation and publication

Use `previewRapOperation` / `applyRapOperation` with `RAP_GENERATE` or `RAP_PUBLISH_SERVICE`.

- For generation, validate availability, initial inputs, content, schema/UI needs, and previewed object list before one generation call. Verify returned objects individually. Report partial success explicitly; do not delete generated objects automatically.
- For publication, use a separate plan and confirmation for the exact service binding. Read current observable state before and after one publication call. Do not unpublish automatically.

RAP endpoint absence, unsupported generator IDs, validation differences, or permissions are environment evidence. They do not authorize alternate raw tools.

## Unknown outcome

`UNKNOWN_OUTCOME` means the response and read-only evidence cannot prove success or failure. Stop all mutation and automatic recovery. Inspect the current DDIC properties/text, package metadata, generated object list, or service state with read-only tools. Preserve the operation plan ID, target identity, transport, time, and verification gaps in the handoff. A new plan requires a new explicit user decision after the state is understood.

## Source and verification

- Source category: MCP `0.4.0` controlled advanced handlers, operation policy, and workflow tests.
- Adaptation: condensed server behavior into Skill-level routing and evidence rules.
- Verification: fake-client state-machine coverage and static contract validation; real SAP DDIC/package/RAP writes remain unverified until separately authorized.
