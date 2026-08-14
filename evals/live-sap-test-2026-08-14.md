# Live SAP test system run — 2026-08-14

> Historical evidence: this run used the preceding 93/79/79 tool catalogs before the MCP `0.3.0` embedded-client expansion. Keep it as evidence for source/debug workflows, not as proof of the current 114/94/94 catalog. See [the current read-only acceptance](live-sap-readonly-0.3.0-2026-08-14.md).

## Scope

This run used one explicitly authorized SAP test system behind the three configured MCP instances. The instances tested policy separation rather than three physical SAP landscapes. No credentials, host, user, source body, business row values, or dump payloads are retained in this artifact.

The run covered live read-only diagnosis, one reversible source change, one object creation, and the safe debugger preparation path. QAS and PRD remained read-only throughout.

## Result summary

| Area | Result | Direct evidence |
| --- | --- | --- |
| Instance routing | Passed | `sap-dev` exposed 93 tools; `sap-qas` and `sap-prd` exposed 79 each. QAS/PRD exposed no source mutation or debug control facade. |
| Connectivity | Passed | All profiles/roles matched configuration and all three ADT core discovery calls succeeded. |
| Development read | Passed | Exact program inspection, complete-source hash, active structure, and QAS read-only inspection succeeded. |
| Existing-source change | Passed | Preview, native confirmation, write, post-write syntax, unlock, activation, and source verification succeeded. The test comment was later removed and verified `EXACT`. |
| Object creation | Passed | `PROGRAM ZMCP_FLOW_260814` completed create, source write, syntax, unlock, activation, and reread verification. |
| Business-data diagnosis | Passed with gap | Table discovery, object structure, bounded `tableContents`, and a one-row `SELECT` succeeded. `ddicElement` did not return classic table fields. |
| Operations diagnosis | Passed with gap | ST22 feed, SM21, runtime correlation, inactive objects, and revisions were readable. Dump filtering and response bounding need improvement. |
| Debug breakpoint | Passed | SAP returned one concrete line breakpoint; cleanup deletion also succeeded. |
| Listener → Attach → control | Blocked | SAP GUI execution did not yield an ADT `Debuggee`; listener apply returned `undefined` as `completed`, leaving no safe Attach target. |
| Cleanup | Passed | Test listener and breakpoint were deleted through confirmed safe plans; the pre-existing test program was restored. |

## Confirmed findings

1. The profile boundary is effective at tool registration: QAS and PRD cannot call source-write or debug-control facade tools.
2. The safe source workflow works end to end on the test system, including native confirmation, activation, reread comparison, and unlock verification.
3. Safe object creation works end to end for a program. `ZMCP_FLOW_260814` remains intentionally available as a reusable test asset because the safe facade does not expose object deletion.
4. Read-only table and freestyle query operations work with explicit row limits and necessary fields.
5. SM21 is deployed and authorized on this system. An empty bounded window is distinguishable from service or permission failure.
6. A safe breakpoint plan reaches SAP and returns a concrete breakpoint identifier.

## Gaps and defects

### Debug listener result

`CREATE_LISTENER` maps to a long-running ADT listener request. Running the report from SAP GUI did not create an external ADT debuggee payload. The lower-level client returned `undefined`; the safe workflow summarized this as `completed` and marked the plan `APPLIED`. That state is too optimistic because no `debuggeeId` exists for Attach.

Client cancellation also left one listener plan temporarily in `APPLYING` while the underlying long poll continued. The current status contract cannot recover a listener's Debuggee payload after the original apply response is lost.

Required follow-up before claiming real safe-debug support:

- document and provide a reproducible external-session trigger; SAP GUI `SE38/SA38` execution is not sufficient for this test;
- reject an empty listener result as `NO_DEBUGGEE` instead of `APPLIED`;
- propagate cancellation/timeout into `UNKNOWN` recovery and release the execution gate;
- retain a sanitized listener result or recoverable `debuggeeId` in status;
- rerun Attach, authorization, stack/variables, one Step, one Continue, stack navigation, variable change, jump, terminate, revoke, and cleanup against a dedicated external debuggee.

### ST22 response control

The unfiltered dump feed returned 66 entries and about 835 KB. A free-text query for the test program failed with an SAP conversion error. The Skill should not depend on undocumented free-text syntax, and the MCP needs an explicit bounded/time-aware dump contract before broad incident use.

### Classic DDIC fields

`ddicElement` calls the DDL element-info endpoint and returned no fields for classic table `T000`. The business-data Skill can currently discover classic fields from data preview metadata, but that is weaker than a dedicated DDIC field-definition tool.

## Cleanup state

- Removed the temporary listener through `DELETE_LISTENER` safe preview/apply.
- Removed the temporary line breakpoint through `DELETE_BREAKPOINT` safe preview/apply.
- Restored `ZMCP_CREATE_TEST` to its pre-test source and verified `EXACT` plus successful unlock.
- Retained `ZMCP_FLOW_260814` as the dedicated reusable test program.

## Verification boundary

Not verified because no external ADT debuggee was available: Attach, debug authorization, stack and variable reads after Attach, Step, Continue, run-to-line, stack navigation, jump-to-line, terminate-debuggee, variable modification, and authorization revoke.

The machine-readable result is in `live-sap-test-2026-08-14.json`.
