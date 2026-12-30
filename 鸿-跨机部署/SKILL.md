---
name: 鸿-跨机部署
description: "【鸿-跨机部署】把本机 ~/.workbuddy/skills 的全部技能做成可移植装机包、生成一键安装脚本，并排查极空间（ZSpaceSync）多机同步不通的原因。当用户说'技能同步到另一台电脑''新电脑装技能''mac mini 调用不出技能''技能调不出来''极空间双向同步没同步''跨机同步排查'或新增设备需要搬运技能体系时触发。"
agent_created: true
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
display_name: "鸿-跨机部署（技能装机包）"
---

# 鸿-跨机部署 (hong-crossmachine-skills)

把一台 Mac 上的 WorkBuddy 技能体系完整搬到另一台，并诊断同步链路。

## 核心认知（先读，省一半时间）

1. **技能只在 WorkBuddy 启动时加载。** 装完不重启 = 没装。每一次交付都要把这句话说给用户。
2. **两个目录绝不能混**：`~/WorkBuddy`（工作区产物，可同步）vs `~/.workbuddy`（配置与技能）。
3. **`~/.workbuddy` 不能整体同步**，只同步 `~/.workbuddy/skills` 子目录。根下的 `user-state.json`、`local_storage`、`storage` 是应用状态，两端同写互相覆盖。
4. **`workbuddy.db`、`edge-sync-mapping*.db` 等 SQLite 永远不同步**——双机同写会直接损坏数据库。
5. **极空间 ZSpaceSync 是定制版 Syncthing**：进程名 `ZSpaceSync`，管理端口 `127.0.0.1:8384`，配置文件 `~/Library/Application Support/zspace/<手机号>/.config/config.xml`（内含 `gui/apikey`）。

## 零、两台机在同一局域网时：直接走 SSH（首选）

比极空间同步和手动拷贝都干净。先判断可行性，再动手。

### 第 1 步：确认对端开没开 SSH

扫一遍 /24 网段，只测几个特征端口就能认出机器类型：

| 端口 | 用途 | 认机器 |
| --- | --- | --- |
| 22 | SSH 远程登录 | 开了就能直接部署 |
| 88 / 5000 / 5900 / 3283 | Kerberos / AirPlay / 屏幕共享 / 苹果远程桌面 | **疑似 Mac** |
| 445 + 5055 | SMB / 极空间 Web 管理 | **疑似极空间 NAS** |
| 62078 | iPhone 同步 | 是手机 |

认主机名用 `smbutil status -a <IP>`（拿 NetBIOS 名，极空间 NAS 会给出类似 `Q4-X8XP` 的名字，
可与同步配置里 `Q0400020JX8XP` 这类设备名互相印证）。

**实测经验**：macOS 默认**不开** SSH。扫完发现 22 端口全关，那就不是能连、是没开关可连——
直接告诉用户去打开它，不要反复重试连接。

### 第 2 步：让用户打开「远程登录」

目标机：**系统设置 → 通用 → 共享 → 远程登录**。

### 第 3 步：装公钥（避免在对话里传密码）

本机生成密钥，**存到不会被同步的目录**（如 `~/Library/Application Support/wb-deploy/`），
**绝对不要放进 `~/WorkBuddy` 这类同步目录**——私钥会顺着 NAS 扩散出去。

```bash
mkdir -p "$HOME/Library/Application Support/wb-deploy" && chmod 700 "$HOME/Library/Application Support/wb-deploy"
ssh-keygen -t ed25519 -N "" -f "$HOME/Library/Application Support/wb-deploy/id_ed25519"
cat "$HOME/Library/Application Support/wb-deploy/id_ed25519.pub"
```

把公钥内容交给用户，让他在**目标机**的终端里跑一次：

```bash
mkdir -p ~/.ssh && echo "<公钥内容>" >> ~/.ssh/authorized_keys && chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys
```

### 第 4 步：一键部署

```bash
bash scripts/deploy_via_ssh.sh <用户名@IP>
```

脚本依次做：测连通性并检查对端 `~/.workbuddy` 是否存在 → `rsync` 传包到 `~/wb-deploy-tmp/`
→ 远端备份并复制 → 清缓存 → 逐个校验 `SKILL.md` → 清理临时目录。最后必须提醒用户重启 WorkBuddy。

**别做的事**：不要用 `expect` 或 `sshpass` 把密码写进脚本或命令行。密码一旦进了命令历史或
对话记录，就等于泄露了。走公钥。

### 网络文件系统上的坑

试过挂极空间 NAS 的 SMB 访客共享：`mount_smbfs` **能挂上，但随后任何 `ls` / 写入都卡死**，
而且 `umount` / `diskutil unmount force` 报 `Operation not permitted`，`osascript` 让 Finder 弹出
也被挡。结果留下一个卸不掉的悬空挂载。

**结论：不要图省事去挂 NAS 共享当搬运通道。** 一旦 I/O 卡死，清理得靠用户在终端 `sudo umount -f`
或重启。优先 SSH；SSH 不可用时用装机包手动搬。

## 第一步：判断同步链路是"直连"还是"经 NAS 中转"

跑 `scripts/probe_zspace.py`（只读，密钥从 config.xml 读，不出现在命令行）。看三件事：

| 读到的现象 | 含义 | 对策 |
| --- | --- | --- |
| 设备列表里**只有 NAS 和本机自己**，没有对端机器 | 两台机之间**无法直连** | 互通只能靠 NAS 侧配对，客户端改不了 |
| `localAnnounceEnabled` / `globalAnnounceEnabled` / `relaysEnabled` / `natEnabled` **全为 false** | 发现、中继、打洞全关 | 同上，别指望自动发现 |
| NAS 的 `address` 是 `127.0.0.1:<port>` | NAS 经客户端隧道接入，非局域网直连 | 正常现象 |

**由此得出的关键结论**：如果设备列表里没有对端，那么"两台机互相看不到"不是冲突问题，是**配对问题**——两台机的同步任务在 NAS 侧极可能指向两个不同目录。**修复只能在极空间客户端界面做，不要在 REST 接口层面单方面加目录**（NAS 侧无配对会生成幽灵目录，还可能干扰现有健康任务）。

## 第二步：打包前先查技能元数据（必做）

逐个检查每个 `SKILL.md` 的 frontmatter，**必须同时有 `name:` 和 `description:` 两个字段**。

踩过的坑：`鸿-医疗纠纷` 用的是 `title/summary/read_when` 那套写法（Claude Skill 风格），缺 `name/description`，换机器后可能加载不出来。**补写时保留原有字段，只新增，不删**——两种格式共存无害，删掉反而可能丢掉原有的触发提示。

```bash
cd ~/.workbuddy/skills
for d in */; do
  n=$(grep -c "^name: " "$d/SKILL.md" 2>/dev/null)
  ds=$(grep -c "^description: " "$d/SKILL.md" 2>/dev/null)
  [ "$n" -gt 0 ] && [ "$ds" -gt 0 ] || echo "缺元数据：$d"
done
```

顺带把 `__pycache__` / `.DS_Store` / `*.pyc` 清掉，否则包会带垃圾。

## 第三步：打装机包（最快通道，随时可用）

跑 `scripts/make_skill_package.sh "<输出目录>"`，产出：

```
<输出目录>/
├── 安装到本机.command     可执行，双击即装
├── 给另一台机器的交接说明.md
├── README.md
└── skills/                 本机全部技能目录
```

装机脚本必须做到：**备份 → 复制 → 清缓存 → 逐项校验 SKILL.md**，且只碰 `~/.workbuddy/skills`，不动案件材料、不动 `~/.workbuddy` 其他文件。

**务必隔离试跑再交付**（见"验证"节），不要拿用户的真实 HOME 当试验场。

分发时优先考虑**已经在自动同步的通道**，按阻力从低到高：

1. **iCloud Drive**（同一 Apple ID 时阻力最低）——`cp -R` 到 `~/Library/Mobile Documents/com~apple~CloudDocs/<包名>`，
   对端在「访达 → iCloud 云盘」里直接看到。**不需要 SSH、不需要 AirDrop、不需要 U 盘**。拷完记得 `chmod +x` 那三个安装脚本（云盘下载可能丢可执行位）。
2. **已在同步的目录**——如 `~/WorkBuddy/`、`~/Documents/工作台/辅具/<交换站>/`，落到 NAS 备用。
3. **手动**——AirDrop / U 盘 / 网盘。

同时告诉用户可以直接走 AirDrop / U 盘，不必依赖任何同步机制。

## 第四步：写《给另一台机器的交接说明》

**这一步不能省。** 新机器上的 WorkBuddy 是另一个实例，**没有当前对话的记忆**，光把包丢过去它不知道要干什么。交接说明里必须有一份**可直接粘贴的指令**。

话术的写法要点（照抄结构，替换技能名）：

- 交代清楚"这台机器要装一批技能，包就在本机，文件夹叫 X"，并**要求对方先自行搜索定位、实在找不到才问路径，不许猜**。
- 步骤固定为：检查 `~/.workbuddy` 是否存在 → 列出技能清单先确认 → 备份 `skills` → 复制覆盖 → 清缓存 → 逐个校验 `SKILL.md` → 报总数/备份路径 → **提醒必须重启 WorkBuddy**。
- 硬性约束写进指令里：只操作 `~/.workbuddy/skills/`；不碰 `~/Documents`、`~/Desktop`、案件材料；不动 `workbuddy.db`、`user-state.json`、`local_storage`、`storage`；除缓存外不删任何文件。
- **特别提醒**：若对端已存在 `h-agent`，它与「鸿-代理」触发词完全相同，会重复触发，要求对方先报告、不要自行处理。
- 附一张**触发词对照表**，让对方装完能立刻自测。

## 第五步：GitHub 通道（新机初始化用）

- 技能体积小（2MB 量级），适合 Git 管版本。
- **含律所名、律师姓名、当事人主体信息的技能不要放公开仓库**；一旦要公开，必须先脱敏（见 `鸿-格式` 与用户的《Skill 发布指南》）。
- **优先建议私有仓库**：私有免脱敏，可直接推全量技能，新机 `git clone` 一条命令搞定。
- 推送失败且报 `could not read Username ... terminal prompts disabled` = 本机无凭据（无 `gh`、无 keychain、无 `~/.netrc`）。**只能让用户提供 PAT 或自行 push**，不要反复重试。

## 验证（不可跳过）

```bash
# 隔离试跑：造一个假的 HOME，绝不碰真实环境
FAKE=$(mktemp -d)
mkdir -p "$FAKE/.workbuddy/skills/旧技能" && echo x > "$FAKE/.workbuddy/skills/旧技能/SKILL.md"
HOME="$FAKE" bash "<包>/安装到本机.command" < /dev/null
```

验收四条：新技能 `SKILL.md` 全部 `[OK]`；**原有技能仍在**；备份目录已生成；真实 `~/.workbuddy` 未被改动。

装机后自查：`ls ~/.workbuddy/skills/` 数量对，`ls <技能>/SKILL.md` 存在。

## 红线

- **不碰用户明示不动的目录**（如"在办案件"），连排查都跳过，并在交付里写明"未触碰"。
- 同步方案里绝不包含整个 `~` 主目录（会外流 SSH 私钥）。
- `rm -rf` 走小批量；遇到 safe-delete 阈值拦截不要强删。
- 生成包前先清 `__pycache__` / `.DS_Store` / `*.pyc`，否则包会带垃圾。
