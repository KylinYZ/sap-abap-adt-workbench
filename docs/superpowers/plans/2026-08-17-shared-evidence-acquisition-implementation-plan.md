# 共享证据获取规则实施计划

## 1. 实施目标

在不新增 MCP 工具、不改变 profile 工具数量、不扩大 QAS/PRD 能力面的前提下：

- 为 `inspectAbapObject` 增加兼容的可选源码分页；
- 为三个 Workbench Skill 增加共享证据获取规则；
- 强制业务查询在首次使用表字段前取得当前环境的 DDIC/schema 证据；
- 让环境和已验证 schema 在同一任务内安全复用，并在上下文变化时失效；
- 用定向自动化测试和 Skill 评测锁定行为。

## 2. MCP 实施步骤

目标仓库：`D:\MyDev\SAP\mcp-abap-abap-adt-api`

### 2.1 扩展分页输入与响应

修改 `src/safe/AbapChangeWorkflow.ts`：

1. 为 `inspect` 增加可选 `startLine`、`maxLines` 输入。
2. 每次从 SAP 读取完整源码，按统一换行规则计算完整 `sourceHash` 和 `totalLines`。
3. 未传分页参数时保持当前 `status/object/source/sourceHash/totalLines` 响应语义。
4. 传入分页参数时只切片响应中的 `source`，并返回 `startLine`、`returnedLines`、`hasMore`；`sourceHash` 始终代表完整源码。
5. 对非正整数、`maxLines > 1000`、`startLine > 10,000,000`，以及读取源码后 `startLine > totalLines` 的请求返回明确参数错误，不静默纠正。

修改 `src/handlers/SafeAbapHandlers.ts`：

1. 为 `inspectAbapObject` schema 增加可选 `startLine`、`maxLines`，说明默认完整读取和大型源码分页用途。
2. 保留 `objectType`、`objectName` 必填字段与现有安全元数据。
3. 将分页参数原样传给 workflow，不把非法类型转换为可接受值。

修改 `src/lib/requestLimits.ts`：

1. 将 `inspectAbapObject` 纳入严格字段白名单。
2. 在 SAP 调用前验证 `startLine` 和 `maxLines` 为正整数；`maxLines` 上限为 1000。
3. 保留全局请求字节与响应字节护栏。

### 2.2 MCP 自动化测试

修改 `src/__tests__/AbapChangeWorkflow.test.ts`：

- 锁定无分页参数时的原返回行为；
- 验证首、中、尾页的行切片、`returnedLines` 和 `hasMore`；
- 验证各页返回同一完整 `sourceHash`；
- 验证 CRLF/LF 源码不会造成行号偏移；
- 验证非法分页值和越界行为。

修改 `src/__tests__/SafeAbapHandlers.test.ts`：

- 验证工具 schema 含可选分页字段且工具数量不变；
- 验证 handler 将分页参数传给 workflow；
- 验证默认调用仍只需要对象类型和名称。

修改 `src/__tests__/requestLimits.test.ts`：

- 验证未知字段、零值、负数、小数、字符串和超过 1000 行的请求在 dispatch 前拒绝；
- 验证合法分页参数保留。

根据动态 catalog 实测结果更新涉及 schema UTF-8 字节预算的断言或文档；工具名称集合与计数必须保持不变。

## 3. Workbench 实施步骤

目标仓库：`D:\MyDev\SAP\sap-abap-adt-workbench`

### 3.1 新增共享规则

新增 `references/shared/evidence-acquisition.md`，包含三个可执行协议：

1. **源码分页协议**：默认每页 300 行；检查 `sourceHash`、连续行号、累计行数和 `hasMore=false`；哈希漂移时丢弃分页结果；不完整片段不能作为写入基线。
2. **Schema-first 协议**：首次查询每个经典表前调用 `describeClassicTable` 或取得等价当前环境 DDIC 证据；验证实际 SQL 使用的字段、键、客户端字段和必要类型语义。
3. **任务级上下文协议**：按“当前显式指令 → 当前任务绑定 → 私有默认 → 首次询问”选择环境；默认只决定路由；切换环境/客户端、handoff、身份不匹配或写入前重新确认。

在以下三个文件的 shared contract 加载列表中加入该 reference：

- `skills/sap-abap-development/SKILL.md`
- `skills/sap-business-data-diagnosis/SKILL.md`
- `skills/sap-system-operations-diagnosis/SKILL.md`

### 3.2 调整各 Skill 工作流

修改 Development Skill：

- 大源码使用分页 `inspectAbapObject`；完整写入前验证所有页面哈希和行覆盖；成员片段仍不是写入基线。
- Business/Operations 需要源码时保留环境、客户端和对象信息 handoff，不切换到 broad profile。
- 离线设计不因环境缺失而阻塞；首次 live SAP 调用才建立环境绑定。

修改 Business Data Skill：

- 将“schema unknown”改为“当前任务首次使用该经典表时必须验证 schema”。
- 允许在同一 MCP 别名、host、client、table 范围内复用已验证字段。
- 查询字段错误后先使 schema 证据失效并重新验证，不盲目猜字段重试。

修改 Operations Skill：

- 复用任务级环境绑定；跨环境、handoff 或身份不匹配时重新声明。
- 不增加 Business 查询或源码读取能力；需要相关证据时结构化 handoff。

同步更新：

- `references/shared/environment-routing.md`
- `references/shared/tool-routing.md`
- `references/shared/safety-boundaries.md`
- `references/shared/local-overrides.md`
- `references/mcp/profile-capabilities.md`
- `README.md`

### 3.3 Skill 评测

扩展 `skills/sap-abap-development/evals/evals.json`：

- 大源码尾部 FORM 场景必须分页至完整；
- 分页期间 hash 漂移必须重新读取；
- 不完整源码不能进入 preview/apply。

扩展 `skills/sap-business-data-diagnosis/evals/evals.json`：

- `VBAK-GBSTD/GBSTK` 场景必须先验证当前 schema；
- 同任务同环境允许复用 schema；
- 切换客户端或字段错误后必须重新验证。

扩展跨 Skill 路由评测：

- 首次明确 PRD 后在同任务复用；
- 用户切换 QAS 时重新绑定；
- 新任务无环境且即将 live 调用时询问一次；
- 私有默认只做路由，不授权 mutation。

## 4. 验证顺序

### 4.1 MCP 定向验证

```powershell
npm test -- --runInBand src/__tests__/AbapChangeWorkflow.test.ts src/__tests__/SafeAbapHandlers.test.ts src/__tests__/requestLimits.test.ts
npm run check:adt-imports
npm run build
```

### 4.2 MCP 全量验证

```powershell
npm test -- --runInBand
git diff --check
```

### 4.3 Workbench 静态与动态验证

```powershell
node scripts/validate-mcp-contract.mjs
node scripts/generate-static-eval-review.mjs
git diff --check
```

另外使用 JSON 解析检查三个 Skill eval 文件和跨 Skill eval 文件。若动态 catalog schema 字节发生变化，只更新实测字节基线，不修改工具数量或放宽角色边界。

### 4.4 未在本地自动化中证明的事项

- Codex/其他 MCP 客户端真实工具输出裁切阈值；
- 真实 SAP 大源码分页期间的网络和权限行为；
- 不同 SAP 版本中具体 DDIC 字段差异；
- 同事机器上的 MCP 配置和客户端环境绑定体验。

这些项目需要单独的真实 SAP 只读验收记录，不能由 fake client 或静态评测代替。

## 5. 提交边界

- MCP 与 Workbench 分别形成聚焦变更；不混入 `.env`、凭据、审计日志、评测模型输出或分发 `.tgz`。
- 未经用户明确授权不执行 `git commit`、不创建分支、不发布 npm 包。
