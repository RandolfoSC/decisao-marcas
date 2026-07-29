"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FINALISTS, TOTAL_DUELS, TOURNAMENT_STORAGE_KEY, byId, compareDuel } from "@/lib/names";
import {
  TournamentState,
  createTournament,
  currentMatch,
  pickWinner,
  toResultOrder,
  undo,
} from "@/lib/tournament";
import { useSession } from "@/lib/useSession";
import { DuelCard } from "@/components/DuelCard";

export default function TorneioPage() {
  const { name, ready, registerReset, saveResult, saveProgress, logout } = useSession();
  const router = useRouter();
  const [state, setState] = useState<TournamentState | null>(null);
  const [saving, setSaving] = useState(false);

  // Guardas de sessão + retomada do torneio salvo (zero reads no Firestore)
  useEffect(() => {
    if (!ready) return;
    if (!name) {
      router.replace("/");
      return;
    }
    const saved = localStorage.getItem(TOURNAMENT_STORAGE_KEY);
    setState(saved ? (JSON.parse(saved) as TournamentState) : createTournament(FINALISTS));
  }, [ready, name, router]);

  // Persistência local a cada jogada (sobrevive a refresh, custo zero)
  useEffect(() => {
    if (state) localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Progresso ao vivo para o Telão da cerimônia (máx. 7 writes no total)
  useEffect(() => {
    if (state) saveProgress(state.eliminated.length, TOTAL_DUELS);
  }, [state, saveProgress]);

  const match = useMemo(() => (state ? currentMatch(state) : null), [state]);

  // Campeão definido → grava o doc agregado (1 write) e vai para a Sala de Guerra.
  // Timeout de 8s: se o Firestore estiver inacessível (ex: env sem chaves reais),
  // segue para o dashboard mesmo assim em vez de travar em "Registrando…".
  useEffect(() => {
    if (!state || !match || !match.done || saving) return;
    setSaving(true);
    const save = saveResult(match.championId, toResultOrder(state, match.championId));
    const timeout = new Promise((resolve) => setTimeout(resolve, 8000));
    Promise.race([save, timeout])
      .catch((err) => console.error("Falha ao registrar resultado:", err))
      .finally(() => {
        localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
        router.push("/dashboard");
      });
  }, [match, state, saving, saveResult, router]);

  const choose = useCallback(
    (id: string) => setState((s) => (s ? pickWinner(s, id) : s)),
    []
  );

  const handleUndo = useCallback(() => setState((s) => (s ? undo(s) : s)), []);

  const handleReset = useCallback(async () => {
    await registerReset(); // incrementa tentativas, sem punição visual
    setState(createTournament(FINALISTS));
  }, [registerReset]);

  const handleSwitchUser = useCallback(() => {
    logout();
    router.push("/");
  }, [logout, router]);

  const handleShare = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const text = "Estou na seletiva do nome da nossa engenharia.";
    if (navigator.share) {
      try {
        await navigator.share({ title: "Decisão de Marcas", text, url });
      } catch {
        /* usuário cancelou — silêncio */
      }
    } else {
      window.open(
        `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text} ${url}`)}`,
        "_blank"
      );
    }
  }, []);

  if (!state || !match || match.done) {
    return (
      <main className="flex min-h-dvh items-center justify-center text-muted">
        {saving ? "Registrando seu resultado…" : "Preparando duelos…"}
      </main>
    );
  }

  const a = byId(match.aId)!;
  const b = byId(match.bId)!;
  const progress = Math.round(((FINALISTS.length - match.remaining) / FINALISTS.length) * 100);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 md:py-10">
      {/* Cabeçalho técnico */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-blueprint/70">
            Fase 1 · Torneio individual
          </p>
          <h1 className="font-display text-xl font-semibold md:text-2xl">
            {match.phase}
            <span className="ml-3 text-sm font-normal text-muted">
              Duelo {match.matchNumber} de {match.totalMatches}
            </span>
          </h1>
        </div>
        <div className="text-right text-sm text-muted">
          {name}
          <button
            onClick={handleSwitchUser}
            className="ml-3 rounded border border-line px-2 py-1 text-xs text-muted transition hover:border-blueprint/50 hover:text-white"
          >
            Trocar de sócio
          </button>
        </div>
      </header>

      {/* Régua de progresso (linha vetorial) */}
      <div className="mt-4 h-px w-full bg-line">
        <motion.div
          className="h-px bg-ember"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Arena */}
      <section className="mt-8 flex flex-1 flex-col items-stretch gap-4 md:mt-12 md:flex-row md:items-center md:gap-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${match.aId}-${match.bId}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex w-full flex-col gap-4 md:flex-row md:items-stretch md:gap-8"
          >
            <DuelCard brand={a} onSelect={() => choose(a.id)} />
            <div className="flex items-center justify-center">
              <span className="font-display select-none rounded-full border border-line px-4 py-2 text-sm text-muted">
                vs
              </span>
            </div>
            <DuelCard brand={b} onSelect={() => choose(b.id)} />
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Motor de Comparação */}
      <AnimatePresence mode="wait">
        <motion.p
          key={`${match.aId}-${match.bId}-cmp`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl border-l-2 border-blueprint/40 pl-4 text-sm leading-relaxed text-muted md:mt-10"
        >
          {compareDuel(a, b)}
        </motion.p>
      </AnimatePresence>

      {/* Ações discretas */}
      <footer className="mt-8 flex flex-wrap items-center justify-center gap-3 pb-4 md:mt-12">
        <button
          onClick={handleUndo}
          disabled={state.history.length === 0}
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:border-blueprint/50 hover:text-white disabled:opacity-30"
        >
          Desfazer
        </button>
        <button
          onClick={handleShare}
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:border-blueprint/50 hover:text-white"
        >
          Compartilhar com sócios/esposa
        </button>
        <button
          onClick={handleReset}
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:border-ember/60 hover:text-white"
        >
          Reiniciar torneio
        </button>
      </footer>
    </main>
  );
}
