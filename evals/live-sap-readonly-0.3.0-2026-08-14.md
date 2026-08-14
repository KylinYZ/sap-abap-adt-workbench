# MCP 0.3.0 live SAP read-only acceptance — 2026-08-14

## Scope

This run started fresh child processes from the reviewed MCP `0.3.0` source at commit `f7717fa7ec4dcf25610bedf87926ebdad3b98dd4` against the explicitly authorized test system. It retained no credentials, host, user, source body, table row values, or dump payloads. No SAP mutation was requested or executed.

## Results

| Area | Result | Direct evidence |
| --- | --- | --- |
| Static contract | Passed | 145 embedded client callables, 21 added raw tools, 91 approved read-only raw tools, 6 raw advanced writes, 6 controlled advanced tools, and source profile counts `7/114/94/157`. |
| Fresh DEV process | Passed | Exposed 114 tools, all added read tools and controlled advanced tools, and no raw advanced mutation tools. |
| Fresh QAS/PRD processes | Passed | Exposed 94 tools each, included all added read tools, and exposed no mutation tools. |
| New read surface | Passed with compatibility result | `objectEnhancements` succeeded for the dedicated test program under DEV, QAS, and PRD roles. `rapGenIsAvailable` returned `false`; RAP generation is unavailable on this target. |
| Existing read-only smoke | Passed | Nine checks passed for argument limits, defaults, SAP lookahead rows, source cache hit/LRU eviction, response byte limiting, and queue behavior. |
| Active Codex instances | Not current | The running session still exposed the previous 93/79/79 catalogs. Its discovery and `objectTypes` calls returned HTTP 400. App process restart and pickup of the rebuilt MCP remain unverified. |
| Advanced mutations | Not run | DDIC, package, RAP, source, and debug writes require fresh operation-specific authorization. |

## Interpretation

The current source build and its real read paths are validated on the test system. The target does not provide RAP generation, which is an environment compatibility result rather than an MCP failure. The active Codex tool processes must be restarted before using this run as evidence that the app has picked up MCP `0.3.0` or plugin `0.2.0`.
