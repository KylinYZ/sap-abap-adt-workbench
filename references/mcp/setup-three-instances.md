# Task-focused SAP instance setup

The plugin targets three SAP environments, but an MCP process has one fixed `SAP_MCP_TOOL_PROFILE`. To preserve task-focused catalogs, configure seven process aliases:

| Skill | DEV | QAS | PRD |
| --- | --- | --- | --- |
| Development | `sap-dev` / `development-workbench` | handoff only | handoff only |
| Business data | `sap-dev-business` / `business-readonly` | `sap-qas-business` / `business-readonly` | `sap-prd-business` / `business-readonly` |
| Operations | `sap-dev-ops` / `operations-readonly` | `sap-qas-ops` / `operations-readonly` | `sap-prd-ops` / `operations-readonly` |

Do not reuse one process and try to change its profile during a Skill run. The catalog is selected at process startup, and hidden tools remain rejected by dispatch.

The plugin does not ship `.mcp.json` because executable paths and credentials are installation-specific. Set a distinct absolute `SAP_MCP_ENV_FILE` for each process. That variable selects the dotenv file before loading, so do not define it inside the selected file.

## Runtime baseline

MCP `0.4.0` is published on npm as `@kylinyz/mcp-abap-abap-adt-api`. For normal runtime, pin the published version:

```powershell
npx -y @kylinyz/mcp-abap-abap-adt-api@0.4.0
```

For local development or contract validation, build the reviewed source and validate the resulting `dist/index.js`:

```powershell
Set-Location D:\path\to\mcp-abap-abap-adt-api
npm install
npm run check:adt-imports
npm test -- --runInBand
npm run build
node D:\path\to\sap-abap-adt-workbench\scripts\validate-mcp-contract.mjs .
```

Stop if the pinned npm version, `package.json`, `server.json`, built server metadata, or Workbench validation does not match `0.4.0`.

## Environment files

Use placeholders and keep real credentials outside version control. Create one file per alias, even when aliases for the same SAP environment use the same credential source.

```dotenv
# sap-dev.env: governed development, debug control, and quality checks.
SAP_URL=https://dev.example.invalid:44300
SAP_USER=DEV_USER
SAP_PASSWORD=SECRET_FROM_LOCAL_STORE
SAP_CLIENT=100
SAP_LANGUAGE=EN
SAP_MCP_TOOL_PROFILE=development-workbench
SAP_MCP_SYSTEM_ROLE=DEV
SAP_MCP_ALLOWED_HOSTS=dev.example.invalid
SAP_MCP_ALLOWED_CLIENTS=100
SAP_MCP_ALLOWED_NAMESPACES=Z,Y
SAP_MCP_ALLOWED_DEBUG_USERS=DEV_USER
SAP_MCP_AUDIT_PATH=D:\sap-mcp-audit\dev
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

For each business alias, use the target environment's URL, credential, client, role, and allow-lists with:

```dotenv
SAP_MCP_TOOL_PROFILE=business-readonly
SAP_MCP_SYSTEM_ROLE=DEV_OR_QAS_OR_PRD
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

For each operations alias, use the same target-specific fields with:

```dotenv
SAP_MCP_TOOL_PROFILE=operations-readonly
SAP_MCP_SYSTEM_ROLE=DEV_OR_QAS_OR_PRD
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

Never configure a QAS/PRD role as `DEV`. Missing and unknown roles are also server-filtered to local/read-only operations.

## Codex TOML pattern

For the published package, point each alias at `npx.cmd` with the pinned scoped package. Keep a distinct environment file per alias:

```toml
[mcp_servers.sap-dev]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\npx.cmd'
args = ['-y', '@kylinyz/mcp-abap-abap-adt-api@0.4.0']

[mcp_servers.sap-dev.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-dev.env'
```

Repeat the block for all seven aliases. The source-built equivalent is:

```toml
[mcp_servers.sap-dev]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['D:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-dev.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-dev.env'

[mcp_servers.sap-prd-business]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['D:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-prd-business.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-prd-business.env'

[mcp_servers.sap-prd-ops]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['D:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-prd-ops.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-prd-ops.env'
```

Repeat the business and operations blocks for DEV and QAS. The omitted blocks differ only in alias and environment-file path.

## Generic JSONC pattern

This is documentation JSONC, not a directly executable plugin file.

```jsonc
{
  "mcpServers": {
    "sap-dev": {
      "command": "C:\\path\\to\\npx.cmd",
      "args": ["-y", "@kylinyz/mcp-abap-abap-adt-api@0.4.0"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-dev.env" }
    },
    "sap-qas-business": {
      "command": "C:\\path\\to\\npx.cmd",
      "args": ["-y", "@kylinyz/mcp-abap-abap-adt-api@0.4.0"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-qas-business.env" }
    },
    "sap-qas-ops": {
      "command": "C:\\path\\to\\npx.cmd",
      "args": ["-y", "@kylinyz/mcp-abap-abap-adt-api@0.4.0"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-qas-ops.env" }
    }
  }
}
```

## Preflight

1. Pin npm runtime to `@kylinyz/mcp-abap-abap-adt-api@0.4.0`, or build the reviewed source and use an absolute `dist/index.js` path.
2. Restart the MCP client after package version, source, build, environment, manifest, or client configuration changes.
3. Run the dynamic Workbench validator. It starts 35 isolated runtime sessions and checks schemas, annotations, operation classes, role filtering, and direct dispatch rejection.
4. Call `healthcheck` and compare configured host, client, profile, and role. This is local process identity only.
5. Call `inspectSapSystem` to collect independent ADT discovery, feed, and object-type capability evidence. Partial success is valid evidence; do not infer a system release when SAP did not return one.
6. Treat unavailable DDIC, ST22, SM21, ATC, ABAP Unit, or RAP endpoints as target-system evidence, not proof that execution succeeded.

Configuration and fake-runtime validation do not prove live SAP permissions, endpoint support, ATC/ABAP Unit execution, or writes.
