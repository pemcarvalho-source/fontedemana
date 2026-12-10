#!/usr/bin/env python3
# Troca o fundo atrás do Paulo numa cena rosto já narrada (pedido do Paulo em 10/12/2026: o fecho com o pôr do sol de
# Tatooine do anúncio oficial). A Picsart não recorta pessoa no servidor (portrait/person só roda em iOS e macOS), então
# o recorte é local: modelo u2net_human_seg do rembg, baixado do GitHub:
#   curl -sSL -o /tmp/fdm/u2net_human_seg.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx
#   pip install --break-system-packages onnxruntime
# Uso: python3 -I fundo-atras-do-rosto.py <clipe da cena.mp4> <cena-N-rosto.png> [deslocamento do fundo] [limite de quadros]
# Troque a imagem e o recorte do fundo (linhas 't = ...' e 'reg = ...'); nunca logo ou marca da Wizards. Saída em /tmp/fdm/bg6/raw.mp4.
# Uns 1 s por quadro na CPU. A caixa do título (o .png) volta por cima no fim.

import cv2, numpy as np, onnxruntime as ort, sys, os
W, H = 1080, 1920
sess = ort.InferenceSession('/tmp/fdm/u2net_human_seg.onnx', providers=['CPUExecutionProvider'])
inp = sess.get_inputs()[0].name
def mask_of(frame):
    im = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    x = cv2.resize(im, (320, 320), interpolation=cv2.INTER_LANCZOS4)
    x = (x - np.array([0.485, 0.456, 0.406])) / np.array([0.229, 0.224, 0.225])
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    m = sess.run(None, {inp: x})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-8)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
# fundo: lado do Star Wars do anúncio oficial (sem o logo do Magic), largura cheia, céu dos dois sóis no alto
t = cv2.imread('/tmp/fdm/teaser.jpg')[4:567, 4:1004]
reg = t[0:492, 560:1000]
top = cv2.resize(reg, (W, int(492 * W / 440)), interpolation=cv2.INTER_LANCZOS4)
OFF = int(sys.argv[3]) if len(sys.argv) > 3 else 60
bg = cv2.resize(cv2.GaussianBlur(cv2.resize(reg, (W, H)), (0, 0), 25), (W, H)) * 0.55
bg = bg.astype(np.uint8)
y0 = OFF
h = min(top.shape[0], H - y0)
bg[y0:y0 + h] = top[:h]
# emenda suave embaixo da imagem
fade = 120
for k in range(fade):
    yy = y0 + h - fade + k
    a = k / fade
    blurred = cv2.GaussianBlur(cv2.resize(reg, (W, H)), (0, 0), 25)[yy] * 0.55
    bg[yy] = (top[h - fade + k] * (1 - a) + blurred * a).astype(np.uint8)
bg = cv2.GaussianBlur(bg, (0, 0), 1.6)
ov = cv2.imread(sys.argv[2], cv2.IMREAD_UNCHANGED)
ova = ov[:, :, 3:4].astype(np.float32) / 255.0
cap = cv2.VideoCapture(sys.argv[1])
out = cv2.VideoWriter('/tmp/fdm/bg6/raw.mp4', cv2.VideoWriter_fourcc(*'mp4v'), 30, (W, H))
prev = None; n = 0
lim = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9
while n < lim:
    ok, f = cap.read()
    if not ok: break
    m = mask_of(f)
    m = m if prev is None else 0.6 * m + 0.4 * prev
    prev = m
    a = np.clip((m - 0.15) / 0.7, 0, 1)
    a = cv2.GaussianBlur(a, (0, 0), 2.5)[:, :, None]
    zoom = 1 + 0.05 * n / 204
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, zoom)
    b = cv2.warpAffine(bg, M, (W, H), borderMode=cv2.BORDER_REFLECT)
    o = f * a + b * (1 - a)
    o = ov[:, :, :3] * ova + o * (1 - ova)
    out.write(o.astype(np.uint8)); n += 1
    if n == 1 or n % 50 == 0: cv2.imwrite(f'/tmp/fdm/bg6/q{n}.jpg', o.astype(np.uint8))
out.release(); print('quadros', n)
