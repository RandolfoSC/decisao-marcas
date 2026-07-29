# Decisão de Marcas — Plataforma para 3 Sócios (Next.js + Firebase)

Dark mode blueprint, mobile-first, zero gamificação infantil.
**Fase 1** = torneio individual determinístico (matemática pura, 1 write no final).
**Fase 2** = Sala de Guerra colaborativa em tempo real (ranking cruzado, propostas, chat, martelo).

## Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Framer Motion (fades e layout transitions apenas)
- Firebase Firestore (Free Tier, chamadas otimizadas)

## Rodando localmente

```bash
npm install
cp .env.local.example .env.local   # preencha com as chaves do seu projeto Firebase
npm run dev                        # http://localhost:3000
```

## Setup do Firebase (5 minutos)

1. https://console.firebase.google.com → **Adicionar projeto** (ex: `decisao-marcas`).
   Desative o Analytics (não é necessário).
2. No painel: **Criação → Firestore Database → Criar banco** → modo *produção* → região `southamerica-east1` (São Paulo).
3. **Configurações do projeto → Seus apps → Web (`</>`)** → registre o app → copie o objeto `firebaseConfig` para o `.env.local`.
4. Aba **Regras** do Firestore → cole o conteúdo de `firestore.rules` → Publicar.

Não é preciso criar coleções manualmente — o app cria tudo na primeira escrita.

## Schema do Firestore

```
sessions/{userName}           ← 1 doc por sócio (agregado, NÃO um doc por duelo)
  name: string
  attempts: number            ← incrementado a cada Reset, sem punição visual
  createdAt: timestamp
  finishedAt: timestamp | null
  champion: string | null
  resultOrder: string[]       ← ordem de eliminação; último item = campeão

proposals/{autoId}            ← "Novas Propostas" (nunca editam os nomes originais)
  name: string                ← ex: "Contraforte Engenharia S/A"
  basedOn: string
  author: string
  createdAt: timestamp

chat/{autoId}                 ← painel lateral (query com limit(50))
  author: string
  text: string
  createdAt: timestamp
  reactions: { approve: string[], insight: string[], shield: string[] }

app/state                     ← 1 doc único: o "Martelo Batido"
  locked: boolean
  finalName: string | null
  decidedBy: string | null
  decidedAt: timestamp | null
```

### Otimização de leituras (Free Tier)
- Torneio roda 100% em memória → **zero reads/writes durante os duelos**.
- Dashboard usa 4 listeners: `sessions` (3 docs), `proposals`, `chat limit(50)`, `app/state` (1 doc).
- Ranking é calculado no cliente cruzando os 3 docs de sessão — sem Cloud Functions.
- Reações usam `arrayUnion` (1 write, sem read prévio).

## Deploy (Vercel)

```bash
npm i -g vercel
vercel
```
Adicione as variáveis do `.env.local` em **Settings → Environment Variables** e faça `vercel --prod`.
Netlify: `npm run build`, publique com o adaptador Next; mesmas env vars.

## Fluxo (Modelo Cerimônia — 8 finalistas curados)
1. `/` — Login sem atrito (nome + Enter → localStorage + Firestore).
2. `/torneio` — Mata-mata com os **8 finalistas** (`FINALIST_IDS` em `lib/names.ts`): 7 duelos, ~2 min por sócio. Progresso enviado ao vivo para o Telão.
3. `/dashboard` — Sala de Guerra: ranking cruzado, propostas (✏️), chat com reações e Martelo Batido.
4. `/telao` — **Tela de projeção read-only** para a reunião: progresso dos 3 sócios em tempo real, ranking cruzado gigante e revelação em tela cheia quando o martelo bater.

## Roteiro da cerimônia (30 min)
1. **Antes:** valide os 8 finalistas no INPI (classe 42), Registro.br e Junta Comercial. Troque qualquer id reprovado em `FINALIST_IDS`.
2. Projete `/telao` na TV. Cada sócio abre o link no celular e digita o nome.
3. Os 3 jogam simultaneamente (7 duelos). O telão mostra o avanço de cada um.
4. Com os 3 campeões na tela, abra a discussão. Sócios usam o `/dashboard` para propostas e chat; o telão reflete tudo.
5. Consenso → um sócio bate o **Martelo**. O telão faz a revelação em tela cheia.
6. **Fechamento comercial:** "essa plataforma foi feita sob medida para este momento — é este o padrão do site que construo para a [nome vencedor]."

> Os 38 nomes continuam em `lib/names.ts` — o app com a lista completa vira sua demo de portfólio; basta apontar `FINALIST_IDS` para todos os ids.
