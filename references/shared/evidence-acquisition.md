# Evidence acquisition

Use these rules for every live SAP task. They prevent a successful tool call from being mistaken for complete or version-correct evidence.

## Task context

Resolve the SAP target in this order:

1. the environment, client, or MCP alias explicitly named in the current request;
2. the environment binding already established in the current task;
3. a private local default explicitly supplied by the user;
4. one clarification before the first live SAP call.

State the selected alias, environment, and client once before the first live call. Reuse that binding within the same task. Re-establish it after an environment/client change, a cross-environment comparison, a Skill handoff, an MCP identity mismatch, or before any DEV mutation, debug control, or quality execution.

A private default selects routing only. It never authorizes mutation, changes a profile, overrides an explicit user target, or replaces server policy and native confirmation. Offline analysis does not require an SAP environment.

## Complete source

Tool transport or model-context limits may clip a large source even when the MCP response limit was not reached. Do not call source complete merely because one tool call succeeded.

- Use paged `inspectAbapObject` for large source, starting with `startLine=1` and `maxLines=300`. Reduce to 150 lines when a page still approaches the client output budget.
- Record `sourceHash`, `totalLines`, `startLine`, `returnedLines`, and `hasMore` for every page.
- Set the next `startLine` to the previous `startLine + returnedLines`.
- Accept completion only when every page has the same full-source hash, ranges are contiguous without overlap, accumulated lines equal `totalLines`, and the final page has `hasMore=false`.
- If the hash changes, discard all collected pages and restart. If JSON or tail content is clipped, reduce the page size and reread the affected range.
- Preserve page source bytes in order. A member fragment or incomplete page set is diagnosis evidence only and must never become a complete replacement source or `previewAbapChange` input.

Only `sap-abap-development` owns source reading in the task-focused profiles. Business or operations work that needs source must hand off the environment, client, object, relevant line/member, and evidence gap; it must not switch to a broad profile.

## Schema before data

Before the first `tableContents` or `runQuery` use of each classic table in a task, call `describeClassicTable` or obtain equivalent current-system DDIC evidence.

- Verify every projected, filtered, joined, grouped, or ordered field actually used by the query, plus keys, client dependency, relevant data types, and conversions.
- Do not treat standard-table memory or another SAP release as current-system evidence.
- Reuse verified schema only within the same task, MCP alias, host, client, and table, and only for fields already covered by that evidence.
- Invalidate the evidence after an environment/client/table change, a field error, contradictory metadata, or a query that needs fields or semantics outside the verified set.
- On an unknown-field error, stop. Re-read schema and construct a new bounded query; do not guess a replacement field and retry.

Schema proves current metadata, not the existence or state of a business row. Keep row evidence bounded to the business key, client, time scope, necessary fields, and explicit limit.

## Source and verification

- Source category: current task-profile catalogs and approved MCP paging/schema design.
- Adaptation: one shared protocol for environment binding, source completeness, and version-correct queries.
- Verification: static Skill rules plus MCP workflow/request-limit tests; real client clipping thresholds and SAP-version differences require live read-only acceptance.
