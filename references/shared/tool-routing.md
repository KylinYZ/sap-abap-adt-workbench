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

- Start with `inspectAbapObject`, object search/structure elements, type hierarchy, enhancements, references, source, and `dumps`.
- Add DDIC, bounded data reads, SM21, or existing debugger state only when they answer a concrete hypothesis.
- Modify source only through the seven safe source/object tools.
- Modify DDIC/text, migrate packages, or generate/publish RAP only through the three controlled preview/apply pairs.
- Control debugging only through the eight safe debug tools.
- Use `atcDocumentation` to interpret a named finding; do not default to ATC runs, exemptions, program execution, ABAP Unit runs, trace creation, transport release, or raw writes.

### Business data

- Use `tableContents` for a known table and key.
- Use `runQuery` for bounded joins, aggregates, or cross-table validation.
- Read DDIC properties/text and object structure before data when field meaning, client dependency, conversion exits, labels, or relationship keys are uncertain.
- Use RAP availability/validation/preview only to clarify the data model or expected generated artifacts; never generate or publish.
- Read source or dumps only to explain how the data is created or transformed.

### Operations

- Start with local-only `healthcheck` identity, then `adtCoreDiscovery` for SAP/ADT reachability; add `dumps`, `sm21Read`, inactive objects, transports, revisions, ATC documentation, enhancements, RAP availability/validation/preview, and read-only status tools only for a named hypothesis.
- Use `analyzeRuntimeErrors` only when both SM21 and dump access work; treat its text correlation conservatively.
- Read existing trace/debug state; do not create traces or control a debug session.

## Availability is not authorization

`development` contains guarded mutations and many read-only tools. `diagnostic-readonly` contains read-only tools. DEV `legacy-full` contains raw low-level mutation tools. QAS/PRD/unknown roles are server-filtered to local/read-only across every profile. A listed tool may still be inappropriate for the current Skill, environment, user request, or evidence need.

## Source and verification

- Source category: current MCP profile registration and approved plugin design.
- Adaptation: routes user outcomes to the smallest useful tool family.
- Verification: tool names and profile counts checked against the 2026-08-14 MCP source and usage guide.
