# Testing, ATC, and release

## ABAP Unit

Cover core rules, validation, calculations, state transitions, conversions, idempotency, cursor behavior, authorization failures, concurrency conflicts, and exception mapping. Include success, boundary, empty, duplicate, and failure paths.

Isolate database, clock, user, external system, and logging dependencies behind interfaces, test doubles, SQL/CDS test environments, or test seams when appropriate. Prefer deterministic fixtures and assertions with actionable messages.

Declare risk level and duration honestly. Tests that modify shared state, require external systems, or run long must not be presented as harmless unit tests.

## ATC and static checks

Run the target organization's approved variant. New high-priority findings should be zero before release. A legacy baseline may document existing findings, but the current change should not add equivalent debt. Time-bound exemptions need a rule, object, reason, risk, owner, and expiry.

## Review

Review business correctness, API contract, authorization, SQL, LUW, locks, exceptions, messages, logging, sensitive data, tests, performance evidence, and operability. Keep the change focused; do not hide unrelated modernization inside a bug fix.

## Transport and release

Record business purpose and dependency order. Verify syntax/activation, tests, ATC, authorization, service binding, job/config dependencies, monitoring, rollback or forward-fix plan, and data-repair safety before release.

The Skills do not release transports. QAS/PRD source stays read-only. The development Skill may prepare source in DEV through the safe workflow, but release remains an external governed action.

## Tool-execution boundary

The development Skill knows how to design ABAP Unit and ATC-compliant code, but it should not run units, ATC, programs, or traces by default. Execute only on explicit request, with an authorized tool/profile and a clear impact statement.

## Sources and verification

- Local governance: coverage areas, ATC gates, review, transport dependencies, and release readiness.
- Adapted upstream: `references/unit-testing.md` structure, fixtures, assertions, test doubles, seams, SQL/CDS/RAP environments, and run concepts.
- Validation: test/ATC execution and release readiness remain system-specific and must be reported separately.
