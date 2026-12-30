# WorkBuddy Skills · 个人技能库

李鸿的 WorkBuddy 用户级 Skill 集合，跨设备同步（macOS / 其他设备）。所有 Skill 均通过 `SKILL.md` 的 YAML frontmatter 声明标准 `name` 与 `description`，并附中文显示名 `display_name`。

仓库地址：<https://github.com/jkfaf/workbuddy-skills>（公开）

---

## 技能目录（共 14 个）

### 一、法律实务

| 中文名称 | 技术标识 / 目录 | 功能简介 | 依赖 |
|---|---|---|---|
| 鸿-代理（律所代理文书生成） | `h-agent` | 一句案情直接按湖北诚明律师事务所三份原模板生成《委托代理合同》《授权委托书》《律师事务所函》，保留原版式与已校正细节，仅关键缺项时选择性补问 | Python 3 + `lxml`；`assets/` 三份律所原模板（含本所收款账户，仅本地保存，不随公开仓库分发） |
| 诉讼信息中枢系统 | `litigation-hub`（目录 `litigation-hub__skillhub`） | 法院短信 / 送达链接 / 纸质文书照片自动 OCR、下载、归档，12 种期限规则库匹配，日历 + QQ 邮件 + 本机通知三路提醒；跨平台 | Python 3；本地 `config/case-root.json`（不随仓库分发） |

### 二、公众号与内容发布

| 中文名称 | 技术标识 / 目录 | 功能简介 | 依赖 |
|---|---|---|---|
| 公众号 Markdown 排版渲染 | `gzh-design-skill` | 基于 doocs/md 渲染引擎，将 Markdown 转为公众号样式 HTML，支持 3 套主题、自定义主色、公式、Mermaid 等 | `assets/doocs-md` 需 `pnpm install` |
| 通用公众号一键排版发布 | `gzh-general-publish` | 自动选配色（6 套预设）→ COS 图床上传 → 渲染内联 → 生成封面图与表头 GIF → 输出可直接粘贴的 HTML | `gzh-design-skill` + `tencent-cos-uploader`；Pillow、juice |
| 律师公众号一键排版发布 | `gzh-lawyer-publish` | 律所/法律行业专用配色与封面（田字格 / 标题布局），其余流程同上 | `gzh-design-skill` + `tencent-cos-uploader`；Pillow、juice |
| 腾讯云 COS 图床上传 | `tencent-cos-uploader` | 本地图片上传至腾讯云 COS，返回永久公网 URL | Node.js + `cos-nodejs-sdk-v5`；`~/.workbuddy/cos-config.json` |
| 微信公众号文章发布 | `wechat-article-pro` | 热点搜索 + 刘润风格 3000–5000 字长文 + AI 封面 + 自动发草稿；支持按原稿/链接改写 | 微信公众平台登录态 |
| Wechat Publisher | `wechat-publisher` | 基于 wenyan-cli 一键发布 Markdown 到公众号草稿箱，多主题、代码高亮、图片自动上传 | wenyan-cli |

### 三、用户研究与数据分析

| 中文名称 | 技术标识 / 目录 | 功能简介 | 依赖 |
|---|---|---|---|
| 用户研究报告·逻辑骨架 | `ur-report-rigor` | 逻辑树先行、证据账本、发现陈述格式、反例检验，治理报告逻辑跳跃与结论无证据 | 无 |
| 问卷数据分析·交叉洞察 | `ur-data-analysis` | 交叉分析预设清单、行%/列%解读、统计显著 vs 业务显著、开放题语义聚类、辛普森悖论排查 | 无 |
| 游戏用户研究报告写作 | `game-ur-report` | 融合 i-MUR、GDC CE、Bromley/Koji 方法与 gstack-game 玩家画像体系，覆盖流失/回流/宣发/分群报告 | 无（建议与 `ur-report-rigor` 联用） |
| Playtest | `playtest` | 测试方案设计、观察指标定义、反馈收集与数据分析框架（源自开源 gstack-game） | 无 |
| Player Experience | `player-experience` | 按指定玩家画像第一人称走查，定位摩擦、困惑与流失风险（源自开源 gstack-game） | 无 |

### 四、效率工具

| 中文名称 | 技术标识 / 目录 | 功能简介 | 依赖 |
|---|---|---|---|
| Todoist | `todoist`（目录 `todoist__skillhub`） | 通过 Todoist CLI 管理任务、项目与提醒 | `todoist` CLI + 环境变量 `TODOIST_API_TOKEN` |

---

## 单文件在线地址

仓库已公开，任意智能体可直接拉取单个 Skill 声明文件：

```text
https://raw.githubusercontent.com/jkfaf/workbuddy-skills/main/<skill目录>/SKILL.md
```

例：`h-agent`、`game-ur-report`、`litigation-hub__skillhub`。

## 在新设备安装

```bash
# 方式 A：使用同步脚本（自动备份旧目录 + 安装主要依赖）
bash ~/.workbuddy/skills/sync.sh setup

# 方式 B：手动克隆
cd ~/.workbuddy
mv skills skills.bak                      # 如已存在则先备份
git clone https://github.com/jkfaf/workbuddy-skills.git skills
cd skills/gzh-design-skill/assets/doocs-md && pnpm install
```

其他按设备自行准备的依赖：`lxml`（Python）、`Pillow`、`juice`、`cos-nodejs-sdk-v5`、`todoist` CLI。重启 WorkBuddy 后自动识别新 Skill。

### 本设备本地配置（不入库）

- `litigation-hub__skillhub/config/case-root.json`：首次使用按引导生成，模板见 `case-root.example.json`
- `~/.workbuddy/cos-config.json`：腾讯云 COS 凭证（`SecretId`/`SecretKey`/`Bucket`/`Region`），chmod 600
- `TODOIST_API_TOKEN`：通过环境变量注入
- `h-agent/assets/contract.docx`、`authorization.docx`、`letter.docx`：律所三份原模板含本所收款账户，已通过 `.gitignore` 排除，仅在本地保存；在新设备同步仓库后，需从本地备份把这三份模板放回 `h-agent/assets/` 才能生成正式文书

## 日常同步

```bash
cd ~/.workbuddy/skills
./sync.sh status   # 查看与远端差异
./sync.sh push     # 提交并推送本地变更
./sync.sh pull     # 拉取远端变更（重启 WorkBuddy 生效）
```

亦可直接使用 Git：`git add -A && git commit -m "update skills" && git push`。

## 维护约定

1. `SKILL.md` 的 `name` 与目录名保持一致；第三方 SkillHub 安装的目录保留 `__skillhub` 后缀以兼容元数据，中文名记录在 `display_name` 与本目录中。
2. 脚本与文档一律使用 `$HOME/.workbuddy/...` 或 `os.homedir()`，禁止写死 `/Users/<用户名>` 路径。
3. `.gitignore` 排除 `node_modules/`、`.pnpm/`、`*.zip`、系统临时文件及设备本地配置；`sync.sh` 随仓库分发，供各设备直接使用。

## 来源与署名

| Skill | 来源 / 作者 | 许可 |
|---|---|---|
| `litigation-hub` | [陆凌燕（北京德恒（无锡）律师事务所）](https://github.com/leahlu0124-creator/litigation-hub)，原作者杨卫薪律师 | MIT（见 `LICENSE.txt`、`references/ATTRIBUTION.md`） |
| `todoist` | SkillHub `@clawhub_mjrussell/todoist` | 见原始包 |
| `playtest` / `player-experience` | 开源 gstack-game | 见原始包 |
| `gzh-design-skill` | [doocs/md](https://github.com/doocs/md) | 见上游项目 |
| `wechat-article-pro` / `wechat-publisher` | SkillHub | 见原始包 |
| 其余 Skill | 李鸿自研 | 个人使用 |
