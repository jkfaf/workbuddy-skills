# WorkBuddy Skills · 全量个人技能库

李鸿的全部自研 / 收藏 Skill 汇总，跨设备同步（macOS / 其他设备）。共 **56 个 Skill**，均通过 `SKILL.md` 的 YAML frontmatter 声明标准 `name` 与 `description`。

仓库地址：<https://github.com/jkfaf/workbuddy-skills>（公开）

---

## 一、法律实务与办案

### 鸿系列（中文名，WorkBuddy 主力）

| 中文名称 | 目录 | 功能简介 |
|---|---|---|
| 鸿-代理（律所代理文书生成） | `h-agent` | 一句案情按本所三份原模板生成委托代理合同、授权委托书、律师事务所函，保留原版式，仅关键缺项选择性补问（含 `assets/` 三份原模板） |
| 鸿-代理（便携发布版） | `鸿-代理` | Nov 5 版一键生成三件套，含脱敏模板与 `config/firm.example.json`，可独立分发 |
| 鸿-格式 | `鸿-格式` | 法律文书格式库（起诉状/上诉状/答辩状/执行申请/检索报告），标准排版 + python-docx 生成脚本 |
| 鸿-起诉 | `鸿-起诉` | 扫描版 PDF 批量提取当事人/条款/金额，检索法条类案，生成起诉状/仲裁申请书及汇总表 |
| 鸿-医疗纠纷 | `鸿-医疗纠纷` | 医疗损害责任纠纷全流程：黄金 24 小时证据封存、四步读病历、过错初判、专家辅助人、司法鉴定 |
| 鸿-车辆代持 | `鸿-车辆代持` | 机动车借名登记纠纷办案要点库：请求权基础、法条、湖北及上级法院正反类案、过户核查清单 |
| 鸿-OCR | `鸿-OCR` | macOS 原生 Vision 引擎批量识别扫描件/照片文字，无需联网 |
| 鸿-飞书建档 | `鸿-飞书建档` | 飞书知识库新建案件子文档、任务清单、智能表格记录与汇总页挂载 |
| 鸿-跨机部署 | `鸿-跨机部署` | 生成可移植技能装机包与一键安装脚本，排查极空间多机同步问题 |
| 诉讼信息中枢系统 | `litigation-hub__skillhub` | 法院短信/送达链接/文书照片 OCR 归档，12 种期限规则，日历 + 邮件 + 本机三路提醒（MIT） |

### 英文发布版（hong-*，早期规范化命名）

| 名称 | 目录 | 对应中文版 |
|---|---|---|
| hong-agency | `hong-agency` | 鸿-代理 |
| hong-legal-format | `hong-legal-format` | 鸿-格式 |
| hong-litigation | `hong-litigation` | 鸿-起诉 |
| hong-medical-dispute | `hong-medical-dispute` | 鸿-医疗纠纷 |
| hong-ocr | `hong-ocr` | 鸿-OCR |
| hong-case-filing | `hong-case-filing` | 鸿-飞书建档 |

### 法律研究、合同与案件管理

| 名称 | 目录 | 功能简介 |
|---|---|---|
| 中国大陆企业资深法务顾问 | `china-legal-counsel` | 合同起草/审查、法律风险评估、合规咨询工作流（含 34MB 知识库与素材） |
| 中国法律全领域系统性检索 | `legal-issue-research` | 按用户身份差异化检索完整法源与条文互引，附数据库 API 适配器 |
| 法律意见书撰写 | `falv-yijianshu` | 项目法律意见书/备忘录全流程：事实梳理、法律关系、法条检索、风险分层与论证 |
| 合同审查（谈判底线对照） | `review-contract` | 对照组织谈判 playbook 审查合同偏离并生成修订建议 |
| 法律评测题 Criteria 审核 | `legal-criteria-review` | 核验试岗题/评测题判分规则的适用时点与法条依据，整理截图与交付表 |
| 案件管理（Obsidian + 飞书 + Todoist） | `case-management` | 跨 Obsidian 案卷库、飞书多维表与 Todoist 管理案件与任务 |

### 诉讼可视化（mqc-*，缪奇川体系）

| 名称 | 目录 | 功能简介 |
|---|---|---|
| 案件大事记大师 | `mqc-chronicle-master` | 案件材料→大事记 Word/Excel 母表与事实底稿，每行挂出处 |
| 案件时间轴大师 | `mqc-timeline-master` | 原始案卷→法庭级时间轴（SVG/PNG/PPTX/VSDX/drawio + 溯源索引） |
| 法律关系图大师 | `mqc-legal-relation-master` | 从材料推导主体与客体关系图，要害深红标注 |
| 庭审对抗图大师 | `mqc-trial-confrontation-master` | 按要件审判九步法生成庭前对抗图与分析表 |
| 法律图表大师 | `mqc-legal-chart-master` | 九类统计图：判决构成、案由分布、诉请判赔对照、审理天数、资金流向等 |
| 法律课件大师 | `mqc-legal-courseware-master` | V1–V6 法律图表页放入 12×6 磁吸网格 |
| 诉讼图重绘 | `mqc-litigation-visual-redraw` | 不改变文字与法律含义，将时间轴/流程图/关系图重绘为法庭级展示图 |
| 女律师 IP 形象内容工作台 | `mqc-female-lawyer-brandcast` | 内置 53 张漫画形象，批量生成朋友圈九宫格、小红书图文、公众号配图 |

---

## 二、公众号与内容发布

| 中文名称 | 目录 | 功能简介 |
|---|---|---|
| 公众号 Markdown 排版渲染 | `gzh-design-skill` | doocs/md 渲染引擎，3 套主题、自定义主色、公式/Mermaid；`assets/doocs-md` 需 `pnpm install` |
| 通用公众号一键排版发布 | `gzh-general-publish` | 自动选配色 → COS 上传 → 内联 → 封面/表头 GIF → 可粘贴 HTML |
| 律师公众号一键排版发布 | `gzh-lawyer-publish` | 律所专用配色与封面（田字格/标题布局） |
| 微信公众号文章发布 | `wechat-article-pro` | 热点搜索 + 刘润风格 3000–5000 字长文 + AI 封面 + 发草稿，支持原稿改写 |
| Wechat Publisher | `wechat-publisher` | 基于 wenyan-cli 一键发布 Markdown 到公众号草稿箱 |
| 腾讯云 COS 图床上传 | `tencent-cos-uploader` | 本地图片上传 COS 返回永久公网 URL，凭证读自 `~/.workbuddy/cos-config.json` |
| 代码讲解短视频·深色科技风 | `code-video-dark` | 纯代码生成深色底蓝紫光效讲解短视频（普法/科技/数据） |
| 代码讲解短视频·光感彩色风 | `code-video-light` | 纯代码生成浅色柔光粉紫蓝渐变讲解短视频 |
| 腾讯地图助手 | `tencentmap-map-assistant` | 地点搜索、路线规划、旅游攻略、天气、坐标转换与网页地图渲染（MIT） |

---

## 三、用户研究与数据分析

| 中文名称 | 目录 | 功能简介 |
|---|---|---|
| 用户研究报告·逻辑骨架 | `ur-report-rigor` | 逻辑树、证据账本、发现陈述格式、反例检验 |
| 问卷数据分析·交叉洞察 | `ur-data-analysis` | 交叉分析清单、行%/列%解读、显著性与辛普森悖论排查 |
| 游戏用户研究报告写作 | `game-ur-report` | i-MUR / GDC CE / Bromley / Koji / gstack-game 方法论融合 |
| Playtest | `playtest` | 测试方案、观察指标、反馈收集与分析框架（gstack-game） |
| Player Experience | `player-experience` | 按玩家画像第一人称走查，定位摩擦与流失风险（gstack-game） |

---

## 四、知识管理与效率工具

| 中文名称 | 目录 | 功能简介 |
|---|---|---|
| Obsidian 日记工作流设计 | `obsidian-diary-design` | 每日模板、随心记、明日待办、周记与跨应用语料配置 |
| Obsidian CLI | `obsidian-cli` | 命令行读写、搜索、管理 Obsidian 库 |
| Obsidian Markdown | `obsidian-markdown` | wikilinks、embeds、callouts、properties 编辑规范 |
| Obsidian Bases | `obsidian-bases` | 创建编辑 `.base` 视图、筛选、公式与汇总 |
| Obsidian Headless | `obsidian-headless` | `ob` 命令行同步与发布 Obsidian 库 |
| Todoist | `todoist__skillhub` | Todoist CLI 管理任务与项目，需 `TODOIST_API_TOKEN` |
| 极空间 NAS Agent 工具箱 | `zspace-nas-agent-toolkit` | `zspace-cli` 登录与管理极空间 NAS 文件、搜索等 |
| macOS 应用安装 | `macOS应用安装` | brew / sudo 不可用时用官方 pkg/zip + ditto 安装并校验签名 |
| 腾讯文档高考志愿填报助手 | `gaokao-zhiyuan-assistant` | 分阶段收集选科成绩、冲稳保草表与最终志愿报告，沉淀腾讯文档 |
| Defuddle | `defuddle` | HTML 页面提取干净 Markdown |
| JSON Canvas | `json-canvas` | 创建编辑 `.canvas` 节点、连线、分组 |
| Knap | `knap` | 模板 + 结构化数据渲染 Markdown |

> 目录总数 56 个；`hong-*` 六个为 `鸿-*` 的英文规范化发布版，便于不同客户端命名习惯使用。

---

## 单文件在线地址

仓库已公开，任意智能体可直接拉取单个 Skill 声明：

```text
https://raw.githubusercontent.com/jkfaf/workbuddy-skills/main/<skill目录>/SKILL.md
```

## 安装与同步

```bash
# 方式 A：使用同步脚本
bash ~/.workbuddy/skills/sync.sh setup

# 方式 B：手动克隆
cd ~/.workbuddy
mv skills skills.bak
git clone https://github.com/jkfaf/workbuddy-skills.git skills
cd skills/gzh-design-skill/assets/doocs-md && pnpm install
```

Codex 用户可将对应 Skill 目录复制或软链到 `~/.codex/skills/`。重启 WorkBuddy / Codex 后自动识别。

日常同步：

```bash
cd ~/.workbuddy/skills
./sync.sh status
./sync.sh push
./sync.sh pull
```

### 设备本地配置与依赖（不入库）

- `litigation-hub__skillhub/config/case-root.json`：本机案卷根目录，模板见 `case-root.example.json`
- `~/.workbuddy/cos-config.json`：腾讯云 COS 凭证（chmod 600）
- `TODOIST_API_TOKEN`：环境变量注入
- 按需安装：`lxml`、`Pillow`、`juice`、`cos-nodejs-sdk-v5`、`python-docx`、`pymupdf`、`openpyxl`、`todoist` CLI
- `h-agent/assets/` 三份律所原模板含本所收款账户，已随仓库保存；仓库公开，如对外分享请改私有或脱敏

## 维护约定

1. `SKILL.md` 的 `name` 与目录名一致；SkillHub 安装的目录保留 `__skillhub` 后缀以兼容元数据。
2. 脚本与文档统一使用 `$HOME/.workbuddy/...` 或 `os.homedir()`，不写死 `/Users/<用户名>`。
3. `.gitignore` 排除 `node_modules/`、`.pnpm/`、`*.zip`、系统临时文件及设备本地配置；`sync.sh` 随仓库分发。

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
