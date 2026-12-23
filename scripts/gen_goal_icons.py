"""生成健康目标线性图标，PNG 为透明底；修改路径定义即可替换图形。"""
import math
import re
from pathlib import Path
from PIL import Image, ImageDraw

PATHS = {
    'energy': [f'M {50 + math.cos(a) * 33} {50 + math.sin(a) * 33} L {50 + math.cos(a) * 43} {50 + math.sin(a) * 43}' for a in [i * math.pi / 4 for i in range(8)]],
    'skin': ['M 12 48 C 30 30 38 28 50 39 C 62 28 72 30 88 48 C 68 75 32 75 12 48 Z', 'M 12 48 C 30 43 40 53 50 49 C 60 53 72 43 88 48'],
    'immunity': ['M 50 12 L 82 24 L 80 51 C 78 71 64 82 50 89 C 36 82 22 71 20 51 L 18 24 Z'],
    'sleep': ['M 65 14 C 30 10 11 38 22 66 C 32 88 66 94 85 65 C 50 73 41 40 65 14 Z'],
    'cardiovascular': ['M 50 85 C 41 75 12 57 12 35 C 12 13 39 8 50 29 C 62 8 88 13 88 35 C 88 57 59 75 50 85 Z'],
    'digestion': ['M 45 14 L 47 43 C 59 25 79 36 81 52 C 85 78 67 87 50 77 C 37 70 27 79 25 88 L 13 88 C 10 65 20 57 36 64 C 51 72 70 70 69 54 C 69 43 56 37 53 51 C 39 57 33 43 33 14'],
    'brain': ['M 50 20 C 39 6 25 14 27 25 C 11 22 6 42 20 48 C 5 57 16 76 29 71 C 23 90 43 96 50 80 L 50 20', 'M 50 20 C 61 6 75 14 73 25 C 89 22 94 42 80 48 C 95 57 84 76 71 71 C 77 90 57 96 50 80', 'M 28 25 C 24 36 30 39 36 41', 'M 22 49 C 35 45 36 55 31 62', 'M 72 25 C 76 36 70 39 64 41', 'M 78 49 C 65 45 64 55 69 62'],
    'hair': [f'M {x} 12 C {x-20} 29 {x+20} 42 {x} 58 C {x-20} 75 {x+20} 87 {x} 91' for x in [28, 50, 72]],
    'eyes': ['M 8 50 C 28 14 72 14 92 50 C 72 86 28 86 8 50 Z'],
    'bones': ['M 31 61 L 57 35 C 49 27 51 15 59 13 C 68 11 73 17 73 24 C 81 22 89 28 88 37 C 87 46 79 49 73 45 L 47 71 C 52 80 47 89 38 88 C 29 88 24 81 26 75 C 17 77 11 69 13 60 C 15 51 26 50 31 61 Z'],
    'stress': ['M 60 8 L 20 55 L 45 55 L 38 92 L 82 40 L 57 40 Z'],
    'hpv': ['M 35 30 C 25 14 9 18 9 36 C 9 50 18 55 25 47 C 35 55 33 66 39 73 L 44 89 L 56 89 L 61 73 C 67 66 65 55 75 47 C 82 55 91 50 91 36 C 91 18 75 14 65 30', 'M 35 30 C 44 36 56 36 65 30 C 68 48 62 59 56 66 L 56 89', 'M 35 30 C 32 48 38 59 44 66 L 44 89']
}
ELLIPSES = {'energy': [(30, 30, 70, 70)], 'eyes': [(34, 34, 66, 66), (46, 46, 54, 54)], 'hpv': [(14, 32, 26, 49), (74, 32, 86, 49)]}


def path_points(source):
    tokens = re.findall(r'[MLCZ]|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?', source)
    points, cursor, origin, index = [], (0, 0), (0, 0), 0
    while index < len(tokens):
        command = tokens[index]
        index += 1
        if command in ('M', 'L'):
            cursor = (float(tokens[index]), float(tokens[index + 1]))
            index += 2
            points.append(cursor)
            if command == 'M':
                origin = cursor
        elif command == 'C':
            coordinates = [float(value) for value in tokens[index:index + 6]]
            index += 6
            start, control1, control2, end = cursor, coordinates[:2], coordinates[2:4], coordinates[4:]
            for step in range(1, 25):
                t, u = step / 24, 1 - step / 24
                points.append(tuple(u**3 * start[axis] + 3*u*u*t*control1[axis] + 3*u*t*t*control2[axis] + t**3*end[axis] for axis in (0, 1)))
            cursor = tuple(end)
        elif command == 'Z':
            points.append(origin)
        else:
            raise ValueError(f'Unsupported path command: {command}')
    return points


def render_icon(name, size=192):
    scale = size * 3 / 100
    image = Image.new('RGBA', (size * 3, size * 3), (0, 0, 0, 0))
    drawing = ImageDraw.Draw(image)
    color, stroke = (76, 78, 76, 255), round(4.5 * scale)
    for source in PATHS[name]:
        points = [(round(x * scale), round(y * scale)) for x, y in path_points(source)]
        drawing.line(points, fill=color, width=stroke, joint='curve')
        radius = stroke / 2
        for x, y in (points[0], points[-1]):
            drawing.ellipse((x-radius, y-radius, x+radius, y+radius), fill=color)
    for bounds in ELLIPSES.get(name, []):
        drawing.ellipse(tuple(round(value * scale) for value in bounds), outline=color, width=stroke)
    return image.resize((size, size), Image.Resampling.LANCZOS)


def write_icons(directory):
    directory.mkdir(parents=True, exist_ok=True)
    for name in PATHS:
        render_icon(name).save(directory / f'{name}.png', optimize=True)


if __name__ == '__main__':
    write_icons(Path(__file__).resolve().parent.parent / 'images' / 'assess' / 'goals')
    print(f'Generated {len(PATHS)} health-goal icons')
