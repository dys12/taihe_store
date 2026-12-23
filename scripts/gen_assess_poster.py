#!/usr/bin/env python3
"""生成 AI 健康测评问卷入口页的海报图。只需 Pillow，无需其它依赖。

用法:  python3 scripts/gen_assess_poster.py
输出:  images/assess/assess-poster.jpg （1500x2300，即 750x1150rpx 的 2 倍图）

设计说明：
  - 整体走 app 的「白底极简 + 砖红点缀」风格，暖米色底 + 柔和色块，
    与首屏 hero 图、needs 色板（#F2E7CE / #F3E3E5 / #E2EDEA）保持一致。
  - 竖构图按比例换算 rpx：canvas 1500px 宽 = 750rpx，字号 x2。
  - 页面里图片用 mode="widthFix" 铺满宽度，底部渐隐成纯色 #FAF6EE，
    和 page 背景同色，任何机型都不会露出裁切或白边。
  - 关键文字都收在中间 1000px 安全带内，改成 aspectFill 也不怕裁。

想换文案或配色，改下面 CONST 区的常量重跑一遍即可。
"""

import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'images', 'assess', 'assess-poster.jpg')

W, H = 1500, 2300          # 画布（750x1150rpx 的 2 倍）
CX = W // 2                # 水平中线

# ---------------------------------------------------------------- 常量

CREAM = (250, 246, 238)      # 页面底色（与 page 背景一致）
INK = (31, 31, 31)           # #1F1F1F 主文字
GRAY = (74, 74, 74)          # #4A4A4A 副文字
FAINT = (179, 168, 147)      # 小字灰（米色底上的浅棕灰）
BRICK = (184, 74, 56)        # #B84A38 主色
BRICK_DARK = (164, 65, 47)   # #A4412F
BRICK_LIGHT = (200, 106, 85) # #C86A55
BLUSH = (243, 227, 229)      # #F3E3E5
SAGE = (226, 237, 234)       # #E2EDEA
AMBER = (242, 231, 206)      # #F2E7CE
SAGE_DEEP = (122, 164, 140)
SAGE_MID = (185, 205, 190)
AMBER_DEEP = (211, 163, 42)
LINE_SOFT = (232, 223, 205)  # 装饰线 / 描边

FONT_DIR = '/usr/share/fonts/opentype/noto'
SANS_BOLD = 'NotoSansCJK-Bold.ttc'
SANS_MED = 'NotoSansCJK-Medium.ttc'
SERIF_SEMI = 'NotoSerifCJK-SemiBold.ttc'


# ---------------------------------------------------------------- 字体

def load_font(path, size, want='SC'):
    """Noto 的 .ttc 里装了多套字体，找名字里带 want 的那一份。"""
    for idx in range(8):
        try:
            f = ImageFont.truetype(os.path.join(FONT_DIR, path), size, index=idx)
        except Exception:
            break
        if want in f.getname()[0]:
            return f
    raise RuntimeError(f'在 {path} 里找不到 {want} 字体')


F_BRAND = load_font(SERIF_SEMI, 60)      # 顶部「十六本草」
F_BRAND_EN = load_font(SANS_MED, 30)     # 顶部英文小字
F_BADGE = load_font(SANS_MED, 36)        # 徽章
F_TITLE = load_font(SANS_BOLD, 172)      # 主标题
F_SUB = load_font(SERIF_SEMI, 66)        # 副标题
F_CHIP = load_font(SANS_MED, 40)         # 卖点胶囊
F_FINE = load_font(SANS_MED, 34)         # 底部小字
F_FINE_B = load_font(SANS_BOLD, 34)


# ---------------------------------------------------------------- 小工具

def text_w(draw, s, font, spacing=0):
    """带字距的整串宽度。"""
    w = sum(draw.textlength(c, font=font) for c in s)
    return w + spacing * (len(s) - 1)


def str_bbox(font, s, spacing=0):
    """整串（带字距）相对原点的包围盒。返回 (x0, y0, x1, y1, 总宽)。"""
    xs = 0
    boxes = []
    for c in s:
        boxes.append((xs, font.getbbox(c)))
        xs += font.getlength(c) + spacing
    x0 = min(x + b[0] for x, b in boxes)
    y0 = min(b[1] for x, b in boxes)
    x1 = max(x + b[2] for x, b in boxes)
    y1 = max(b[3] for x, b in boxes)
    total = sum(font.getlength(c) for c in s) + spacing * (len(s) - 1)
    return x0, y0, x1, y1, total


def draw_spaced(draw, x, y, s, font, fill, spacing=0):
    """逐字绘制（支持字距），(x, y) 是整串的左上原点。"""
    for c in s:
        draw.text((x, y), c, font=font, fill=fill)
        x += draw.textlength(c, font=font) + spacing


def center_text(draw, cy, s, font, fill, spacing=0):
    """按视觉包围盒居中（x 居中、y 中心对齐），返回 (x0, y0, x1, y1)。"""
    x0, y0, x1, y1, _ = str_bbox(font, s, spacing)
    x = CX - (x0 + x1) / 2
    y = cy - (y0 + y1) / 2
    draw_spaced(draw, x, y, s, font, fill, spacing)
    return x + x0, y + y0, x + x1, y + y1


def v_gradient(size, c1, c2):
    """竖向渐变底。"""
    w, h = size
    base = Image.new('RGB', size)
    px = base.load()
    for y in range(h):
        t = y / max(h - 1, 1)
        px_row = tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))
        for x in range(w):
            px[x, y] = px_row
    return base


def soft_blob(img, cx, cy, rx, ry, color, blur=90, alpha=200):
    """柔和的半透明色块。"""
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=color + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(layer)


def dashed_ring(draw, cx, cy, r, color, width, seg=26, gap_deg=5.0):
    """虚线圆环。"""
    step = 360.0 / seg
    for k in range(seg):
        a0 = k * step + gap_deg / 2
        a1 = (k + 1) * step - gap_deg / 2
        draw.arc([cx - r, cy - r, cx + r, cy + r], a0, a1, fill=color, width=width)


def ring(draw, cx, cy, r, color, width):
    draw.arc([cx - r, cy - r, cx + r, cy + r], 0, 360, fill=color, width=width)


def paste_center(img, layer, cx, cy):
    img.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)))


def sparkle(draw, cx, cy, r, color):
    """四角星。"""
    k = r * 0.16
    draw.polygon([
        (cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k),
        (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)
    ], fill=color)


def leaf_layer(length, width, c1, c2, angle=0, vein=FAINT):
    """画一片叶子：两条三次贝塞尔拼出叶形，再整体旋转。叶尖朝右。"""
    pad = int(length * 0.5)
    L = Image.new('RGBA', (int(length) + pad * 2, int(width * 6)), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    cx0, cy0 = L.width / 2, L.height / 2
    tip = (cx0 - length / 2, cy0)
    base = (cx0 + length / 2, cy0)
    w2 = width * 1.9
    pts_top = bezier(tip, (cx0 - length * 0.08, cy0 - w2), (cx0 + length * 0.32, cy0 - width * 1.15), base)
    pts_bot = bezier(base, (cx0 + length * 0.32, cy0 + width * 1.15), (cx0 - length * 0.08, cy0 + w2), tip)
    d.polygon(pts_top + pts_bot[1:], fill=c1)
    # 叶脉 + 高光，浅一点的颜色压一压
    d.line([tip, base], fill=vein + (150,), width=max(2, length // 60))
    d.ellipse([cx0 - length * 0.36, cy0 - width * 0.55, cx0 + length * 0.02, cy0 + width * 0.55],
              fill=c2 + (110,))
    if angle:
        L = L.rotate(angle, resample=Image.BICUBIC, expand=True)
    return L


def bezier(p0, p1, p2, p3, n=48):
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1 - t
        x = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def heart_layer(size, c1, c2):
    """爱心：参数曲线画形 + 渐变 + 高光。"""
    L = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    s = size / 36.0
    pts = []
    for i in range(200):
        t = i / 199 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((size / 2 + x * s * 1.05, size / 2 - y * s * 0.95))
    d.polygon(pts, fill=c1)
    # 左上高光
    hl = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    dh = ImageDraw.Draw(hl)
    dh.ellipse([size * 0.30, size * 0.18, size * 0.56, size * 0.46], fill=c2 + (90,))
    hl = hl.filter(ImageFilter.GaussianBlur(size * 0.06))
    L.alpha_composite(hl)
    return L


def pill_layer(length, height, c1, c2, angle=0):
    """胶囊：圆角矩形 + 双色渐变 + 高光。"""
    L = Image.new('RGBA', (length + 40, height + 40), (0, 0, 0, 0))
    pill = v_gradient((length, height), c1, c2)
    mask = Image.new('L', (length, height), 0)
    dm = ImageDraw.Draw(mask)
    dm.rounded_rectangle([0, 0, length, height], radius=height // 2, fill=255)
    L.paste(pill, (20, 20), mask)
    d = ImageDraw.Draw(L)
    d.ellipse([20 + length * 0.08, 20 + height * 0.16, 20 + length * 0.28, 20 + height * 0.62],
              fill=(255, 255, 255, 110))
    if angle:
        L = L.rotate(angle, resample=Image.BICUBIC, expand=True)
    return L


def soft_shadow(img, cx, cy, w, h):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], fill=(120, 90, 60, 60))
    layer = layer.filter(ImageFilter.GaussianBlur(30))
    img.alpha_composite(layer)


# ---------------------------------------------------------------- 绘制

img = v_gradient((W, H), (252, 249, 242), CREAM).convert('RGBA')
draw = ImageDraw.Draw(img)

# 背景柔色块
soft_blob(img, 1180, 430, 470, 330, BLUSH, alpha=170)
soft_blob(img, 300, 1560, 500, 360, SAGE, alpha=150)
soft_blob(img, 1260, 1620, 380, 300, AMBER, alpha=170)
soft_blob(img, 420, 560, 300, 220, SAGE, alpha=110)

# ==================== 顶部品牌 ====================
center_text(draw, 112, '十六本草', F_BRAND, INK, spacing=10)
center_text(draw, 205, 'AI HEALTH ASSESSMENT', F_BRAND_EN, FAINT, spacing=8)

# ==================== 主标题区 ====================
# 徽章
badge_txt = 'AI 智能健康评估'
badge_w = int(text_w(draw, badge_txt, F_BADGE, 6) + 76)
badge_x, badge_y, badge_h = CX - badge_w // 2, 330, 78
draw.rounded_rectangle([badge_x, badge_y, badge_x + badge_w, badge_y + badge_h],
                       radius=badge_h // 2, fill=(249, 235, 233, 255), outline=(238, 210, 205), width=2)
center_text(draw, badge_y + badge_h / 2, badge_txt, F_BADGE, BRICK, spacing=6)

# 标题第一行：开启 + AI 高亮胶囊（整行作为一个整体居中）
title_cy = 560
_, y0o, _, y1o, w_open = str_bbox(F_TITLE, '开启')
_, y0a, _, y1a, w_ai = str_bbox(F_TITLE, 'AI')
ai_pad_x, ai_pad_y = 38, 24
ai_w = int(w_ai + ai_pad_x * 2)
line1_w = w_open + 34 + ai_w
x_open = CX - line1_w / 2
draw_spaced(draw, x_open, title_cy - (y0o + y1o) / 2, '开启', F_TITLE, INK)
ai_x = x_open + w_open + 34
ai_y = title_cy - (y0a + y1a) / 2 - ai_pad_y
ai_h = int(y1a - y0a + ai_pad_y * 2)
draw.rounded_rectangle([ai_x, ai_y, ai_x + ai_w, ai_y + ai_h],
                       radius=52, fill=(255, 252, 246, 255), outline=LINE_SOFT, width=3)
draw_spaced(draw, ai_x + ai_pad_x, title_cy - (y0a + y1a) / 2, 'AI', F_TITLE, BRICK)
# 标题第二行
center_text(draw, 726, '健康测评', F_TITLE, INK)

# ==================== 副标题 ====================
sub_cy = 912
line_w = 150
draw.line([CX - 340 - line_w, sub_cy, CX - 340, sub_cy], fill=LINE_SOFT, width=3)
draw.line([CX + 340, sub_cy, CX + 340 + line_w, sub_cy], fill=LINE_SOFT, width=3)
for sx in (CX - 386, CX + 386):
    draw.polygon([(sx, sub_cy - 11), (sx + 11, sub_cy), (sx, sub_cy + 11), (sx - 11, sub_cy)], fill=BRICK_LIGHT)
center_text(draw, sub_cy, '更了解你，更适合你', F_SUB, GRAY, spacing=8)

# ==================== 中央插画：靶环 + 爱心嫩芽 ====================
icy, icx = 1300, CX
soft_shadow(img, icx, icy + 240, 760, 120)

dashed_ring(draw, icx, icy, 330, (216, 203, 180), 5, seg=30, gap_deg=6)
ring(draw, icx, icy, 285, AMBER_DEEP, 6)
ring(draw, icx, icy, 240, SAGE_MID, 5)
ring(draw, icx, icy, 198, BRICK, 7)

# 中心圆盘
disc_r = 152
disc = v_gradient((disc_r * 2, disc_r * 2), (255, 250, 241), (246, 233, 228))
mask = Image.new('L', (disc_r * 2, disc_r * 2), 0)
ImageDraw.Draw(mask).ellipse([0, 0, disc_r * 2, disc_r * 2], fill=255)
layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
layer.paste(disc, (icx - disc_r, icy - disc_r), mask)
img.alpha_composite(layer)
ring(draw, icx, icy, disc_r, (238, 213, 200), 4)

# 爱心 + 嫩芽
heart = heart_layer(180, (196, 89, 75), (255, 236, 228))
paste_center(img, heart, icx - 14, icy + 6)
sprout = leaf_layer(170, 46, SAGE_DEEP, (166, 202, 178), angle=-70)
paste_center(img, sprout, icx + 40, icy - 108)

# 环上的刻度点
for deg in range(0, 360, 45):
    rad = math.radians(deg)
    x = icx + math.cos(rad) * 198
    y = icy + math.sin(rad) * 198
    draw.ellipse([x - 9, y - 9, x + 9, y + 9], fill=BRICK if deg % 90 == 0 else AMBER_DEEP)

# ==================== 漂浮元素（坐标 = 叶尖 / 胶囊中心） ====================
for (lx, ly, ang, size) in [
    (252, 950, -28, 240),
    (1262, 1030, 158, 210),
    (288, 1640, 138, 160),
    (1230, 1560, -62, 190),
]:
    paste_center(img, leaf_layer(size, size * 0.30, SAGE_MID, (214, 231, 218), angle=ang), lx, ly)
paste_center(img, pill_layer(330, 132, (239, 203, 107), AMBER_DEEP, angle=-24), 1230, 1500)
paste_center(img, pill_layer(240, 96, (226, 214, 196), (199, 182, 158), angle=14), 268, 600)

for (sx, sy, sr, sc) in [
    (400, 830, 26, BRICK), (1160, 1290, 20, AMBER_DEEP),
    (1150, 760, 16, FAINT), (540, 1720, 18, SAGE_DEEP),
    (1080, 1760, 24, BRICK_LIGHT), (330, 1160, 14, AMBER_DEEP),
]:
    sparkle(draw, sx, sy, sr, sc)
for (dx, dy, dr) in [(880, 700, 8), (620, 1890, 7), (980, 1680, 8), (330, 1080, 6), (1210, 900, 7)]:
    draw.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=(216, 200, 178))
# 医疗小十字
for (px, py, pl) in [(1250, 1220, 26), (585, 980, 22)]:
    draw.rectangle([px - pl, py - pl // 4, px + pl, py + pl // 4], fill=SAGE_DEEP)
    draw.rectangle([px - pl // 4, py - pl, px + pl // 4, py + pl], fill=SAGE_DEEP)

# ==================== 卖点胶囊 ====================
chips = ['13大健康需求', '中美权威量表', '约3分钟完成']
chip_gap, chip_h, dot_r = 30, 92, 13
chip_ws = [int(text_w(draw, t, F_CHIP, 4) + 140) for t in chips]
total = sum(chip_ws) + chip_gap * (len(chips) - 1)
x = CX - total // 2
cy_chip = 1910
for t, cw in zip(chips, chip_ws):
    draw.rounded_rectangle([x, cy_chip - chip_h // 2, x + cw, cy_chip + chip_h // 2],
                           radius=chip_h // 2, fill=(255, 255, 255, 235), outline=LINE_SOFT, width=2)
    dot_x = x + 44
    draw.ellipse([dot_x - dot_r, cy_chip - dot_r, dot_x + dot_r, cy_chip + dot_r], fill=BRICK)
    _, y0, _, y1, _ = str_bbox(F_CHIP, t, 4)
    draw_spaced(draw, dot_x + 30, cy_chip - (y0 + y1) / 2, t, F_CHIP, (107, 93, 75), spacing=4)
    x += cw + chip_gap

# ==================== 底部小字 ====================
center_text(draw, 1985, '本测评基于中国CHNS FFQ、美国NHANES FFQ等权威健康调查', F_FINE, FAINT)
# 第二行混排：常规 + 加粗数字
line2a, line2b, line2c = '已有 ', '800000+', ' 人完成评估'
w2 = text_w(draw, line2a, F_FINE) + text_w(draw, line2b, F_FINE_B) + text_w(draw, line2c, F_FINE)
x = CX - w2 / 2
_, y0, _, y1, _ = str_bbox(F_FINE, line2a)
y2 = 2041 - (y0 + y1) / 2
draw_spaced(draw, x, y2, line2a, F_FINE, FAINT)
x += text_w(draw, line2a, F_FINE)
draw_spaced(draw, x, y2, line2b, F_FINE_B, BRICK)
x += text_w(draw, line2b, F_FINE_B)
draw_spaced(draw, x, y2, line2c, F_FINE, FAINT)

# ==================== 底部渐隐到页面底色（给悬浮按钮留白） ====================
fade = Image.new('RGBA', (W, 220), (0, 0, 0, 0))
fpx = fade.load()
for y in range(220):
    a = int(255 * y / 220)
    for fx in range(W):
        fpx[fx, y] = CREAM + (a,)
img.alpha_composite(fade, (0, H - 220))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.convert('RGB').save(OUT, quality=90)
print('已生成', OUT, f'({W}x{H})')
