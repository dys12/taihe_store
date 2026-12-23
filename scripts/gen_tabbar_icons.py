#!/usr/bin/env python3
"""生成 tabBar 图标。只需 Pillow，无需其它依赖。

用法:  python3 scripts/gen_tabbar_icons.py
输出:  images/tab/*.png （96x96 透明底）

选中配色读取 app.json 的 tabBar.selectedColor；未选中颜色及线宽由 NORMAL / STROKE 配置。
"""

import json
import os

from PIL import Image, ImageColor, ImageDraw

SIZE = 96        # 导出尺寸（微信会按设备 dpr 自动缩放）
SS = 4           # 超采样倍数，用来做抗锯齿
S = SIZE * SS
STROKE = 0.070   # 线宽，相对画布比例

NORMAL = (51, 51, 51, 255)      # #333333 未选中
APP_CONFIG_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                               "app.json")
with open(APP_CONFIG_PATH, encoding="utf-8") as config_file:
    ACTIVE = ImageColor.getcolor(json.load(config_file)["tabBar"]["selectedColor"], "RGBA")


def px(v):
    return v * S


# ---------------------------------------------------------------- 图形

def draw_home(d, c, w):
    """实心房子，门是挖空的"""
    d.polygon([(px(.05), px(.48)), (px(.50), px(.09)), (px(.95), px(.48))], fill=c)
    d.rectangle([px(.19), px(.42), px(.81), px(.91)], fill=c)
    # RGBA 直接写入像素，填透明即为挖空
    d.rounded_rectangle([px(.40), px(.63), px(.60), px(.91)], radius=px(.05),
                        fill=(0, 0, 0, 0))


def draw_product(d, c, w):
    """回形针（真机的「产品」图标），画正的再整体转 40 度"""
    d.rounded_rectangle([px(.30), px(.10), px(.70), px(.82)], radius=px(.20),
                        outline=c, width=w)
    d.rounded_rectangle([px(.42), px(.22), px(.58), px(.70)], radius=px(.08),
                        outline=c, width=w)


def draw_report(d, c, w):
    """速写板 / 报告"""
    d.rounded_rectangle([px(.35), px(.06), px(.65), px(.21)], radius=px(.05),
                        outline=c, width=w)
    d.rounded_rectangle([px(.16), px(.15), px(.84), px(.90)], radius=px(.12),
                        outline=c, width=w)
    d.line([(px(.32), px(.41)), (px(.68), px(.41))], fill=c, width=w)
    d.line([(px(.32), px(.57)), (px(.68), px(.57))], fill=c, width=w)
    d.line([(px(.32), px(.73)), (px(.55), px(.73))], fill=c, width=w)


def draw_cart(d, c, w):
    d.line([(px(.08), px(.16)), (px(.22), px(.16)), (px(.36), px(.62))],
           fill=c, width=w, joint="curve")
    d.line([(px(.26), px(.32)), (px(.90), px(.32)), (px(.77), px(.62)), (px(.36), px(.62))],
           fill=c, width=w, joint="curve")
    d.ellipse([px(.40), px(.76), px(.53), px(.89)], fill=c)
    d.ellipse([px(.66), px(.76), px(.79), px(.89)], fill=c)


def draw_mine(d, c, w):
    d.ellipse([px(.33), px(.12), px(.67), px(.46)], outline=c, width=w)
    # 180°->360° 走的是上半圈，正好当肩膀
    d.arc([px(.15), px(.50), px(.85), px(1.12)], start=180, end=360, fill=c, width=w)


ICONS = {
    "home": (draw_home, 0),
    "product": (draw_product, 40),   # 顺时针转 40 度
    "report": (draw_report, 0),
    "cart": (draw_cart, 0),
    "mine": (draw_mine, 0),
}


def render(fn, color, width, angle):
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    fn(ImageDraw.Draw(img), color, width)
    if angle:
        img = img.rotate(-angle, resample=Image.BICUBIC, expand=False)
    return img.resize((SIZE, SIZE), Image.LANCZOS)


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = os.path.join(root, "images", "tab")
    os.makedirs(out_dir, exist_ok=True)

    width = max(2, int(round(STROKE * S)))

    # 清掉旧图标，避免改名后留下死文件（如 category.png / assess.png）
    for f in os.listdir(out_dir):
        if f.endswith(".png"):
            os.remove(os.path.join(out_dir, f))

    for name, (fn, angle) in ICONS.items():
        render(fn, NORMAL, width, angle).save(os.path.join(out_dir, "%s.png" % name))
        render(fn, ACTIVE, width, angle).save(os.path.join(out_dir, "%s-active.png" % name))
        print("  images/tab/%s.png  images/tab/%s-active.png" % (name, name))

    print("\n完成，共 %d 个文件 -> %s" % (len(ICONS) * 2, out_dir))


if __name__ == "__main__":
    main()
