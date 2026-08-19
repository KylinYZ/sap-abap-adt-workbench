# Safe source and object workflow

Use this workflow only on `sap-dev` with profile `development-workbench` and role `DEV`. QAS/PRD may inspect source through their business or operations aliases but never preview or apply a mutation.

## Modify an existing object

1. Call `inspectAbapObject` for `PROGRAM`, `INCLUDE`, `CLASS`, or `FUNCTION_MODULE`.
2. Treat the complete returned source as the editing baseline; do not construct a patch from a partial excerpt.
3. Produce the complete target source and call `previewAbapChange` with the existing unreleased transport.
4. Review object identity, transport, syntax results, and the complete Markdown diff.
5. Call `applyAbapChange` to open the server's native confirmation. Do not ask for an extra chat confirmation.
6. After application, require `APPLIED`, a successful source-verification stage, an allowed `sourceMatchType`, and successful unlock.
7. Use `getAbapChangeStatus` for stage, rollback, and verification details.

The apply workflow rereads the source for drift, locks, writes, rechecks syntax, unlocks, activates, and rereads the active source. Exact content or line-ending normalization may pass. A function module may additionally pass the narrowly defined signature-separator normalization. Any other character difference fails verification and enters recovery.

`getObjectSource` may read an exact SAP-returned ADT source URL for focused development diagnosis, including function-group includes. It never replaces `inspectAbapObject` as the complete, identity-checked write baseline.

## Create supported objects

Use `previewAbapObjectCreation`, `applyAbapObjectCreation`, and `getAbapObjectCreationStatus` for:

- one `PROGRAM`;
- one `FUNCTION_MODULE` in an existing function group;
- one new `FUNCTION_GROUP` immediately followed by its first `FUNCTION_MODULE`.

Do not request a standalone empty function group. SAP owns the function-pool includes. For a function module, place importing, exporting, changing, tables, and exception parameters in the complete `FUNCTION ... .` source signature; there is no separate structured parameter-array generator.

Creation is not transactional. Compensation removes only objects whose ownership the plan proved. If creation or compensation is uncertain, stop and inspect objects, inactive versions, locks, and transport contents before any new attempt.

## Confirmation and uncertainty

This plugin requires native `elicitation.form` confirmation and assumes `SAP_MCP_ALLOW_TEXT_CONFIRMATION=false`. When native form confirmation is unavailable, stop after preview and report that apply is unsupported. Do not use the server's optional text fallback from a plugin workflow.

Timeout, connection loss, `ROLLBACK_FAILED`, `UNLOCK_FAILED`, or `COMPENSATION_FAILED` requires read-only inspection. Never replay a write merely because the client did not receive a success response.

## Source and verification

- Source category: current MCP safe source/object handlers and usage guide.
- Adaptation: condensed server behavior into the development Skill's operational sequence.
- Verification: safe source state machines have automated coverage and partial real DEV evidence; environment-specific objects, transports, and authorizations remain unverified here.
