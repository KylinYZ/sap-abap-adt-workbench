# Environment routing

## Fixed instance contract

The MCP process selects its profile at startup. The Workbench therefore exposes
seven fixed aliases over three SAP environments; a Skill must not switch a
profile, host, client, or process after startup.

| Alias | Environment | Required profile | Required role | Capability boundary |
| --- | --- | --- | --- | --- |
| `sap-dev` | DEV | `development-workbench` | `DEV` | Development, controlled quality checks, and safe debug workflows |
| `sap-dev-business` | DEV | `business-readonly` | `DEV` | Bounded business-data diagnosis only |
| `sap-dev-ops` | DEV | `operations-readonly` | `DEV` | Runtime/platform diagnosis only |
| `sap-qas-business` | QAS | `business-readonly` | `QAS` | Bounded business-data diagnosis only |
| `sap-qas-ops` | QAS | `operations-readonly` | `QAS` | Runtime/platform diagnosis only |
| `sap-prd-business` | PRD | `business-readonly` | `PRD` | Bounded business-data diagnosis only |
| `sap-prd-ops` | PRD | `operations-readonly` | `PRD` | Runtime/platform diagnosis only |

Treat each alias as a separate process with its own host, client,
credentials, `.env`, and audit path. Broad compatibility profiles
(`development`, `diagnostic-readonly`, and `legacy-full`) are not routing
targets for the Workbench Skills.

## Selection workflow

1. Prefer the environment/client/alias explicit in the current request.
2. Otherwise reuse the environment binding already confirmed in the current task.
3. Otherwise use an explicit private local default for routing only; if none exists, ask once before the first live SAP call.
4. State the selected instance and client before the first call, then reuse them until the task context changes.
5. Inspect the available tool names before relying on a capability and stop if profile or role does not match the table above.
6. Re-establish the binding after an environment/client switch, cross-environment comparison, Skill handoff, MCP identity mismatch, or before a DEV controlled action.
7. Never silently fall back to another alias, a broad profile, or `legacy-full`.

If `sap-dev` lacks the facade required by the task, continue only with the
appropriate read-only alias and report the configuration gap. Development
questions that require QAS/PRD evidence must be collected through the business
or operations alias and handed off to `sap-abap-development`; do not move the
development Skill to another profile. If QAS or PRD exposes any mutation or
debug control, treat it as a dangerous configuration error and do not call
those tools. Directly naming a hidden raw tool is never a routing workaround.

## Cross-environment comparisons

Use the same read-only question and comparable object/data identifiers across environments. Record client, timezone, version, active/inactive source state, and selection window so a difference is not mistaken for a defect. Do not copy source or data from PRD into DEV without explicit scope and data-handling authorization.

## Source and verification

- Source category: current `mcp-abap-abap-adt-api` profile registrations and operating guide.
- Adaptation: converted server profiles into a seven-alias Skill routing contract.
- Verification: dynamic runtime validation on 2026-08-17 checked the real `dist/index.js` catalog, annotations, role filtering, and direct-dispatch rejection. Live SAP calls remain deployment-specific.
