# Environment routing

## Fixed instance contract

| Instance | Required profile | Required role | Mutating capability |
| --- | --- | --- | --- |
| `sap-dev` | `development` | `DEV` | Safe source/object, controlled advanced, and safe debug workflows |
| `sap-qas` | `diagnostic-readonly` | `QAS` | None |
| `sap-prd` | `diagnostic-readonly` | `PRD` | None |

Treat each instance as a separate process with its own host, client, credentials, `.env`, and audit path. Never switch host, client, role, or profile through a tool argument.

## Selection workflow

1. If the user did not identify an environment, ask before calling SAP.
2. State the selected instance and client before the first call.
3. Inspect the available tool names before relying on a capability.
4. Stop if the profile does not match the table above.
5. Never silently fall back to another instance or `legacy-full`.

If `sap-dev` lacks the safe source, controlled advanced, or debug facade required by the task, continue only with read-only diagnosis and report the configuration gap. If QAS or PRD exposes any mutation or debug control, treat it as a dangerous configuration error and do not call those tools. Directly naming a hidden raw tool is never a routing workaround.

## Cross-environment comparisons

Use the same read-only question and comparable object/data identifiers across environments. Record client, timezone, version, active/inactive source state, and selection window so a difference is not mistaken for a defect. Do not copy source or data from PRD into DEV without explicit scope and data-handling authorization.

## Source and verification

- Source category: current `mcp-abap-abap-adt-api` profile registrations and operating guide.
- Adaptation: converted server profiles into a three-instance Skill routing contract.
- Verification: statically checked against the 2026-08-14 local MCP source; live instance mapping remains deployment-specific.
