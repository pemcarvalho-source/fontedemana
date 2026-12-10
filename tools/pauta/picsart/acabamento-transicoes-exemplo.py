#!/usr/bin/env python3
# Molde do acabamento com transições (TikTok do Termômetro de 10/12/2026, versão final com 6 cenas).
# Passos: gere o narrado com cortes secos (cópia do tiktok.cjs com FADE = 1 / 30), ache os cortes com
#   ffmpeg -i tiktok-narrado.mp4 -vf "select='gt(scene,0.25)',showinfo" -an -f null -  (pts_time de cada corte)
# e corte um clipe por cena (ffmpeg -ss <início> -t <duração> -i ..., com tpad=stop_mode=clone:stop_duration=0.5 em todas
# menos a última, para a transição ter quadros), extraia a voz (voz.m4a) e suba tudo com picsart_upload_local_files.
# Na trilha da Picsart os clipes ficam colados (a transição não encurta a trilha), então a voz segue alinhada.
# Troque U (urls.txt: 'arquivo url' por linha), F, S, L, TOT, PLANO, SELOS e as transições, e rode com python3 -I.

import json, re, sys
U = dict(l.split() for l in open('/tmp/fdm/seg/urls.txt'))
FT = 'https://gcdn.picsart.com/picsart-mcp/a2362af5-1683-492e-8fd8-0c2abd136842.ttf'
FS = 'https://gcdn.picsart.com/picsart-mcp/9974f155-594f-45d5-ad4a-a5098b71a3d5.ttf'
TEASER = 'https://i.ytimg.com/vi/uK4zH35nWRg/maxresdefault.jpg'
F = [117, 206, 249, 261, 218, 204]          # quadros de cada clipe (com 15 de rabo, menos o último)
S = [0, 102, 293, 527, 773, 976]            # quadro em que cada cena começa
TOT = 1180
D = 15                                       # transição de 0,5 s
fr = lambda n: round(n / 30, 6)
CORRIGIR = {'The': 'de'}
PLANO = [[4, 3], [2, 3, 3, 2, 2, 4], [2, 3, 4, 3, 2, 4], [3, 2, 3, 4, 2, 3], [4], [4, 4], [2, 3], [4, 4], [4, 3]]
T = json.load(open('/tmp/fdm/ps2/transcript.json'))
segs = []
for k, s in enumerate(T['segments']):
    ws = [dict(w, text=CORRIGIR.get(w['text'], w['text'])) for w in s['words']]
    i = 0
    for n in PLANO[k]:
        out = [{'text': re.sub(r'[.,]$', '', w['text']), 'start': w['start'], 'end': w['end']} for w in ws[i:i + n]]
        i += n
        segs.append({'start': out[0]['start'], 'end': out[-1]['end'], 'text': ' '.join(w['text'] for w in out), 'words': out})
    assert i == len(ws), k
assets = [{'id': f's{n}', 'type': 'video', 'uri': U[f's{n}.mp4'], 'width': 1080, 'height': 1920, 'duration': fr(F[n - 1])} for n in range(1, 6)]
assets += [{'id': 's6b', 'type': 'video', 'uri': U['s6b.mp4'], 'width': 1080, 'height': 1920, 'duration': fr(204)}]
assets += [{'id': 'voz', 'type': 'audio', 'uri': U['voz.m4a'], 'duration': 39.338},
           {'id': 'cp', 'type': 'font', 'uri': FT}, {'id': 'cz', 'type': 'font', 'uri': FS}]
L = [102, 191, 234, 246, 203, 204]          # quadros de cada cena, sem rabo
clips = []
for n in range(1, 7):
    aid = 's6b' if n == 6 else f's{n}'
    clips.append({'id': f'c{n}', 'duration': fr(L[n - 1]), 'content': {'kind': 'media', 'assetId': aid, 'fit': 'cover', 'muted': True, 'trim': {'in': 0, 'out': fr(L[n - 1])}}})
trans = [{'between': 0, 'id': 'zoom_through', 'duration': fr(D)},
         {'between': 1, 'id': 'glitch_cut', 'duration': fr(D), 'params': {'style': 'bars', 'tint': '#E8573FFF', 'intensity': 0.8}},
         {'between': 2, 'id': 'light_leak_burst', 'duration': fr(D), 'params': {'origin': 'right', 'tint': '#FFB347', 'intensity': 0.9}},
         {'between': 3, 'id': 'glitch_cut', 'duration': fr(D), 'params': {'style': 'vhs_tear', 'tint': '#E8A23BFF', 'intensity': 0.8}},
         {'between': 4, 'id': 'blur_dissolve', 'duration': fr(D)}]
scene = {'version': '1.0', 'composition': {'width': 1080, 'height': 1920, 'fps': 30, 'duration': fr(TOT), 'background': '#0F0F13'},
         'assets': assets,
         'layers': [{'id': 'montagem', 'start': 0, 'duration': fr(TOT), 'content': {'kind': 'track', 'clips': clips, 'transitions': trans}},
                    {'id': 'voz', 'start': 0, 'duration': fr(TOT), 'content': {'kind': 'audio', 'assetId': 'voz', 'trim': {'in': 0, 'out': fr(TOT)}}}]}
SELOS = [(2, 'FATO', '#4FBF7A', 300), (3, 'FAKE', '#E8573F', 300), (4, 'FATO', '#4FBF7A', 300), (5, 'RUMOR', '#E8A23B', 380)]
for n, txt, cor, w in SELOS:
    st = S[n - 1] + D; fim = S[n]; du = fr(fim - st)
    for kind in ('box', 'txt'):
        c = ({'kind': 'shape', 'items': [{'type': 'rect', 'size': [w, 120], 'roundness': 14}, {'type': 'stroke', 'color': cor, 'width': 9}, {'type': 'fill', 'color': '#0F0F13', 'opacity': 0.55}]}
             if kind == 'box' else {'kind': 'text', 'text': txt, 'font': {'family': 'cz', 'size': 76}, 'color': cor, 'alignment': 'center', 'verticalAlign': 'center'})
        scene['layers'].append({'id': f'selo{n}-{kind}', 'start': fr(st), 'duration': du, 'timeMode': 'layer',
            'transform': {'position': [800, 600], 'rotation': -10}, 'content': c,
            'animations': {'scale': {'keyframes': [{'time': 0, 'value': [1.9, 1.9], 'easing': 'ease_out'}, {'time': 0.22, 'value': [1, 1]}]},
                           'opacity': {'keyframes': [{'time': 0, 'value': 0}, {'time': 0.12, 'value': 1}, {'time': round(du - 0.2, 3), 'value': 1}, {'time': du, 'value': 0}]}}})
scene['layers'].append({'id': 'legendas', 'start': 0, 'duration': fr(TOT), 'content': {'kind': 'captions', 'timeOffset': 0,
    'transcript': {'language': 'pt', 'segments': segs},
    'style': {'font': {'family': 'cp', 'size': 76}, 'color': '#F3EEE2', 'alignment': 'center', 'wrapWidth': 860, 'offset': [0, 540],
              'stroke': {'width': 10, 'color': '#0F0F13', 'order': 'fill-over-stroke'},
              'decorations': [{'target': 'highlighted', 'place': 'text', 'window': 'active', 'color': '#D6B860', 'fade': 0.06}]}}})
json.dump(scene, open('/tmp/fdm/ps2/scene.json', 'w'), ensure_ascii=False)
print(len(segs), 'legendas')
