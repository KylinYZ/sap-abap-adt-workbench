# 共享证据获取规则设计

## 1. 背景与问题

Workbench 当前存在两个证据完整性问题：

1. 大型 ABAP 源码单次返回后可能在 MCP 客户端工具通道中被裁切。MCP 服务端默认响应上限为 10 MB，但客户端展示或上下文预算可能约为 50 KB；因此“服务端成功返回”不等于模型实际获得了完整源码。
2. 业务数据 Skill 只在“表结构未知”时要求调用 `describeClassicTable`。模型可能把其他 SAP 版本的常见字段当作已知字段，先调用 `runQuery`，导致如 `VBAK-GBSTD`/`GBSTK` 之类的版本差异错误。

同时，Workbench 按固定 MCP 别名路由 DEV、QAS、PRD。每条消息重复询问环境会造成摩擦，但静默猜测环境可能把只读证据请求发送到错误系统。

## 2. 目标

- 让三个 Workbench Skill 共享同一套证据完整性和环境上下文规则。
- 让 `sap-abap-development` 能对大型源码进行可验证的分段读取，并且不把片段当作完整写入基线。
- 让业务查询在字段验证前不执行 `tableContents` 或 `runQuery`。
- 让同一任务内的环境、客户端和已验证 schema 可安全复用，不要求每条消息重复确认。
- 保持现有 MCP 工具名称、默认返回结构、profile 数量和 QAS/PRD 只读边界不变。

## 3. 非目标

- 不在 MCP 服务端实现任意 SQL 语义解析或字段权限推断。
- 不为 Business/Operations Profile 新增源码读取能力。
- 不把默认环境变成写入授权，也不允许自动跨环境切换。
- 不修改现有安全确认、未知远端结果处理、调试生命周期或业务数据只读边界。

## 4. 设计

### 4.1 共享证据获取规则

新增共享 reference，三个 Skill 在进行 live SAP 调用前与现有 shared contract 一起加载。

#### 源码完整性

- 读取结果可能被客户端输出通道裁切；当源码较大、工具返回 `hasMore`、结果缺少完整 JSON，或用户/工具提示截断时，不得声称已经获得完整源码。
- MCP 支持分页后，Development Skill 使用 `inspectAbapObject` 的 `startLine` 与 `maxLines` 分段读取。默认每页约 300 行，依据响应大小可降至 150 行；不得为了追求单次响应而提高到可能超过客户端预算的大小。
- 每页必须记录 `startLine`、`returnedLines`、`totalLines`、`hasMore` 和完整源码的 `sourceHash`，下一页从 `startLine + returnedLines` 开始。必须检查各页 `sourceHash` 一致、页之间无间隙或重叠，并在 `hasMore=false` 且累计行数等于 `totalLines` 后才标记为完整；分页期间哈希漂移时丢弃已有片段并重新读取。
- 完整写入基线仍必须来自完整 active source。任何未完成分页、尾部缺失、行号不连续或来源不明确的片段，只能用于局部诊断，不能传入 `previewAbapChange` 或作为替换源码。
- `getAbapMemberSource` 只用于聚焦成员阅读，返回片段必须明确标记为 fragment；需要写入时仍需完整源码和哈希。
- Business/Operations Profile 不增加源码读取工具；需要源码时通过 handoff 到 `sap-abap-development`，并携带对象、环境、客户端、行号和证据缺口。

#### Schema-first 查询

- 在当前任务中，任何首次使用的经典表必须先调用 `describeClassicTable`，或取得等价的当前环境 DDIC 证据，再生成 `tableContents` 或 `runQuery`。
- 验证范围必须覆盖实际 SQL 使用的表名、字段名、主键/连接字段、客户端字段、数据类型和必要的转换语义；不能用模型记忆或其他 SAP 版本字段代替当前系统证据。
- 同一任务、同一 MCP 别名、同一 SAP 客户端中，已成功验证且未发生上下文变化的 schema 可以复用。切换环境/客户端/表、字段错误、schema 证据过期或查询语义超出已验证范围时，必须重新验证。
- schema 未验证或查询返回未知字段错误时，停止原查询，不得盲目改字段重试；先读取 DDIC，再用验证后的字段生成新查询。
- 元数据验证只证明当前表结构和字段语义，不证明业务记录存在；查询结果仍需按业务键、客户端、时间窗和显式行数限制解释。

#### 任务级环境绑定

环境选择按以下优先级解析：

1. 用户在当前请求明确指定的环境、客户端或 MCP 别名。
2. 当前对话已确认且未失效的环境绑定。
3. 用户明确提供的私有本地默认规则，仅用于路由。
4. 以上都没有时，在第一次 live SAP 调用前询问一次。

首次调用前用一句话声明绑定的别名、环境和客户端；后续同一任务无需重复询问。以下情况必须重新确认或重新校验：环境/客户端切换、跨环境比较、Skill handoff、MCP `healthcheck` 与绑定不一致、上下文超出当前任务，或任何 DEV 写入/调试/质量执行前的服务器策略复核。

私有默认环境不能改变 MCP profile、不能授权 QAS/PRD 写入或调试、不能替代 native confirmation，也不能在用户明确指定其他环境时覆盖用户指令。

### 4.2 MCP 兼容分页接口

扩展 `inspectAbapObject` 的输入 schema，增加可选字段：

- `startLine`：从 1 开始的正整数行号，默认 1，请求参数上限为 10,000,000；读取源码后若起始行超过 `totalLines` 则返回参数错误；
- `maxLines`：本次最多返回的正整数行数，上限为 1,000。

响应保留现有对象信息、源码和完整源码哈希字段；分页请求额外返回 `totalLines`、`startLine`、`returnedLines` 和 `hasMore`。不传分页字段时保持现有完整读取行为，避免破坏既有调用方和安全写入流程。

服务端每次仍从同一 active/inactive 版本读取并计算完整 source hash；分页只是响应视图，不改变 source baseline。分页参数必须经过现有参数大小和响应大小护栏，非法范围返回参数错误而不是静默修正为危险范围。

### 4.3 评测与验证

新增或扩展评测覆盖：

1. 约 56 KB、尾部包含多个 `FORM` 的 ABAP 源码：必须分页读取到 `hasMore=false`，验证连续行数后才总结完整源码。
2. `VBAK` 查询先调用 `describeClassicTable`，使用当前返回的 `GBSTK` 等字段；禁止先用未验证字段调用 `runQuery`。
3. 同一任务已验证 `VBAK` schema 后复用；切换到另一个客户端或出现字段错误后重新 `describeClassicTable`。
4. 首次请求明确 `sap-prd-business` 后，后续同一任务复用 PRD；用户改为 QAS 时重新绑定并声明，不得静默切换。
5. 未指定环境的新任务在第一次 live SAP 调用前询问；离线代码分析不因缺少环境而阻塞。
6. Development Skill 的完整源码写入流程仍要求完整 active source；任何分页缺口都必须停止在读取/诊断阶段。

验收同时运行现有 MCP 动态 contract validator、Skill 静态规则检查、JSON/eval 格式检查和 `git diff --check`。真实 SAP 只读验证单独记录，不用 fake client 证明字段版本或源码完整性。

## 5. 变更边界

- Workbench：共享 reference、三个 Skill 的加载/工作流文字、评测 prompts 和 assertions。
- MCP：`inspectAbapObject` schema、handler 分页响应及相邻单元测试；不新增 profile 工具，不改变工具计数。
- 文档：更新 setup/工具路由说明，明确“任务级环境绑定”和“schema 证据缓存范围”。
- 不修改 `.env`、真实凭据、环境别名配置或 SAP 数据。

## 6. 风险与缓解

| 风险 | 缓解 |
| --- | --- |
| 模型仍把分页片段当完整源码 | 共享规则要求累计行数、连续性和 `hasMore=false` 三重完成条件；评测覆盖尾部 FORM。 |
| schema 缓存跨系统污染 | 缓存键绑定 MCP 别名、host、client 和表名；任一上下文变化即失效。 |
| 默认环境误导查询 | 默认只做路由；首次调用声明；用户明确环境优先；写入仍由服务器策略和 native confirmation 决定。 |
| MCP 返回契约被破坏 | 分页字段全部可选；无分页参数的旧调用保持原响应语义。 |
| 分页请求数量增加 | 仅大型源码启用；小源码保留一次读取；每页 150–300 行并受并发/响应护栏限制。 |

## 7. 配置约定

私有默认环境文件的具体格式继续沿用 `local-overrides.md`，不把组织内部主机、客户端或凭据写入公开 Skill。
