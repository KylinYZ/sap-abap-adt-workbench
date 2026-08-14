# Three-instance setup

The plugin does not ship `.mcp.json` because executable paths and credentials are installation-specific. Configure three independent server processes and set a distinct absolute `SAP_MCP_ENV_FILE` in each process environment. The variable selects the dotenv file before it is loaded, so do not define it inside the selected file.

Use the reviewed MCP source baseline. Version `0.3.0` is source-built and not assumed to be available from npm or the MCP Registry:

```powershell
git clone https://github.com/KylinYZ/mcp-abap-adt.git
Set-Location mcp-abap-adt
git rev-parse HEAD
npm install
npm test -- --runInBand
npm run build
```

The reviewed commit is `f7717fa7ec4dcf25610bedf87926ebdad3b98dd4`, whose `package.json` version is `0.3.0`. Stop if the checkout does not contain the reviewed `0.3.0` contract; after a public `v0.3.0` tag exists, prefer that tag and rerun the plugin contract validator rather than trusting the tag name alone.

## Environment templates

Use placeholders and keep real credentials out of version control.

```dotenv
# DEV: guarded source/object, DDIC/package/RAP, and controlled debug are available.
SAP_URL=https://dev.example.invalid:44300
SAP_USER=DEV_USER
SAP_PASSWORD=SECRET_FROM_LOCAL_STORE
SAP_CLIENT=100
SAP_LANGUAGE=EN
SAP_MCP_TOOL_PROFILE=development
SAP_MCP_SYSTEM_ROLE=DEV
SAP_MCP_ALLOWED_HOSTS=dev.example.invalid
SAP_MCP_ALLOWED_CLIENTS=100
SAP_MCP_ALLOWED_NAMESPACES=Z,Y
SAP_MCP_ALLOWED_DEBUG_USERS=DEV_USER,SECOND_DEV_USER
SAP_MCP_DEBUG_AUTH_TTL_SECONDS=900
SAP_MCP_AUDIT_PATH=D:\sap-mcp-audit\dev
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

```dotenv
# QAS: source, data, logs, and existing debugger state are read-only.
SAP_URL=https://qas.example.invalid:44300
SAP_USER=QAS_READ_USER
SAP_PASSWORD=SECRET_FROM_LOCAL_STORE
SAP_CLIENT=200
SAP_LANGUAGE=EN
SAP_MCP_TOOL_PROFILE=diagnostic-readonly
SAP_MCP_SYSTEM_ROLE=QAS
SAP_MCP_ALLOWED_HOSTS=qas.example.invalid
SAP_MCP_ALLOWED_CLIENTS=200
SAP_MCP_ALLOWED_NAMESPACES=Z,Y
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

```dotenv
# PRD: source, data, logs, and existing debugger state are read-only.
SAP_URL=https://prd.example.invalid:44300
SAP_USER=PRD_READ_USER
SAP_PASSWORD=SECRET_FROM_LOCAL_STORE
SAP_CLIENT=300
SAP_LANGUAGE=EN
SAP_MCP_TOOL_PROFILE=diagnostic-readonly
SAP_MCP_SYSTEM_ROLE=PRD
SAP_MCP_ALLOWED_HOSTS=prd.example.invalid
SAP_MCP_ALLOWED_CLIENTS=300
SAP_MCP_ALLOWED_NAMESPACES=Z,Y
SAP_MCP_ALLOW_TEXT_CONFIRMATION=false
SAP_MCP_MAX_CONCURRENT_TOOLS=1
```

`SAP_MCP_ALLOWED_DEBUG_USERS` accepts multiple comma-separated users. When omitted in DEV, only `SAP_USER` is allowed. Never configure it in QAS or PRD as a way to enable control; those roles remain blocked server-side.

## Codex TOML template

```toml
# Each process selects one explicit environment file; changing only the working directory is insufficient.
[mcp_servers.sap-dev]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['C:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-dev.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-dev.env'

[mcp_servers.sap-qas]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['C:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-qas.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-qas.env'

[mcp_servers.sap-prd]
enabled = true
startup_timeout_sec = 120
command = 'C:\path\to\node.exe'
args = ['C:\path\to\mcp-abap-abap-adt-api\dist\index.js']

[mcp_servers.sap-prd.env]
SAP_MCP_ENV_FILE = 'D:\sap-mcp-config\sap-prd.env'
```

## Generic JSONC template

This is JSONC for documentation, not a directly executable plugin file.

```jsonc
{
  "mcpServers": {
    "sap-dev": {
      "command": "C:\\path\\to\\node.exe",
      "args": ["C:\\path\\to\\mcp-abap-abap-adt-api\\dist\\index.js"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-dev.env" }
    },
    "sap-qas": {
      "command": "C:\\path\\to\\node.exe",
      "args": ["C:\\path\\to\\mcp-abap-abap-adt-api\\dist\\index.js"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-qas.env" }
    },
    "sap-prd": {
      "command": "C:\\path\\to\\node.exe",
      "args": ["C:\\path\\to\\mcp-abap-abap-adt-api\\dist\\index.js"],
      "env": { "SAP_MCP_ENV_FILE": "D:\\sap-mcp-config\\sap-prd.env" }
    }
  }
}
```

## Preflight

1. Build the MCP locally and use the absolute `dist/index.js` path.
2. Restart the MCP client after source, build, `.env`, or client configuration changes.
3. Check DEV source-baseline counts: `safe=7`, `development=114`, `diagnostic-readonly=94`, `legacy-full=157`.
4. Confirm DEV `development` exposes safe debug and six controlled advanced tools; QAS/PRD must expose only local/read-only tools regardless of profile.
5. Call `healthcheck` and compare its configured host, client, profile, and role with the requested instance. This checks only the local process configuration.
6. Call the read-only `adtCoreDiscovery` tool to verify SAP authentication and ADT reachability before any other SAP work.
7. Treat unavailable DDIC, package, ATC, or RAP endpoints as a target-system compatibility result, not proof that MCP behavior succeeded.

The configuration template is not evidence that connectivity, permissions, or real SAP operations work.
