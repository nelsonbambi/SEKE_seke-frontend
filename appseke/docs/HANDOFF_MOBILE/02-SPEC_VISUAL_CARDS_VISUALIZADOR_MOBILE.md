# SEKE — Spec Visual de Cards, Listas e Visualizador (Web → Mobile)

**Versão:** 1.0 · 24 de dezembro de 2026  
**Fonte de verdade:** web `appseke`, ramo `feat/integracao-api-seke`, commit `e07ae8e`  
**Para:** implementação mobile (React Native / Expo Router — snapshot `STREAM-SERVICES/Seke`)  
**Documento de contexto:** [`01 — Mapa UI/UX web–mobile`](01-MAPA_UI_UX_WEB_MOBILE.md)
**Método obrigatório de imagens:** [`03 — Método seguro de imagens`](03-METODO_IMAGENS_SEGURAS_MOBILE.md)

> Este documento descreve **como os cards se parecem, como se comportam e como a mídia é visualizada**. Os valores em px são os do web e correspondem a **dp/pt lógicos** no mobile (escala 1:1), salvo indicação de adaptação. Onde diz “adaptação mobile”, é uma regra para o ecrã do telemóvel; onde diz “valor web”, é o valor exato do código atual.

---

## 0. Regras de ouro (não negociar)

1. **Uma ação principal por card.** O botão preenchido é sempre a ação de avanço: “Enviar proposta”, “Ver propostas”, “Pedir um serviço”, “Concluir serviço”.
2. **Cartão não é grelha.** Pedidos, propostas e conversas aparecem em **uma lista/coluna**; nunca em grelha de 2–3 cartões independentes.
3. **A fotografia é a decoração, não o fundo de leitura.** No card de oportunidade: cover escurecida + gradiente; texto por cima com contraste; fotos inclinadas à direita; placa de categoria.
4. **Cor do papel manda.** Cliente = azul `#0064e0`; profissional = azul-noite + dourado (`#e1b866` escuro / `#86621a` claro). Um ecrã profissional não usa azul de ação.
5. **Sem URL de ficheiro no ecrã.** Fotos de pedidos e chat usam `media_id` + fetch autenticado + `blob:`/ficheiro temporário; o visualizador é sempre interno (`MediaGallery`). Nunca `href` para bucket, download ou nova aba.
6. **Cada ecrã tem 4 estados explícitos:** carregando (skeleton), com dados, vazio (mensagem + ação) e erro (“Tentar novamente”).
7. **Alvos táteis ≥44×44 dp**; os visuais podem ser 36–40 dp, mas a área de toque tem de ser 44. Foco/realce visível no Android/iOS (ripple/opacidade).
8. **Texto truncado com segurança:** título máximo 2 linhas; descrição `line-clamp-2`; nome de cliente 1 linha; nada de textos longos a partir a layout.
9. **Acessibilidade:** imagem decorativa sem descrição; imagens acionáveis com `accessibilityLabel` (“Ver foto 1 de 3”); estados de botão loading/disabled; foco de leitor de ecrã para erros.
10. **Não copiar literais do desktop** que não fazem sentido no toque: `hover`, `cursor-zoom-in`, `md:`, `lg:` grelhas, sidebars fixed, URLs de query, `sessionStorage`.

---

## 1. Fundamentos visuais

### 1.1 Cores por papel e tema

Valores do web (`app/globals.css`). No mobile criar tokens equivalentes (`client` / `professional` × `light` / `dark`).

| Token | Cliente claro | Cliente escuro | Profissional claro | Profissional escuro |
|---|---|---|---|---|
| `background` | `#f3f4f6` | neutro escuro (~`#0a0a0a`) | `#f6f2e9` | `#0b1220` |
| `foreground` | `#0a1317` | quase branco | `#172034` | `#f5f1e8` |
| `card` | `#ffffff` | neutro (~`#171717`) | `#fffdf8` | `#111b2e` |
| `primary` | `#0064e0` | `#0064e0` | `#86621a` | `#e1b866` |
| `primaryForeground` | `#ffffff` | `#ffffff` | `#fffdf7` | `#1b1406` |
| `secondary` | `#f1f4f7` | `~#262626` | `#ede5d5` | `#1a2941` |
| `mutedForeground` | `#5d6c7b` | cinza claro | `#685e4c` | `#a8b4c8` |
| `border` | `#ced0d4` | branco 10% | `#dacdb4` | `rgba(225,184,102,0.17)` |
| `destructive` | `#e41e3f` | `#f0284a` | `#b91c3c` | `#f14f6a` |
| `ring` | neutro | neutro | `#a57d2d` | `#e1b866` |

- A paleta profissional só se aplica quando `data-account-role="professional"` (no web). No mobile, `useAccent`/`role` ativo deve escolher o conjunto.
- Estados de serviço/proposta usam classes semânticas próprias (ver §1.6), não cores arbitrárias.
- O snapshot mobile usa `#2563EB` para cliente e `#0F172A` + `#FBBF24` para o profissional; **substituir pelos tokens acima** ao aplicar esta spec.

### 1.2 Espaçamento, raios e elevação

| Medida | Valor web | Uso |
|---|---|---|
| base | 4 px | grelha de espaçamento |
| `2` / `1.5` | 8 / 6 px | gaps pequenos, entre título e badge |
| `3` | 12 px | gap ícone-texto, entre linhas de cartão |
| `4` | 16 px | padding mobile de card; gap vertical entre blocos |
| `5` | 20 px | padding de card em ecrã grande; `p-5` |
| `6` / `7` | 24 / 28 px | separação de secções, padding de cartão CTA |
| `9` | 36 px | distância entre secções |
| raio `rounded-md` | 6 px | fotos do stack |
| raio `rounded-lg` | 8 px | miniaturas, botões de ícone |
| raio `rounded-xl` | 12 px | listas contentoras, cartões simples |
| raio `rounded-2xl` | 16 px | cartões CTA, perfil, bolhas de chat |
| raio `rounded-full` | 999 px | botões, badges, pills, avatares |
| borda | 1 px | cards, inputs; 2 px para outline/ghost; 3 px para fotos do stack |

- Sombra de card: quase inexistente; usar `border`. Botão primário: `shadow-sm` (leve); hover `shadow-md`.
- Foco web: `ring-[3px] ring-ring/50`. No mobile: contorno/realce equivalente e acessível.
- Toque: `active`/press com opacidade ~0,9 ou `scale 0.98–0.95` **sem alterar o layout**.

### 1.3 Tipografia (escala e hierarquia)

Web atual: Montserrat (UI/display) + Inter (auxiliar/mono). No mobile o snapshot usa DM Sans — **manter a fonte nativa se já estiver aprovada**, mas alinhar tamanhos/pesos abaixo.

| Papel | Web (px / peso) | Mobile sugerido |
|---|---|---|
| Título de página (`h1` das views) | 24 → 30 (`sm`) · semibold 600 | 24–28 / 600 |
| Eyebrow de secção | 12 · 600 · uppercase · tracking 0.18em | 11–12 / 600 uppercase |
| Título de secção | 18 · 600 | 18–20 / 600 |
| Título do card | 16 · 600 ou 500 · leading-snug | 16 / 600 |
| Texto de card | 14 · 400 · line-height 1.5 | 14–15 / 400 |
| Metadados | 12 · 400 · muted | 12–13 / 400 |
| Badge | 11 · 500 | 11–12 / 600 |
| Botão | 14 · 700 · tracking -0.14px | 14–15 / 700 |
| Nome em chat | 14–15 · 600/700 | 15 / 600 |
| Horário/contador | 11 · tabular-nums | 11–12 |

- Nunca deixar um título de secção dentro de um card acima de 20 dp.
- Peso 600 só em títulos/badges; corpo 400; botões 700.
- Usar `numberOfLines` no RN equivalente a `line-clamp`.

### 1.4 Ícones

- Lucide no web (`lucide-react`), tamanhos 14/16/18/20/24/28/32/48.
- Ações do card: seta 14 (`ArrowRight size-3.5`), localização 14 (`MapPin size-3.5`), categoria 48 (`size-12`, `strokeWidth 1.8`).
- No mobile, usar o equivalente do conjunto de ícones da app; manter a mesma leitura.
- Símbolos de categoria da placa:

| Categoria (`id`) | Ícone |
|---|---|
| `eletricista` | Zap |
| `canalizador` | Droplets |
| `pedreiro`, `carpinteiro` | Hammer |
| `pintor` | Paintbrush |
| `mecanico` | Wrench |
| `cabeleireiro`, `costureiro` | Scissors |
| `limpeza` | Sparkles |
| `jardinagem` | Leaf |
| `mudancas` | Package |
| `informatica` | Laptop |
| `fotografo` | Camera |
| `cozinheiro` | ChefHat |
| `climatizacao` | Snowflake |
| desconhecida / sem categoria | Wrench |

### 1.5 Surfaces e padrão de lista

- Contentor de lista: `rounded-xl border border-border bg-card`, com `divide-y divide-border` (cliente/pedidos/propostas) ou `overflow-hidden` (oportunidades, para a cover respeitar o raio).
- Linha: padding `16 px` mobile / `20 px` ≥640 px.
- Nunca usar `shadow-lg` por linha. A separação é feita por divisória de 1 px.
- Borda tracejada (`border-dashed`), ícone muted e texto 14px para vazios.
- Cartões `CTA`: raio 16 px, padding 20–28 px, borda normal ou `border-primary/35` (destaque no profissional).

### 1.6 Badges de estado (txt + cor, nunca só cor)

Modelo: `inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium`.

| Estado | Texto | Classes semânticas (web) |
|---|---|---|
| Serviço `open` | Aberto | `border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400` |
| `in_progress` | Em andamento | `border-primary/25 bg-primary/10 text-primary` |
| `completed` | Concluído | `border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400` |
| `cancelled` | Cancelado | `border-border bg-muted text-muted-foreground` |
| `disputed` | Em disputa | `border-destructive/25 bg-destructive/10 text-destructive` |
| Proposta `pending` | Pendente | aviso/âmbar |
| `accepted` | Aceite | positivo/verde |
| `rejected` | Rejeitada | negativo/vermelho |
| `withdrawn` | Retirada | neutro |

- No mobile, definir `statusTone` e não repetir strings hex por ecrã.
- “Proposta enviada” não é um `ProposalStatus`; é um pill neutro do card de oportunidade:
  `rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground`.

---

## 2. Esqueleto visual de ecrã

- **Web:** shell `max-w-[1600px]`; conteúdo do cliente `max-w-2xl`/`max-w-3xl`; listas de marketplace `max-w-4xl`; padding horizontal `12 → 16 → 24 → 32` px; topo `128 px` mobile / `80 px` ≥768; fundo do rodapé `pb` com safe-area.
- **Mobile:** ecrã inteiro; padding horizontal 16 dp; cabeçalho de página com padding top 16–24 dp e bottom 12–16 dp; lista a ocupar a largura; bottom tab bar fixa; chat com `100dvh` e teclado nativo.
- **Ordem típica:** cabeçalho (eyebrow opcional, h1, subtítulo, CTA) → secções com `mt-6`/`mt-9` → listas → estados.
- **Botões primários no topo** ficam abaixo do subtítulo em mobile (não competem com o título no mesmo ecrã estreito); em tablet podem ir à direita.

---

## 3. CARD-OPP — Cartão de oportunidade (o mais importante)

É o cartão de pedido do profissional em `/oportunidades`: fundo com foto, stack de imagens inclinadas, placa de categoria, texto e CTA.

### 3.1 Anatomia visual

```text
┌────────────────────────────────────────────────────────────────────┐
│ [cover: 1.ª foto, object-cover, opacidade 30%, blur 1px]           │
│ [gradiente: card → card/90 → card/40, esquerda→direita]            │
│                                                                    │
│  Título do pedido (16/600)                        Agora (12/muted) │
│  Categoria · 15 000 Kz · Luanda (12/muted)       ┌─────┬─────┐     │
│  Descrição em até 2 linhas (14/muted)           │foto1│foto2│ placa│
│                                                   │     │foto3│ icon│
│  📍 Ana Manuel (12/muted)                    [Enviar proposta →]   │
└────────────────────────────────────────────────────────────────────┘
```

- O texto vive na coluna esquerda (`flex-1 min-w-0`); a zona visual fica à direita (`ServiceMediaStack` 280×144 no web).
- No web, `< 640px` a linha vira coluna (`flex-col sm:flex-row`): texto primeiro, stack/placa depois. **No telemóvel**, se a largura útil ≥360 dp, manter as duas zonas (texto à esquerda, mídia à direita) com proporções ~58/42; se não couber, empilhar a mídia por baixo da descrição, mantendo a CTA no rodapé.
- O `li` do card é `relative overflow-hidden p-4 sm:p-5`, dentro de `ul.mt-6.divide-y.divide-border.overflow-hidden.rounded-xl.border.bg-card`.

### 3.2 Texto e hierarquia no CARD-OPP

| Elemento | Classes web | Valor / comportamento |
|---|---|---|
| Título | `text-base font-semibold leading-snug text-foreground` | 16 px; 2 linhas no máximo; sem ellipsis agressivo |
| Tempo | `shrink-0 text-xs text-muted-foreground` | relativo: “Agora”, “há 11 min”; não parte |
| Meta | `mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground` | categoria, orçamento formatado, localização; separar visualmente com espaçamento (não forçar ponto) |
| Descrição | `mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground` | máximo 2 linhas; começa no `mt-2` (8 px) |
| Linha topo | `flex items-start justify-between gap-3` | título e tempo |
| Bloco texto | `min-w-0 flex-1` | impede overflow |
| Rodapé | `relative mt-4 flex flex-wrap items-center justify-between gap-3` | cliente à esquerda, ação à direita |
| Cliente | `inline-flex items-center gap-1.5 text-xs text-muted-foreground` + `MapPin size-3.5` | fallback “Cliente” |
| Valor | `formatKz`: `15 000 Kz` ou “A combinar” | nunca “15000.00” |
| Estado | badge padrão (ver §1.6) | `Aberto`, `Em andamento`, etc. |

### 3.3 Camada de fundo (foto de destaque)

Componente: `ServiceMediaBackdrop`.

- Contentor: `pointer-events-none absolute inset-0 overflow-hidden`.
- Imagem: `size-full object-cover opacity-30 blur-[1px]`; usa **sempre a primeira foto** `media[0]` (bytes autenticados, nunca URL).
- Gradiente por cima: `absolute inset-0 bg-gradient-to-r from-card via-card/90 to-card/40`.
- O `li` pai é `relative overflow-hidden`; a `ul` é `overflow-hidden rounded-xl`, para o cover respeitar os cantos.
- Sem foto ou enquanto a foto não carregou: não mostrar fundo; o `card` e a borda ficam normais. Não usar placeholder cinzento grande.
- No mobile: `ImageBackground`/imagem absoluta com `resizeMode="cover"`, opacidade 0.30, blur 1 (ou equivalente); gradiente horizontal com `expo-linear-gradient` de `card` → `card 90%` → `card 40%`. Garantir contraste AA do texto.

### 3.4 Stack de fotografias (posição, rotação, tamanho)

Componente: `ServiceMediaStack`. Web: contentor `relative h-36 w-full max-w-[280px] shrink-0 sm:w-[280px]` → **144 px de altura, 280 px de largura**.

- Usar no máximo **3 fotos** (`media.slice(0,3)`); se houver mais, badge `+N`.
- Cada foto é um botão absoluto:
  - `top-1/2 left-[43%]` → centro horizontal em 43% da largura;
  - `w-[120px] h-32` → **120 × 128 px**;
  - `rounded-md` (6 px), `border-[3px] border-white`, `bg-white`;
  - `overflow-hidden`, imagem `size-full object-cover`;
  - sombra `0 10px 24px rgba(0,0,0,0.45)`;
  - `z-index: 10 + posição`;
  - transformação (inline): `translate(-50%, -50%) translateX(center×26px) rotate(center×5.5deg)` onde `center = posição − (n−1)/2`.
- Tabela de transformações:

| N.º fotos | Posições (x, rotação) |
|---|---|
| 1 | 0 px, 0° |
| 2 | esquerda `−13 px`, `−2.75°`; direita `+13 px`, `+2.75°` |
| 3 | esquerda `−26 px`, `−5.5°`; centro `0`, `0°`; direita `+26 px`, `+5.5°` |

- `z-index`: primeira por baixo, última por cima (a ordem cresce com a posição). A última fica mais visível.
- Loading de cada foto: quadrado `bg-muted` com spinner 16 px muted; erro: mesma moldura com `ImageOff`/estado vazio; nunca quebrar a stack.
- Badge `+N`: `absolute right-0 bottom-0 z-20 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white`; `N = total − 3`.
- Interação: tocar numa foto abre **VIEWER** no índice correspondente (`onOpen(position)`); tocar nas outras áreas do card não abre a foto.
- No mobile: preservar as transformações; usar `transform: [{translateX}, {rotate}]`, `zIndex`; frames de 120×128 dp e container 280×144; opcional `pressScale 0.98` durante o toque.

### 3.5 Placa de categoria

Componente: `ServiceCategoryTile`.

- Com fotos (decorativa, atrás da stack): `absolute top-1/2 right-0 -translate-y-1/2 h-32 w-28` → **128 × 112 px**; gradiente horizontal `from-transparent via-white/95 to-white`; ícone 48 px, `strokeWidth 1.8`, cor `primary`; `pointer-events-none`.
- Sem fotos: `standalone` → **h-32 w-24 = 128 × 96 px**, `rounded-md`, `bg-white`, mesmo ícone; fica no lugar da stack, alinhada à direita.
- A placa é **branca** mesmo no tema escuro, como no exemplo; o ícone usa `primary` (dourado no profissional, azul no cliente).
- Com fotos em stack: a stack fica por cima da placa; a placa aparece à direita, parcialmente coberta pelas fotos inclinadas.
- Categoria desconhecida/ausente: usar Wrench. Não inventar estilos por categoria para além do ícone.

### 3.6 Rodapé e ações

- Sem proposta: `<Button size="sm">Enviar proposta <ArrowRight size-3.5 /></Button>`.
  - web: altura mínima 40 px, px 20 px (com ícone), `rounded-full`, `bg-primary`, texto `primary-foreground`, 14 px bold, gap 6 px; hover `bg-primary/90` + `shadow-md`, active `brightness-95`.
  - **Mobile:** manter o aspeto pill e o texto “Enviar proposta”; elevar a área de toque para **≥44 dp** sem mudar o visual.
- Com proposta: pill “Proposta enviada” (ver §1.6), sem botão e sem seta.
- A CTA fica alinhada à direita do rodapé; cliente/localização à esquerda. No mobile estreito, `flex-wrap` empurra a CTA para a linha seguinte alinhada à direita/`stretch` se não houver espaço.
- Clique da CTA: abre o formulário de proposta; em sucesso, o card muda localmente para “Proposta enviada” (sem refetch obrigatório).
- **Não** colocar botão de “Mensagem” no card de oportunidade; a conversa inicia-se a partir da proposta/perfil.

### 3.7 Estados do CARD-OPP

| Estado | Aspeto | Comportamento |
|---|---|---|
| Carregando lista | 3 skeletons `h-36` (144 px) `rounded-xl border bg-card animate-pulse`, espaço vertical 12 px | não mostrar cards vazios |
| Com fotos, sem proposta | CARD-OPP completo (cover, stack, placa, CTA) | tocar foto → viewer; CTA → proposta |
| Com fotos, já proposto | Igual, CTA substituída por “Proposta enviada” | foto continua clicável |
| Sem fotos, sem proposta | sem cover; placa standalone à direita; CTA | layout não colapsa |
| Sem fotos, já proposto | placa standalone + pill | idem |
| Erro | bloco central `rounded-xl border border-border bg-card px-5 py-10 text-center` com mensagem 14 muted + botão outline sm “Tentar novamente” (seta circular 14) | retry refaz o fetch |
| Vazio | `rounded-xl border border-dashed border-border px-6 py-12 text-center`; ícone briefcase 28 muted; texto 14 muted “Não há pedidos abertos neste momento.” | sem CTA obrigatório |
| Foto a carregar | moldura da stack com `bg-muted` + `Loader2 16` muted | não mostrar imagem parcial/esticada |
| Foto falhou | moldura substituída por estado neutro (ImageOff) | viewer mostra “Não foi possível carregar esta foto.” |

### 3.8 Dimensões mobile recomendadas (resumo)

| Item | Mobile |
|---|---|
| Largura útil do ecrã | `screenWidth − 32` (padding 16 cada lado) |
| Padding do card | 16 dp |
| Raio do contentor | 12 dp |
| Gap texto ↔ mídia | 16 dp (em linha) / 12 dp (empilhado) |
| Título / meta / desc | 16/600 · 12/400 · 14/400 (2 linhas) |
| Stack | 280 × 144 dp (largura máxima 82% da área do card); se não caber, 240 × 124 com fotos 104×112 e offsets 22 |
| Foto do stack | 120 × 128 dp, raio 6, borda branca 3, sombra 0 10 24 rgba(0,0,0,.45) |
| Placa | 128 × 112 (com fotos) / 128 × 96 (sem fotos), ícone 48 |
| CTA | altura ≥44, pill, 14/700, padding horizontal 20–24 |
| Pill “Proposta enviada” | padding 12×6, 12/500, pill muted |
| Margem entre linhas | divisória 1 dp `border` |

---

## 4. CARD-ORDER — Pedido do cliente (lista)

Usado em `/solicitacoes` e resumido em “Os meus pedidos” no início do cliente.

### 4.1 Anatomia e medidas

- Contentor: `mt-6 divide-y divide-border rounded-xl border border-border bg-card` (sem overflow hidden; não há cover).
- Linha: `li.p-4 sm:p-5`; padding 16 mobile / 20 ≥640.
- Topo: `flex items-start justify-between gap-3`; título `text-base font-medium leading-snug` (16/500); badge `shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium`.
- Meta: `mt-1 text-xs text-muted-foreground`; separador visual “·”.
- Descrição: `mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground`.
- Miniaturas: `ServiceMediaThumbs` (`mt-3`), 56×56 px, gap 8 px, raio 8 px, borda 1 px, `bg-muted`; imagem `object-cover`; máximo 4 visíveis + botão `+N` de 56×56 com `text-xs font-medium`.
- Publicado: `mt-2 text-xs text-muted-foreground`.
- Ações: `mt-4 flex flex-wrap items-center gap-2`; botão principal “Ver propostas (n)” (size sm, `bg-primary` quando aberto / outline nos restantes), depois `ServiceActions` inline (ghost destructive “Cancelar pedido”; default “Concluir serviço” em andamento).
- No cliente a linha **não** tem cover nem placa de categoria; as fotos são só as miniaturas.
- `Ativos` = todos menos `completed` (inclui `open`, `in_progress`, `cancelled`, `disputed`); `Concluídos` = completed; `Todos`.

### 4.2 Tabs e estados

- Tabs em texto: `mt-7 flex gap-6 border-b border-border`, botão `-mb-px border-b-2 px-0.5 pb-3 text-sm font-medium`; ativo `border-primary text-foreground`; inativo `border-transparent text-muted-foreground`.
- Contagem `tabular-nums opacity-70`; não usar badges cheios de fundo.
- Loading: `space-y-3` com 2 blocos `h-32` (128) `animate-pulse rounded-xl border border-border bg-card`.
- Erro: `rounded-xl border bg-card px-5 py-10 text-center`, 14 muted, botão outline sm “Tentar novamente”.
- Vazio: `rounded-xl border border-dashed px-5 py-12 flex column center`; ícone clipboard 28; texto 14 muted; CTA/Link “Pedir um serviço” / “Ver todos os pedidos”.
- Estado da lista: 1 contentor com divisórias; nunca grelha de cards.

---

## 5. CARD-PROPOSAL — Propostas (recebidas e enviadas)

### 5.1 Propostas enviadas (profissional)

Página `/propostas`, `max-w-4xl`, lista `mt-6 divide-y divide-border rounded-xl border bg-card`; linha `p-4 sm:p-5`.

- Título: 16/500, leading-snug; cliente/preço/tempo em `mt-1 text-xs muted`; badge de estado no topo direito.
- Mensagem: `mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground`.
- Data: `mt-2 text-xs muted`; “Enviada Agora · Serviço em andamento”.
- Ações: `mt-4 flex flex-wrap items-center gap-2`.
  - aceite + cliente → botão **outline sm** com `MessageSquare` 14 “Mensagem ao cliente” (link interno de chat);
  - pending + pedido aberto → ghost destructive “Retirar proposta” (confirmação);
  - aceite → `ServiceActions inline` (concluir se `in_progress`).
- Tabs: `Ativas · Concluídas · Recusadas · Todas` com contagem e `overflow-x-auto`; **mesmo estilo das tabs do cliente** (texto, linha inferior primary; sem pílulas cheias).
- Estados iguais aos do CARD-ORDER (skeleton 2×128, erro, vazio com CTA).
- Mobile: se as tabs não couberem, scroll horizontal; nunca diminuir a fonte abaixo de 13.

### 5.2 Propostas recebidas (cliente — painel/detalhe)

No web é um painel lateral `aside` de 100% até `max-w-md` (448 px), fundo `bg-card`, sombra 2xl, `slide-in-from-right` 300 ms. No mobile usar ecrã/stack `pedido/[id]` com a mesma ordem.

- Cabeçalho: título “Propostas recebidas” 18/600; subtítulo 14 muted; botão fechar (X 22) à direita.
- Resumo do pedido: bloco `rounded-lg border border-border bg-muted/80 p-3 text-sm`; título 14/500; descrição 12 muted `line-clamp-3`; orçamento/localização 12 muted; thumbs mt-3.
- Proposta: `li.rounded-lg border border-border bg-muted/80 p-3` (raio 8, padding 12).
  - topo flex gap3: avatar 40×40 `rounded-md`, nome 14/500, preço/tempo 12 muted, badge 10/500 à direita;
  - mensagem `mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground`;
  - links 12/500 `text-primary` em `mt-2 gap-4` (Ver perfil; Enviar mensagem com ícone 12);
  - se aceitável (serviço `open` + proposta `pending`): botão primário `size="sm" w-full mt-3` **Aceitar proposta**, com confirmação que avisa que as restantes são rejeitadas e o pedido não pode ser cancelado.
  - **Não** existe botão de rejeitar proposta; não inventar.
- Loading: spinner 20 + “A carregar propostas…” 14 muted; erro: texto destructive 14 + retry outline; vazio: “Ainda não há propostas para este pedido.” 14 muted.

---

## 6. Outros cards de produto

### 6.1 Cartões de início

- **CTA cliente:** `rounded-2xl border border-border bg-card p-5 sm:p-7`; título 18/600; descrição 14 muted `leading-relaxed`, max-width 36rem; botões `h-11 px-5` em linha a partir de sm, em coluna no mobile; gap 12.
- **Início profissional:** grelha 2 colunas, `gap-4`; cartões `rounded-2xl border border-primary/35 bg-card p-5`; contagem de oportunidades 30/600 `leading-none tabular-nums`; CTA `h-11 w-full`.
- **Secções:** título 18/600; link à direita 14/500 primary com seta 14.
- **“As minhas propostas” (início):** lista `mt-4 divide-y rounded-xl border bg-card`; linha `p-4`, título 16/500, metadata 12 muted, badge à direita, seta 16 muted; linhas clicáveis com hover `bg-accent/60`.
- **Partilhar trabalho:** título 18/600 + link “Ver publicações” 14 primary; abaixo o composer de post (cartão `rounded-2xl border border-border/70 bg-card`) com avatar 40/44, input pill `h-10/11`, placeholder “Em que está a trabalhar?”.
- **Ativar perfil cliente (profissional):** cartão `rounded-2xl border bg-card p-5` com ícone BriefcaseCircle; CTA ocupando toda a largura (h-11). Não mostrar se o utilizador já tem papel cliente.

### 6.2 CARD-POST — Publicação no feed

- Contentor: `overflow-hidden rounded-md border border-border bg-card text-card-foreground`.
- Cabeçalho: `flex items-center justify-between gap-2 p-4`; avatar 40×40 rounded-full; nome 12/600 (link sublinhado); data 12 muted; menu “...” (apagar) só no post próprio.
- Corpo: texto em `px-4 pt-1 pb-3` (14 base; expansível com “Ver mais”); mídia em largura total (galeria de imagens ou vídeos; objetos `object-cover` no card, sem crop destruir contexto); imagens em grelha interna conforme componente existente.
- Rodapé: `flex items-center justify-between border-t border-border/60 bg-background/60 px-4 py-3`; esquerda “Partilhar” (menu), direita botão `size="sm"` “Contactar” (só se não for o próprio). Sem likes/comentários.
- Apagar: confirmação; toast “Publicação eliminada.”; remover localmente.
- Composer mobile: full-screen dialog (`100dvh`, sem raio) em ecrãs pequenos; em tablet centrar com `maxWidth 672`, `maxHeight min(90dvh,720)`, raio 8; barra de ações fixa com safe-area; anexos quadrados `aspect-square rounded-xl ring-1 ring-border/50`; botão remover 28×28 circular.
- Não usar o CARD-OPP (que é de pedido) para posts.

### 6.3 CARD-PROFILE — Perfil

- **Cliente:** `rounded-2xl border border-border bg-card p-5 sm:p-6`, avatar 80×80 redondo com botão de câmara sobreposto; nome 18/600; e-mail 14 muted; localização 14 muted; barra de conclusão 1.5px com fill primary.
- **Profissional:** cartão `overflow-hidden rounded-2xl border border-border bg-card`; capa `h-20 sm:h-24` com gradiente `from-primary/15 via-muted/40 to-card` (ou imagem real); avatar 80×80 (até 88 em sm) com raio 16 (`rounded-2xl`), borda 4 px cor do card, sobreposto `-mt-10`; nome 18/600; selo verificado 18 primary; e-mail 14 muted; localização/data 14 muted; barra de completude; formulários dentro de cartões com `p-5 sm:p-6`.
- Botões de topo no profissional: “Ver perfil público” e “Publicações”, outline sm, ícones Eye/FileText 16.
- **Mobile:** manter uma coluna; capa 80–96 dp; avatar 80; não adicionar métricas em caixas.

### 6.4 CARD-SETTING — Linhas de configurações

- Secção: `Card` com `rounded-xl border border-border/80 bg-card`; em `SettingsSectionCard`, `gap-0 py-0`; cabeçalho `border-b border-border/50 px-6 pt-6 pb-4`, título 16/600; conteúdo `py-2`.
- Linha: `flex w-full items-center justify-between gap-4 rounded-xl border border-border/60 p-4 text-left`; label 14 `text-foreground`; hint 12 muted `mt-0.5`; valor 14 muted; ChevronRight 18 muted; se clicável, `hover:bg-accent`, cursor pointer.
- Mobile: padding horizontal 16, alvo de toque ≥44; “Em breve” em muted, não esconder como se estivesse ativo.
- Lista de páginas: Preferências, Acesso e Segurança, Visibilidade, Privacidade, Central de Ajuda, Notificações (ver doc principal).

### 6.5 Itens de conversa no chat

- Lista: `aside.flex w-full shrink-0 flex-col bg-card sm:w-[19rem] md:w-[21rem] lg:w-[23rem]`; divisor interno `divide-y divide-border/60`; em mobile esconder a lista quando uma conversa está aberta e mostrar a thread + voltar.
- Linha: `relative flex items-stretch px-3 py-3 gap-3`; ativa `bg-primary/[0.07]` + barra vertical esquerda `w-[3px] rounded-r-full bg-primary`; hover `bg-muted/70`.
- Avatar 44×44 redondo; badge não lidas 18×18 min, redondo primary, texto 10/700, `ring-2 ring-card`, no canto superior direito; >99 → “99+”.
- Nome 14–15/600 (negrito 700 se não lido), timestamp 11 `tabular-nums muted`; preview 14 muted/foreground; pills de contexto (título do pedido) `bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary`; arquivada `bg-secondary ... text-[10px] uppercase`; botão arquivar/restaurar ícone 28/32 muted.

### 6.6 Bolhas e composer de chat

- Thread: largura máxima `max-w-3xl` (768) centrada; padding `px-3 py-4 sm:px-5`; grupos com gap 4 px; mensagens novas de remetente diferente `mt-2`; avatar 32×32 redondo só na última mensagem do grupo; gap 10.
- Bolha: `rounded-2xl` (16), texto 14 → 15 `leading-relaxed`; quebra de palavras; própria: `bg-primary text-primary-foreground`, alinhada à direita; recebida: `border border-border/70 bg-secondary text-secondary-foreground`, alinhada à esquerda; última mensagem do grupo: canto inferior da ponta reduzido a `rounded-br-md` (própria) ou `rounded-bl-md` (recebida) = 6 px.
- Espaçamento da bolha: texto `px-3.5 py-2` (14/8); imagem `p-1`; falha: `border border-destructive/40 bg-destructive/10 text-foreground`.
- Imagem na bolha: botão `block w-full rounded-xl`; imagem `max-h-64 (256) min-w-48 (192) w-full object-cover`; loading `h-40 w-56 bg-muted` com spinner; erro `h-36 w-56` texto 12 “Imagem indisponível”. Legenda da imagem: `px-2.5 pb-1 pt-1.5` (10/4/6).
- Divisor de dia: chip sticky `rounded-full border border-border/60 bg-card px-3 py-1 text-[11px] font-semibold muted shadow-sm`, sobre gradiente `from-card/95 via-card/85 to-transparent` com blur 2.
- Composer: barra externa `border-t border-border bg-card px-3 py-3 sm:px-4 sm:py-4`, conteúdo `max-w-3xl`; caixa `flex items-end gap-1.5 rounded-2xl border border-border bg-background p-1.5`; foco com borda/anel primary (o web tem `#1876f2` legado — usar `primary` no mobile); desativado `opacity-60`.
  - Ações: anexar imagem 36×36 radius-xl ghost; localização 36×36 (web esconde abaixo de 640 px; no mobile manter se houver permissão/fluxo); textarea flex, min 36, max 160, 14/15; enviar 36×36 radius-xl primary, desativado `bg-muted text-muted-foreground`.
  - Enter envia / Shift+Enter nova linha no web; no mobile: botão enviar, teclado não deve enviar sem confirmação se preferirem; placeholder “Escreva uma mensagem...”, aria-label “Mensagem”.
- `100dvh` para o chat inteiro; scroll só na thread; safe-area inferior no composer.

### 6.7 Miniaturas de pedidos (`ServiceMediaThumbs`)

- Contentor `flex flex-wrap gap-2`; botão `relative size-14 (56×56) cursor-zoom-in overflow-hidden rounded-lg (8) border border-border bg-muted transition-opacity hover:opacity-90`.
- Imagem `size-full object-cover`; loading spinner 16 muted; erro `ImageOff 16 muted`.
- Mostrar 4; se houver mais, botão mesmo tamanho `text-xs font-medium text-muted-foreground` “+N” que abre o viewer no índice 4.
- O viewer recebe a lista completa (não apenas as 4).

---

## 7. VIEWER — Visualizador de mídia (especificação fechada)

Componente web: `MediaGallery` em `components/orders/service-media.tsx`; serve `mediaKind: "service" | "chat"`. Mobile deve usar o `VisualizadorImagem` existente como base visual, mas alimentado pelos bytes privados e com a mesma lógica.

### 7.1 Camadas e estrutura

```text
Z-130  overlay fixo inset 0: bg black/95, text white, backdrop-blur-sm, flex-col
  ├─ header: px 16 py 12 (sm: 24) — título + "1 de N" + botão fechar
  ├─ body: flex-1 min-h-0 center; px 16 pb 16 (sm: px 64) — imagem contain
  │    ├─ setas circulares 44×44 (se N>1 e houver anterior/seguinte)
  │    └─ conteúdo: imagem / spinner / fallback
  └─ indicadores (se N>1): gap 8, pb 16 — hastes 6 px, ativa 24 px
```

- Overlay: `fixed inset-0 z-[130] flex flex-col bg-black/95 text-white backdrop-blur-sm`. Deve ficar acima de navbar (z50), bottom nav (z50), painéis (z100) e toasts do viewer.
- `role="dialog"`, `aria-modal="true"`, `aria-label` “Fotos de {título}” ou “Fotos do pedido”.
- Bloquear scroll do body enquanto aberto; no mobile usar `Modal`/portal com status bar e safe area; restaurar orientação/scroll ao fechar.

### 7.2 Cabeçalho

- `flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6`.
- Título: `truncate text-sm font-medium text-white` (14/500, 1 linha; fallback “Fotos do pedido”).
- Contador: `mt-0.5 text-xs text-white/60` (12/400) → “{índice+1} de {total}”.
- Fechar: `size-10` (40×40) `rounded-full bg-white/10 text-white`, hover `bg-white/20`, X 20; no mobile alvo de toque 44×44.
- O título visível no viewer é o título do pedido ou a legenda da imagem do chat (alt).

### 7.3 Imagem e navegação

- Área: `relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-16`.
- Imagem: `max-h-full max-w-full rounded-lg (8) object-contain shadow-2xl` — nunca `object-cover` na imagem grande; manter proporção inteira, sem cortar.
- Clicar no fundo do body (não na imagem, não nos botões) fecha.
- Setas (apenas se houver mais de 1 e houver destino):
  - botão 44×44 (`size-11`), `rounded-full bg-white/10 text-white`, hover `bg-white/20`, ícone 24; `left-2`/`right-2` a 8 px das bordas em mobile (16 px em sm); centradas verticalmente.
  - no mobile usar `ChevronLeft/Right` equivalentes e suportar swipe horizontal (esquerda → seguinte, direita → anterior), sem conflitar com scroll.
- Teclado web: `ArrowLeft`, `ArrowRight`, `Escape`. Mobile: botão Android “voltar” e gesto de fechar.
- Indicadores: `flex shrink-0 justify-center gap-2 pb-4`; inativo `h-1.5 w-1.5 rounded-full bg-white/35` (6×6); ativo `h-1.5 w-6 bg-white` (24×6); hover `bg-white/60`; clicáveis com `aria-label="Ver foto n"` e `aria-current`; no mobile manter zona de toque ≥24 dp de altura ou alargar hitSlop.

### 7.4 Estados de carregamento e erro

- Sem URL ainda: `Loader2 size-7 animate-spin text-white/70` (28) centrado, `aria-label="A carregar foto"`.
- Falhou: `flex flex-col items-center gap-2 text-sm text-white/70`; `ImageOff size-6`; texto “Não foi possível carregar esta foto.”.
- Foto do chat sem media: mostrar fallback “Imagem indisponível” no thread (não abre viewer).
- Imagem grande nunca deve aparecer esticada, com fundo cinzento ou trocar de proporção durante a transição.

### 7.5 Interação e privacidade

- Abrir: toque numa miniatura/stack → `initialIndex` = índice da foto.
- Fechar: X, fundo do body, Escape/tecla voltar; não fechar ao tocar na própria imagem.
- Não existe link, botão de download, partilha nem nova aba dentro do viewer.
- Reproduzir o ciclo: pedir bytes com `Authorization`, receber `Blob`/ficheiro local temporário, mostrar; nunca guardar o URL do Storage no DOM/UI; falha → fallback; fechar → libertar.
- No mobile, limpar ficheiros temporários no logout; não guardar na galeria pública.
- O viewer deve funcionar para 1 foto (sem setas/indicadores) e para N fotos (com setas e indicadores).

---

## 8. Movimento, foco e feedback

- Hover/transições web: 150–200 ms, `transition-colors`, `transition-all`, `active:brightness-95`, `active:scale-95` (botão enviar); `animate-pulse` nos skeletons; slide-in do painel de propostas 300 ms.
- Focus: `focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50`; botões de ícone com círculo/realce.
- No mobile: ripple/opacity no toque; evitar animações de 300 ms em listas grandes; skeleton só enquanto não há dados; não piscar conteúdo existente.
- `disabled`: `pointer-events-none opacity-50` (botões) / `opacity-60` (composer desativado).
- Loading textual: “A publicar…”, “A guardar…”, “A carregar…”, “A enviar…” (spinner inline 16/20).
- Toasts: sucesso e erro claros; nenhum alert nativo para erros de validação (mostrar inline/snackbar); confirmações destrutivas com modal.

---

## 9. Regras de adaptação para React Native (obrigatórias)

1. **Tokens primeiro.** Criar `colors.client/professional × light/dark`, `spacing`, `radius`, `type`, `shadow`. Não copiar hex `#0457cb`/`#1876f2` do web para foco/hover; usar `primary`.
2. **Medidas em dp/pt lógicos.** `1 CSS px = 1 dp` no baseline; usar `useWindowDimensions` para ajustar tamanho da stack do card: 280×144 quando a largura do card ≥340; 240×124 com fotos 104×112 e offsets 22 quando <340; nunca comprimir abaixo de 104×112 (mover para baixo se necessário).
3. **Imagens:** `object-cover` para miniaturas/stack/bolha; `contain` para viewer. `resizeMode="cover"`/`"contain"` equivalentes. Alturas fixas do stack; não depender da imagem original.
4. **Svg/ícones:** Lucide-equivalentes; categoria 48/1.8; seta CTA 14; localização 14; chat 16; setas viewer 24.
5. **Pressable:** usar `android_ripple` discreto ou `opacity` no `pressed`; manter `accessibilityRole="button"`, `accessibilityLabel` descritivo, `accessibilityState={{ disabled, selected }}`.
6. **Texto:** `allowFontScaling` razoável; `maxFontSizeMultiplier` para títulos de card (evitar rebentar); `numberOfLines`.
7. **Imagem privada:** `FileSystem.downloadAsync(url, tempFile, { headers: { Authorization: 'Bearer ...' } })` ou fetch → ficheiro temporário; não usar `<Image source={{uri: get-media}}>` sem header; não colocar `media_id` em URLs públicas externas.
8. **Orientações/telas:** telemóvel portrait obrigatório para o viewer; tablet pode landscape; chat e viewer ocupam `100dvh`, safe area inferior; tabs fixas com 5 itens.
9. **Sem hover:** todo o comportamento de hover/`cursor` do web é substituído por press/active; não é necessário replicar cursor.
10. **Não usar** `next/image`, `next/link`, `sessionStorage`, `window`, CSS classes, `position: fixed` web, `blur` CSS de custo elevado em listas grandes, `BackdropBlur` por item (usar gradiente/overlay simples na lista).

---

## 10. Checklist de aceitação visual

- [ ] CARD-OPP tem **cover com primeira foto** (opacidade ~30%, gradiente horizontal), stack até 3 fotos inclinadas, placa de categoria e `+N` quando >3.
- [ ] Transformações exatas: 3 fotos = −26px/−5.5°, 0/0, +26px/+5.5°; 2 fotos = ±13px/±2.75°; última por cima.
- [ ] Stack 280×144; fotos 120×128; borda branca 3; raio 6; sombra definida; `object-cover`.
- [ ] Sem fotos: placa standalone 128×96 em vez de espaço vazio.
- [ ] Título 16/600, meta 12, descrição 14 `line-clamp-2`, CTA pill primary com seta 14, pill “Proposta enviada” sem CTA.
- [ ] Lista única com raio 12, borda 1 e divisórias; linha padding 16/20.
- [ ] CARD-ORDER e CARD-PROPOSAL usam miniaturas 56×56 com gap 8 e mesmas hierarquias; tabs de texto com contagem.
- [ ] Viewer: fundo preto 95% com blur, cabeçalho título/contador, fechar 40/44, imagem `contain`, setas 44×44, dots 6/24 px, contador “n de N”, `Esc`/voltar, fundo fecha.
- [ ] Viewer não tem links/download; usa somente bytes autenticados temporários.
- [ ] Toda a mídia de pedido/chat falha com fallback neutro, sem quebrar layout; loading com spinner.
- [ ] Chat: bolhas 16/6, próprias à direita primary, recebidas à esquerda secondary; imagem `object-cover` max 256; composer pill 16, botão enviar 36/44; thread `max-w-3xl`.
- [ ] Textos/toques acessíveis; alvos ≥44; contraste; leitor de ecrã lê título, estado, CTA, contador e “Ver foto n de N”.
- [ ] Testar em largura 320, 360, 390, 430, tablet 768; teclado aberto no chat; modo claro/escuro; papel cliente e profissional.
- [ ] Nenhum URL de Storage/UUID em `href`, imagem, clipboard, toast ou log.

---

## 11. O que NÃO fazer

- Não colocar fotografias de pedido/chat como `<Image source={{ uri: storageUrl }}>` público ou link.
- Não usar `object-cover` no visualizador; não cortar a foto em ecrã inteiro.
- Não usar `href`/abrir nova aba para fotos; não adicionar botão de download.
- Não substituir o CARD-OPP por grelha de cards; não remover a placa de categoria quando não há fotos.
- Não deixar o texto sobre a foto sem gradiente/contraste.
- Não usar `border-radius` de 24–32 em todos os cards; raios do sistema são 12 para listas e 16 para CTA/perfil.
- Não aumentar `font-size` global de `h1/h2` em cartões; usar a escala da tabela §1.3.
- Não mostrar `media_url`/`storage_path` mesmo em modo debug.
- Não inventar funcionalidades que a API não tem (likes, comentários, seguidores, notificações, rejeitar proposta).
- Não atualizar o feed inteiro após criar publicação: inserir no topo localmente (cache API 60s).
- Não usar imagens de placeholder cinza grandes; mostrar moldura compacta + spinner.

---

## 12. Prompt pronto para o novo chat mobile

No novo chat, apontar a pasta `docs/HANDOFF_MOBILE/` ou colar o conteúdo de
[`README.md`](README.md). O agente deve ler, por esta ordem:
- [`README.md`](README.md) (pedido inicial)
- [`01-MAPA_UI_UX_WEB_MOBILE.md`](01-MAPA_UI_UX_WEB_MOBILE.md) (mapa geral)
- [`02-SPEC_VISUAL_CARDS_VISUALIZADOR_MOBILE.md`](02-SPEC_VISUAL_CARDS_VISUALIZADOR_MOBILE.md) (este)
- [`03-METODO_IMAGENS_SEGURAS_MOBILE.md`](03-METODO_IMAGENS_SEGURAS_MOBILE.md) (método seguro)
