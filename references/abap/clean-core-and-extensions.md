# Clean core and extensions

## Selection order

1. Standard configuration or business-rule framework.
2. Released API, released CDS, stable BAdI, or published extension point.
3. RAP/service extension or side-by-side extension when it matches the business boundary.
4. Classic user exit, classic BAdI, or implicit enhancement when no safer public extension exists.
5. Direct standard modification only as a documented last resort.

Do not copy a standard implementation merely because its source is readable. Readability is not a release contract.

## Decision record

Record the business objective, volume, consistency boundary, evaluated standard capabilities, unavailable reasons, upgrade dependency, monitoring/recovery owner, and exit path. The decision should explain why the chosen extension is the smallest stable contract.

## Standard modification exception

A standard modification requires explicit impact review, upgrade/SPAU-SPDD handling, regression scope, rollback or forward-fix plan, and long-term ownership. Keep only the active implementation in source; use versioning and transports for history.

## Cloud readiness

Cloud readiness is a package/language/API contract, not a syntax aesthetic. Verify released objects in the target system and use ATC or the platform's readiness checks. Do not replace mature classic logic with RAP or cloud APIs solely for fashion.

## Sources and verification

- Local governance: clean-core selection and exception governance, generalized to remove project approval identities.
- Adapted upstream: `references/cloud-development.md` released-API and cloud-readiness concepts.
- Validation: actual release contracts and extension availability require target-system and current SAP documentation evidence.
