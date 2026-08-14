# DDIC, CDS, and data modeling

## DDIC semantics

- Use domains and data elements to express reusable technical and business meaning.
- Give amount and quantity fields currency/unit references.
- Design stable, minimal keys around true uniqueness.
- Use UTC-capable timestamps for stored instants and convert at presentation boundaries.
- Define state values, lifecycle, retention, audit, and deletion behavior.

For client-dependent data, include `MANDT` according to target-system rules and preserve client isolation. Cross-client design requires explicit semantics, authorization, transport, and operations review.

## Table and index design

Select field types from business meaning, not display formatting. Do not remove leading zeros from values such as accounts or postal codes merely because they look numeric. Add indexes only for measured high-value access paths and record their write/storage cost.

## CDS modeling

- Prefer view entities where supported.
- Separate reusable semantic/interface layers from consumption/projection layers.
- Declare accurate associations and cardinalities.
- Add currency, unit, text, time, value-help, and authorization semantics.
- Expose only necessary stable fields; do not treat CDS as `SELECT *` with annotations.
- Verify DCL and privileged-access behavior in the actual consumer context.

## Diagnosis workflow

Before querying an unfamiliar table, inspect its DDIC definition, keys, client dependency, field types, conversion exits, and related objects. This prevents joining formatted external values to internal keys or misreading a field's scope.

## Sources and verification

- Local governance: client handling, table semantics, indexing, audit, and CDS layering.
- Adapted upstream: `references/abap-dictionary.md` plus relevant CDS concepts from the upstream Skill.
- Validation: DDIC metadata in the selected SAP client is authoritative.
