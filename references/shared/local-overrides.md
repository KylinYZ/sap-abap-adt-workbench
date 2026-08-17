# Private local overrides

Keep organization-specific rules outside this public plugin. A private override may define:

- approved hosts, clients, namespaces, packages, and transports;
- preferred read-only Business or Operations routing aliases and clients when the user wants a local default;
- business-domain and object naming conventions;
- sensitive tables and fields that require additional approval;
- support ownership, escalation paths, maintenance windows, and retention periods;
- release-specific restrictions and validated workarounds.

## Loading rule

When a user identifies a private rule file, read it after the public Skill and before SAP calls. Apply priorities in this order:

1. current SAP evidence and server-enforced safety;
2. explicit user instruction within authorized scope;
3. private project rules;
4. public plugin guidance.

A private override may narrow permissions but must not enable QAS/PRD source writes, QAS/PRD debug control, business-data mutation, operations mutation, confirmation bypass, or automatic retry of uncertain writes.

A preferred environment is a routing default only. The current request overrides it, it must be stated before the first live call, and it cannot select a broad profile or authorize any controlled action.

Do not place credentials, secrets, full business payloads, or production data in an override file.

## Source and verification

- Source category: public/private separation required by the plugin design.
- Adaptation: defines a stable extension point without packaging internal policy.
- Verification: static policy review only; each private override requires its own owner and review process.
