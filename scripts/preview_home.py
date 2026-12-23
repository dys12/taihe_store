#!/usr/bin/env python3
"""开发用：把首页的 WXML/WXSS 近似渲染成一张 HTML，方便在浏览器里核对版式。

只做验证，不是构建工具，不参与小程序运行。rpx -> px 按 750rpx = 375px 换算。
swiper 用「overflow:hidden + flex 轨道」模拟，只渲染一屏到两屏。

用法：
    python3 scripts/preview_home.py [输出目录] [机型]     # 默认 preview-out/ se
机型：se / 13 / 14 / max，决定屏宽、首屏高度和 rpx 换算系数
然后（Linux 上 Firefox 是 snap 包时，profile 目录必须显式建好）：
    mkdir -p preview-out/prof
    firefox --headless --no-remote --profile "$PWD/preview-out/prof" \
            --window-size=<机型宽>,9000 --screenshot "$PWD/preview-out/full.png" \
            "file://$PWD/preview-out/index.html"

两个坑：
  1. snap 版 Firefox 读不到 /tmp，也读不到 $HOME 下的隐藏目录，
     所以输出目录要放在项目里这种**非隐藏**路径下。
  2. --screenshot 和 file:// 都传绝对路径；相对路径会静默不生成文件。
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "preview-out"))
OUT = os.path.join(OUT_DIR, "index.html")

# 模拟机型：宽 × (windowHeight, statusBar, navBar)。首屏高度 = windowHeight - 状态栏 - 导航栏
DEVICES = {
    "se":  (375, 667, 20, 44, 50),
    "13":  (375, 812, 50, 44, 84),
    "14":  (390, 844, 47, 44, 84),
    "max": (430, 932, 54, 44, 84),
}
DEV = sys.argv[2] if len(sys.argv) > 2 else "14"
if DEV not in DEVICES:
    sys.exit("机型只能是 %s" % " / ".join(DEVICES))
W, SCREEN_H, STATUS_BAR, NAV_BAR, TAB_BAR = DEVICES[DEV]
FIRST_SCREEN = (SCREEN_H - TAB_BAR) - STATUS_BAR - NAV_BAR

# 750rpx = 屏幕宽度，所以换算系数随机型变
PX_PER_RPX = W / 750.0

d = json.loads(subprocess.check_output(
    ["node", "-e", "console.log(JSON.stringify(require('./data/home.js')))"],
    cwd=ROOT).decode("utf-8"))


def rpx(m):
    return "%gpx" % (float(m.group(1)) * PX_PER_RPX)


def conv(css):
    css = re.sub(r"(-?[\d.]+)rpx", rpx, css)
    css = re.sub(r"(^|\})\s*page\s*\{", r"\1 body {", css)
    return css


css = conv(open(os.path.join(ROOT, "app.wxss"), encoding="utf-8").read())
css += "\n" + conv(open(os.path.join(ROOT, "pages/index/index.wxss"), encoding="utf-8").read())

# 预览专用的补丁：swiper 轨道、首屏高度、fixed 悬浮按钮、点击态
css += """
html,body{margin:0;padding:0;}
body{width:%(W)dpx;}
.page{width:%(W)dpx;}
.pv-track{display:flex;height:100%%;}
.pv-track > *{flex-shrink:0;}
/* 首屏高度真机上是 JS 给的，这里写死模拟 */
.first-screen{height:%(FS)dpx;}
/* 导航栏是 fixed 的，补上它让出来的位置（= 状态栏 + 导航栏） */
.page{padding-top:%(NAV)dpx;}
.promo-card,.case,.review{width:%(CARD)gpx;}   /* 750-48-130 */
.hover-dim,.hover-scale{}
/* 真机上是 fixed，截图时若留在视口里会盖住长图，挪到内容区外 */
.fab{position:absolute;top:2600px;}
""" % {"W": W, "FS": FIRST_SCREEN, "NAV": STATUS_BAR + NAV_BAR, "CARD": 652 * PX_PER_RPX}


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


P = []
a = P.append


def sachet(cls, hello, name, extra_date=("20XX", "xx/xx")):
    a('<div class="sachet %s">' % cls)
    a('<div class="sachet-head"><span class="sachet-brand">十六本草</span>'
      '<div class="sachet-date"><span>%s</span><span>%s</span></div></div>'
      % (esc(extra_date[0]), esc(extra_date[1])))
    if hello:
        a('<span class="sachet-hello">%s</span>' % esc(hello))
    if name:
        a('<span class="sachet-name">%s</span>' % esc(name))
    a('<div class="sachet-qr"><div class="qr-a"></div><div class="qr-b"></div><div class="qr-c"></div></div>')
    a('<span class="sachet-foot">Personalized Dietary Supplements</span>')
    a('</div>')


def chev():
    a('<div class="chev"></div>')


a('<div class="page">')

# ---------------- 导航栏 ----------------
a('<div class="nav" style="padding-top:%dpx"><div class="nav-inner" style="height:%dpx">'
  % (STATUS_BAR, NAV_BAR))
a('<span class="nav-logo">十六本草</span>')
a('<div class="nav-cta"><span>%s</span>' % esc(d["navCta"]))
chev()
a('</div></div></div>')

# ---------------- 首屏：轮播大图 + CTA + 箭头 ----------------
# data 里写的是小程序路径（/images/hero/x.jpg，相对项目根），
# 这里换成相对 preview-out/ 的路径，浏览器才读得到。
a('<div class="first-screen">')
a('<div class="hero"><div class="pv-track">')
for s in d["heroSlides"]:
    rel = os.path.relpath(os.path.join(ROOT, s["image"].lstrip("/")), OUT_DIR)
    a('<div class="hero-slide">')
    a('<img class="hero-img" src="%s" alt="">' % esc(rel))
    a('</div>')
a('</div></div>')

# ---------------- 首屏通栏 ----------------
hf = d["heroFooter"]
a('<div class="hero-foot"><span class="hero-note">%s</span>' % esc(hf["note"]))
a('<div class="cta-wrap">')
if hf["tag"]:
    a('<div class="cta-tag">%s</div>' % esc(hf["tag"]))
a('<div class="btn-primary"><span>%s</span>' % esc(hf["cta"]))
chev()
a('</div></div></div>')
a('<div class="scroll-hint"><div class="scroll-chev"></div></div>')
a('</div>')   # 收 .first-screen

# ---------------- PROMOS ----------------
a('<div class="section"><div class="sec-head"><div class="sec-bar"></div>')
a('<span class="sec-en">PROMOS</span><span class="sec-zh">活动专区</span></div>')
a('<div class="sec-line"></div>')
a('<div class="promo" style="margin-left:24px"><div class="pv-track">')
for pm in d["promos"]:
    a('<div class="promo-card promo-%s"><div class="promo-txt">' % pm["theme"])
    for t in pm["title"]:
        a('<span class="promo-line">%s</span>' % esc(t))
    a('</div><span class="promo-emoji">%s</span></div>' % pm["emoji"])
a('</div></div>')
a('<div class="quick">')
for q in d["quickActions"]:
    a('<div class="quick-item"><span class="quick-emoji">%s</span>'
      '<div class="quick-pill">%s</div><span class="quick-sub">%s</span></div>'
      % (q["emoji"], esc(q["title"]), esc(q["sub"])))
a('</div></div>')

# ---------------- WELLNESS JOURNEY ----------------
st = d["steps"]
a('<div class="section"><div class="sec-head"><div class="sec-bar"></div>')
a('<span class="sec-en">WELLNESS JOURNEY</span><span class="sec-en">STARTS SIMPLE</span>')
a('<span class="sec-zh">私人定制 3步精准获取</span></div><div class="sec-line"></div>')
a('<div class="needs">')
for n in d["needs"]:
    a('<div class="need" style="background:%s">%s</div>' % (n["bg"], esc(n["name"])))
a('</div>')

a('<div class="flow"><div class="flow-link-a"></div>')
for idx, pos in ((0, "flow-step-1"), (1, "flow-step-2"), (2, "flow-step-3")):
    if idx == 1:
        a('<div class="flow-visual">')
        sachet("sachet-sm", "Hello,", "K-sing")
        a('</div>')
    a('<div class="flow-step %s"><div class="flow-dot" style="background:radial-gradient(circle at 34%% 28%%, #FFFFFF 0%%, #EDEDED 100%%)">'
      '<span>%s</span></div>' % (pos, st[idx]["emoji"]))
    a('<span class="flow-title">%s</span>' % esc(st[idx]["title"]))
    for ln in st[idx]["lines"]:
        a('<span class="flow-line">%s</span>' % esc(ln))
    a('</div>')
a('<div class="flow-link-b"></div></div>')

a('<div class="btn-primary flow-cta"><span>即刻定制</span>')
chev()
a('</div>')
a('<div class="fineprint"><span>本测评基于中国CHNS FFQ、美国NHANES FFQ等中美权威健康调查，已有</span>'
  '<span class="fineprint-strong">800000+</span><span>人完成评估</span></div></div>')

# ---------------- AWAKEN RENEWAL ----------------
a('<div class="section"><div class="sec-head"><div class="sec-bar"></div>')
a('<span class="sec-en">AWAKEN RENEWAL</span><span class="sec-zh">每日一袋 开启内在焕新</span></div>')
a('<div class="sec-line"></div><div class="orbit">')
a('<div class="orbit-center">')
sachet("sachet-xs", "Hello,", None)
a('</div>')
for b in d["benefits"]:
    a('<div class="orbit-item" style="%s"><div class="orbit-dot" '
      'style="background:radial-gradient(circle at 34%% 28%%, #FFFFFF 0%%, %s 100%%)">'
      '<span>%s</span></div><span class="orbit-title">%s</span><span class="orbit-sub">%s</span></div>'
      % (b["pos"], b["dot"], b["emoji"], esc(b["title"]), esc(b["sub"])))
a('</div></div>')

# ---------------- CUSTOMER SNAPSHOTS ----------------
c = d["cases"][0]
a('<div class="section"><div class="sec-head"><div class="sec-bar"></div>')
a('<span class="sec-en">CUSTOMER SNAPSHOTS</span><span class="sec-zh">已服务600000+用户</span></div>')
a('<div class="sec-line"></div>')
a('<div class="cases" style="margin-left:24px"><div class="pv-track"><div class="case">')
a('<div class="case-head"><div class="case-avatar" style="background:%s"></div>'
  '<div class="case-id"><span class="case-name">%s</span><span class="case-meta">%s</span></div></div>'
  % (c["avatarBg"], esc(c["name"]), esc(c["meta"])))
a('<div class="case-symptoms">')
for sy in c["symptoms"]:
    a('<div class="case-sym">%s</div>' % esc(sy))
a('</div>')
a('<div class="case-plan"><span class="case-plan-title">Ta的橘袋</span><div class="case-plan-icons">')
for ic in c["icons"]:
    a('<div class="case-plan-dot">%s</div>' % ic)
a('</div></div><div class="case-list">')
for it in c["items"]:
    a('<div class="case-row"><div class="case-pill-wrap">'
      '<div class="pill" style="background:linear-gradient(160deg, %s 0%%, %s 100%%)"></div></div>'
      % (it["pill"], it["cap"]))
    a('<div class="case-row-txt"><div class="case-row-head"><span class="case-row-name">%s</span>'
      '<span class="case-row-qty">×%s</span></div><span class="case-row-sub">%s</span></div></div>'
      % (esc(it["name"]), it["qty"], esc(it["sub"])))
a('</div></div></div></div>')
a('<div class="case-hint"><span class="case-hint-chev">‹‹</span><span>左滑查看更多搭配案例</span></div>')
a('<div class="btn-primary flow-cta"><span>定制我的橘袋</span>')
chev()
a('</div></div>')

# ---------------- 真实用户评价 ----------------
r = d["reviews"][0]
a('<div class="section"><div class="sec-head"><div class="sec-bar"></div>')
a('<span class="sec-en sec-en-sm">10,000 真实用户评价</span>')
a('<span class="sec-aside">全部评价 ›</span></div><div class="sec-line"></div>')
a('<div class="reviews" style="margin-left:24px"><div class="pv-track"><div class="review">')
a('<div class="review-shot" style="background:%s">' % r["shot"])
sachet("sachet-shot", "Hello,", "越来越好", ("2025", "03/31"))
a('</div><div class="review-stars">')
for _ in range(r["rating"]):
    a('<span class="review-star">★</span>')
a('</div>')
a('<span class="review-text">%s</span>' % esc(r["text"]))
a('<div class="review-user"><div class="review-avatar" style="background:%s"></div>'
  '<div class="review-user-main"><div class="review-user-row">'
  '<span class="review-name">%s</span><div class="review-level">%s</div>'
  % (r["avatarBg"], esc(r["name"]), esc(r["level"])))
for tg in r["tags"]:
    a('<div class="review-tag">%s</div>' % esc(tg))
a('</div><span class="review-meta">%s</span></div></div>' % esc(r["meta"]))
a('</div></div></div></div>')
a('<div class="dots">')
for i, _ in enumerate(d["reviews"]):
    a('<div class="dot %s"></div>' % ("dot-on" if i == 0 else ""))
a('</div>')
a('<div class="btn-outline reviews-btn"><span>查看真实评价1w+</span></div>')

# ---------------- 悬浮按钮 ----------------
a('<div class="fab"><div class="fab-coin"><div class="fab-coin-badge">55<span class="fab-coin-unit">橘币</span></div>'
  '<span class="fab-coin-text">返现</span></div>'
  '<div class="fab-top"><div class="fab-arrow"></div></div></div>')

a('<div class="footer-space"></div></div>')

html = ("<!doctype html><html><head><meta charset='utf-8'><style>\n"
        "html,body{margin:0;padding:0;}\n*{box-sizing:border-box;}\n"
        + css + "\n</style></head><body>" + "".join(P) + "</body></html>")

# data/home.js 里的 pos 是内联 style，也会带 rpx —— 最后统一扫一遍
html = re.sub(r"(-?[\d.]+)rpx", rpx, html)

os.makedirs(OUT_DIR, exist_ok=True)
open(OUT, "w", encoding="utf-8").write(html)
print("wrote", OUT, len(html), "bytes")
