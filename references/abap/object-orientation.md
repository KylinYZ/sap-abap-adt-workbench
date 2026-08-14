# Object orientation

## Design rules

- Give each class and method one cohesive responsibility.
- Separate validation, persistence, external communication, and UI/protocol adaptation.
- Express stable boundaries with interfaces.
- Inject replaceable dependencies through constructors or factories.
- Keep global mutable state out of business flow.
- Document public classes, interfaces, exceptions, parameters, and important invariants.

Prefer composition over inheritance unless the subtype relationship and extension contract are real. Use visibility to make invalid use difficult. Keep method signatures small, typed, and complete; avoid changing parameters and hidden global inputs.

## Polymorphism and casting

Program to interfaces where callers need substitution. Check dynamic type before downcasts and handle cast failures. Avoid dynamic method/object names derived directly from untrusted input; use an explicit allow-list.

## Events

Use events for decoupled notifications when ordering, handler lifetime, error handling, and transaction effects are understood. Do not use events to hide required synchronous business steps.

## Legacy adapters

For module pools, reports, forms, or function modules, keep the legacy entry point thin and move newly complex, testable business logic behind a class/interface boundary without broad rewrites.

## Sources and verification

- Local governance: responsibility separation, injection, testability, and legacy adapters.
- Adapted upstream: `references/object-orientation.md` class, interface, polymorphism, event, and exception patterns.
- Validation: examples must be adapted to the target language version and existing framework conventions.
