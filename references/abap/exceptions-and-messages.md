# Exceptions and messages

## Exception design

- Use class-based exceptions for technical and business failure contracts.
- Choose checked versus unchecked categories deliberately; do not weaken a contract merely to reduce declarations.
- Catch only when the layer can handle, enrich, translate, or safely log the failure.
- Preserve the original exception through `previous` when converting layers.
- Never leave an empty `CATCH` or silently convert every error to `sy-subrc = 0`.

Use `CLEANUP` only for cleanup during stack unwinding; do not treat it as a general `FINALLY` substitute without understanding its semantics. Use resumable exceptions and `RETRY` sparingly and only with a clear recovery state.

## Messages

Use message classes or a typed message object for user-facing, translatable business messages. External interfaces should return a stable, safe message and correlation ID, while internal logs retain exception class, message ID/number/variables, program context, and chain.

Do not expose SQL, source paths, internal program names, call stacks, credentials, or sensitive field values to an external caller.

## Runtime errors and ST22

Treat a dump as a runtime fact, not automatically the root cause. Trace the exception/runtime error, stack, active source line, inputs, and preceding system/business evidence. Use `RAISE SHORTDUMP` only when continuing would violate an invariant and the operational consequence is intentional.

## Sources and verification

- Local governance: error classification, safe external messages, internal observability, and exception chaining.
- Adapted upstream: `references/exceptions.md` class hierarchy, TRY/CATCH, chaining, T100, runtime-error, and RAP message concepts.
- Validation: actual exception hierarchy and language features require target-release checks.
