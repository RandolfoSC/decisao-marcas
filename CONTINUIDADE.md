# CONTINUIDADE — Estado do projeto em 29/07/2026

> Documento de handoff para retomar o trabalho em outro computador.
> Assistente: leia este arquivo inteiro antes de qualquer ação.

## O que é o projeto
App Next.js 14 + Firebase Firestore ("Decisão de Marcas") para escolher o nome
de uma empresa de engenharia (segurança contra incêndio/estrutural), via
votação **aberta e informal**: qualquer pessoa participa digitando só um nome,
de qualquer dispositivo, e pode resetar/refazer o próprio voto quando quiser.
Fluxo: `/` login por nome → `/torneio` mata-mata com 8 finalistas → `/dashboard`
Sala de Guerra (ranking cruzado ao vivo, propostas, chat) → `/telao` projeção.
Hospedado no GitHub Pages, deploy automático via GitHub Actions a cada push em
`main` (repo: `github.com/RandolfoSC/decisao-marcas`, público).

## Mudança de arquitetura em 29/07/2026 (votação aberta + remoção do Martelo)
Motivação: o app deixou de ser "para os 3 sócios" e virou uma votação aberta
(esposas, colegas, terceiros também podem votar), usada como demo de
portfólio para clientes de engenharia. Isso trouxe duas mudanças grandes:

1. **Sessão por UUID em vez de nome**: `lib/useSession.ts` agora gera um
   `sessionId` (`crypto.randomUUID()`) a cada login, salvo em
   `localStorage` (`dm_session_id`) com o mesmo ciclo de vida do login/logout.
   O doc Firestore virou `sessions/{sessionId}` (antes era `sessions/{nome}`)
   — corrige colisão quando duas pessoas diferentes digitam o mesmo nome.
   `login()` agora é sempre um `setDoc` incondicional (sem `getDoc` prévio).
   `registerReset`/`saveProgress`/`saveResult`/`restartTournament` usam
   `setDoc({...}, {merge:true})` em vez de `updateDoc` (mais resiliente a um
   reset em grupo apagar o doc no meio de uma sessão em andamento).
2. **Martelo Batido removido por completo**: não existe mais lock
   (`app/state`), tela de "Decisão registrada" travada, nem "revelação em
   tela cheia" no `/telao`. O ranking cruzado fica sempre visível e ao vivo
   em `/dashboard` e `/telao`; quem quiser encerrar a votação decide isso
   fora do app. Botões que continuam: "Refazer meu torneio" (reset
   individual) e "Reiniciar toda a votação" (reset em grupo, no dashboard) —
   ambos sem trava nenhuma pra escapar.
3. Bônus: reações do chat (`components/ChatPanel.tsx`) agora usam
   `sessionId` em vez do nome digitado, mesma correção de colisão.
4. Copy da UI generalizada (não fala mais em "3 sócios" em nenhum lugar);
   corrigido bug de texto pré-existente na tela de login ("38 nomes
   finalistas" → agora usa `FINALISTS.length`, que são 8).

**Pendência decorrente**: `firestore.rules` local removeu o bloco
`match /app/state {...}` e renomeou o parâmetro de `sessions/{userName}` para
`{sessionId}` (cosmético) — **precisa ser republicado no console do
Firebase** (ver pendência 1 abaixo), senão a produção continua rodando as
regras antigas (inofensivo, só fica órfão).

## Histórico anterior (antes da mudança acima)
1. `npm install` OK (Windows: usar `npm.cmd` — PowerShell bloqueia `npm.ps1`).
2. Finalistas em `lib/names.ts` (`FINALIST_IDS`): tatica, triade, forja,
   metrica, ascua, guard, redline, pyros. Chave do torneio local:
   `TOURNAMENT_STORAGE_KEY` (`lib/names.ts`) = `dm_tournament_v3_finalists`.
3. Bug corrigido em `app/torneio/page.tsx`: tela travava em "Registrando seu
   resultado…" quando o Firestore não respondia — `Promise.race` com timeout
   de 8s + catch/finally.
4. Firebase configurado (projeto: **seletiva-marca-eng**, plano Spark):
   Firestore em `southamerica-east1`, modo produção. App Web registrado;
   chaves reais em `.env.local` e `.env.production` (NEXT_PUBLIC_FB_* —
   públicas por design, segurança vem das rules).
5. Página `/admin` (`app/admin/page.tsx`): reset total escondido, exige
   digitar RESETAR.
6. `tsconfig.json`: `"target": "es2017"` (build falhava na iteração de Map).
7. **Deploy migrado de Vercel para GitHub Pages** (decisão do usuário — queria
   mais liberdade e menos fricção que o painel da Vercel): `next.config.mjs`
   com `output: "export"` + `basePath: "/decisao-marcas"`; workflow
   `.github/workflows/deploy.yml` builda e publica no push a `main`, lendo
   as 6 variáveis `NEXT_PUBLIC_FB_*` de "Repository variables" (Settings →
   Secrets and variables → Actions), não do `.env.production` (esse
   continua só para uso local, gitignored). `netlify.toml` removido (não
   estava mais em uso).

## PENDÊNCIAS (retomar daqui)
1. **Republicar `firestore.rules` no console do Firebase**:
   console.firebase.google.com → seletiva-marca-eng → Firestore → aba Rules
   → colar o conteúdo atual do arquivo → Publish.
2. **Zerar sessões de teste antigas** (gravadas com nome como ID, formato
   pré-migração): clicar uma vez em "Reiniciar toda a votação" (`/dashboard`)
   ou "Resetar todo o sistema" (`/admin`) depois do deploy da versão nova.
3. **Confirmar que o GitHub Actions publicou com as chaves certas**: abrir o
   link do GitHub Pages e tentar fazer login de verdade — se cair no
   `/torneio` normalmente, as 6 variáveis de repositório estão corretas.
4. Testar o fluxo aberto de ponta a ponta com pelo menos 2 "pessoas"
   diferentes (inclusive com o mesmo nome, em abas diferentes) para
   confirmar que não há mais colisão de sessão.
5. Quando aprovado, compartilhar o link livremente.

## Como rodar localmente (novo computador)
```
npm.cmd install
npm.cmd run dev     # http://localhost:3000 (ou 3001 se ocupada)
```
Os arquivos `.env.local` / `.env.production` JÁ estão nesta cópia com as
chaves reais (não estão no Git — veja `.gitignore`).

## Observações
- Usuário (Randolfo) é iniciante em Firebase/deploy/Git — orientar passo a
  passo, com prints quando fizer sentido.
- Idioma: português (BR).
- Regras do Firestore bloqueiam campos inesperados; se adicionar campos
  novos em writes, atualizar as rules junto.
- next@14.2.5 tem aviso de vulnerabilidade (upgrade opcional, não urgente).
- Credencial Git desta máquina: `credential.https://github.com.useHttpPath`
  foi setado como `true` (global) para permitir múltiplas contas GitHub
  (RandolfoSC e outra usada em outro projeto) sem conflito no Gerenciador de
  Credenciais do Windows.
