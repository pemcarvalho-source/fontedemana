#!/usr/bin/env python3
# Fundo do fecho do Debate (pedido do Paulo em 12/12/2026): atrás do Paulo, uma carta de cada lado (os dois lados do
# debate), no alto, ao lado da cabeça e acima dos ombros, sobre as duas artes borradas. Feito no "nave ou dragão" de 13/12.
# Recorte = pessoa (u2net_human_seg do rembg) OU tudo que difere da parede (a carta que ele mostra na mão não some).
# Preparar (uma vez):
#   curl -sSL -o /tmp/fdm/u2net_human_seg.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx
#   pip install --break-system-packages onnxruntime
# Uso (vídeo do iPhone 1080x1920, antes do --narrar; a saída entra no lugar do cena_N):
#   python3 -I fundo-cartas-lados.py <cena.mov> <carta-esquerda.jpg> <carta-direita.jpg> <saida.mp4> [--espelhar] [--esq x,y] [--dir x,y] [--largura 290]
# --espelhar: o vídeo veio espelhado (texto da carta ao contrário). Cartas: image_uris.large do Scryfall.
# Sem --esq/--dir, o script mede a cabeça e põe as cartas no vão ao lado dela, logo abaixo da caixa do título (y 600).
# Uns 1 s por quadro na CPU (o passo lento é o recorte; as máscaras ficam em /tmp/fdm/bg-lados/ para refazer rápido).
import cv2, numpy as np, sys, os, subprocess, argparse
ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('esq'); ap.add_argument('dir'); ap.add_argument('saida')
ap.add_argument('--espelhar', action='store_true'); ap.add_argument('--esq-pos', '--esq', dest='pe'); ap.add_argument('--dir-pos', '--dir', dest='pd')
ap.add_argument('--largura', type=int, default=290); ap.add_argument('--topo', type=int, default=600)
A = ap.parse_args()
W, H, SW, SH = 1080, 1920, 270, 480
T = '/tmp/fdm/bg-lados'; os.makedirs(T, exist_ok=True)
src = A.video
if A.espelhar:
    src = os.path.join(T, 'entrada-desespelhada.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A.video, '-vf', 'hflip', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-c:a', 'copy', src], check=True)

# 1) máscaras de pessoa (cache por arquivo)
cache = os.path.join(T, 'mascaras-' + os.path.basename(src) + '.npy')
if os.path.exists(cache):
    masks = np.load(cache)
else:
    import onnxruntime as ort
    sess = ort.InferenceSession('/tmp/fdm/u2net_human_seg.onnx', providers=['CPUExecutionProvider'])
    inp = sess.get_inputs()[0].name
    cap = cv2.VideoCapture(src); ms = []
    while True:
        ok, f = cap.read()
        if not ok: break
        im = cv2.cvtColor(f, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
        x = cv2.resize(im, (320, 320), interpolation=cv2.INTER_AREA)
        x = ((x - np.array([0.485, 0.456, 0.406])) / np.array([0.229, 0.224, 0.225])).transpose(2, 0, 1)[None].astype(np.float32)
        m = sess.run(None, {inp: x})[0][0, 0]
        m = (m - m.min()) / (m.max() - m.min() + 1e-8)
        ms.append((cv2.resize(m, (SW, SH)) * 255).astype(np.uint8))
    masks = np.stack(ms); np.save(cache, masks)
area = (masks > 128).mean(axis=(1, 2))
good = [i for i in range(len(masks)) if area[i] >= 0.25]
med = np.median(masks[good].astype(np.float32), axis=0) > 128

# 2) onde pôr as cartas: no vão ao lado da cabeça, abaixo do título
cw = A.largura; ch = int(cw * 936 / 672)
yc = A.topo + ch // 2 + 20
rows = range(int(A.topo / 4), min(SH, int((A.topo + ch) / 4)))
xl = min([np.where(med[y])[0].min() * 4 for y in rows if med[y].any()] or [W // 3])
xr = max([np.where(med[y])[0].max() * 4 for y in rows if med[y].any()] or [2 * W // 3])
pe = tuple(map(int, A.pe.split(','))) if A.pe else (max(cw // 2 + 15, xl // 2), yc)
pd = tuple(map(int, A.pd.split(','))) if A.pd else (min(W - cw // 2 + int(cw * 0.06), (xr + W) // 2 + 10), yc)
print('cabeça de x', xl, 'a', xr, '| carta esquerda', pe, '| direita', pd, '| largura', cw)

# 3) fundo: as duas artes borradas e escuras + as duas cartas inteiras, inclinadas para fora
E = cv2.imread(A.esq); D = cv2.imread(A.dir)
def cover(img, w, h):
    s = max(w / img.shape[1], h / img.shape[0])
    r = cv2.resize(img, (int(img.shape[1] * s) + 1, int(img.shape[0] * s) + 1))
    y = (r.shape[0] - h) // 2; x = (r.shape[1] - w) // 2
    return r[y:y + h, x:x + w]
arte = lambda c: c[int(c.shape[0] * 0.11):int(c.shape[0] * 0.53), int(c.shape[1] * 0.09):int(c.shape[1] * 0.91)]
base = np.hstack([cover(arte(E), W // 2, H), cover(arte(D), W - W // 2, H)]).astype(np.float32)
base = cv2.GaussianBlur(base, (0, 0), 28) * 0.42
def put_card(bg, card, cx, cy, w, ang):
    h = int(card.shape[0] * w / card.shape[1])
    c = cv2.resize(card, (w, h), interpolation=cv2.INTER_AREA)
    pad = 40
    canvas = np.zeros((h + 2 * pad, w + 2 * pad, 3), np.float32); alpha = np.zeros(canvas.shape[:2], np.float32)
    canvas[pad:pad + h, pad:pad + w] = c
    a = np.zeros((h, w), np.uint8); r = int(w * 0.045)
    cv2.rectangle(a, (r, 0), (w - r, h), 255, -1); cv2.rectangle(a, (0, r), (w, h - r), 255, -1)
    for px, py in [(r, r), (w - r, r), (r, h - r), (w - r, h - r)]: cv2.circle(a, (px, py), r, 255, -1)
    alpha[pad:pad + h, pad:pad + w] = a / 255.0
    M = cv2.getRotationMatrix2D((canvas.shape[1] / 2, canvas.shape[0] / 2), ang, 1.0)
    canvas = cv2.warpAffine(canvas, M, (canvas.shape[1], canvas.shape[0])); alpha = cv2.warpAffine(alpha, M, (alpha.shape[1], alpha.shape[0]))
    shadow = cv2.GaussianBlur(alpha, (0, 0), 18) * 0.7
    def blit(x0, y0, srcimg, al):
        ys, xs = max(0, -y0), max(0, -x0); ye = min(srcimg.shape[0], H - y0); xe = min(srcimg.shape[1], W - x0)
        d = bg[y0 + ys:y0 + ye, x0 + xs:x0 + xe]; aa = al[ys:ye, xs:xe, None]
        d[:] = srcimg[ys:ye, xs:xe] * aa + d * (1 - aa)
    x0 = int(cx - canvas.shape[1] / 2); y0 = int(cy - canvas.shape[0] / 2)
    blit(x0 + 14, y0 + 14, np.zeros_like(canvas), shadow); blit(x0, y0, canvas, alpha)
put_card(base, E, pe[0], pe[1], cw, 6)
put_card(base, D, pd[0], pd[1], cw, -6)
bg = np.clip(base, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(T, 'fundo.jpg'), bg)

# 4) placa da parede (média do fundo nos quadros bons) e montagem
cap = cv2.VideoCapture(src)
acc = np.zeros((SH, SW, 3)); cnt = np.zeros((SH, SW)); smalls = []
for i in range(len(masks)):
    ok, f = cap.read()
    if not ok: break
    s = cv2.resize(f, (SW, SH), interpolation=cv2.INTER_AREA).astype(np.float32); smalls.append(s)
    if area[i] < 0.25: continue
    b = cv2.dilate((masks[i] > 40).astype(np.uint8), np.ones((15, 15), np.uint8)) == 0
    acc[b] += s[b]; cnt[b] += 1
seen = cnt > 5
plate = np.zeros_like(acc); plate[seen] = acc[seen] / cnt[seen][:, None]
prior = cv2.erode((med & (np.arange(SH)[:, None] >= SH // 2)).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
thr = np.full((SH, SW), 45.0); thr[SH // 2:] = 24.0
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 30
raw = os.path.join(T, 'sem-som.mp4')
out = cv2.VideoWriter(raw, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H))
k3 = np.ones((3, 3), np.uint8); k7 = np.ones((7, 7), np.uint8); prev = None; n = len(smalls)
for i in range(n):
    ok, f = cap.read()
    if not ok: break
    if f.shape[:2] != (H, W): f = cv2.resize(f, (W, H))
    d = np.sqrt(((smalls[i] - plate) ** 2).sum(2))
    diff = cv2.morphologyEx(cv2.morphologyEx(((d > thr) & seen).astype(np.uint8), cv2.MORPH_OPEN, k3), cv2.MORPH_CLOSE, k7)
    a = np.maximum(np.clip((masks[i].astype(np.float32) / 255.0 - 0.15) / 0.7, 0, 1), diff.astype(np.float32))
    ns = (~seen).astype(np.float32)
    if area[i] >= 0.3: ns[:SH // 2] = 0      # cabeça bem achada: vale o recorte; carta na frente do rosto: vale o "nunca vi a parede"
    a = np.maximum(np.maximum(a, ns), prior)
    a = a if prev is None else 0.6 * a + 0.4 * prev; prev = a
    Al = cv2.GaussianBlur(cv2.resize(a, (W, H)), (0, 0), 2.2)[:, :, None]
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1 + 0.04 * i / max(1, n))
    o = f * Al + cv2.warpAffine(bg, M, (W, H), borderMode=cv2.BORDER_REFLECT) * (1 - Al)
    out.write(o.astype(np.uint8))
    if i in (0, n // 4, n // 2, 3 * n // 4): cv2.imwrite(os.path.join(T, f'quadro-{i}.jpg'), o.astype(np.uint8))
out.release()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-i', A.video, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', A.saida], check=True)
print('OK,', n, 'quadros em', A.saida, '(confira os quadro-*.jpg em', T + ')')
