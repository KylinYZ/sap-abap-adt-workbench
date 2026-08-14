# Evidence and handoff

## Evidence levels

| Level | Meaning |
| --- | --- |
| `CONFIRMED` | Direct tool evidence or a closed chain of mutually consistent evidence proves the fact. |
| `CORRELATED` | Time, user, program, transaction, instance, or business key aligns, but causality is not proven. |
| `INFERRED` | A plausible conclusion derived from source, control flow, or data relationships. |
| `UNVERIFIED` | Required permissions, service, runtime state, or evidence are missing. |

Do not mark a conclusion `CONFIRMED` from an empty query, similar text, a single timestamp match, or generic domain knowledge.

## Evidence record

For each important fact, retain:

- source tool and selected instance;
- client and timezone;
- exact time window;
- object/table/log identifier and filters;
- relevant result or bounded summary;
- evidence level;
- limitations and alternative explanations.

Separate “observed” from “interpreted.” Preserve the exact dump ID, program/include/line, transaction, user, business key, and request/task/batch ID when available.

## Cross-Skill handoff

```yaml
source_skill:
target_skill:
system: sap-dev | sap-qas | sap-prd
client:
timezone:
time_window:
user:
transaction:
program:
abap_object:
operation_plan_id:
operation_kind:
transport:
dump_id:
business_keys: []
evidence: []
conclusions: []
evidence_level: CONFIRMED | CORRELATED | INFERRED | UNVERIFIED
excluded_causes: []
unverified_items: []
recommended_next_checks: []
```

Reuse evidence already collected by another Skill. Repeat a call only when the environment, time window, version, authorization, or object state changed, or when the earlier evidence is insufficient for the new question.

## Final report

Distinguish:

1. facts confirmed from SAP;
2. code/data/system hypotheses;
3. actions performed;
4. actions proposed but not performed;
5. automated validation;
6. real SAP validation still required.

For DDIC/package/RAP operations, preserve the preview target, transport, affected-object summary, operation plan ID, status (`APPLIED`, `PARTIAL_SUCCESS`, `FAILED`, or `UNKNOWN_OUTCOME`), read-only verification, and whether recovery is supported. Do not include full RAP content or text-element payloads in a public handoff.

## Source and verification

- Source category: plugin design and generalized incident-analysis practice.
- Adaptation: one evidence vocabulary shared by all three Skills.
- Verification: static consistency review against the Skill routing and MCP uncertainty model.
