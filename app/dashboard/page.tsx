"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { addDoc, collection, deleteDoc, getDocs, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TOURNAMENT_STORAGE_KEY, byId } from "@/lib/names";
import { useSession } from "@/lib/useSession";
import { ChatPanel } from "@/components/ChatPanel";

type SessionDoc = {
  name: string;
  champion: string | null;
  resultOrder: string[];
  attempts?: number;
};

type Proposal = {
  id: string;
  name: string;
  basedOn: string;
  author: string;
};

export default function DashboardPage() {
  const { name, sessionId, ready, restartTournament, logout } = useSession();
  const router = useRouter();
  const [resetting, setResetting] = useState(false);

  const [sessions, setSessions] = useState<SessionDoc[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [editing, setEditing] = useState<{ base: string; value: string } | null>(null);

  useEffect(() => {
    if (ready && !name) router.replace("/");
  }, [ready, name, router]);

  // ===== 2 listeners enxutos (o 3º, do chat, vive no ChatPanel) =====
  useEffect(() => {
    const unsubSessions = onSnapshot(collection(db, "sessions"), (snap) => {
      setSessions(snap.docs.map((d) => d.data() as SessionDoc));
    });
    const unsubProposals = onSnapshot(collection(db, "proposals"), (snap) => {
      setProposals(
        snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Proposal, "id">) }))
          .reverse()
      );
    });
    return () => {
      unsubSessions();
      unsubProposals();
    };
  }, []);

  // ===== Ranking cruzado, calculado no cliente =====
  const { top3, relegation, finished } = useMemo(() => {
    const done = sessions.filter((s) => s.resultOrder?.length > 0);
    const score = new Map<string, number>();
    for (const s of done) {
      s.resultOrder.forEach((id, idx) => {
        // posição na ordem = pontos (campeão = índice máximo)
        score.set(id, (score.get(id) ?? 0) + idx);
      });
    }
    const rankedIds = [...score.entries()].sort((x, y) => y[1] - x[1]).map(([id]) => id);
    return {
      top3: rankedIds.slice(0, 3),
      relegation: rankedIds.slice(-3).reverse(),
      finished: done.length,
    };
  }, [sessions]);

  async function submitProposal() {
    if (!editing || !name) return;
    const clean = editing.value.trim();
    if (!clean) return;
    await addDoc(collection(db, "proposals"), {
      name: clean,
      basedOn: editing.base,
      author: name,
      createdAt: serverTimestamp(),
    });
    setEditing(null);
  }

  async function handleRestart() {
    if (!confirm("Isso vai apagar SEU resultado no torneio e te levar para refazer os duelos. Os demais participantes não são afetados. Continuar?")) {
      return;
    }
    localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
    await restartTournament();
    router.push("/torneio");
  }

  async function handleRestartAll() {
    if (
      !confirm(
        "Isso vai apagar o torneio de todos os participantes, as propostas e o chat, para todo mundo recomeçar do zero. Continuar?"
      )
    ) {
      return;
    }
    setResetting(true);
    try {
      const sessionsSnap = await getDocs(collection(db, "sessions"));
      await Promise.all(sessionsSnap.docs.map((d) => deleteDoc(d.ref)));
      const proposalsSnap = await getDocs(collection(db, "proposals"));
      await Promise.all(proposalsSnap.docs.map((d) => deleteDoc(d.ref)));
      const chatSnap = await getDocs(collection(db, "chat"));
      await Promise.all(chatSnap.docs.map((d) => deleteDoc(d.ref)));
      localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
      logout();
      router.push("/");
    } finally {
      setResetting(false);
    }
  }

  function handleSwitchUser() {
    logout();
    router.push("/");
  }

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 gap-6 px-4 py-6 md:py-10 lg:grid-cols-[1fr_360px]">
      {/* ===== Coluna principal ===== */}
      <div>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-blueprint/70">
              Fase 2 · Sala de Guerra
            </p>
            <h1 className="font-display text-2xl font-semibold md:text-3xl">
              Ranking Geral
            </h1>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="rounded-full border border-line px-3 py-1 text-xs text-muted">
              {finished} de {sessions.length} torneios concluídos
            </span>
            <span className="text-sm text-muted">{name}</span>
            <button
              onClick={handleSwitchUser}
              className="rounded-lg border border-line px-3 py-2 text-xs text-muted transition hover:border-blueprint/50 hover:text-white"
            >
              Trocar de pessoa
            </button>
            <button
              onClick={handleRestart}
              className="rounded-lg border border-line px-3 py-2 text-xs text-muted transition hover:border-ember/60 hover:text-white"
            >
              Refazer meu torneio
            </button>
            <button
              onClick={handleRestartAll}
              disabled={resetting}
              className="rounded-lg border border-ember/50 px-3 py-2 text-xs text-ember transition hover:bg-ember/10 disabled:opacity-40"
            >
              {resetting ? "Reiniciando…" : "Reiniciar toda a votação"}
            </button>
          </div>
        </header>

        {/* Novas Propostas */}
        {proposals.length > 0 && (
          <section className="mt-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted">
              Novas propostas
            </h2>
            <ul className="mt-2 space-y-2">
              <AnimatePresence initial={false}>
                {proposals.map((p) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="corner-tick flex items-center justify-between rounded-xl border border-blueprint/30 bg-panel/80 px-4 py-3"
                  >
                    <div>
                      <span className="font-display font-semibold">{p.name}</span>
                      <span className="ml-2 text-xs text-muted">
                        proposta de {p.author} · base: {p.basedOn}
                      </span>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        )}

        {/* Top 3 */}
        <section className="mt-6">
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted">
            Top 3 · Vencedores gerais
          </h2>
          <ul className="mt-2 space-y-2">
            {top3.length === 0 && (
              <li className="rounded-xl border border-line bg-panel/60 px-4 py-6 text-sm text-muted">
                Aguardando o primeiro torneio ser concluído para cruzar os resultados.
              </li>
            )}
            {top3.map((id, i) => {
              const n = byId(id);
              if (!n) return null;
              return (
                <motion.li
                  key={id}
                  layout
                  className="corner-tick flex items-center justify-between rounded-xl border border-line bg-panel/80 px-4 py-4 transition hover:border-ember/50"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-display w-8 text-2xl font-bold text-ember">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-display font-semibold uppercase tracking-wide">
                        {n.name}
                      </p>
                      <p className="text-xs text-muted">{n.tags.join(" · ")}</p>
                    </div>
                  </div>
                  <button
                    aria-label={`Propor alteração para ${n.name}`}
                    onClick={() => setEditing({ base: n.name, value: n.name })}
                    className="rounded-lg border border-line px-3 py-2 text-sm text-muted transition hover:border-blueprint/60 hover:text-white"
                  >
                    ✏️
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </section>

        {/* Zona de Rebaixamento */}
        {relegation.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xs uppercase tracking-[0.2em] text-muted">
              Zona de rebaixamento · Primeiros eliminados
            </h2>
            <ul className="mt-2 space-y-2 opacity-70">
              {relegation.map((id) => {
                const n = byId(id);
                if (!n) return null;
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between rounded-xl border border-line/60 bg-panel/40 px-4 py-3"
                  >
                    <p className="text-sm line-through decoration-line">{n.name}</p>
                    <span className="text-[11px] uppercase tracking-wider text-muted">
                      eliminado cedo
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {/* ===== Painel lateral: Chat / Log de decisões ===== */}
      <ChatPanel userName={name ?? ""} sessionId={sessionId ?? ""} />

      {/* ===== Modal: Proposta de edição ===== */}
      <AnimatePresence>
        {editing && (
          <Modal onClose={() => setEditing(null)} title="Nova proposta">
            <p className="text-sm text-muted">
              Baseada em <span className="text-white">{editing.base}</span>. A original é
              preservada; a proposta entra no topo do ranking.
            </p>
            <input
              autoFocus
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              className="mt-4 w-full rounded-lg border border-line bg-ink px-4 py-3 outline-none focus:border-blueprint"
              placeholder="Ex: Contraforte Engenharia S/A"
            />
            <button
              onClick={submitProposal}
              className="mt-4 w-full rounded-lg bg-blueprint/90 px-4 py-3 font-display font-semibold text-ink transition hover:brightness-110"
            >
              Submeter proposta
            </button>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="corner-tick w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-panel"
      >
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <div className="mt-3">{children}</div>
      </motion.div>
    </motion.div>
  );
}
