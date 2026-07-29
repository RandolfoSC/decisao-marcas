# Decisão de Marcas — Votação aberta para escolha de nome (Next.js + Firebase)

Dark mode blueprint, mobile-first, gamificação leve e informal.
**Fase 1** = torneio individual determinístico (matemática pura, 1 write no final).
**Fase 2** = Sala de Guerra colaborativa em tempo real (ranking cruzado, propostas, chat).

Aberto a qualquer pessoa: basta digitar um nome para participar, de qualquer
dispositivo. Cada um pode resetar/refazer o próprio voto quantas vezes quiser,
sem afetar os demais — o ranking geral se recalcula sozinho, ao vivo.

## Stack
- Next.js 14 (App Router, export estático) + TypeScript
- Tailwind CSS
- Framer Motion (fades e layout transitions apenas)
- Firebase Firestore (Free Tier, chamadas otimizadas)
- GitHub Pages + GitHub Actions (deploy automático a cada push em `main`)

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
sessions/{sessionId}           ← 1 doc por login (sessionId = UUID gerado no
                                  navegador; name é só um campo de exibição,
                                  não o identificador — evita colisão entre
                                  pessoas diferentes com o mesmo nome)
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
  reactions: { approve: string[], insight: string[], shield: string[] }  ← chaveado por sessionId
```

### Otimização de leituras (Free Tier)
- Torneio roda 100% em memória → **zero reads/writes durante os duelos**.
- Dashboard/Telão usam listeners em `sessions` (N docs) e `proposals`/`chat` — sem Cloud Functions.
- Ranking é calculado no cliente cruzando todos os docs de sessão.
- Reações usam `arrayUnion` (1 write, sem read prévio).

## Deploy (GitHub Pages)

O `next.config.mjs` já está configurado para export estático
(`output: "export"`) com `basePath` apontando para o nome do repositório. O
workflow `.github/workflows/deploy.yml` builda e publica automaticamente a
cada push em `main`, usando variáveis de repositório (Settings → Secrets and
variables → Actions → Variables) para as chaves `NEXT_PUBLIC_FB_*` do
Firebase — não é preciso configurar nada além disso no painel do GitHub.

## Fluxo
1. `/` — Login sem atrito (nome + Enter → localStorage + Firestore).
2. `/torneio` — Mata-mata com os **8 finalistas** (`FINALIST_IDS` em `lib/names.ts`): 7 duelos, ~2 min por pessoa. Progresso enviado ao vivo para o Telão. "Desfazer" volta o último duelo; "Reiniciar torneio" recomeça do zero; "Trocar de pessoa" libera o dispositivo para outra pessoa votar.
3. `/dashboard` — Sala de Guerra: ranking cruzado ao vivo, propostas (✏️), chat com reações, "Refazer meu torneio" (reset individual) e "Reiniciar toda a votação" (reset em grupo).
4. `/telao` — **Tela de projeção read-only**: progresso de cada participante em tempo real e ranking cruzado gigante. Sempre visível, sem nenhuma trava — quem quiser encerrar decide isso fora do app.
5. `/admin` — Reset total escondido (exige digitar `RESETAR`), útil para zerar testes.

> Os 38 nomes continuam em `lib/names.ts` — o app com a lista completa vira sua demo de portfólio; basta apontar `FINALIST_IDS` para todos os ids.
