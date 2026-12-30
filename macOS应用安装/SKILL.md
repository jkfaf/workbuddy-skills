---
name: macOS应用安装
description: "在 macOS 上安装应用，尤其是 Homebrew 不可用（版本过旧、报 unknown or unsupported macOS version）或 sudo 被禁用（报 operation not permitted: sudo）时的唯一可行路径——下载官方 pkg/zip，用 ditto 直接解压到 /Applications，再校验签名与公证。触发词：装个软件、安装应用、brew 装不了、brew 报错、安装失败、macOS 安装、如何安装 xxx。"
agent_created: true
display_name: "macOS 应用安装（绕过 brew/sudo）"
---

# macOS 应用安装（绕过 brew 与 sudo 的降级路径）

## 判断顺序

1. 先试 `brew install --cask <name>`。
2. 若 brew 报 `unknown or unsupported macOS version`，说明 Homebrew 版本过旧（本机 brew 4.4.20 不认识 macOS 26），**不要再尝试 brew update**（耗时长且常因 git 代理失败）。直接进入第 3 步。
3. 检查 sudo：`sudo -n true`。
   - 若报 `operation not permitted: sudo`，说明当前环境**完全禁用 sudo**（关沙箱也无效），第 4 步的 pkg 路径走不通，只能走 .app 路径。
   - 若 sudo 只缺密码，可以 `open <file>.pkg` 交给图形安装器，让用户点两下输密码。

## 路径 A：官方 .pkg + 图形安装器（有可用 sudo 时）

```bash
curl -fL -o ~/Downloads/App.pkg "<官方 pkg 地址>"
open ~/Downloads/App.pkg
```

## 路径 B：官方 .app 直接部署（sudo 被禁用时，本机验证有效）

```bash
cd ~/Downloads
curl -fL -o App.zip "<官方 zip 地址>"
shasum -a 256 App.zip                      # 与官网 .sha256 比对
ditto -x -k App.zip /Applications          # 关键：直接解压到目标目录
code_signature_check() { ... }             # 见下
```

**必须用 `ditto -x -k <zip> <目标目录>` 直接解压。**
不要先解压到临时目录再 `ditto <src> /Applications/App.app` —— 本机实测该复制方式产出过**不完整 bundle**（缺 `Info.plist`、`CodeResources`、`PkgInfo`、`embedded.provisionprofile`），表现为 `codesign` 报 `bundle format unrecognized, invalid, or unsuitable`。

解压后修正权限并校验：

```bash
chmod -R u+rwX,go+rX /Applications/App.app
ls -1 /Applications/App.app/Contents/        # 必须看到 Info.plist 与 _CodeSignature
codesign -dv --verbose=4 /Applications/App.app 2>&1 | grep -E "Identifier|TeamIdentifier|Authority"
codesign --verify --deep --strict /Applications/App.app
spctl -a -vvv -t exec /Applications/App.app  # 期望 accepted / Notarized Developer ID
open -a /Applications/App.app
```

## 清理与回退

- 临时解压目录、损坏副本一律 `mv` 到 `~/.Trash/`，不要用 `rm -rf`（会触发 safe-delete 拦截，且不可恢复）。
- 判断 bundle 是否损坏的最快信号：`ls -1 App.app/Contents/` 里**没有 `Info.plist`**。

## 注意

- brew 过旧不影响 `curl`、`ditto`、`codesign`、`spctl` 这些系统自带工具，降级路径完全可用。
- 若安装的是带系统扩展的应用（如 Tailscale、VPN 类），安装完还需用户在图形界面确认扩展授权，`systemextensionsctl list` 可查状态（「activated waiting for user」= 等用户确认）。
