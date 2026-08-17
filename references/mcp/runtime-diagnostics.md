# Runtime diagnostics

## ST22 dumps

Use `readRuntimeDumps` as the primary ST22 evidence source. Require an offset-aware `from`/`to` window and a bounded `limit`; never fall back to unbounded `dumps`. It works independently of the optional SM21 service.

The bounded result provides dump ID, author, categories, bounded text/type, available published/updated timestamps, feed counts, and truncation state. Transaction, program/include, source line, exception class, and call stack require another evidence source; do not claim them merely because ST22 normally contains them.

For code-root-cause work, hand the evidence to the development Skill. For environment or ownership triage, keep it in operations until evidence points to source logic or business data.

## SM21 system log

`sm21Read` uses the current ADT HTTP session and requires the separately deployed SAP-side SICF handler plus `S_ADMI_FCD=SM21`. Query with an ISO 8601 time containing an offset, a narrow window, and only relevant filters.

If it fails, distinguish:

- service not deployed or inactive;
- missing authorization;
- invalid time window or timezone conversion;
- HTTP/ADT communication failure;
- valid query with no matching rows.

Do not report all failures as “SM21 unavailable.” Continue with dumps and other read-only evidence.

## Runtime correlation

Use `analyzeRuntimeErrors` only when both dump and SM21 access are usable. Its matches are textual/time correlations, not proof of causality. Independently compare time, client, instance, user, transaction, program, message ID, and sequence of events.

## Existing debug and trace state

Operations diagnosis may read listeners, stack, variables, child variables, existing trace results, ATC metadata, inactive objects, revisions, and transports. It must not create a trace, change trace parameters, create/control a debug session, release a transport, activate source, or modify configuration.

## Connectivity and authorization

Start with `healthcheck` only to verify the MCP process and compare its configured host, client, profile, and role with the requested instance. It does not contact SAP. Then use `inspectSapSystem`, which probes ADT discovery, feeds, and object types independently and may return partial success. Separate DNS/TLS/network, authentication, SAP client/language, CSRF/session, ADT service discovery, object authorization, SM21 authorization, and response/timeout limits. A confirmed capability does not prove object or business authorization.

## Source and verification

- Source category: current MCP dump, SM21, profile, and guardrail documentation.
- Adaptation: read-only operations runbook with explicit evidence levels and downgrade paths.
- Verification: static review; optional SM21 service and live SAP permissions remain system-specific.
