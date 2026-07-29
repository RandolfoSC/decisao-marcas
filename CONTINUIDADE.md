# CONTINUIDADE — Estado do projeto em 28/07/2026 ~13:35

> Documento de handoff para retomar o trabalho em outro computador.
> Assistente: leia este arquivo inteiro antes de qualquer ação.

## O que é o projeto
App Next.js 14 + Firebase Firestore ("Decisão de Marcas") para 3 sócios escolherem
o nome de uma empresa de engenharia (segurança contra incêndio/estrutural).
Fluxo: `/` login por nome → `/torneio` mata-mata com 8 finalistas → `/dashboard`
Sala de Guerra (ranking cruzado, propostas, chat, Martelo Batido) → `/telao` projeção.

## O que JÁ FOI FEITO
1. `npm install` OK (Windows: usar `npm.cmd` — PowerShell bloqueia `npm.ps1`).
2. Finalistas trocados em `lib/names.ts` (`FINALIST_IDS`) para exatamente estes 8:
   tatica, triade, forja, metrica, ascua, guard, redline, pyros.
   `STORAGE_KEY` do torneio virou `dm_tournament_v3_finalists` (invalidar caches antigos).
3. Bug corrigido em `app/torneio/page.tsx`: tela travava em "Registrando seu resultado…"
   quando o Firestore não respondia. Agora há `Promise.race` com timeout de 8s + catch/finally.
4. Firebase configurado (projeto do usuário: **seletiva-marca-eng**, plano Spark):
   - Firestore criado em `southamerica-east1`, modo produção.
   - Regras (`firestore.rules`) publicadas — MAS foram ATUALIZADAS depois (ver pendência 1).
   - App Web registrado; chaves reais estão em `.env.local` e `.env.production`
     (NEXT_PUBLIC_FB_* — são chaves públicas por design, segurança vem das rules).
   - Fluxo completo testado localmente: dados chegaram em `sessions`, `proposals`, `app/state`.
   - Dados de teste apagados manualmente pelo console (app/state deletado).
5. Página administrativa `app/admin/page.tsx` criada: rota oculta `/admin`,
   botão "Resetar todo o sistema" (apaga sessions, proposals, chat, app/state e
   localStorage). Exige digitar RESETAR para liberar.
6. `firestore.rules` local atualizado: `allow delete: if true` nas 4 matches
   (necessário para o reset do /admin funcionar).
7. `tsconfig.json`: adicionado `"target": "es2017"` (build falhava na iteração de Map).
8. `npm run build` passa limpo (8 rotas, incluindo /admin).
9. `netlify.toml` e `.env.production` criados para deploy (a ferramenta de deploy
   integrada falhou com erro interno; decidimos usar Vercel CLI manualmente).
10. Botão "Refazer meu torneio" adicionado no `/dashboard` (cabeçalho): permite a UM sócio
    recomeçar só o próprio torneio a qualquer momento (antes do martelo), sem afetar os
    outros 2 nem precisar do /admin. Pede confirmação, zera champion/resultOrder/duelsDone
    da sessão dele no Firestore e o localStorage do torneio, e manda de volta pro `/torneio`.
    Implementado em `lib/useSession.ts` (`restartTournament`) e `app/dashboard/page.tsx`.
    `npm run build` passou limpo depois dessa mudança.

## PENDÊNCIAS (retomar daqui)
1. **Republicar as regras no Firebase**: console.firebase.google.com →
   seletiva-marca-eng → Firestore → aba Rules → colar o conteúdo atual de
   `firestore.rules` deste projeto → Publish. (Sem isso o /admin não consegue apagar.)
2. **Deploy na Vercel** (usuário ainda não executou):
   ```
   npx.cmd vercel login
   npx.cmd vercel --prod
   ```
   Respostas: setup Y, scope Enter, link existing N, nome `decisao-marcas`, resto Enter.
   As env vars vão embutidas via `.env.production` — nada a configurar no painel.
3. **Testar no link real**: login → torneio → dashboard → martelo → /telao → /admin (reset).
4. Quando aprovado, enviar o link aos 3 sócios.

## Como rodar localmente (novo computador)
```
npm.cmd install
npm.cmd run dev     # http://localhost:3000 (ou 3001 se ocupada)
```
Os arquivos `.env.local` / `.env.production` JÁ estão nesta cópia com as chaves reais.

## Observações
- Usuário (Randolfo) é iniciante em Firebase/deploy — orientar passo a passo, com prints.
- Idioma: português (BR).
- Regras do Firestore bloqueiam campos inesperados; se adicionar campos novos em
  writes, atualizar as rules junto.
- next@14.2.5 tem aviso de vulnerabilidade (upgrade opcional, não urgente).
