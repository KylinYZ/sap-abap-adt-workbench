# Language and versioning

## Establish the target first

Before proposing syntax, identify the SAP product, ABAP platform/release, language version, package restrictions, and whether ABAP Cloud rules apply. Do not infer support from “modern ABAP” or from the plugin's examples.

Use the newest syntax that improves readability, type safety, or testability and is supported by the target. Prefer clear expressions over nested constructor-expression puzzles.

## General rules

- Use explicit DDIC or local types when inference would hide the contract.
- Use inline `DATA(...)`, `FINAL(...)`, constructor expressions, table expressions, string templates, and host variables only when the target supports them.
- Prefer `FINAL` for values that should not change and `CONSTANTS` for stable constants.
- Avoid new `OCCURS`, header lines, implicit work areas, obsolete procedural scaffolding, and hidden global state.
- Treat feature tables as guidance, not proof. A syntax check in the target system is authoritative.

## Release-sensitive work

When a requested feature is not available, provide a target-compatible form and name the trade-off. Examples include replacing unavailable `FINAL`, host expressions, CTEs, released APIs, or cloud-only libraries with simpler supported constructs.

For ABAP Cloud, use released APIs and permitted language elements. For classic ABAP, do not claim an API is released merely because it exists or is callable.

## Legacy maintenance

Keep changes to stable legacy programs small. Move newly complex logic into testable classes when feasible, while preserving screen, event, and transaction contracts. Do not modernize unrelated code as part of a bug fix.

## Sources and verification

- Local governance: modern syntax, readability, target-system validation, and minimal legacy maintenance.
- Adapted upstream: `sap-skills/plugins/sap-abap/skills/sap-abap/SKILL.md` and `references/cloud-development.md`.
- Validation: syntax and release claims require target-system checks; this reference is intentionally release-agnostic.
