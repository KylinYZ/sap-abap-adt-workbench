# Locks, SAP LUW, and concurrency

## Business locks

- Lock the smallest true business-conflict boundary.
- Include client and discriminating business keys.
- Define wait behavior and handle foreign lock, system failure, and timeout distinctly.
- Align lock lifetime with `_SCOPE`, update task, commit, rollback, and actual business ownership.
- Guarantee cleanup on error paths; long jobs need expiry/heartbeat and stale-state recovery.

Do not mechanically dequeue immediately after every update. Determine whether SAP/update-task lifecycle already owns release.

## SAP LUW

One business operation should validate first, then commit once. Roll back on failure. Do not hide `COMMIT WORK`, `ROLLBACK WORK`, or `BAPI_TRANSACTION_COMMIT` inside a reusable low-level method.

If independent batches must commit separately, treat each as its own idempotent transaction with recorded status and restart position. “One batch” is the explicit execution cap, not permission to drain the backlog.

## External effects

SAP LUW does not make HTTP, RFC, file, messaging, or another system atomic. Model cross-system work with idempotency, state machines, outbox/inbox, compensation, or manual recovery. Record irreversible boundaries rather than claiming rollback safety.

## RAP and update processing

Respect the framework's transactional phases, saver contract, and restrictions. Do not insert manual commits into framework-controlled transactional flow.

## Sources and verification

- Local governance: lock granularity, one-commit boundary, batch semantics, and cross-system consistency.
- Adapted upstream: `references/sap-luw.md` commit/rollback, update task, controlled LUW, transactional phases, and lock concepts.
- Validation: BAPI/framework commit behavior must be inspected for each concrete API.
