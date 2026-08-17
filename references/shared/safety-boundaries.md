# Safety boundaries

## Phase-one permissions

| Activity | DEV | QAS | PRD |
| --- | --- | --- | --- |
| Read source, DDIC, data, dumps, logs, and existing debug state | Allowed when scoped | Allowed when scoped | Allowed when scoped |
| Modify source or create supported ABAP objects | Safe workflow only | Forbidden | Forbidden |
| Modify DDIC/text, migrate package, generate or publish RAP | Controlled advanced workflow only | Forbidden | Forbidden |
| Create/delete listeners, set/delete breakpoints, Attach, save debug settings | Safe debug facade with explicit user instruction and native confirmation | Forbidden | Forbidden |
| Step, Continue, run to line, or switch stack frame | One explicit command per call within valid DEV authorization | Forbidden | Forbidden |
| Jump line, terminate debuggee, modify variable | Separate DEV plan and native confirmation for each action | Forbidden | Forbidden |
| Run ATC or ABAP Unit | `development-workbench` quality plan and one native confirmation | Forbidden | Forbidden |
| Modify business data, release transports, change configuration, create traces | Forbidden | Forbidden | Forbidden |

Business-data diagnosis and operations diagnosis remain read-only in every environment. They may propose a repair or runbook but never execute it.

## Read-only query guardrails

- Use one bounded `SELECT` or `WITH` statement only.
- Select necessary fields, include discriminating predicates, and set an explicit row limit.
- Resolve every classic table and query field through current-environment DDIC before its first use in the task. Reuse only within the same task/alias/host/client/table and invalidate on context change or field errors.
- Treat an empty result as “no rows under this query and context,” not proof that the record never existed.
- Do not retrieve secrets, unnecessary personal data, or full large payloads. Prefer counts, hashes, identifiers, and narrow projections.

## Mutation guardrails

- A chat confirmation never replaces the server's native confirmation.
- Apply only the immutable plan returned by the preview step.
- Re-preview after source, DDIC, package, RAP, transport, Attach context, stack frame, or variable drift.
- Never retry a mutating call when timeout or connection loss makes the remote result uncertain. Perform read-only recovery checks first.
- Do not use raw `legacy-full` mutation tools as a workaround.
- For advanced operations, submit only `operationPlanId` to apply and require the single native form confirmation; text confirmation fallback is not allowed.
- Do not auto-reverse package migration, delete partial RAP generation, or unpublish a service after uncertainty.
- Do not replay ATC or ABAP Unit after `UNKNOWN_OUTCOME`; read plan status and target evidence only.

## Sensitive data

Do not put passwords, cookies, CSRF tokens, lock handles, full variable values, private source, or business payloads in logs, handoffs, screenshots, or public artifacts. Preserve only the minimum evidence needed to reproduce the diagnosis.

## Source and verification

- Source category: current MCP safety policies plus generalized ABAP governance.
- Adaptation: merged server-enforced rules with Skill-level user-intent and evidence controls.
- Verification: static rule review; no real QAS/PRD control operations were performed.
