# LEIA PRIMEIRO — Handoff de implementação mobile da Seke

Contexto:
- Esta pasta é o pacote completo de instruções: `appseke/docs/HANDOFF_MOBILE/`.
- Repositório do site (referência de design e contratos): `C:/Users/nelso/Documents/FREELANCER_WORKS/CONSTIL/SEKE_seke-frontend/appseke`, ramo `feat/integracao-api-seke`, commit `e07ae8e`.
- Repositório da app mobile: `C:/Users/nelso/Documents/FREELANCER_WORKS/STREAM-SERVICES/Seke` — usar o caminho real da máquina onde estiveres; não alterar o site.
- Ler primeiro, por completo, os ficheiros seguintes desta pasta, por esta ordem:
  1. `01-MAPA_UI_UX_WEB_MOBILE.md` — visão geral, rotas, fluxos e contratos.
  2. `02-SPEC_VISUAL_CARDS_VISUALIZADOR_MOBILE.md` — especificação visual de cards, listas e visualizador.
  3. `03-METODO_IMAGENS_SEGURAS_MOBILE.md` — método obrigatório de imagens privadas.

Objetivo:
Aplicar no modelo mobile, com rigor visual e funcional, o sistema de cards, listas e visualização de mídia do web. O foco é o cartão de oportunidade com fotografias inclinadas, placa de categoria e imagem de destaque, as miniaturas de pedidos, o visualizador interno e as imagens privadas do chat. Respeitar o papel ativo: cliente = azul `#0064e0`; profissional = azul-noite + dourado (`#0b1220` / `#e1b866` escuro, `#f6f2e9` / `#86621a` claro), coerente com o guia.

Ler no código mobile antes de mexer:
- `constants/theme.ts`, `src/hooks/useAccent.ts` (tokens e papel ativo)
- `src/components/feature/PedidoCard.tsx`, `app/(tabs)/explorar.tsx`, `app/oportunidades.tsx`, `app/pedido/[id].tsx`
- `app/novo-pedido.tsx`, `src/services/imagens.ts`, `src/components/feature/CameraCaptura.tsx`
- `src/components/feature/VisualizadorImagem.tsx`, `app/conversa/[id].tsx`, `src/api/pedidos.ts`, `src/api/contracts.ts`, `src/api/mappers.ts`, `src/types/index.ts`

Requisitos obrigatórios:
0. **Método seguro de imagens (obrigatório, ler antes de programar)**
   - Implementar a camada única `midiaProtegida` descrita em `03-METODO_IMAGENS_SEGURAS_MOBILE.md`: pedir bytes por `iam-orders?action=get-media` (pedidos) ou `chat?action=get-media` (chat) com `Authorization: Bearer`, através do `api` existente com `responseType: "arraybuffer"`; renovar token uma vez em `401`.
   - Gravar apenas em `Paths.cache/seke-media/<escopo>-<mediaId>.<ext>` com `expo-file-system` (File/Directory/Paths; versões instaladas Expo 54) e devolver `file.uri` local ao `expo-image`/`VisualizadorImagem`.
   - Cache de Promises por `${escopo}:${mediaId}` para deduplicar; limpar e apagar a pasta quando os tokens ficam `null` (logout/expiração/conta); proteção contra download que termina depois do logout.
   - Nunca usar URL de Storage, `media_url`, `storage_path`, `href`, `<a>`, download, partilha, clipboard ou logs. Não usar `<Image source={{ uri: "…get-media…" }}>` (mesmo com header) — o método é ficheiro temporário local.
   - No upload: `prepararImagem` (JPEG ≤1600, sem EXIF/GPS) também para o chat; pedido por `upload-service-media`, chat por `upload-chat-media` + `send-message { media_id }`; remover `upload-chat` legado e `media_url` do chat.
   - Avatar, capa e posts continuam públicos; não misturar com mídia privada.

1. **Tokens e tema**
   - Criar/ajustar paleta cliente/profissional × claro/escuro com os valores da spec §1.1.
   - Substituir o azul `#2563EB` do cliente por `#0064e0` e alinhar o acento profissional ao navy + dourado da spec.
   - Manter DM Sans se já estiver aprovado; alinhar escalas/pesos da spec §1.3.

2. **Contrato de dados**
   - `Pedido`/`Service`: adicionar `media?: ServiceMedia[]` (`{ id, mime_type, size_bytes, position?, created_at? }`).
   - `ChatMessage`: adicionar `mediaId: string | null` (+ mime/tamanho/nome se útil). Imagens do chat deixam de usar `media_url` / `mediaUrl`; a API devolve `media_url: null` e `media_id`.
   - Enviar imagem no chat: `storage?action=upload-chat-media` com `conversationId` + ficheiro → `{ media: { id, ... } }`; depois `chat?action=send-message` com `media_id`. Não usar `upload-chat` legado nem `media_url`.

3. **Fotos dos pedidos**
   - Upload: `storage?action=upload-service-media` (multipart: `serviceId`, `file`) depois de `create-service`. Máximo 6 fotos; JPEG/PNG/WebP; comprimir para lado máximo 1600 e qualidade ~0.78, removendo EXIF/GPS com `expo-image-manipulator` ou equivalente. Pré-visualizar, remover, contar `n/6`.
   - Leitura: `iam-orders?action=get-media&media_id=<id>` com header `Authorization: Bearer …`; descarregar para ficheiro temporário privado / blob e mostrar. Nunca usar URL de Storage, `storage_path`, `client_id` ou mostrar endereço em texto, link, clipboard ou logs.

4. **CARD-OPP (foco máximo)**
   - Aplicar a anatomia exata da spec §3: fundo `cover` da primeira foto com opacidade 30%, `blur 1px` e gradiente `card → card/90 → card/40`; conteúdo por cima.
   - Stack com até 3 fotos: container 280×144 dp; fotos 120×128 dp; borda branca 3; raio 6; sombra `0 10 24 rgba(0,0,0,.45)`; posições/rotações exatas:
     - 3 fotos: −26px/−5.5°, 0/0°, +26px/+5.5°;
     - 2 fotos: ±13px/±2.75°; 1 foto: 0/0°;
     - `zIndex = 10 + posição`; centro horizontal a 43% da largura.
   - Se >3 fotos: badge `+N` no canto inferior direito, fundo `black/75`, texto 10/500 branco.
   - Placa de categoria: 128×112 dp atrás das fotos, gradiente transparente→branco/95→branco, ícone 48px stroke 1.8 em `primary`; sem fotos, placa standalone 128×96 `rounded-md bg-white`.
   - Mapa de ícones da spec §1.4 (Wrench mecânico, Droplets canalizador, Zap eletricista, etc.; desconhecida → Wrench).
   - Texto: título 16/600; tempo 12 muted; meta 12; descrição 14 com 2 linhas; rodapé cliente 12 + botão/pill à direita.
   - CTA “Enviar proposta” pill primary com seta 14; após sucesso trocar para pill “Proposta enviada” (sem CTA). Alvo táctil ≥44dp.
   - Em ecrã estreito, empilhar texto e mídia por baixo quando necessário (spec §3.1). Não comprimir fotos abaixo de 104×112.

5. **Outros cards/listas**
   - CARD-ORDER (pedidos do cliente): lista `rounded-xl`, divisórias, linha 16/20 padding, miniaturas 56×56 gap 8 `rounded-lg`, badge 11, título 16/500, tabs de texto.
   - CARD-PROPOSAL (enviadas/recebidas): mesma lista; tabs Ativas/Concluídas/Recusadas/Todas; ações contextuais; propostas recebidas em bloco `rounded-lg p-3`, avatar 40, botão Aceitar full-width quando aplicável.
   - CARD-POST: `rounded-md` (6) border, header p-4 avatar 40, texto px-4 pb-3, mídia full width, footer border-t px-4 py-3; sem likes/comentários.
   - CARD-PROFILE: CTA/perfil `rounded-2xl` p-5/6, avatar 80, capa pro 80–96, etc.
   - CARD-SETTING: cartão `rounded-xl`, cabeçalho 16/600, linha `rounded-xl` p-4 com chevron.
   - Chat: lista com item ativo `bg-primary/[0.07]` + barra 3px; avatar 44; badge não lidas 18; bolhas 16/6; próprias direita primary, recebidas esquerda secondary; imagem `object-cover` max-h 256; composer `rounded-2xl p-1.5`; botão enviar 36, alvo 44.

6. **VIEWER interno (`VisualizadorImagem`)**
   - Overlay ecrã inteiro `black/95` + blur; cabeçalho título + “n de N” + fechar 40; imagem `contain` com raio 8; setas 44×44; dots 6px/24px; swipe horizontal e botão voltar; tocar no fundo fecha; `Esc` no web.
   - Funcionar com 1 foto (sem setas/dots) e N fotos; estados loading/erro; não mostrar URL, não abrir nova aba, não disponibilizar download; limpar ficheiros temporários no logout.
   - Usar o mesmo componente para fotos de pedidos (`mediaKind="service"` no web / endpoint iam-orders) e imagens de chat (`chat` endpoint).

7. **Estados, acessibilidade e performance**
   - Loading skeleton (3 blocos h-36 na lista de oportunidades; 2 blocos h-32 nos pedidos), vazio com borda tracejada e CTA, erro com “Tentar novamente”.
   - `accessibilityLabel` em botões-ícone e “Ver foto n de N”; alvos ≥44; número de linhas; contraste; teclado/safe-area.
   - Sem hover/cursor; usar press/ripple. Não recriar sidebars/grelhas web. Não copiar hex hardcoded de foco `#1876f2`.

Critérios de aceitação:
- [ ] Cartão de oportunidade visualmente idêntico em proporções, camadas, rotações, sombra, placa e badge ao especificado.
- [ ] Fotos de pedidos e chat aparecem sem expor nenhum URL/UUID; fluxos autenticados de leitura e upload funcionam.
- [ ] Visualizador interno abre no índice certinho, navega com swipe/setas/dots e fecha corretamente.
- [ ] Chat envia imagens via `media_id`; mensagens antigas sem `media_id` mostram fallback “Imagem indisponível”.
- [ ] Nenhuma regressão em pedidos, propostas, perfil, diretório, feed ou tema cliente/profissional.
- [ ] `tsc`/typecheck e lint/tests do mobile passam; documentar ficheiros alterados e capturas de ecrã (claro/escuro, cliente/profissional, 360/390/430 px).

Guardar o trabalho no ramo mobile correto sem reverter alterações de outras sessões. Não alterar o repositório web nem o backend — os endpoints já estão publicados. Se um detalhe não existir no código mobile atual, implementar conforme a spec e anotar a decisão.
