#!/usr/bin/env python3
"""压缩小程序图片，让代码包低于微信 2MB 上限。只需 Pillow。

用法:  python3 scripts/compress_images.py
约定（2026-10-23 起）：
  - 大图原件**不放项目里**，统一放在项目外的 ../素材原图/ 目录
    （微信开发者工具的 Linux 版扫描项目文件时可能被异常文件搞崩，
     原件外置后代码包天然不超限，也不依赖 packOptions.ignore）
  - 产品图 3000x3000 -> 750x750 存到 images/products-compressed/
    （页面里只显示 180rpx 小图，3 倍屏也够）
  - 活动图 PNG -> JPG 1200 宽，存到 images/promos/*.jpg
  - 代码引用一律指压缩图，原件随时可换
想调目标尺寸/质量，改下面配置重跑即可。
"""

import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.normpath(os.path.join(ROOT, '..', '素材原图'))

PRODUCTS_SRC = os.path.join(SRC, 'products')
PRODUCTS_OUT = os.path.join(ROOT, 'images', 'products-compressed')
PROMOS_SRC = SRC
PROMOS_OUT = os.path.join(ROOT, 'images', 'promos')

PRODUCT_W, PRODUCT_Q = 750, 78
PROMO_W, PROMO_Q = 1200, 84


def compress_products():
    os.makedirs(PRODUCTS_OUT, exist_ok=True)
    for fn in sorted(os.listdir(PRODUCTS_SRC)):
        if not fn.lower().endswith(('.jpg', '.jpeg')):
            continue
        fp = os.path.join(PRODUCTS_SRC, fn)
        out = os.path.join(PRODUCTS_OUT, fn)
        before = os.path.getsize(fp)
        im = Image.open(fp).convert('RGB')
        if im.width > PRODUCT_W:
            h = int(im.height * PRODUCT_W / im.width)
            im = im.resize((PRODUCT_W, h), Image.LANCZOS)
        im.save(out, quality=PRODUCT_Q, optimize=True, progressive=True)
        after = os.path.getsize(out)
        print(f'{fp}: {before/1024:5.0f}KB -> {out}: {after/1024:5.0f}KB')


def compress_promos():
    for name in ('promo-nutrition', 'promo-light'):
        fp = os.path.join(PROMOS_SRC, name + '.png')
        out = os.path.join(PROMOS_OUT, name + '.jpg')
        before = os.path.getsize(fp)
        im = Image.open(fp).convert('RGB')
        if im.width > PROMO_W:
            h = int(im.height * PROMO_W / im.width)
            im = im.resize((PROMO_W, h), Image.LANCZOS)
        im.save(out, quality=PROMO_Q, optimize=True, progressive=True)
        after = os.path.getsize(out)
        print(f'{fp}: {before/1024:5.0f}KB -> {out}: {after/1024:5.0f}KB')


if __name__ == '__main__':
    compress_products()
    compress_promos()
