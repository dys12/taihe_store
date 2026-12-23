"""Generate the questionnaire's cartoon portraits with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'images' / 'assess'


def portrait(female):
    image = Image.new('RGBA', (600, 700))
    d = ImageDraw.Draw(image)
    hair = '#49352F'
    skin = '#FFD9B8'
    d.ellipse((45, 55, 555, 565), fill='#F8E8DD' if female else '#E8EDE5')
    if female:
        d.rounded_rectangle((139, 105, 461, 556), radius=150, fill=hair)
    # Shoulders, neck and collar.
    d.rounded_rectangle((88, 452, 512, 730), radius=135,
                        fill='#CB7D6C' if female else '#829C8A')
    d.rounded_rectangle((255, 397, 345, 502), radius=38, fill=skin)
    d.polygon([(235, 459), (300, 500), (264, 537), (207, 474)], fill='#FFF8EF')
    d.polygon([(365, 459), (300, 500), (336, 537), (393, 474)], fill='#FFF8EF')
    # Ears and face.
    d.ellipse((151, 265, 205, 340), fill=skin)
    d.ellipse((395, 265, 449, 340), fill=skin)
    d.rounded_rectangle((179, 141, 421, 437), radius=115, fill=skin)
    if female:
        d.pieslice((168, 99, 430, 288), 180, 360, fill=hair)
        d.polygon([(175, 203), (356, 158), (414, 269), (422, 170), (304, 113)], fill=hair)
        d.ellipse((395, 201, 426, 233), fill='#D9967D')
    else:
        d.rounded_rectangle((164, 106, 431, 245), radius=70, fill=hair)
        d.polygon([(177, 211), (177, 284), (199, 255), (218, 195),
                   (287, 212), (353, 180), (403, 237), (420, 277), (426, 183)], fill=hair)
    for x in (247, 353):
        d.arc((x-21, 265, x+18, 283), 195, 335, fill=hair, width=6)
        d.ellipse((x-7, 294, x+7, 315), fill=hair)
        d.ellipse((x-35, 328, x+5, 349), fill='#F3AE98')
    d.arc((268, 329, 332, 378), 15, 165, fill='#A85E4B', width=6)
    d.line((300, 318, 294, 334, 304, 337), fill='#E6AE8C', width=4)
    d.ellipse((294, 554, 306, 566), fill='#FFF8EF')
    d.ellipse((294, 604, 306, 616), fill='#FFF8EF')
    image.resize((360, 420), Image.Resampling.LANCZOS).save(
        OUT / ('gender-female.png' if female else 'gender-male.png'))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    portrait(False)
    portrait(True)
