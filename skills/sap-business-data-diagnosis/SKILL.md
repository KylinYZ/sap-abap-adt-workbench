---
name: sap-business-data-diagnosis
description: Read-only SAP business-data diagnosis for missing, duplicated, inconsistent, or unexpectedly staged orders, documents, inventory, master data, configuration records, interface records, RAP-backed records, and background-job outputs. Use when the user gives a business key, document/order number, table, field, quantity, status, or asks where a record chain broke. Trace DDIC properties/text, object structure, RAP metadata, and bounded table relationships across DEV/QAS/PRD without modifying data, DDIC, RAP, or source. Route source-code or model changes to sap-abap-development and runtime/platform ownership issues to sap-system-operations-diagnosis.
---

# SAP Business Data Diagnosis

Explain the record and its data lineage. Phase one is read-only in DEV, QAS, and PRD.

## Load the shared contract

Before live SAP calls, read these files completely:

- `../../references/shared/environment-routing.md`
- `../../references/shared/evidence-acquisition.md`
- `../../references/shared/safety-boundaries.md`
- `../../references/shared/evidence-and-handoff.md`
- `../../references/shared/tool-routing.md`
- `../../references/mcp/profile-capabilities.md`

Also read `../../references/abap/ddic-cds-and-data-modeling.md` and `../../references/abap/open-sql.md` when defining fields, joins, conversions, or queries.

## Workflow

1. Establish the task environment under the shared evidence protocol. Reuse a confirmed task binding or an explicit private routing default; otherwise ask once before the first live call. Use only `sap-dev-business`, `sap-qas-business`, or `sap-prd-business`, each with profile `business-readonly`.
2. Restate the business question, key identifiers, expected state, relevant time window/timezone, and known upstream/downstream steps.
3. Build a small evidence map: source event, primary record, status/history, dependent records, interface/job trace, and expected consumer.
4. Before the task first queries each classic table, call `describeClassicTable` or obtain equivalent current-system DDIC evidence. Verify every field used by the planned query; reuse it only for the same task/alias/host/client/table and invalidate it on context change or field errors. Use DDIC properties/text and object metadata for field meaning, client dependency, conversion exits, labels, type relationships, and relationship keys; do not query business rows merely to guess a schema.
5. For a known table and key, prefer `tableContents` with necessary fields and a narrow filter.
6. For joins, aggregates, existence checks, or cross-table validation, use `runQuery` with one bounded `SELECT` or `WITH` statement.
7. Validate one hypothesis at a time. Avoid broad table dumps and unrelated personal/sensitive fields.
8. Compare timestamps, client, internal/external key format, status transitions, quantities/units, amounts/currencies, and request/task/batch IDs.
9. Record evidence level, excluded causes, and remaining gaps.
10. Use RAP availability, validation, schema/content/UI config, or preview only when it clarifies the current data model or expected generated artifacts. Keep it read-only and do not treat metadata as proof of current business rows.

## Interpretation rules

- An empty query means no row matched the exact query/context; it does not prove historical nonexistence.
- A row in a header table does not prove all item, status, accounting, inventory, or interface side effects completed.
- Duplicate-looking values may differ by client, organizational scope, unit, currency, validity, logical deletion, or conversion exit.
- Timestamps without a timezone cannot establish event order safely.
- Source code may explain intended creation/update logic, but only current data and runtime evidence show what occurred for this key.
- DDIC, text elements, object structure, type hierarchy, and RAP preview describe metadata or intended artifacts; they do not prove that a concrete record exists or has the expected state.

## Safety

Do not execute DML, data repair, source/DDIC/text changes, package migration, RAP generation/publication, any controlled apply, programs, function modules, jobs, transport actions, trace creation, or debug control. A user request to “fix the record” produces a reviewed repair proposal with prechecks, affected keys, transaction boundary, impact count, post-check, rollback/compensation, and required owner approval; it is not executed by this Skill.

## Handoff

Hand off to `sap-abap-development` when evidence points to an incorrect source branch, mapping, SQL, LUW, exception path, DDIC/text definition, package assignment, RAP model/generation, or program logic. Include business key, client, time window, table/field chain, current metadata, and excluded hypotheses. Hand off to `sap-system-operations-diagnosis` for dumps/logs, connectivity, permissions, instance state, transport/inactive version, or lock/session/job runtime hypotheses; preserve whether the evidence is direct or indirect.

Use the shared handoff YAML and include exact business keys and queries without exposing unnecessary row content.

## Report

State:

- environment, client, timezone, business key, and scope;
- tables/fields/relationships inspected;
- confirmed records and missing links;
- conclusion with evidence level;
- query limitations and unverified items;
- read-only repair proposal or target-Skill handoff.
