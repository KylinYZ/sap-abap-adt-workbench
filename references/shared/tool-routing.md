# Tool routing

## Start with the outcome

| User's final question | Primary Skill | Primary evidence |
| --- | --- | --- |
| What should the ABAP code do, why does it fail, or how should it be changed? | Development | Source, object structure, references, syntax, dump context |
| Why is a business record missing, duplicated, or in the wrong state? | Business data | DDIC, bounded table queries, related source when needed |
| Why is the system/runtime unhealthy, and which owner domain is responsible? | Operations | Local identity, ADT discovery, ST22, SM21, transports, inactive objects, existing trace/debug state; lock/session/job hypotheses require named indirect evidence |

A transaction code does not determine ownership. ST22 may begin in operations and end in development; a background-job symptom may end in business data or source logic.

## Preferred tool families

### Development

- Use `sap-dev` with `development-workbench`. Start with `inspectAbapObject`, object search/structure elements, type hierarchy, enhancements, references, and source. Page large `inspectAbapObject` results and verify stable hash plus complete line coverage. Use `getObjectSource` only with an exact SAP-returned ADT source URL and `getAbapMemberSource` for focused reading; complete `inspectAbapObject` source remains the write baseline.
- Add DDIC, bounded data reads, SM21, or existing debugger state only when they answer a concrete hypothesis.
- Modify source only through the seven safe source/object tools.
- Modify DDIC/text, migrate packages, or generate/publish RAP only through the three controlled preview/apply pairs.
- Control debugging only through the eight safe debug tools.
- Use `previewQualityCheck`/`runQualityCheck` only after an explicit DEV request for ATC or ABAP Unit, with native confirmation and no uncertain replay. Do not request exemptions, run programs, create traces, release transports, or use raw writes.

### Business data

- Use the selected `sap-*-business` instance with `business-readonly`.
- Use `describeClassicTable` or equivalent current-system DDIC evidence before the task first queries each classic table; verify every field the query will use.
- Use `tableContents` for a known table and key.
- Use `runQuery` for bounded joins, aggregates, or cross-table validation.
- Read DDIC properties/text and object structure before data when field meaning, client dependency, conversion exits, labels, or relationship keys are uncertain.
- Use RAP availability/validation/preview only to clarify the data model or expected generated artifacts; never generate or publish.
- Read source or dumps only to explain how the data is created or transformed.

### Operations

- Use the selected `sap-*-ops` instance with `operations-readonly`.
- Start with local-only `healthcheck`, then `inspectSapSystem` for independent SAP capability evidence; add bounded `readRuntimeDumps`, `sm21Read`, inactive objects, transports, revisions, ATC documentation, enhancements, RAP availability/validation/preview, and read-only status tools only for a named hypothesis.
- Use `analyzeRuntimeErrors` only when both SM21 and dump access work; treat its text correlation conservatively.
- Read existing trace/debug state; do not create traces or control a debug session.

## Availability is not authorization

`development-workbench` contains governed DEV operations and focused reads. `business-readonly` and `operations-readonly` are explicit task catalogs. Broad `development` and `diagnostic-readonly` remain compatibility profiles; DEV `legacy-full` contains raw low-level mutation tools. QAS/PRD/missing/unknown roles are server-filtered to local/read-only across every profile. A listed tool may still be inappropriate for the current Skill, environment, user request, or evidence need.

## Source and verification

- Source category: current MCP profile registration and approved plugin design.
- Adaptation: routes user outcomes to the smallest useful tool family.
- Verification: real built runtime catalogs, schemas, metadata, role boundaries, counts, and UTF-8 bytes checked on 2026-08-17.
