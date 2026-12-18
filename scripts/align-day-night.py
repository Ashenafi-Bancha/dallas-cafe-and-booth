"""Builds the three lined-up frames behind the "One day at Dallas" scroll scene.

The day and night photos were taken from almost, but not exactly, the same spot. This warps the
night photo so the building sits where it does in the day photo, and grades the day photo into a
golden-hour frame. Output goes to image-sources/, ready for `npm run images`.

Needs Python with numpy and Pillow:  python scripts/align-day-night.py
"""
import numpy as np
from PIL import Image, ImageFilter

SRC = "image-sources"
day = Image.open(f"{SRC}/pavilion_day.jpg").convert("RGB")
night = Image.open(f"{SRC}/pavilion_night.jpg").convert("RGB")
W, H = day.size

# The same spots in each photo: (day x, day y, night x, night y, weight).
# The roofline and sign weigh most, because that is where a mismatch shows.
PAIRS = np.array([
    (55, 152, 67, 192, 3), (60, 215, 68, 245, 3), (423, 148, 425, 172, 4), (618, 143, 600, 165, 4),
    (617, 184, 600, 208, 4), (424, 190, 432, 213, 4), (778, 130, 733, 148, 2), (997, 118, 990, 117, 3),
    (997, 195, 985, 190, 3), (125, 220, 97, 247, 1), (280, 217, 270, 240, 2), (585, 215, 549, 222, 1),
    (90, 545, 92, 553, 1), (282, 537, 268, 537, 2), (714, 562, 692, 547, 2), (895, 572, 882, 558, 2),
    (586, 553, 555, 557, 1), (478, 310, 475, 298, 1), (537, 310, 545, 298, 1), (765, 749, 735, 749, 1),
    (400, 630, 400, 612, 1),
], float)

# Perspective (homography) fit: keeps every straight line straight
rows, rhs = [], []
for dx, dy, nx, ny, w in PAIRS / [1000, 1000, 1000, 1000, 1]:
    rows += [[w * c for c in (dx, dy, 1, 0, 0, 0, -nx * dx, -nx * dy)], [w * c for c in (0, 0, 0, dx, dy, 1, -ny * dx, -ny * dy)]]
    rhs += [w * nx, w * ny]
h = np.r_[np.linalg.lstsq(np.array(rows), np.array(rhs), rcond=None)[0], 1].reshape(3, 3)

yy, xx = np.mgrid[0:H, 0:W]
at = np.c_[xx.ravel() / W, yy.ravel() / W, np.ones(W * H)] @ h.T
at = at[:, :2] / at[:, 2:] * W
X, Y = np.clip(at[:, 0], 0, W - 1.001), np.clip(at[:, 1], 0, H - 1.001)
x0, y0 = X.astype(int), Y.astype(int)
fx, fy = (X - x0)[:, None], (Y - y0)[:, None]
px = np.asarray(night, float)
out = (px[y0, x0] * (1 - fx) + px[y0, x0 + 1] * fx) * (1 - fy) + (px[y0 + 1, x0] * (1 - fx) + px[y0 + 1, x0 + 1] * fx) * fy
night_aligned = Image.fromarray(out.reshape(H, W, 3).round().astype("uint8")).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
night_aligned.save(f"{SRC}/scene_night.jpg", quality=93)

# Golden hour: lower the exposure, warm the light, and turn the blue sky amber towards the roofline
d = np.asarray(day, float) / 255
lum = d @ [0.3, 0.59, 0.11]
v = (np.arange(H) / H)[:, None]
sky = np.clip((d[..., 2] - d[..., 0] + 0.12) * 3.2, 0, 1)
sky = np.maximum(sky, np.clip((lum - 0.72) * 4, 0, 1)) * np.clip((0.27 - v) * 14, 0, 1)
sky = np.asarray(Image.fromarray((sky * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(2)), float)[..., None] / 255
ground = np.clip(d, 0, 1) ** 1.35 * np.array([1.08, 0.86, 0.64])
g = np.clip(v / 0.24, 0, 1)[..., None]
tint = (1 - g) * np.array([0.42, 0.40, 0.56]) + g * np.array([1.0, 0.66, 0.38])
sunset = tint * (0.62 + 0.5 * lum[..., None])
gold = ground * (1 - sky) + sunset * sky
Image.fromarray((np.clip(gold, 0, 1) * 255).astype("uint8")).save(f"{SRC}/scene_gold.jpg", quality=93)
