# Naming, packages, and objects

## Public baseline

Use customer namespaces permitted by the target system, commonly `Z` or `Y`, and names that express business purpose. Organization-specific domain codes and numeric schemes belong in a private override.

Avoid developer names, initials, dates, temporary labels, and meaningless sequences as the primary semantic identity.

## Packages

- Organize packages by stable business capability, not by person.
- Define package interfaces and keep internal implementation private.
- Do not store transportable delivery objects in `$TMP`.
- Keep related objects in a coherent transport or document dependency order.

## Object conventions

Use consistent prefixes that convey object kind where the organization has adopted them, for example classes, interfaces, exception classes, structures, table types, lock objects, messages, and authorization objects. Exact patterns must respect target length limits and private naming policy.

For CDS/RAP, distinguish interface/reuse, consumption, projection, behavior, service definition, and binding roles. Do not overload one large CDS entity for unrelated consumers.

## Program-local names

Use role-oriented names for values, structures, tables, references, constants, and types. Prefix conventions such as `lv_`, `ls_`, `lt_`, `lo_`, and `ty_` are optional project conventions; clarity and consistency matter more than ritual.

## Creation boundary

The MCP safe creation workflow currently supports programs, function modules in existing groups, and a new function group paired with its first function module. It does not generalize to every named object described here.

## Sources and verification

- Local governance: package ownership, transportability, semantic naming, and object-role distinctions.
- Adapted upstream: object examples from the ABAP Skill where compatible.
- Validation: no private naming table is packaged; load a reviewed private override for exact conventions.
