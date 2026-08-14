# Authorization and security

## Authorization design

- Model authorization by business action, organizational scope, and data sensitivity.
- Separate display, create, change, delete, release, and reprocess where the business requires it.
- Check at the entry point and again at the service/action boundary; hiding a button is not enforcement.
- Keep `AUTHORITY-CHECK`, SU24/PFCG proposals, CDS DCL, and RAP global/instance authorization aligned.
- Record enough internal detail to diagnose a denial without leaking sensitive authorization structure externally.

Technical users for jobs, HTTP, RFC, or integration should have least privilege and a named operational owner. Avoid shared high-privilege dialog accounts.

## Secure coding

- Validate dynamic object names, fields, method names, and query fragments against allow-lists.
- Use logical files/paths and directory allow-lists for file access.
- Avoid operating-system command execution; if unavoidable, require security review and argument allow-lists.
- Store credentials in approved secure stores or destinations, never source code, URLs, plain custom tables, examples, or logs.
- Minimize sensitive data reads, exports, and retention; mask logs and enforce access to diagnostic tooling.

## MCP boundary

MCP credentials belong in private process configuration, not the plugin. Tool availability does not replace SAP authorization. Debug target-user allow-lists and source host/client/namespace allow-lists are additional controls, not substitutes for SAP roles.

## Sources and verification

- Local governance: action-layer checks, least privilege, dynamic-input controls, credential handling, and log minimization.
- Adapted upstream: `references/authorization.md` AUTHORITY-CHECK, ACTVT, CDS DCL, and RAP authorization concepts.
- Validation: authorization objects, fields, activities, DCL, and SU24 behavior require target-system evidence.
