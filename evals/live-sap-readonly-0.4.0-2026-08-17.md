# MCP 0.4.0 live SAP read-only acceptance — 2026-08-17

## Scope

The acceptance runner started fresh source-built MCP processes against the existing DEV, QAS, and PRD configurations. It called only `inspectSapSystem`, bounded `readRuntimeDumps`, `describeClassicTable`, and `getAbapMemberSource`, and inspected the corresponding runtime catalogs.

No business rows, dump text, or ABAP source were saved. No mutation tool, ATC, ABAP Unit, debug control, trace creation, transport release, or SAP write was called.

## Results

| Environment | Runtime catalogs | System inspection | Bounded ST22 | Classic table schema | Member source |
| --- | --- | --- | --- | --- | --- |
| DEV | `operations-readonly=40`, `business-readonly=17`, `development-workbench=81` | Passed | Passed; 0 summaries in the one-hour window | `T000`, 17 columns, no row values | `RFC_SYSTEM_INFO`, 1 fragment; source omitted |
| QAS | `operations-readonly=40`, `business-readonly=17`, `diagnostic-readonly=98` | Passed | Passed; 0 summaries in the one-hour window | `T000`, 17 columns, no row values | `RFC_SYSTEM_INFO`, 1 fragment; source omitted |
| PRD | `operations-readonly=40`, `business-readonly=17`, `diagnostic-readonly=98` | Passed | Passed; 0 summaries in the one-hour window | `T000`, 17 columns, no row values | `RFC_SYSTEM_INFO`, 1 fragment; source omitted |

QAS and PRD catalogs exposed zero tools marked `mutating tenant`. The identical recorded member-source hash across the three environments is evidence only for the selected standard function module at the acceptance time; it is not a general system-version comparison.

## Evidence boundary

- The machine-readable evidence is `live-sap-readonly-0.4.0-2026-08-17.json`.
- An empty bounded ST22 window proves the bounded query completed; it does not prove that the systems had no dumps outside that one-hour window.
- `inspectSapSystem` confirmed at least one remote ADT capability per environment. Configured identity remains separate from remote capability evidence.
- Real ATC, ABAP Unit, SAP mutation, and debug-control behavior remain intentionally unexecuted.
