# Open SQL

## Read path

- Select only required fields and rows.
- Push filtering, joining, aggregation, and ordering to the database when semantics permit.
- Use host variables and static SQL supported by the target release.
- Use deterministic `ORDER BY` when “first” has business meaning.
- Use `SELECT SINGLE` only when predicates identify one row; otherwise state the ambiguity.
- Bound diagnosis queries by business keys, client, time, status, and row count.

Choose joins, subqueries, CDS, range conditions, or `FOR ALL ENTRIES` by semantics and measured workload. SQL predicate spelling or order is not itself a performance rule.

## `FOR ALL ENTRIES`

Check that the driving table is not initial. Reduce duplicate driver keys when material. Verify duplicate and client semantics, and compare with join/CDS alternatives on realistic data.

## Nulls and conversions

Make null/coalesce behavior explicit. Keep internal/external conversion boundaries clear, especially for ALPHA-converted business identifiers, dates, timestamps, currency, and units.

## Writes in generated code

ABAP knowledge may include `INSERT`, `UPDATE`, `MODIFY`, and `DELETE`, but the business-data and operations Skills are not authorized to execute them. The development Skill may write source code that performs business DML only when the requested program design requires it; it must still define authorization, validation, LUW, locking, audit, and recovery.

## Diagnosis queries through MCP

`runQuery` and `tableContents.sqlQuery` accept one read-only `SELECT` or `WITH` statement. Keep an explicit limit even when server caps exist. Query absence is scoped evidence, not historical proof.

## Sources and verification

- Local governance: bounded reads, deterministic uniqueness, FAE protection, and measured optimization.
- Adapted upstream: `references/abap-sql.md` query forms and client-handling concepts.
- Validation: syntax, optimizer behavior, data distribution, and authorization require target-system evidence.
