"""근접 보기용 마디 주름 맵을 만든다 → public/models/gayageum_hands_detail.webp

지금 GLB의 요철 맵(2048 JPEG)은 색 채널을 줄여 담는 바람에 마디 주름이 10~45%밖에 남아 있지 않다.
고해상 원본(4096 PNG)과의 '차이'만 뽑아, 주름이 있는 손가락·엄지 손등쪽만 담는다.

- 값 = 요철의 기울기 차이(±SPAN). 128이 '차이 없음'이라 빈 곳은 GLB의 요철 맵이 그대로 보인다.
- 가로 기울기와 세로 기울기를 위아래 흑백 두 장으로 나눈다(색으로 담으면 다시 뭉개진다).
- 자리(A, B)와 SPAN은 app/gayageum/skinMaterial.ts의 DETAIL_SHEET와 같아야 한다. tests/closeup.test.mjs가 확인한다.
- 원본 4096 PNG는 용량 때문에 저장소에 없다. 손 에셋 원본 묶음의 skin_normal.png를 쓴다.

쓰는 법: python3 make_detail.py <원본 skin_normal.png 4096> <GLB에서 꺼낸 skin_normal.jpg 2048> <저장할 webp>
"""
import io
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
SIZE = 4096
A = (1792, 384, 2304, 1280)  # 네 손가락 손등쪽: x, y, 너비, 높이(4096 기준)
B = (1832, 1952, 896, 576)  # 엄지 손등쪽
SPAN = 0.8
QUALITY = 72


def slope(rgb):
    n = rgb.astype(np.float32) / 127.5 - 1
    z = np.maximum(n[..., 2], 0.2)
    return np.stack([n[..., 0] / z, n[..., 1] / z], -1)


def main(source, web, out):
    high = np.asarray(Image.open(source).convert("RGB"))
    low = np.asarray(Image.open(web).convert("RGB").resize((SIZE, SIZE), Image.BILINEAR))  # GPU의 선형 보간과 같게
    width, height = A[2], A[3] + B[3]
    sheet = np.full((height * 2, width), 128, np.uint8)
    for (x, y, w, h), top in ((A, 0), (B, A[3])):
        box = (slice(y, y + h), slice(x, x + w))
        gap = np.clip(slope(high[box]) - slope(low[box]), -SPAN, SPAN)
        # 가장자리는 0으로 스며들게 해 경계가 보이지 않게 한다.
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).rectangle([40, 40, w - (1 if x + w == SIZE else 41), h - 41], fill=255)
        gap *= (np.asarray(mask.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255)[..., None]
        for plane in (0, 1):
            sheet[plane * height + top : plane * height + top + h, 0:w] = np.clip(np.round(128 + gap[..., plane] / SPAN * 127), 0, 255)
    data = io.BytesIO()
    Image.fromarray(sheet).convert("RGB").save(data, "WEBP", quality=QUALITY, method=6)
    with open(out, "wb") as file:
        file.write(data.getvalue())
    print(out, sheet.shape[::-1], f"{len(data.getvalue()) / 1024:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:4])
