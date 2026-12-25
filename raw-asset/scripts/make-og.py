from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"

W, H = 1200, 630
img = Image.new("RGB", (W, H), "#F5F1E8")
draw = ImageDraw.Draw(img)

# subtle grid
for x in range(0, W, 48):
    draw.line([(x, 0), (x, H)], fill=(232, 226, 214), width=1)
for y in range(0, H, 48):
    draw.line([(0, y), (W, y)], fill=(232, 226, 214), width=1)

# geometric composition
draw.rounded_rectangle([770, 80, 1010, 320], radius=24, fill="#D8C3AE")
draw.rounded_rectangle([880, 190, 1120, 430], radius=24, fill="#B08968")
draw.rounded_rectangle([960, 320, 1140, 500], radius=22, fill="#0A0A0A")
draw.ellipse([812, 470, 878, 536], fill="#B08968")

# logo mark
mark = Image.new("RGBA", (88, 88), (0, 0, 0, 0))
md = ImageDraw.Draw(mark)
md.rounded_rectangle([0, 0, 87, 87], radius=24, fill="#0A0A0A")
# white geometric R
md.polygon([(20, 22), (52, 22), (52, 62), (20, 62)], fill="#FFFFFF")
md.polygon([(52, 22), (66, 22), (40, 44)], fill="#F5F1E8")
md.ellipse([58, 54, 68, 64], fill="#F5F1E8")
img.paste(mark, (72, 60), mark)

bold = ImageFont.truetype(BOLD, 66)
med = ImageFont.truetype(BOLD, 30)
small = ImageFont.truetype(REG, 20)
tiny = ImageFont.truetype(BOLD, 15)

draw.text((176, 68), "Raw Asset", font=bold, fill="#0A0A0A")
draw.text((180, 156), "Premium digital assets for designers,", font=med, fill="#0A0A0A")
draw.text((180, 196), "developers and creators.", font=med, fill="#0A0A0A")

draw.text((180, 268), "Discover  ·  Purchase  ·  Create", font=small, fill="#6B6257")

draw.line([(180, 520), (1020, 520)], fill=(210, 202, 188), width=1)
draw.text((180, 544), "RAWASSET.COM", font=tiny, fill="#6B6257")
draw.text((1020, 544), "DIGITAL MARKETPLACE", font=tiny, fill="#6B6257", anchor="ra")

img.save(os.path.join(ROOT, "public/og.png"), optimize=True)
print("og.png written")
