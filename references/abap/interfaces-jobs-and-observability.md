# Interfaces, jobs, and observability

## Interfaces

Prefer a released standard API when it meets the need. Choose RAP/OData for framework-native transactional services and a custom REST contract only when the external integration boundary requires it.

Define:

- stable resource and version semantics;
- authentication and authorization;
- field naming, encoding, dates/times, amounts/currencies, quantities/units, and conversion exits;
- HTTP status and error envelope;
- request/correlation ID and idempotency key;
- transaction, timeout, retry, and partial-success behavior;
- OpenAPI or equivalent contract and ownership.

Do not expose program/class/function names, clients, internal paths, message variables, SQL, or stack traces in the external contract.

## Idempotency and retry

Scope idempotency by interface, caller, and key; bind it to a normalized request hash and store processing/result state. Same key plus different content is a conflict.

Only one layer should own automatic retry. Retry a write only after idempotency is proven. Timeout does not prove SAP failure and must lead to status lookup before another attempt.

## Background jobs

- Record scope, watermark/cursor, batch ID, start/end, owner, variant, schedule timezone, and final state.
- Set maximum records, duration, or batch count per run.
- Make restart and duplicate handling explicit.
- Define concurrency by business scope rather than one global lock.
- Stop automatic retries at a finite limit and enter an actionable manual state.

Use stable unique ordering and opaque cursors for changing datasets. Advance a cursor only after the corresponding batch commits.

## Logs and audit

Log timestamp, client, interface/job, direction, execution user, request/task/batch ID, business keys, outcome, duration, and safe error summary. Keep detailed exceptions internally. For large or sensitive payloads, record structure, counts, size, hashes, and selected identifiers instead of the full body.

Logging that must survive business rollback requires an explicitly validated persistence design. Define retention, archive/cleanup, capacity monitoring, access control, and operational ownership.

## Sources and verification

- Local governance: interface contracts, idempotency, bounded jobs, timeout/retry ownership, and observability.
- Adapted upstream: general ABAP and LUW concepts; no project-specific REST envelope or internal exception is copied.
- Validation: framework, API, network, and logging behavior require integration and runtime tests.
