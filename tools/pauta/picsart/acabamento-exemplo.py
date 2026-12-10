#!/usr/bin/env python3
# Acabamento na Picsart do TikTok narrado: o molde do Termômetro de 10/12/2026 (Star Wars no Magic).
# Copie para /tmp/fdm/, troque as constantes e rode:  python3 -I /tmp/fdm/acabamento.py <transcricao.json> <cena.json>
#   <transcricao.json>: o "transcript" que o picsart_media_transcribe devolveu (language "pt", sem "text").
#   VID: URL do tiktok-narrado.mp4 enviado com picsart_upload_local_files. FONTES: .ttf da marca (converta os .woff2 de
#   tools/kit/fonts com o fontTools e suba com picsart_upload_local_files; a Picsart não carrega .woff2).
#   PLANO: quantas palavras vão em cada legenda, frase por frase (blocos de 2 a 4, quebrando na pontuação).
#   SELOS: id, texto, cor, início e fim da cena (os tempos das cenas que o tiktok.cjs --narrar imprime).
# Depois: suba a cena com picsart_upload_local_files (type scene), picsart_scene_validate, picsart_scene_contact_sheet
# e picsart_scene_export. Regras em tools/conteudo/FORMATOS.md, seção Picsart no acabamento.
import json, re, sys
VID = 'https://gcdn.picsart.com/picsart-mcp/e3e369be-4250-425d-92de-d79d19af661b.mp4'
DUR = 32.6
FONTE_TEXTO = 'https://gcdn.picsart.com/picsart-mcp/a2362af5-1683-492e-8fd8-0c2abd136842.ttf'   # Crimson Pro 600
FONTE_SELO = 'https://gcdn.picsart.com/picsart-mcp/9974f155-594f-45d5-ad4a-a5098b71a3d5.ttf'    # Cinzel 700
CORRIGIR = {'The': 'de', 'novembro.': 'novembro?'}                     # grafia que a transcrição errou (nunca palavra que não foi dita)
PLANO = [[4, 3], [2, 3, 3, 2, 2, 4], [2, 3, 4, 3, 2, 4], [3, 2, 3, 4, 2, 3], [4, 4], [4, 3]]
SELOS = [('fato1', 'FATO', '#4FBF7A', 3.4, 9.8), ('fake', 'FAKE', '#E8573F', 9.8, 17.6), ('fato2', 'FATO', '#4FBF7A', 17.6, 25.8)]

T = json.load(open(sys.argv[1]))
segs = []
for k, s in enumerate(T['segments']):
    ws = [dict(w, text=CORRIGIR.get(w['text'], w['text'])) for w in s['words']]
    i = 0
    for n in PLANO[k]:
        out = [{'text': re.sub(r'[.,]$', '', w['text']), 'start': w['start'], 'end': w['end']} for w in ws[i:i + n]]
        i += n
        segs.append({'start': out[0]['start'], 'end': out[-1]['end'], 'text': ' '.join(w['text'] for w in out), 'words': out})
    assert i == len(ws), f'frase {k + 1}: o PLANO soma {i} palavras e a frase tem {len(ws)}'

scene = {'version': '1.0',
         'composition': {'width': 1080, 'height': 1920, 'fps': 30, 'duration': DUR, 'background': '#0F0F13'},
         'assets': [{'id': 'v', 'type': 'video', 'uri': VID, 'width': 1080, 'height': 1920, 'duration': DUR},
                    {'id': 'cp', 'type': 'font', 'uri': FONTE_TEXTO},
                    {'id': 'cz', 'type': 'font', 'uri': FONTE_SELO}],
         'layers': [{'id': 'video', 'start': 0, 'duration': DUR, 'content': {'kind': 'media', 'assetId': 'v', 'fit': 'cover', 'trim': {'in': 0, 'out': DUR}}}]}
for sid, txt, cor, a, b in SELOS:   # carimbo em cima da arte da cena de texto, entra 5 quadros depois do corte
    st = round(round((a + 1 / 6) * 30) / 30, 6); du = round(round((b - st) * 30) / 30, 6)
    for kind in ('box', 'txt'):
        content = ({'kind': 'shape', 'items': [{'type': 'rect', 'size': [300, 120], 'roundness': 14}, {'type': 'stroke', 'color': cor, 'width': 9}, {'type': 'fill', 'color': '#0F0F13', 'opacity': 0.55}]}
                   if kind == 'box' else {'kind': 'text', 'text': txt, 'font': {'family': 'cz', 'size': 76}, 'color': cor, 'alignment': 'center', 'verticalAlign': 'center'})
        scene['layers'].append({'id': f'{sid}-{kind}', 'start': st, 'duration': du, 'timeMode': 'layer',
                                'transform': {'position': [810, 600], 'rotation': -10}, 'content': content,
                                'animations': {'scale': {'keyframes': [{'time': 0, 'value': [1.9, 1.9], 'easing': 'ease_out'}, {'time': 0.22, 'value': [1, 1]}]},
                                               'opacity': {'keyframes': [{'time': 0, 'value': 0}, {'time': 0.12, 'value': 1}, {'time': round(du - 0.25, 3), 'value': 1}, {'time': du, 'value': 0}]}}})
scene['layers'].append({'id': 'legendas', 'start': 0, 'duration': DUR, 'content': {'kind': 'captions', 'timeOffset': 0,
    'transcript': {'language': 'pt', 'segments': segs},
    'style': {'font': {'family': 'cp', 'size': 76}, 'color': '#F3EEE2', 'alignment': 'center', 'wrapWidth': 860, 'offset': [0, 540],
              'stroke': {'width': 10, 'color': '#0F0F13', 'order': 'fill-over-stroke'},
              'decorations': [{'target': 'highlighted', 'place': 'text', 'window': 'active', 'color': '#D6B860', 'fade': 0.06}]}}})
json.dump(scene, open(sys.argv[2], 'w'), ensure_ascii=False)
for s in segs: print(round(s['start'], 2), s['text'])
