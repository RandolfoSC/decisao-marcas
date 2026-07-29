"use client";

/**
 * TELÃO DA CERIMÔNIA — /telao
 * Tela de projeção read-only para acompanhar a votação ao vivo.
 * Você abre esta rota num notebook ligado ao projetor/TV; cada participante
 * joga o torneio no próprio dispositivo. Tudo aqui atualiza em tempo real.
 *
 * 2 listeners: sessions (N docs) + chat limit(5).
 * Nenhuma escrita — impossível interferir no jogo por esta tela.
 */

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TOTAL_DUELS, byId } from "@/lib/names";

type SessionDoc = {
  id: string;
  name: string;
  champion: string | null;
  resultOrder: string[];
  duelsDone?: number;
  totalDuels?: number;
};

type ChatMsg = { id: string; author: string; text: string };

export default function TelaoPage() {
  const [sessions, setSessions] = useState<SessionDoc[]>([]);
  const [lastMsgs, setLastMsgs] = useState<ChatMsg[]>([]);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, "sessions"), (snap) =>
      setSessions(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SessionDoc, "id">) }))
      )
    );
    const u2 = onSnapshot(
      query(collection(db, "chat"), orderBy("createdAt", "desc"), limit(5)),
      (snap) =>
        setLastMsgs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatMsg, "id">) }))
        )
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const { top3, finishedCount } = useMemo(() => {
    const done = sessions.filter((s) => s.resultOrder?.length > 0);
    const score = new Map<string, number>();
    for (const s of done) {
      s.resultOrder.forEach((id, idx) => score.set(id, (score.get(id) ?? 0) + idx));
    }
    const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
    return { top3: ranked.slice(0, 3), finishedCount: done.length };
  }, [sessions]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-8 py-10">
      <header className="text-center">
        <p className="text-sm uppercase tracking-[0.4em] text-blueprint/70">
          Votação da marca · ao vivo
        </p>
        <h1 className="font-display mt-2 text-4xl font-semibold md:text-5xl">
          Seletiva da Marca
        </h1>
      </header>

      {/* ===== Progresso dos participantes ===== */}
      <section className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
        {sessions.length === 0 && (
          <p className="col-span-full text-center text-muted">
            Aguardando participantes entrarem…
          </p>
        )}
        {sessions.map((s) => {
          const finished = !!s.champion;
          const done = finished ? TOTAL_DUELS : s.duelsDone ?? 0;
          const pct = Math.round((done / (s.totalDuels ?? TOTAL_DUELS)) * 100);
          const champ = s.champion ? byId(s.champion) : null;
          return (
            <motion.div
              key={s.id}
              layout
              className={`corner-tick rounded-2xl border bg-panel/80 p-6 shadow-panel ${
                finished ? "border-ember/50" : "border-line"
              }`}
            >
              <p className="font-display text-xl font-semibold">{s.name}</p>
              <div className="mt-4 h-1 w-full rounded bg-line">
                <motion.div
                  className={`h-1 rounded ${finished ? "bg-ember" : "bg-blueprint"}`}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <p className="mt-3 text-sm text-muted">
                {finished ? (
                  <>
                    Campeão:{" "}
                    <span className="font-display uppercase text-ember">
                      {champ?.name}
                    </span>
                  </>
                ) : (
                  `Duelo ${Math.min(done + 1, TOTAL_DUELS)} de ${TOTAL_DUELS}`
                )}
              </p>
            </motion.div>
          );
        })}
      </section>

      {/* ===== Ranking cruzado ===== */}
      <section className="mt-14 flex-1">
        <h2 className="text-center text-sm uppercase tracking-[0.3em] text-muted">
          Ranking cruzado · {finishedCount} de {sessions.length} concluídos
        </h2>
        <div className="mx-auto mt-6 max-w-3xl space-y-4">
          <AnimatePresence>
            {top3.map((id, i) => {
              const n = byId(id);
              if (!n) return null;
              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="corner-tick flex items-center gap-6 rounded-2xl border border-line bg-panel/80 px-8 py-6"
                >
                  <span className="font-display text-5xl font-bold text-ember">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-display text-3xl font-semibold uppercase tracking-wide">
                      {n.name}
                    </p>
                    <p className="mt-1 text-sm text-muted">{n.tags.join(" · ")}</p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {top3.length === 0 && (
            <p className="text-center text-muted">
              O ranking aparece assim que o primeiro torneio for concluído.
            </p>
          )}
        </div>
      </section>

      {/* ===== Últimas falas do log ===== */}
      {lastMsgs.length > 0 && (
        <footer className="mt-10 border-t border-line pt-4">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-muted">
            {lastMsgs.map((m) => (
              <span key={m.id}>
                <span className="text-blueprint/80">{m.author}:</span> {m.text}
              </span>
            ))}
          </div>
        </footer>
      )}
    </main>
  );
}
