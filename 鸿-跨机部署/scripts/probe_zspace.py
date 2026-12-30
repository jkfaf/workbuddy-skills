#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""只读探测极空间 ZSpaceSync（定制版 Syncthing）的同步配置。

用途：判断"两台机器为什么同步不通"。
本脚本 **不修改任何配置**，API 密钥从 config.xml 读取，不出现在命令行。

用法：
    python3 probe_zspace.py
"""
import glob
import json
import os
import ssl
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

API = "http://127.0.0.1:8384"


def find_config() -> Path:
    pat = os.path.expanduser(
        "~/Library/Application Support/zspace/*/.config/config.xml")
    hits = sorted(glob.glob(pat))
    if not hits:
        sys.exit("找不到极空间配置文件：%s\n（这台机器可能没装极空间 / 没跑过同步）" % pat)
    if len(hits) > 1:
        print("发现多个极空间账号配置，使用最新修改的一个：")
        for h in hits:
            print("   ", h)
        hits.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return Path(hits[0])


def load_apikey(cfg: Path) -> str:
    gui = ET.parse(cfg).getroot().find("gui")
    if gui is None or not gui.findtext("apikey"):
        sys.exit("配置里找不到 <gui><apikey>")
    return gui.findtext("apikey").strip()


def get(path: str, key: str):
    req = urllib.request.Request(API + path)
    req.add_header("X-API-Key", key)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    with urllib.request.urlopen(req, timeout=8, context=ctx) as r:
        body = r.read().decode("utf-8", "replace")
    return json.loads(body) if body.strip()[:1] in "{[" else body


def main() -> None:
    cfg = find_config()
    print("配置文件：", cfg)
    key = load_apikey(cfg)

    try:
        st = get("/rest/system/status", key)
    except Exception as e:
        sys.exit("连不上同步引擎的本地接口（%s）。极空间客户端可能没在运行。\n%s" % (API, e))

    print("本机设备 ID：", st.get("myID"))

    me = st.get("myID")
    devices = get("/rest/config/devices", key)
    print("\n=== 已配置设备（%d 台）===" % len(devices))
    others = []
    for d in devices:
        did = d.get("deviceID") or ""
        tag = "本机自己" if did == me else "对端"
        if did != me:
            others.append(d)
        print(" - [%s] %s | %s | paused=%s" % (
            tag, did[:7] + "…", d.get("name"), d.get("paused")))

    print("\n>>> 判断：", end="")
    if len(others) <= 1:
        print("除本机外只有 1 台设备（通常就是 NAS）。")
        print("    说明本机与其它电脑之间【无法直连】，两台机能否互通完全取决于 NAS 侧的任务配对。")
        print("    修复只能在极空间客户端界面做：让两台机的同步任务在 NAS 端指向【同一个目录】。")
    else:
        print("除本机外有 %d 台设备，存在可能的直连对端。" % len(others))

    print("\n=== 全局选项 ===")
    opt = get("/rest/config/options", key)
    for k in ("localAnnounceEnabled", "globalAnnounceEnabled",
              "relaysEnabled", "natEnabled"):
        print(" %-24s %s" % (k, opt.get(k)))
    if not any(opt.get(k) for k in ("localAnnounceEnabled", "globalAnnounceEnabled",
                                    "relaysEnabled", "natEnabled")):
        print(" >>> 发现/中继/打洞全关：不会自动发现对端，只能经 NAS 中转。")

    print("\n=== 已配置同步目录 ===")
    folders = get("/rest/config/folders", key)
    for f in folders:
        fid = f.get("id") or ""
        print(" - %s" % fid)
        print("     path   : %s" % f.get("path"))
        print("     type   : %s   paused=%s" % (f.get("type"), f.get("paused")))
        print("     devices: %s" % [ (x.get("deviceID") or "")[:7] for x in f.get("devices", []) ])
        vers = f.get("versioning") or {}
        print("     版本保留: %s" % vers.get("type"))
        try:
            db = get("/rest/db/status?folder=" + urllib.parse.quote(fid), key)
            print("     状态   : state=%s need=%s files=%s" % (
                db.get("state"), db.get("needFiles"), db.get("globalFiles")))
        except Exception as e:
            print("     状态   : 读取失败 %s" % e)

    print("\n=== 连接情况 ===")
    try:
        conns = get("/rest/system/connections", key).get("connections") or {}
        for dev, info in conns.items():
            print(" - %s connected=%s address=%s" % (
                dev[:7] + "…", info.get("connected"), info.get("address")))
    except Exception as e:
        print(" 读取失败：", e)

    print("\n=== 技能目录是否在同步范围内 ===")
    skill_hit = [f for f in folders
                 if str(f.get("path") or "").rstrip("/").endswith(".workbuddy/skills")]
    if skill_hit:
        print(" 已在同步：", [f.get("path") for f in skill_hit])
    else:
        print(" 【未纳入同步】~/.workbuddy/skills")
        print(" >>> 这就是另一台机器『技能调不出来』的直接原因：技能文件从未传到那台机器。")
        print("     注意：只同步 skills 这个子目录，绝不整体同步 ~/.workbuddy（SQLite 与状态文件会双写损坏）。")


if __name__ == "__main__":
    main()
