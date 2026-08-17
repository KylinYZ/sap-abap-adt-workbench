# Safe DEV debug workflow

Only `sap-dev` may control debugging. It must use profile `development-workbench`, role `DEV`, an allowed host/client, a writable audit path, and a target user in `SAP_MCP_ALLOWED_DEBUG_USERS`. The allow-list accepts multiple comma-separated SAP users; when absent, only the current `SAP_USER` is allowed.

## Prepare and Attach

1. Identify the exact target user and debuggee. Do not Attach to a merely similar session.
2. Use `previewDebugOperation` for `CREATE_LISTENER`, `DELETE_LISTENER`, `SET_BREAKPOINTS`, `DELETE_BREAKPOINT`, `ATTACH`, or `SAVE_SETTINGS`.
3. Review host, client, target user, debuggee, operation summary, and risk.
4. Use `applyDebugOperation`; safe debug accepts native form elicitation only.
5. After Attach, call `authorizeDebugSession` for that target user and debuggee.

Listener, breakpoint, Attach, and settings plans receive one confirmation per immutable plan. Saving settings accepts only the server's six boolean fields; never pass arbitrary setting strings.

## Advance one action at a time

Within a valid authorization, `executeDebugCommand` accepts exactly one of:

- `stepInto`
- `stepOver`
- `stepReturn`
- `stepContinue`
- `stepRunToLine`
- `goToStack`

Each call must correspond to a fresh, explicit user instruction. Do not construct arrays, loops, autonomous stepping, or repeated Continue calls. The server rereads the stack after each action; inspect it before proposing the next step.

## High-risk actions

- `JUMP_TO_LINE` changes control flow and requires a separate preview and native confirmation every time.
- `TERMINATE_DEBUGGEE` may interrupt a transaction and requires a separate preview and native confirmation every time.
- Variable changes use `previewDebugVariableChange` and `applyDebugVariableChange`; each change gets a separate native confirmation.
- Variable apply rereads the stack frame and original value. Any drift, missing variable, or read-only value rejects the mutation.

Do not put full variable values in reports or audit summaries. Use the hashes and byte summaries returned by the safe facade.

## Authorization lifetime and cleanup

Authorization is Attach-bound and defaults to 15 minutes. It expires after timeout, MCP restart, re-Attach, debuggee change, termination, or `revokeDebugSession`.

At the end:

1. revoke the authorization;
2. preview and confirm deletion of temporary breakpoints/listeners;
3. read back the state;
4. report any residual listener, breakpoint, debuggee, or unknown result.

## Unknown remote result

If a control call times out or disconnects, treat the result as `UNKNOWN`. Use `getDebugOperationStatus` and read-only listener/stack inspection. Never replay the same control action automatically.

## Verification boundary

The eight safe debug tools have fake-ADT unit/state-machine coverage. Real SAP DEV listener, breakpoint, Attach, Step, Continue, stack navigation, jump, terminate, and variable-change success are not established by this plugin and require a separately authorized test session.
