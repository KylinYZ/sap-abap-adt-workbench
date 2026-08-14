# Performance

## First principles

Optimize measured bottlenecks against realistic volume and access patterns. Do not replace clear code based on folklore or syntax preference.

## Database

- Reduce rows and columns early.
- Avoid database or remote calls inside unbounded loops.
- Prefer block operations and database-side joins/aggregates when they preserve semantics.
- Compare JOIN, CDS, subquery, ranges, and FAE with data distribution and execution evidence.
- Treat dynamic SQL as both a performance and injection risk; use static SQL or strict allow-lists.

## Internal tables

Choose by access pattern:

- `STANDARD TABLE` for indexed/append/sequential access;
- `SORTED TABLE` for ordered keys and range access;
- `HASHED TABLE` for high-frequency exact unique-key access.

Use secondary keys only when repeated access justifies memory and update cost. Prefer assigning field symbols/references for in-place changes when it improves clarity. Use `CLEAR` for reuse and `FREE` when immediate memory release matters.

## Measurement

Use ATC/SCI for static risks and SAT, ST05, ST12, SQL Monitor, trace results, and application telemetry for runtime evidence as authorized. Record before/after volume, elapsed time, database time, memory, call count, and execution plan where relevant.

The operations Skill may read existing trace results but does not create or reconfigure traces. The development Skill should not execute ATC, tests, programs, or traces unless the user explicitly requests and the environment/tool boundary permits it.

## Sources and verification

- Local governance: measured optimization, bounded processing, table-type selection, and evidence-based acceptance.
- Adapted upstream: `references/performance.md` database, internal-table, memory, string, call, RAP/CDS, and analysis-tool guidance.
- Validation: performance conclusions remain `UNVERIFIED` until measured on representative target data.
