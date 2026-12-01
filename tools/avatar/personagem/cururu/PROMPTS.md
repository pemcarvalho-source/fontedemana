# Cururu: prompts para a versão ilustrada (Rota B)

Para o Paulo gerar o Cururu em outro gerador de imagens, se quiser uma versão ilustrada à mão (traço e textura) além do rig por código. Use a `folha_de_modelo.png` como referência de imagem quando o gerador aceitar.

**Lembretes antes de gerar**
- Só gerador gratuito ou que você já usa, e só imagem sem nada da Wizards: o personagem nunca segura carta, nunca aparece com moldura, símbolo de mana, logotipo ou nome de carta. As cartas reais entram depois, no vídeo, por cima da cena.
- O texto "Fonte de Mana", o @ e qualquer letra entram depois, como texto de verdade. Peça a imagem sem texto.
- Imagem feita por gerador de IA pode receber o rótulo "AI content" no Instagram. Até hoje a Fonte de Mana evitou esse rótulo usando arte de carta; a decisão é sua.
- Não apague os metadados de origem da imagem gerada.

## Prompt principal (pose A, de frente)

```
Original cartoon character design, full body, standing, front view: a friendly veteran cane toad (Brazilian "cururu" toad) who is a board game table regular. Wide flat head with two big round eye domes on top, golden irises with round black pupils and bright highlights, heavy brow ridges, small bumps and warts on olive-brown skin (#86813F), cream throat pouch (#EBDDAE), wide closed smile, soft blush on the cheeks. Wears a turquoise hoodie (#1F8A84) with a small embroidered gold fountain emblem on the chest, hood down, cream drawstrings with gold tips, kangaroo pocket, dark charcoal shorts (#2C2B37). Short bowed legs, big webbed feet with round toe pads, four long fingers with round fingertip pads. Pear-shaped body, big head, confident and welcoming expression. Clean dark ink outline with slight line weight variation, flat colors with soft cel shading, subtle paper grain texture, hand-drawn look. Plain flat background (#E9E4D6), soft ground shadow under the feet, whole body in frame with margin, no text.
```

## Prompt negativo

```
text, letters, watermark, logo, signature, playing cards, trading cards, card frames, mana symbols, game logos, dice with numbers, d20, medieval clothes, cape, robe, armor, sword, staff, wizard hat, crown, realistic photo, 3D render, plastic look, glossy, creepy, slimy, horror, droopy sad eyes, red lips, felt puppet, collar with points, mushroom cap, extra fingers, extra limbs, cropped feet, cut off head, busy background, sexualized, gore, blood
```

## Variações (use a imagem aprovada como referência e mude só o que está escrito)

**Expressões** (mesmo personagem, mesma pose, mesmo enquadramento; troque só o rosto):
- neutra: `same character, calm half-lidded eyes, relaxed closed smile`
- fala: `same character, mouth open mid-word, eyebrows slightly raised`
- surpresa: `same character, eyes wide open, brows high, small round "o" mouth`
- dúvida: `same character, one brow raised and the other lowered, mouth pulled to one side`
- deboche leve: `same character, half-lidded eyes, crooked smirk, one brow raised, playful not mean`
- comemoração: `same character, eyes closed in joy (upward arcs), big open smile`
- pensando: `same character, eyes looking up and to the side, small pursed mouth to one side`

**Bocas** (close no rosto, mesmo ângulo; uma imagem por boca, para trocar na sincronia):
- fechada `mouth closed, lips pressed`; entreaberta `mouth slightly open, small gap`; aberta `mouth open, tongue visible`; bem aberta `mouth wide open, big "ah"`; redonda `rounded small "oh" mouth`; F e V `lower lip tucked under the upper lip`.

**Poses** (mesmo personagem; mantenha os pés no mesmo lugar e o mesmo tamanho na tela):
- parado `arms relaxed at the sides`
- aponta `one arm extended diagonally up to the right, pointing with the side finger (index), other fingers curled`
- mostra a carta `one hand open palm up, presenting something to the right`
- mão no queixo `one hand under the chin, thinking`
- dá de ombros `shoulders raised, both palms up, sheepish smile`
- conta nos dedos `one hand raised showing two fingers, the other hand pointing at them`
- "para!" `one hand raised with the palm facing the viewer`
- comemora `both fists raised above the head, eyes closed in joy`
- caderninho `holding a small brown leather notebook with five colored tabs (white, blue, black, red, green) on its side`

## Consistência
1. Gere de 4 a 8 versões do prompt principal e escolha a mais fiel à folha de modelo (silhueta da cabeça com os dois domos, moletom turquesa, pés grandes).
2. Daí em diante, sempre a partir dessa imagem (edição ou "imagem de referência"), pedindo só a mudança de boca, olho ou braço. Confira lado a lado com a imagem-base e descarte o que fugir do modelo (cor do moletom, número de dedos, tamanho da cabeça).
3. Mesmo tamanho de tela e os pés no mesmo ponto em todas as poses (o render alinha pela base).
4. Tire o fundo (ferramenta local, como o `rembg`, ou o próprio gerador) e salve em PNG transparente.
5. Guarde as imagens em `avatar-entrada/` e peça a Rota B: o renderer aceita `"tipo": "poses"` no `personagem.json`.
