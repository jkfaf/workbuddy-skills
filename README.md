# 李鸿的 Skill 库

> 56 个可复用 Skill，覆盖法律办案、内容发布、用户研究与知识管理；一次同步，macOS / Codex / WorkBuddy 多端可用。

仓库：<https://github.com/jkfaf/workbuddy-skills> · 公开 · 约 82 MB · 56 个顶层 Skill

每个 Skill 都是独立目录，入口为 `SKILL.md`（含标准 `name`、`description` 与中文 `display_name`），附带脚本、模板、参考资料与素材。

---

## 按场景速查

| 想做的事 | 直接用 |
|---|---|
| 一句话生成委托代理合同、授权委托书、律所函 | `h-agent`（本机原模板版） / `鸿-代理`（便携版） |
| 写起诉状、答辩状、上诉状、法律意见书 | `鸿-格式`、`鸿-起诉`、`falv-yijianshu` |
| 扫描件批量 OCR、法院短信与期限提醒 | `鸿-OCR`、`litigation-hub__skillhub` |
| 医疗纠纷、车辆代持、借名买房类办案要点 | `鸿-医疗纠纷`、`鸿-车辆代持` |
| 案件时间轴 / 法律关系图 / 庭审对抗图 / 大事记 | `mqc-timeline-master`、`mqc-legal-relation-master`、`mqc-trial-confrontation-master`、`mqc-chronicle-master` |
| 法条与类案系统检索、法律评测题审核、合同审查 | `legal-issue-research`、`legal-criteria-review`、`review-contract` |
| 公众号排版、封面图、发草稿、图床上传 | `gzh-lawyer-publish`、`gzh-general-publish`、`gzh-design-skill`、`wechat-article-pro`、`tencent-cos-uploader` |
| 写用户研究 / 问卷分析报告 | `ur-report-rigor`、`ur-data-analysis`、`game-ur-report` |
| 生成普法讲解短视频或女律师 IP 图文 | `code-video-dark`、`code-video-light`、`mqc-female-lawyer-brandcast` |
| 管理案卷、日记、任务、NAS 与跨机部署 | `case-management`、`obsidian-*`、`todoist__skillhub`、`zspace-nas-agent-toolkit`、`鸿-跨机部署` |

---

## 全部 Skill（56 个）

### 法律实务与办案（30）

**鸿系列 · 主力版**

| 中文名称 | 目录 | 说明 |
|---|---|---|
| 鸿-代理（律所代理文书生成） | `h-agent` | 一句案情按本所三份原模板生成代理三件套，保留原版式与已校正细节 |
| 鸿-代理（便携发布版） | `鸿-代理` | 一键生成三件套，含脱敏模板与 `config/firm.example.json`，可独立分发 |
| 鸿-格式（法律文书格式库） | `鸿-格式` | 起诉状 / 上诉状 / 答辩状 / 执行申请 / 检索报告的标准排版与生成脚本 |
| 鸿-起诉（批量诉讼文书生成） | `鸿-起诉` | 扫描 PDF 提取当事人与金额，检索法条类案，批量生成起诉状与汇总表 |
| 鸿-医疗纠纷（医疗损害办案流程） | `鸿-医疗纠纷` | 黄金 24 小时证据封存、四步读病历、过错初判、专家辅助人、司法鉴定 |
| 鸿-车辆代持（借名买车办案要点） | `鸿-车辆代持` | 请求权基础、法条、湖北及上级法院正反类案、过户核查清单 |
| 鸿-OCR（扫描件批量识别） | `鸿-OCR` | macOS 原生 Vision 引擎离线识别中英文扫描件与照片 |
| 鸿-飞书建档（案件档案创建） | `鸿-飞书建档` | 飞书知识库案件子文档、任务清单、智能表格与汇总页挂载 |
| 鸿-跨机部署（技能装机包） | `鸿-跨机部署` | 生成可移植装机包与一键安装脚本，排查极空间同步 |
| 诉讼信息中枢系统 | `litigation-hub__skillhub` | 短信 / 送达链接 / 文书照片 OCR 归档，12 类期限规则与三路提醒（MIT） |

**hong-* · 英文规范化发布版（对应鸿系列的早期命名）**

| 目录 | 对应 | 目录 | 对应 |
|---|---|---|---|
| `hong-agency` | 鸿-代理 | `hong-ocr` | 鸿-OCR |
| `hong-legal-format` | 鸿-格式 | `hong-case-filing` | 鸿-飞书建档 |
| `hong-litigation` | 鸿-起诉 | `hong-medical-dispute` | 鸿-医疗纠纷 |

**法律研究、合同与案件管理**

| 中文名称 | 目录 | 说明 |
|---|---|---|
| 中国大陆企业资深法务顾问 | `china-legal-counsel` | 合同起草审查、风险评估、合规咨询，附 34 MB 知识库与素材 |
| 中国法律全领域系统性检索 | `legal-issue-research` | 按身份差异化检索完整法源与条文互引，附数据库 API 适配器 |
| 项目法律意见书撰写 | `falv-yijianshu` | 事实梳理、法律关系、法条检索、风险分层与意见书成稿 |
| 合同审查（谈判底线对照） | `review-contract` | 对照组织谈判 playbook 标注偏离并生成修订建议 |
| 法律评测题 Criteria 审核 | `legal-criteria-review` | 核验判分规则的适用时点与法条依据，整理截图与交付表 |
| 案件管理（Obsidian·飞书·Todoist） | `case-management` | 跨 Obsidian 案卷库、飞书多维表与 Todoist 管理案件任务 |

**诉讼可视化 · mqc 体系（缪奇川）**

| 中文名称 | 目录 | 说明 |
|---|---|---|
| 案件大事记大师 | `mqc-chronicle-master` | 案件材料→大事记 Word/Excel 母表与事实底稿，每行挂出处 |
| 案件时间轴大师 | `mqc-timeline-master` | 原始案卷→法庭级时间轴（SVG/PNG/PPTX/VSDX/drawio + 溯源索引） |
| 法律关系图大师 | `mqc-legal-relation-master` | 推导主体与客体关系图，要害深红标注 |
| 庭审对抗图大师 | `mqc-trial-confrontation-master` | 按要件审判九步法生成庭前对抗图与分析表 |
| 法律图表大师 | `mqc-legal-chart-master` | 九类统计图：判决构成、案由分布、诉请判赔对照、审理天数、资金流向 |
| 法律课件大师 | `mqc-legal-courseware-master` | V1–V6 图表页放入 12×6 磁吸网格 |
| 诉讼可视化图重绘 | `mqc-litigation-visual-redraw` | 不改文字与法律含义，重绘为法庭级展示图 |
| 女律师 IP 形象内容工作台 | `mqc-female-lawyer-brandcast` | 内置 53 张漫画形象，批量产出朋友圈九宫格、小红书图文、公众号配图 |

### 公众号与内容发布（9）

| 中文名称 | 目录 | 说明 |
|---|---|---|
| 公众号 Markdown 排版渲染 | `gzh-design-skill` | doocs/md 渲染引擎，3 套主题、公式与 Mermaid；`assets/doocs-md` 需 `pnpm install` |
| 通用公众号一键排版发布 | `gzh-general-publish` | 自动选配色 → COS 上传 → 内联 → 封面 / 表头 GIF → 可粘贴 HTML |
| 律师公众号一键排版发布 | `gzh-lawyer-publish` | 律所专用配色与封面（田字格 / 标题布局） |
| 微信公众号文章发布 | `wechat-article-pro` | 热点搜索 + 刘润风格长文 + AI 封面 + 发草稿，支持原稿改写 |
| Wechat Publisher | `wechat-publisher` | 基于 wenyan-cli 一键发布 Markdown 到草稿箱 |
| 腾讯云 COS 图床上传 | `tencent-cos-uploader` | 本地图片上传 COS 返回永久公网 URL |
| 代码讲解短视频·深色科技风 | `code-video-dark` | 纯代码生成深色底蓝紫光效讲解短视频 |
| 代码讲解短视频·光感彩色风 | `code-video-light` | 纯代码生成浅色柔光粉紫蓝渐变讲解短视频 |
| 腾讯地图助手 | `tencentmap-map-assistant` | 地点搜索、路线规划、旅游攻略、天气与网页地图渲染（MIT） |

### 用户研究与数据分析（5）

| 中文名称 | 目录 | 说明 |
|---|---|---|
| 用户研究报告·逻辑骨架 | `ur-report-rigor` | 逻辑树、证据账本、发现陈述格式、反例检验 |
| 问卷数据分析·交叉洞察 | `ur-data-analysis` | 交叉分析清单、行%/列%解读、显著性与辛普森悖论排查 |
| 游戏用户研究报告写作 | `game-ur-report` | 融合 i-MUR / GDC CE / Bromley / Koji / gstack-game 方法论 |
| 游戏测试方案设计 | `playtest` | 测试计划、观察指标、反馈收集与分析框架 |
| 玩家体验第一人称走查 | `player-experience` | 按画像模拟游玩，定位摩擦、困惑与流失风险 |

### 知识管理与效率工具（12）

| 中文名称 | 目录 | 说明 |
|---|---|---|
| Obsidian 日记工作流设计 | `obsidian-diary-design` | 每日模板、随心记、明日待办、周记与跨应用语料 |
| Obsidian CLI 操作 | `obsidian-cli` | 命令行读写、搜索、管理 Obsidian 库 |
| Obsidian Markdown 编辑 | `obsidian-markdown` | wikilinks、embeds、callouts、properties 规范 |
| Obsidian Bases 视图编辑 | `obsidian-bases` | `.base` 视图、筛选、公式与汇总 |
| Obsidian Headless 同步发布 | `obsidian-headless` | `ob` 命令行同步与发布 |
| Todoist 任务管理 | `todoist__skillhub` | Todoist CLI 管理任务与项目，需 `TODOIST_API_TOKEN` |
| 极空间 NAS Agent 工具箱 | `zspace-nas-agent-toolkit` | `zspace-cli` 登录与管理极空间 NAS |
| macOS 应用安装（绕过 brew/sudo） | `macOS应用安装` | brew / sudo 不可用时用官方 pkg/zip + ditto 安装并校验签名 |
| 腾讯文档高考志愿填报助手 | `gaokao-zhiyuan-assistant` | 分阶段收集条件，产出冲稳保草表与最终志愿报告 |
| 网页正文提取（Defuddle） | `defuddle` | HTML 页面提取干净 Markdown |
| JSON Canvas 画布编辑 | `json-canvas` | 创建编辑 `.canvas` 节点、连线、分组 |
| Knap 模板渲染 | `knap` | 模板 + 结构化数据渲染 Markdown |

---

## 获取与同步

单文件直链（仓库公开）：

```text
https://raw.githubusercontent.com/jkfaf/workbuddy-skills/main/<目录>/SKILL.md
```

新设备安装：

```bash
bash ~/.workbuddy/skills/sync.sh setup
# 或手动：cd ~/.workbuddy && mv skills skills.bak && git clone https://github.com/jkfaf/workbuddy-skills.git skills
```

日常同步：`./sync.sh status` / `push` / `pull`；Codex 用户可将对应目录复制或软链到 `~/.codex/skills/`。变更后重启客户端生效。

**不入库的设备本地配置**：`litigation-hub__skillhub/config/case-root.json`（模板见 `case-root.example.json`）、`~/.workbuddy/cos-config.json`（COS 凭证，chmod 600）、`TODOIST_API_TOKEN`。按需安装 `lxml`、`Pillow`、`juice`、`cos-nodejs-sdk-v5`、`python-docx`、`pymupdf`、`openpyxl`、`todoist` CLI 与 `gzh-design-skill` 的 `pnpm install`。

> **隐私提示**：`h-agent/assets/` 三份律所原模板含本所收款账户，已随仓库保存。仓库目前公开，对外分享前请改为私有库或先脱敏。

## 维护约定

1. `SKILL.md` 的 `name` 与目录名一致，并统一提供中文 `display_name`；SkillHub 目录保留 `__skillhub` 后缀以兼容元数据。
2. 脚本与文档统一使用 `$HOME/.workbuddy/...` 或 `os.homedir()`，禁止写死 `/Users/<用户名>`。
3. `.gitignore` 排除 `node_modules/`、`.pnpm/`、`*.zip`、系统临时文件与设备本地配置；`sync.sh` 随仓库分发。

## 来源与署名

| 范围 | 来源 / 作者 |
|---|---|
| `litigation-hub` | [陆凌燕（北京德恒（无锡）律师事务所）](https://github.com/leahlu0124-creator/litigation-hub)，原作者杨卫薪律师，MIT |
| `mqc-*` | 缪奇川 |
| `playtest` / `player-experience` / `game-ur-report` 方法论 | 开源 gstack-game / i-MUR / GDC CE / Bromley / Koji |
| `gzh-design-skill` | [doocs/md](https://github.com/doocs/md) |
| `tencentmap-map-assistant` | [TencentLBS/tencentmap-map-assistant](https://github.com/TencentLBS/tencentmap-map-assistant)，MIT |
| `todoist__skillhub` / `gaokao-zhiyuan-assistant` / `wechat-*` | SkillHub |
| 其余 Skill | 李鸿自研 |
