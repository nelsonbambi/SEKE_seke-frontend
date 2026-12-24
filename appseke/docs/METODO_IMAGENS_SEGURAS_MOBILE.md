# SEKE — Método Seguro de Imagens: Web → Mobile

**Versão:** 1.0 · 24 de dezembro de 2026  
**Fonte de verdade:** web `appseke`, ramo `feat/integracao-api-seke`, commit `e07ae8e`  
**Documentos relacionados:** [`MAPA_UI_UX_WEB_MOBILE.md`](MAPA_UI_UX_WEB_MOBILE.md) · [`SPEC_VISUAL_CARDS_VISUALIZADOR_MOBILE.md`](SPEC_VISUAL_CARDS_VISUALIZADOR_MOBILE.md) · [`PROMPT_HANDOFF_MOBILE_VISUAL.md`](PROMPT_HANDOFF_MOBILE_VISUAL.md)

> **Objetivo:** o web já não mostra URLs de imagens privadas. As fotos de pedidos e as imagens do chat são lidas em bytes, com sessão, e entregues a um visualizador interno. O mobile tem de usar **o mesmo modelo de segurança**, com ficheiros temporários locais em vez de `blob:`.

---

## 1. Porque é que o método web é mais seguro

O bucket antigo (`Seke_storage`) é público e os caminhos contêm dados do utilizador, por exemplo:

```text
id_client/<uuid-do-cliente>/...
chat/<uuid-de-quem-enviou>/<uuid-da-conversa>/<ficheiro>
```

Mesmo que o URL não apareça no texto, se for usado em `<image src>`, `<a href>`, `target="_blank"`, clipboard, histórico, cache ou logs, fica exposto e pode ser copiado/partilhado. Com um URL público, quem o tiver não precisa de sessão nem de pertencer ao pedido/conversa.

**O método seguro elimina isso em quatro pontos:**

1. **Armazenamento privado.** Fotos de pedidos e imagens do chat vivem num bucket privado (`Seke_private`); não existe URL público utilizável. Serviços: tabelas `orders.service_media` e `chat.message_media`.
2. **Identificador opaco.** A listagem de pedidos/mensagens devolve apenas `media_id` (UUID aleatório do ficheiro), `mime_type`, tamanho e posição/nome. **Nunca** `storage_path`, `media_url`, `publicUrl` ou `client_id` do ficheiro.
3. **Autorização no servidor.** A leitura dos bytes passa por `iam-orders?action=get-media` (pedidos) ou `chat?action=get-media` (chat), com `Authorization: Bearer …`. O servidor verifica a sessão e a permissão:
   - pedido: dono, admin, ou profissional (se pedido `open` ou tiver proposta);
   - chat: apenas os dois participantes da conversa;
   - sem sessão `401`, sem permissão `403`, apagado/inexistente `404`.
4. **Bytes sem URL visível.** O browser recebe um `Blob` por `fetch` autenticado, cria um `blob:` local de vida curta e mostra no visualizador interno. Não há link, aba nova, download nem botão de partilha.

O web usa também compressão para fotos de pedidos: lado máximo 1600 px, JPEG ~0,78, redesenho em canvas — o que remove EXIF/GPS. No upload de chat do web o ficheiro é validado (até 10 MB; JPEG/PNG/WebP/GIF) mas não é recomprimido; **no mobile recomendamos recomprimir também as imagens do chat** para remover metadados e reduzir tráfego.

---

## 2. Contratos que o mobile tem de usar

### 2.1 Fotos de pedidos

**Upload**

```http
POST /functions/v1/storage?action=upload-service-media
Authorization: Bearer <token>
Content-Type: multipart/form-data
campos: serviceId=<uuid do pedido>, file=<ficheiro>
```

- Só o cliente dono, pedido `open`; máximo **6 fotos** por pedido; JPEG/PNG/WebP; máximo **6 MB** cada (a API valida; o mobile comprime antes).
- Resposta:
  ```json
  { "success": true, "data": { "media": { "id": "uuid-opaco", "service_id": "…", "mime_type": "image/jpeg", "size_bytes": 183000, "position": 0, "created_at": "…" } } }
  ```
- Guardar no estado do pedido apenas `media` (campos seguros). **Não** esperar `storage_path`/`publicUrl`.

**Leitura**

```http
GET /functions/v1/iam-orders?action=get-media&media_id=<id>
Authorization: Bearer <token>
```

- `200`: bytes da imagem (`Content-Type: image/*`, `Cache-Control: private, max-age=60`, `X-Content-Type-Options: nosniff`).
- `400` media_id inválido; `401` sem sessão; `403` sem permissão; `404` inexistente/pedido removido.
- `list-open`, `my-services` e `get-service` incluem `media: ServiceMedia[]` com apenas `{ id, mime_type, size_bytes, position?, created_at? }`.

### 2.2 Imagens do chat

**Upload**

```http
POST /functions/v1/storage?action=upload-chat-media
Authorization: Bearer <token>
multipart/form-data: conversationId=<uuid>, file=<imagem>
```

- Participante da conversa; conversa não arquivada; JPEG/PNG/WebP/GIF; máximo **10 MB**.
- Resposta: `{ "media": { "id", "mime_type", "size_bytes", "original_name", "created_at" } }`.

**Enviar mensagem**

```json
POST /functions/v1/chat?action=send-message
{
  "conversation_id": "…",
  "message_type": "image",
  "media_id": "<id-opaco>",
  "content": "Legenda opcional"
}
```

- Já **não** se envia `media_url`. A resposta devolve `media_id` e `media_url: null`.
- `list-messages` devolve `media_id`, `media_mime_type`, `media_size_bytes`, `media_file_name`; `media_url` e `media_thumbnail_url` vêm `null`.
- O antigo `storage?action=upload-chat` é legado e público: **não usar em código novo**.

**Leitura**

```http
GET /functions/v1/chat?action=get-media&media_id=<id>
Authorization: Bearer <token>
```

- Só os dois participantes; mensagem apagada devolve `404`; sem sessão `401`; terceiro `403`.

### 2.3 Estados de erro a tratar no UI

| Código | UI |
|---|---|
| `401` | tentar renovar sessão uma vez; se falhar, limpar sessão e mandar para login |
| `403` | “Não tem permissão para ver esta imagem.”; mostrar fallback, não insistir |
| `404` | “Imagem indisponível.” (mensagem apagada/ficheiro removido) |
| rede/timeout | fallback temporário + “Tentar novamente” |
| ficheiro local em falta | redownload automático uma vez; depois fallback |

Nunca repetir automaticamente em loop; máximo uma tentativa após refresh de token.

---

## 3. Como o web implementa (referência exata)

| Peça | Ficheiro | O que faz |
|---|---|---|
| Cliente de bytes | `lib/seke-api.ts` → `sendBlob` / `apiBlob` | `fetch` com `Authorization: Bearer`; lê `Blob`; em `401 UNAUTHORIZED` renova uma única vez e repete |
| Leitura de pedido | `lib/orders-client.ts` → `fetchServiceMedia(mediaId)` | `apiBlob("iam-orders", "get-media", { query: { media_id } })` |
| Leitura de chat | `lib/chat-client.ts` → `fetchChatMedia(mediaId)` | `apiBlob("chat", "get-media", { query: { media_id } })` |
| Cache | `lib/service-media-cache.ts` | mapa `Promise<string>` por `${kind}:${mediaId}`; cria `URL.createObjectURL(blob)`; falha remove a entrada para poder repetir; `clearServiceMediaUrls()` revoga e limpa; evento `seke-session-cleared` no logout |
| Hook/UI | `components/orders/service-media.tsx` → `useServiceMediaUrls(media, kind)` | guarda só `blob:` locais + mapa de falhas; todo o UI consome `urls[id]` |
| Upload de pedido | `lib/service-photos.ts` → `prepareServicePhoto(file)` | `createImageBitmap` → canvas 1600 px → `toBlob(image/jpeg, 0.78)`; descarta EXIF/GPS |
| Upload de chat | `lib/storage-client.ts` / `lib/chat-client.ts` | `upload-chat-media` devolve `media.id`; envio da mensagem usa `media_id` |
| Cache de sessão | `lib/session.ts` | `clearSession()` emite `seke-session-cleared`; media cache limpa e revoga os `blob:` |

**Resultado no browser:** em nenhum `img.src`/`href` aparece o URL do bucket; os `src` são `blob:http://localhost:…/<uuid-aleatório>`. O `media_id` só aparece na chamada autenticada; o URL do endpoint não contém UUID de utilizador.

---

## 4. Método a aplicar no mobile (Expo 54 / React Native)

O projeto já tem:
- `expo-file-system ~19` (`File`, `Directory`, `Paths`, `File.downloadFileAsync` com `headers` e `idempotent`);
- `expo-secure-store` para tokens (via `src/api/session.ts`);
- `axios` já configurado em `src/api/client.ts` (adiciona Bearer, renova sessão, normaliza erros);
- `expo-image-manipulator` e `src/services/imagens.ts` (prepararImagem: 1600 px, JPEG, 0,7);
- `expo-image` e `src/components/feature/VisualizadorImagem.tsx`.

### 4.1 Arquitetura recomendada

```text
UI (PedidoCard, PedidoFoto, ChatImage, VisualizadorImagem)
        │  pede uri local (nunca URL remoto)
        ▼
src/services/midiaProtegida.ts  ← nova camada única
  ├─ garante token válido (usa refresh do src/api/client.ts)
  ├─ GET bytes: api.get(responseType: "arraybuffer") com Auth
  ├─ valida resposta (HTTP 200; arraybuffer não vazio)
  ├─ grava em Paths.cache/seke-media/<scope>-<mediaId>.<ext>
  ├─ cache em memória de Promises (dedupe)
  └─ limpa cache quando os tokens passam a null (logout/expiração)
```

**Regra:** nenhum componente pode chamar `get-media` diretamente nem passar um URL do endpoint para `<Image source={{ uri }}>`. Só `midiaProtegida.ts` fala com a API de mídia. A UI recebe sempre `uri` local (`file://…`).

### 4.2 Esqueleto de implementação (adaptar nomes ao projeto)

> Este código é um modelo de referência — validar tipos e compilar no projeto mobile. Use `api` existente para herdar interceptores e `refreshAccessToken` exportado de `src/api/client.ts` (atualmente é uma função interna; exportar para reutilizar).

```ts
// src/services/midiaProtegida.ts
import { Directory, File, Paths } from "expo-file-system";
import { api, refreshAccessToken } from "@/src/api/client";
import { useAuthStore } from "@/src/store/authStore";

type Escopo = "pedido" | "chat";
const ENDPOINT: Record<Escopo, string> = { pedido: "/iam-orders", chat: "/chat" };
const UUID = /^[0-9a-f-]{36}$/i;
const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
};

const pasta = new Directory(Paths.cache, "seke-media");
const pedidos = new Map<string, Promise<string>>();
let geracao = 0;

function erroDeStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null) return null;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : null;
}

export async function baixarMidia(escopo: Escopo, mediaId: string, mime = "image/jpeg"): Promise<string> {
  if (!UUID.test(mediaId)) throw { message: "Imagem inválida.", code: "VALIDATION_ERROR", status: 400 };
  if (!pasta.exists) pasta.create({ intermediates: true, idempotent: true });

  const ficheiro = new File(pasta, `${escopo}-${mediaId}.${EXT[mime] ?? "img"}`);
  if (ficheiro.exists) return ficheiro.uri;

  const chave = `${escopo}:${mediaId}`;
  const emCurso = pedidos.get(chave);
  if (emCurso) return emCurso;

  const tarefa = (async () => {
    const inicio = geracao;
    const params = { action: "get-media", media_id: mediaId };
    const opts = { params, responseType: "arraybuffer" as const, timeout: 30000 };

    let resposta;
    try {
      resposta = await api.get<ArrayBuffer>(ENDPOINT[escopo], opts);
    } catch (erro) {
      if (erroDeStatus(erro) !== 401) throw erro;
      await refreshAccessToken(); // exportar de src/api/client.ts
      resposta = await api.get<ArrayBuffer>(ENDPOINT[escopo], opts);
    }

    if (geracao !== inicio || !useAuthStore.getState().tokens) {
      throw { message: "Sessão terminada.", code: "UNAUTHENTICATED", status: 401 };
    }
    const bytes = new Uint8Array(resposta.data);
    if (bytes.byteLength === 0) throw { message: "Imagem indisponível.", code: "NOT_FOUND", status: 404 };
    if (!ficheiro.exists) ficheiro.create({ idempotent: true });
    ficheiro.write(bytes);
    return ficheiro.uri;
  })().catch((erro) => {
    pedidos.delete(chave);
    throw erro;
  });

  pedidos.set(chave, tarefa);
  return tarefa;
}

export async function limparMidiaProtegida(): Promise<void> {
  geracao += 1;
  pedidos.clear();
  try { if (pasta.exists) pasta.delete(); } catch {}
}

// Limpeza no logout/expiração (clearSession -> tokens = null).
useAuthStore.subscribe((estado, anterior) => {
  if (anterior.tokens && !estado.tokens) void limparMidiaProtegida();
});
```

**Notas de robustez:**

- **Resposta axios em ArrayBuffer:** se `responseType: "arraybuffer"` não funcionar numa versão do ambiente, alternativa é `File.downloadFileAsync(url, ficheiro, { headers: { Authorization } , idempotent: true })`; nesse caso o URL é montado com `process.env.EXPO_PUBLIC_API_URL` e o token tem de ser obtido/renovado pelo `src/api/client.ts` (exportar `refreshAccessToken`). O importante é nunca colocar o token na query string.
- **401 em resposta binária:** o normalizador do `api` pode receber `ArrayBuffer` e não dar `code: "UNAUTHORIZED"`; por isso o código acima verifica `status === 401` diretamente e repete **uma** vez após `refreshAccessToken()`. Se o refresh falhar, deixar `clearSession` agir.
- **Corrida no logout:** `geracao` impede que um download iniciado antes do logout escreva um ficheiro depois de a sessão ser limpa; se a sessão terminou, apagar/ignorar.
- **Sem `URL.createObjectURL` no React Native:** usar `file.uri` (`file://…`) como `source` de `expo-image`/`Image`. O caminho contém apenas `mediaId` opaco — nunca o UUID do cliente nem o caminho do bucket.
- **Nome do ficheiro:** usar `escopo-mediaId.ext`; nunca usar nome original do ficheiro nem caminho do Storage.
- **MIME:** usar `media.mime_type` do pedido/mensagem para escolher extensão (fallback `img`). Não confiar apenas na extensão.
- **Limites:** recusar `mediaId` que não seja UUID; não descarregar `http://` nem host arbitrário (o endpoint é fixo `EXPO_PUBLIC_API_URL`).
- **Cache de sessão:** limpar em logout e quando `clearSession` é chamado (expiração, delete de conta, mudança de senha, refresh recusado).
- **Cache do sistema:** `Paths.cache` pode ser apagado pelo sistema; se o ficheiro desaparecer, `baixarMidia` volta a descarregar automaticamente.

### 4.3 Hook para UI

```ts
export function useMidiaProtegida(escopo: Escopo, mediaId: string | null | undefined, mime?: string) {
  const [estado, setEstado] = useState<
    { status: "loading" } | { status: "ok"; uri: string } | { status: "error"; message: string }
  >({ status: "loading" });

  useEffect(() => {
    if (!mediaId) { setEstado({ status: "error", message: "Imagem indisponível." }); return; }
    let ativo = true;
    setEstado({ status: "loading" });
    baixarMidia(escopo, mediaId, mime)
      .then((uri) => { if (ativo) setEstado({ status: "ok", uri }); })
      .catch((erro) => { if (ativo) setEstado({ status: "error", message: erro?.message ?? "Não foi possível carregar a imagem." }); });
    return () => { ativo = false; };
  }, [escopo, mediaId, mime]);

  return estado;
}
```

- Não apagar o ficheiro ao desmontar a lista (é cache partilhada); limpar apenas no logout/limpeza global.
- Em listas grandes, usar `FlashList`/virtualização; o cache em memória evita pedidos duplicados quando a mesma foto aparece em cards/viewer.
- Se quiseres TTL, usar a data de criação do ficheiro; expirar/limpar por idade em segundo plano, nunca no meio do scroll.

### 4.4 Ligar ao visualizador existente

O `src/components/feature/VisualizadorImagem.tsx` já suporta `uri: string` com zoom/pinch, swipe para baixo, loading/erro e botão fechar. **Passar-lhe o `file.uri` local**, nunca `message.mediaUrl`/URL do endpoint.

- Para uma imagem: `const { uri } = useMidiaProtegida(escopo, mediaId, mime); <VisualizadorImagem uri={uri} … />`
- Para galeria (até 3 fotos do pedido): atualizar o componente para aceitar `itens: string[]` + `inicial` ou usar pager; alternativamente criar `VisualizadorGaleria` que use o mesmo layout e passe cada `file.uri` local ao visualizador. Adicionar setas/dots/contador quando `itens.length > 1`.
- O viewer atual tem `onError` e loading próprios; manter. Com `file://` local, o `expo-image` já carrega.
- Enquanto `status === "loading"`, mostrar a moldura/spinner (`Loader2`/`ActivityIndicator`); em erro, moldura neutra + “Imagem indisponível”.
- O componente atual de chat usa `aberta?.mediaUrl`; substituir por `mediaId` + `mediaMimeType` e abrir somente quando `useMidiaProtegida` devolver `uri`.

### 4.5 Upload seguro no mobile

1. **Selecionar/capturar** → `src/services/imagens.ts`.
2. **Sanitizar** → `prepararImagem` (redimensiona máximo 1600, reencoda JPEG 0.7, remove EXIF/GPS). Aplicar **também às imagens do chat**, não só às de pedidos.
3. **Enviar bytes** por FormData com `api.post` e `Authorization` (o interceptor já injeta). Não enviar base64 no JSON.
4. **Pedido:** `storage?action=upload-service-media` com `serviceId`, `file` (uri local, `name` seguro `foto.jpg`, `type: image/jpeg`); máximo 6; resposta `{media}`; associar ao pedido local.
5. **Chat:** `storage?action=upload-chat-media` com `conversationId`, `file` → `{ media: { id } }`; `send-message` com `media_id` e `content` legenda.
6. **Substituir** `src/api/ficheiros.ts` (`upload-chat` → `upload-chat-media`) e o `src/api/mensagens.ts`: remover `media_url` da mensagem; usar `media_id`; mapper/tipos com `mediaId`, `mediaMimeType`, `mediaSizeBytes`, `mediaFileName`.
7. **Nunca** mostrar progresso com URL; toast de erro genérico; manter imagem escolhida em caso de falha para retry.
8. **Permissões:** pedir câmara/galeria só quando o utilizador toca em adicionar foto; explicar “as fotos são reduzidas e os dados de localização removidos antes do envio”.

### 4.6 Limpeza de sessão e privacidade

- Ao terminar sessão: `logout()` → `clearSession()` → tokens `null` → `limparMidiaProtegida()` apaga `Paths.cache/seke-media` e limpa `Map`.
- Apagar conta/mudar senha/expirar refresh: mesmo comportamento (`clearSession` é chamado nesses fluxos).
- Não guardar imagens privadas em `Paths.document` nem na galeria (`MediaLibrary`); apenas `Paths.cache` (pode ser eliminado pelo sistema).
- Não usar `expo-sharing`, clipboard, screenshot, download ou partilha para mídia privada. `expo-screen-capture` é opcional se o produto quiser bloquear capturas — não é obrigatório e o web não o faz.
- Não guardar `media_id` em logs/analytics; se for inevitável para depuração, não juntar token, nome, UUID de cliente nem caminho.
- **Imagens públicas** (avatar, capa, media de publicações) continuam a usar os URLs públicos existentes. Não misturar com este serviço: `get-media` é apenas para pedidos e chat.

---

## 5. Checklist de aceitação do método seguro no mobile

- [ ] Nenhum componente usa URL de Storage ou `media_url` para `<Image>`/`expo-image`; todas as fotos privadas são `file://…/seke-media/…`.
- [ ] O URL de `get-media` nunca aparece em `href`, texto, clipboard, toast ou logs; só `media_id` opaco na query.
- [ ] Pedidos: `list-open`/`my-services`/`get-service` trazem `media[]`; upload de 1–6 fotos funciona; >6 ou formato inválido é rejeitado.
- [ ] Chat: upload por `upload-chat-media`; mensagem enviada com `media_id`; `media_url` é `null`; imagem aparece no thread e abre no viewer interno.
- [ ] `GET` de pedido e de chat exigem token; sem token `401`; terceiro `403`; mensagem apagada `404`; profissional sem proposta perde acesso após cancelamento (pedidos).
- [ ] Falha de rede mostra fallback + retry; 401 renova uma vez; logout limpa cache/ficheiros; novo login não vê imagens da sessão anterior.
- [ ] Fotos temporárias ficam em `Paths.cache/seke-media` (não em Documents/galeria); não são partilháveis.
- [ ] Imagens de chat são recomprimidas sem EXIF/GPS; avatares/capas/posts públicos não são afetados.
- [ ] Testar Android e iOS: background/foreground, rotação, teclado, perda de rede, app morta/reaberta, ficheiro apagado pelo sistema.

---

## 6. Erros comuns a evitar no mobile

- `Image source={{ uri: "https://…/functions/v1/chat?action=get-media&media_id=…" }}` **sem** header Authorization → falha; com header direto também não é o método recomendado (sem cache/limpeza).
- Usar `File.downloadFileAsync` sem tratamento de 401/renovação ou sem limpar em logout.
- Guardar em `Paths.document` / galeria / `AsyncStorage` base64.
- Continuar a usar `upload-chat` (legado, devolve URL pública) ou `send-message { media_url }`.
- Passar o URL da imagem ao `VisualizadorImagem` existente (continua a expor path/URL).
- Assumir que `media_url` existe nas respostas novas do chat; ele é `null`.
- Fazer fallback para URL público antigo quando `media_id` falta: mostrar “Imagem indisponível”.
- Partilhar/descarregar/copiar imagem privada dentro ou fora do visualizador.

---

## 7. Resumo de uma frase para o novo chat

> **Toda a fotografia privada de pedido ou chat deve ser obtida por `get-media` com `media_id`, com Bearer token, guardada num ficheiro temporário em `Paths.cache/seke-media` por uma camada única, mostrada por `file://`, aberta no visualizador interno e apagada no logout — nunca por URL de Storage, `media_url`, `<a href>`, download ou partilha.**
