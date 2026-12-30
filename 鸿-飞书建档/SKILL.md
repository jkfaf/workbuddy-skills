---
name: 鸿-飞书建档
description: "【鸿-飞书建档】在飞书知识库「承办案件整理」下新建案件子文档（含三版块模板：粉色标题+编号列表），创建飞书任务清单（含固定程序/法院程序两个分组及10个固定任务），在代理案件智能表格中新增记录，并在汇总页面正文对应月份下插入案件链接。后续写材料时追加到子文档第三版块。当用户说'鸿-飞书建档'、'飞书建档'、'上传到飞书'、'发到飞书知识库'或接新案子需要将报告写入飞书时触发。"
agent_created: true
allowed-tools: Read, Write, Bash
display_name: "鸿-飞书建档（案件档案创建）"
---

# 鸿-飞书建档 (h-feishu-case-archive)

## 概述

本 skill 覆盖两个场景：

**场景 A — 建档**：接新案子时，在飞书知识库创建标准化的案件文档结构，包含三版块模板（粉色标题+编号列表）、任务清单（含固定分组和固定任务）、智能表格登记。

**场景 B — 添加材料**：后续为已有案件撰写材料或收集实务参考时，追加到案件文档的对应版块下。分两种子场景：

- **B1 — 撰写材料**（代理词、起诉状等）：追加到「三、相关撰写文件」版块，用 markdown 格式 `### N. 材料名称`
- **B2 — 外部实务参考**（微信公众号文章、法律检索结果等）：新建粉色标题版块，用 XML 格式 `<ol><li>` 编号列表，每项含链接+来源+一句话摘要，**禁止粘贴全文**

## 飞书资源坐标

### 知识库 (Wiki)

| 层级 | 名称 | 标识 |
|------|------|------|
| 空间 | 工作流与办案经历 | space-id: `7613257413335976905` |
| 根节点 | 李鸿律师办案库 | node-token: `VJHwwprHgiiDwwkP0MJclUvhnlh` |
| 案件汇总节点 | 承办案件整理 | node-token: `IbeBwcXowiopknkBnk2cxgPjnCg`，doc-id: `BDfsdAKUroKX16xHMXdcIhVGn3c` |

「承办案件整理」文档正文按 **年份（h1）→ 月份（h2）** 组织，每个月份下用有序列表 `<ol><li>` 引用案件子文档。

### 代理案件智能表格 (Bitable)

| 属性 | 值 |
|------|------|
| 链接 | https://my.feishu.cn/base/BgFNbpxfDa0W2rsR74Xcti24nkg?table=tblaMJen2VwSJoZ2&view=vewC2zdkKG |
| base-token | `BgFNbpxfDa0W2rsR74Xcti24nkg` |
| table-id | `tblaMJen2VwSJoZ2` |

关键字段：

| 字段名 | field-id | 类型 | 说明 |
|--------|----------|------|------|
| 委托人 | `fldJU4zFMW` | text | 粘贴案件子文档链接 |
| 接案日期 | `fldSOf7UOd` | datetime | 格式 `2026-07-21 00:00:00` |
| 相对方 | `fldCSru93K` | text | 对方当事人 |
| 案由 | `fldURMBH0X` | text | 如"排除妨害纠纷" |
| 案件类型 | `fldFSwgOoy` | select | 民/刑/执/顾/破/劳/非诉（**不支持"行政"**） |
| 代理阶段 | `fldcjx9987` | select | 一审/二审/再审/劳动仲裁/侦查/审判起诉/仲裁/执行相关/非诉/全包 |
| 签约方式 | `fldyBGgGdO` | select | 授薪指派/自我案源/他人介绍/人情案 |

### 固定人员

| 属性 | 值 |
|------|------|
| 李鸿 open_id | `ou_fece70039553755a4c2a1c4cd86bf87e` |

### 任务 (Task)

通过 `lark-cli task` 系列命令创建任务清单、分组和任务。
- 任务清单 URL 格式：`https://applink.feishu.cn/client/todo/task_list?guid=<guid>`
- 任务 URL 格式：`https://applink.feishu.cn/client/todo/detail?guid=<guid>`

## 环境准备

所有 lark-cli 命令前加环境变量前缀以避免输出干扰：

```bash
export LARK_CLI="LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 lark-cli"
```

执行前验证认证：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 lark-cli auth status --json --verify
```

如未认证，提示用户连接飞书连接器。

---

## 场景 A：建档（完整工作流）

### 第一步：确认案件信息

从用户输入中获取（缺失项询问用户或留空）：

| 信息 | 说明 | 示例 |
|------|------|------|
| 日期 | 默认取当天，可指定 | 2026-07-21 |
| 案件名称 | `主体 + 纠纷类型` | 三鑫公司排除妨害纠纷 |
| 委托人 | 客户名称 | 三鑫公司 |
| 相对方 | 对方当事人 | XX |
| 案由 | 案由 | 排除妨害纠纷 |
| 案件背景 | 案件简要描述 | 如林地征收补偿等 |
| 核心诉求 | 当事人主要诉求 | 如撤销行政决定等 |

**文档命名规则**：`YYYYMMDD + 主体 + 纠纷类型`（如 `20260721三鑫公司排除妨害纠纷`），**日期和名称之间无空格**。

日期取用户让写的日期（默认当天）；如有指定则用指定日期。

### 第二步：创建子文档节点

在「承办案件整理」节点下创建子文档：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli wiki +node-create \
  --space-id 7613257413335976905 \
  --parent-node-token IbeBwcXowiopknkBnk2cxgPjnCg \
  --title "YYYYMMDD 案件名称" \
  --as user --format json
```

从返回结果中提取：
- `node_token`：子文档的 wiki 节点 token（用于 cite 引用和 bitable 链接）
- `obj_token`：子文档的 doc-id（用于写入内容）
- wiki 链接：`https://my.feishu.cn/wiki/<node_token>`

### 第三步：写入模板内容（XML 格式）

将标准三版块模板写入子文档。**必须使用 XML 格式**（非 markdown），因为需要粉色标题背景和编号列表。

模板内容（通过 stdin 管道传入）：

```bash
cat << 'TEMPLATE' | LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command overwrite \
  --content - \
  --as user --format json
<title>YYYYMMDD案件名称</title>
<h1><span background-color="light-red">一、基础信息</span></h1>
<ol>
<li seq="1">接案时间：YYYY-MM-DD</li>
<li>收费金额：</li>
<li>案件详情：<br/>背景：案件背景描述<br/>相对方/被告：相对方信息<br/>核心诉求：诉求描述<br/>案由：案由<br/>当前节点：案件进展状态<br/>注意事项：需关注事项</li>
</ol>
<p></p>
<p></p>
<hr/>
<h1><span background-color="light-red">二、任务管理</span></h1>
<h1><span background-color="light-red">三、相关撰写文件</span></h1>
TEMPLATE
```

**模板格式要点**（严格参照用户模板）：

1. **标题**：`<title>` 标签，日期+案件名无空格（如 `20260721三鑫公司排除妨害纠纷`）
2. **版块标题**：`<h1>` 内嵌 `<span background-color="light-red">`，实现粉色背景
3. **基础信息**：用 `<ol><li seq="1">` 编号列表，至少包含三项：
   - `接案时间：YYYY-MM-DD`
   - `收费金额：`
   - `案件详情：`（含背景/相对方被告/核心诉求/案由/当前节点/注意事项，用 `<br/>` 分隔）
4. **分隔符**：两个空 `<p></p>` + `<hr/>`，位于基础信息和任务管理之间
5. **第二版块标题**：`二、任务管理`（不是"任务清单"）
6. **第三版块标题**：`三、相关撰写文件`（不是"材料"）
7. **任务清单链接**：不在 overwrite 中写入，后续通过 `block_insert_after` 单独插入（见第六步）

> 注意：`--content` 不支持绝对路径，用相对路径 `@文件名.md` 或通过管道 `-` 传入 stdin。当前工作目录需在项目目录下。

### 第四步：创建飞书任务清单

创建以案件名命名的任务清单：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task +tasklist-create \
  --name "YYYYMMDD案件名称" \
  --as user --format json
```

从返回结果中提取：
- `guid`：任务清单 GUID
- `url`：任务清单链接 `https://applink.feishu.cn/client/todo/task_list?guid=<guid>`

> **任务清单命名**：与文档标题一致，日期+案件名无空格（如 `20260721三鑫公司排除妨害纠纷`）。

### 第五步：创建固定分组和固定任务

#### 5a. 创建两个固定分组

```bash
# 固定程序分组
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task sections create \
  --data '{"name":"固定程序","resource_type":"tasklist","resource_id":"<任务清单guid>"}' \
  --as user --format json

# 法院程序分组
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task sections create \
  --data '{"name":"法院程序","resource_type":"tasklist","resource_id":"<任务清单guid>"}' \
  --as user --format json
```

从返回结果中提取每个分组的 `guid`。

#### 5b. 在固定程序分组创建 6 个固定任务

依次创建以下任务，负责人均为李鸿（open_id: `ou_fece70039553755a4c2a1c4cd86bf87e`）：

1. 建档
2. 撰写代理材料（合同、授权、所函）
3. 上传行政审批
4. 当事人缴律师费
5. 起诉状/答辩状
6. 证据与证据目录整理

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task tasks create \
  --data '{"summary":"建档","tasklists":[{"tasklist_guid":"<任务清单guid>","section_guid":"<固定程序section_guid>"}],"members":[{"id":"ou_fece70039553755a4c2a1c4cd86bf87e","role":"assignee","type":"user"}]}' \
  --as user --format json
```

对每个任务重复执行，替换 `summary` 字段值。

#### 5c. 在法院程序分组创建 4 个固定任务

1. 收到立案裁定
2. 收到缴费通知
3. 收到法院传票
4. 收到判决

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task tasks create \
  --data '{"summary":"收到立案裁定","tasklists":[{"tasklist_guid":"<任务清单guid>","section_guid":"<法院程序section_guid>"}],"members":[{"id":"ou_fece70039553755a4c2a1c4cd86bf87e","role":"assignee","type":"user"}]}' \
  --as user --format json
```

> **重要**：建档时**不自动创建**"诉讼行动报告"等材料任务。任务清单只包含上述 10 个固定任务。

### 第六步：将任务清单链接写入文档第二版块

先 fetch 文档大纲，找到「二、任务管理」heading 的 block-id：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +fetch \
  --doc "<obj_token>" \
  --detail with-ids \
  --scope outline \
  --as user --format json
```

从 outline 中找到 `<h1>` 包含"任务管理"的 block-id，然后在其后插入任务清单链接。

**方案一（推荐）：bookmark 标签**

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command block_insert_after \
  --block-id "<二任务管理heading的block-id>" \
  --content '<bookmark name="YYYYMMDD案件名称" href="https://applink.feishu.cn/client/todo/task_list?guid=<任务清单guid>"></bookmark>' \
  --as user --format json
```

**方案二：markdown 链接**（如果 bookmark 不生效）

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command block_insert_after \
  --block-id "<二任务管理heading的block-id>" \
  --content '[任务清单](<任务清单url>)' \
  --doc-format markdown \
  --as user --format json
```

> **API 限制（重要）**：
> - `<readonly-block type="task_list">`（内嵌任务清单视图）**无法通过 API 创建**，会被静默丢弃
> - `<a type="url-preview">` 的 `type` 属性会被丢弃，退化为普通链接
> - 如需内嵌任务清单视图（类似三鑫公司模板的效果），用户需在飞书文档编辑器中手动操作：将光标放在"二、任务管理"标题下方 → 输入 `/` → 搜索"任务清单" → 选择已创建的任务清单 → 删除 API 写入的链接/bookmark
> - 每次 `block_insert_after` 后 block-id 可能失效，连续操作前重新 fetch

### 第七步：在代理案件智能表格中新建记录

在表格最下方新建一条记录，委托人字段粘贴子文档链接，接案日期填写子文档日期：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli base +record-batch-create \
  --base-token "BgFNbpxfDa0W2rsR74Xcti24nkg" \
  --table-id "tblaMJen2VwSJoZ2" \
  --json '{"fields":["委托人","接案日期","相对方","案由"],"rows":[["https://my.feishu.cn/wiki/<node_token>","YYYY-MM-DD 00:00:00","相对方","案由"]]}' \
  --as user --format json
```

> select 类型字段值用选项名称字符串（如 `"民"`），不用数组。
>
> **重要 — 案件类型字段限制**：该字段 select 选项仅支持：民/刑/执/顾/破/劳/非诉。**没有"行政"选项**。行政案件不传案件类型字段，由用户在飞书表格中手动设置。
>
> 如果用户未提供相对方/案由等信息，可只填委托人和接案日期：
> ```json
> {"fields":["委托人","接案日期"],"rows":[["https://my.feishu.cn/wiki/<node_token>","YYYY-MM-DD 00:00:00"]]}
> ```

### 第八步：在承办案件整理汇总文档中插入案件引用

先 fetch 汇总文档大纲，找到对应月份 heading 的 block-id：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +fetch \
  --doc "BDfsdAKUroKX16xHMXdcIhVGn3c" \
  --detail with-ids \
  --scope outline \
  --as user --format json
```

从 outline 中找到目标月份的 `<h2>` block-id。

**如果该月份下已有案件引用**：需要 fetch 完整文档内容（`--scope` 不加或用 default），找到该月份下最后一个 `<li>` 的 block-id，在其后插入（而非在 heading 后插入），以保持顺序正确。

**如果是该月份的第一条引用**：直接在月份 heading 的 block-id 后插入。

插入案件引用：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "BDfsdAKUroKX16xHMXdcIhVGn3c" \
  --command block_insert_after \
  --block-id "<月份heading或最后一条li的block-id>" \
  --content '<ol><li seq="N"><cite doc-id="<子文档node_token>" file-type="wiki" title="YYYYMMDD案件名称" type="doc"></cite></li></ol>' \
  --as user --format json
```

> 注意：`cite` 标签中的 `doc-id` 用的是子文档的 **node-token**（不是 obj-token）。
> `seq` 为该月份下已有引用数 +1。已有 2 条则新引用 seq=3。

### 第九步：验证

1. fetch 汇总文档，确认月份下出现案件引用
2. fetch 案件子文档，确认三版块模板 + 任务清单链接已写入
3. 查询 task tasklists，确认任务清单有 2 个分组和 10 个任务
4. 查询 bitable 记录，确认新增记录存在

### 建档完成后的结构

```
飞书知识库「工作流与办案经历」
└── 李鸿律师办案库
    └── 承办案件整理（汇总文档）
        ├── 左侧目录：20260721三鑫公司排除妨害纠纷（子文档节点）
        └── 右侧正文：7月 → 有序列表引用案件子文档

案件子文档内容：
├── 一、基础信息（粉色标题 + 编号列表：接案时间/收费金额/案件详情）
├── 二、任务管理（粉色标题 + 任务清单链接）
└── 三、相关撰写文件（粉色标题，后续追加）

飞书任务：
└── 任务清单「20260721三鑫公司排除妨害纠纷」
    ├── 固定程序（6个任务，负责人李鸿）
    │   ├── 建档
    │   ├── 撰写代理材料（合同、授权、所函）
    │   ├── 上传行政审批
    │   ├── 当事人缴律师费
    │   ├── 起诉状/答辩状
    │   └── 证据与证据目录整理
    └── 法院程序（4个任务，负责人李鸿）
        ├── 收到立案裁定
        ├── 收到缴费通知
        ├── 收到法院传票
        └── 收到判决

代理案件智能表格：
└── 新增记录：委托人=子文档链接，接案日期=案件日期
```

---

## 场景 B：添加材料到已有案件

当用户说"写一份 XX 报告到 XX 案中"或类似指令时，将材料追加到案件文档的第三版块。

### 第一步：定位案件文档

如果已知案件的 node-token / obj-token，直接使用。否则通过 wiki node-list 查找：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli wiki +node-list \
  --space-id 7613257413335976905 \
  --parent-node-token IbeBwcXowiopknkBnk2cxgPjnCg \
  --as user --format json
```

从返回结果中匹配案件名称，获取 `node_token` 和 `obj_token`。

### 第二步：获取文档大纲

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +fetch \
  --doc "<obj_token>" \
  --detail with-ids \
  --scope outline \
  --as user --format json
```

### 第三步（B1）：追加撰写材料

当用户说"写一份 XX 报告到 XX 案中"等，追加到文档末尾：

```bash
cat 材料文件.md | LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command append \
  --doc-format markdown \
  --content - \
  --as user --format json
```

> 追加内容以标题开头，格式：`### N. 材料名称`（N 为序号，按已有材料数量递增）
>
> 如果第三版块后还有其他内容（非标准模板），则 fetch 大纲找到「三、相关撰写文件」heading 的 block-id，用 `block_insert_after` 在其后插入。

### 第三步（B2）：追加外部实务参考材料

当用户说"把 XX 文章存到 XX 案中"或提供微信公众号/网页链接要求存入案件时，使用**简洁引用格式**，**不要粘贴全文**。

**格式规范**：
- 新建粉色标题版块：`<h1><span background-color="light-red">N、相关实务参考</span></h1>`（N 按文档已有版块递增）
- 编号列表 `<ol><li seq="N">`，每项包含：
  - `<a href="原文链接">文章标题</a>` — 可点击链接
  - `（来源，日期）` — 出处和日期
  - `：一句话摘要` — 核心法条/裁判要旨概括

**追加命令**（使用 XML pipeline append，非 markdown）：

```bash
cat << 'REF' | LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command append \
  --content - \
  --as user --format json
<h1><span background-color="light-red">四、相关实务参考</span></h1>
<ol>
<li seq="1"><a href="原文链接">文章标题</a>（来源，日期）：一句话摘要</li>
<li seq="2"><a href="原文链接">文章标题</a>（来源，日期）：一句话摘要</li>
</ol>
REF
```

> **严禁**直接粘贴文章全文到飞书文档。实务参考只保留链接+摘要，详细内容留在原文链接中查看。

### 第四步（B2 专用）：回滚错误追加内容

如果追加了错误的内容需要清除后重新添加：

1. Fetch 完整文档内容获取所有 block ID：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +fetch \
  --doc "<obj_token>" \
  --detail with-ids \
  --as user --format json
```

2. 用正则提取最后一个正确内容块之后的所有 `doxcn` 开头的 block ID，用 `block_delete` 批量删除（逗号分隔）：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli docs +update \
  --doc "<obj_token>" \
  --command block_delete \
  --block-id "doxcnXXX1,doxcnXXX2,doxcnXXX3,..." \
  --as user --format json
```

3. 删除后重新按正确格式 append。

> `block_delete` 支持批量逗号分隔 block-id，一次 API 调用删除多个块。

### 任务跟踪（B1/B2 通用，可选）

如果案件已有任务清单，可创建新任务跟踪该材料：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task +tasklist-search \
  --query "YYYYMMDD案件名称" \
  --as user --format json
```

找到任务清单 guid 后创建任务（可指定分组）：

```bash
LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1 \
lark-cli task tasks create \
  --data '{"summary":"材料名称","tasklists":[{"tasklist_guid":"<任务清单guid>","section_guid":"<固定程序section_guid>"}],"members":[{"id":"ou_fece70039553755a4c2a1c4cd86bf87e","role":"assignee","type":"user"}]}' \
  --as user --format json
```

> 如果不需要指定分组，省略 `section_guid` 即可。

---

## 完整示例

以"20260721三鑫公司排除妨害纠纷"为例：

```
1. 确认信息 → 日期 2026-07-21，委托人 三鑫公司，案由 排除妨害纠纷
2. 创建子文档 → wiki +node-create --title "20260721 三鑫公司排除妨害纠纷"
   → 得到 node_token: xxx, obj_token: yyy
3. 写入模板 → docs +update --doc "yyy" --command overwrite --content - (管道传入 XML 模板，含粉色标题+编号列表)
4. 创建任务清单 → task +tasklist-create --name "20260721三鑫公司排除妨害纠纷"
   → 得到 guid: zzz
5. 创建固定分组 → task sections create --data '{"name":"固定程序","resource_type":"tasklist","resource_id":"zzz"}'
                   task sections create --data '{"name":"法院程序","resource_type":"tasklist","resource_id":"zzz"}'
   → 得到 section_guid: s1(固定程序), s2(法院程序)
6. 创建固定任务 → 依次执行 task tasks create（固定程序6个 + 法院程序4个，负责人李鸿）
7. 写入任务清单链接 → fetch outline → 找到「二、任务管理」block-id → block_insert_after 插入 bookmark
8. 新增 bitable 记录 → base +record-batch-create（案件类型不支持"行政"，行政案件留空）
9. 插入汇总引用 → fetch 汇总文档（如月份下已有引用，fetch 完整内容找最后一条 li 的 block-id）→ block_insert_after 插入 cite 引用
10. 验证 → 确认四处均已更新
```

---

## 注意事项

### lark-cli 通用
- 所有命令需加 `LARKSUITE_CLI_NO_UPDATE_NOTIFIER=1 LARKSUITE_CLI_NO_SKILLS_NOTIFIER=1` 前缀
- `--content` 不支持绝对路径，用相对路径 `@文件名.md`（当前工作目录需在项目目录下）或管道 `-` 传入 stdin
- 执行前验证认证：`lark-cli auth status --json --verify`
- `task sections create` 和 `task tasks create` 使用 `--data` 传 JSON body，不支持单独的 flag 参数

### 文档操作
- `overwrite` 覆写整个文档；`append` 在末尾追加；`block_insert_after` 在指定 block 后插入；`block_replace` 替换指定 block；`block_delete` 批量删除指定 block（逗号分隔多个 block-id）
- 每次 docs +update 后 block-id 可能失效，连续操作前重新 fetch outline
- 模板使用 **XML 格式**（非 markdown），因为需要 `<span background-color>` 粉色标题
- `cite` 标签中 `doc-id` 使用子文档的 **node-token**（不是 obj-token）
- `<bookmark>` 标签需包含 `name` 和 `href` 属性

### API 限制（重要）
- **`<readonly-block type="task_list">` 无法通过 API 创建**：overwrite 和 block_replace 均会静默丢弃此标签。内嵌任务清单视图只能通过飞书 UI 手动添加（输入 `/` → 选择任务清单）
- **`<a type="url-preview">` type 属性会被丢弃**：退化为普通 `<a href>` 链接
- **`block_insert_after` 中 `<a>` 标签不生效**：使用 markdown 格式 `[文本](url)` + `--doc-format markdown`，或使用 `<bookmark>` 标签
- **任务清单标题无法通过 API 修改 wiki 节点标题**：`wiki +node-update` 不存在，但文档内部 `<title>` 可通过 overwrite 修改

### 任务操作
- 任务清单 URL 格式：`https://applink.feishu.cn/client/todo/task_list?guid=<guid>`
- `task sections create` 的 `--data` 需包含 `name`、`resource_type`("tasklist")、`resource_id`(任务清单guid)
- `task tasks create` 的 `--data` 需包含 `summary`、`tasklists`(含 tasklist_guid 和 section_guid)、`members`(含 id、role="assignee"、type="user")
- 看板视图为飞书客户端 UI 设置，API 无法直接控制；通过创建分组(section)实现看板列，用户在飞书任务界面切换为看板视图

### 智能表格操作
- select 类型字段值用选项名称字符串（如 `"民"`），不用数组
- datetime 类型字段值格式：`"2026-07-21 00:00:00"`
- 新建记录只需填写已知字段，未知字段留空
- 案件类型字段仅支持：民/刑/执/顾/破/劳/非诉

### 汇总文档
- 如汇总文档中缺少当前年份或月份的 heading，需先手动添加或用 `block_insert_after` 创建
- 月份 heading 为 `<h2>` 级别，年份为 `<h1>` 级别
- 引用格式：`<ol><li seq="N"><cite doc-id="<node_token>" file-type="wiki" title="案件名称" type="doc"></cite></li></ol>`
- 如果该月份下已有其他案件引用，新引用的 `seq` 递增

### 文档命名
- 严格使用 `YYYYMMDD + 主体 + 纠纷类型` 格式，**日期和名称之间无空格**
- 如 `20260721三鑫公司排除妨害纠纷`、`20260721深圳盛世汇互联网科技有限公司行政诉讼`
- 日期默认取当天，用户指定则用指定日期
- wiki node-create 的 `--title` 可以含空格（飞书会保留），但文档内部 `<title>` 标签不应有空格
- 与知识库已有案件命名保持一致
