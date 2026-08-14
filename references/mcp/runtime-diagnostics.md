# Runtime diagnostics

## ST22 dumps

Use `dumps` as the primary ST22 evidence source. It works independently of the optional SM21 service. Capture the dump ID, timestamp and timezone, user, client, transaction, program/include, source line, exception/runtime-error name, and relevant call stack.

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

Start with `healthcheck` only to verify the MCP process and compare its configured host, client, profile, and role with the requested instance. It does not contact SAP. Then use the read-only `adtCoreDiscovery` tool for SAP authentication and ADT reachability. Separate DNS/TLS/network, authentication, SAP client/language, CSRF/session, ADT service discovery, object authorization, SM21 authorization, and response/timeout limits. A successful ADT discovery does not prove object or business authorization.

## Source and verification

- Source category: current MCP dump, SM21, profile, and guardrail documentation.
- Adaptation: read-only operations runbook with explicit evidence levels and downgrade paths.
- Verification: static review; optional SM21 service and live SAP permissions remain system-specific.
