"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Reactions = { approve: string[]; insight: string[]; shield: string[] };
type Msg = { id: string; author: string; text: string; reactions?: Reactions };

const REACTIONS: { key: keyof Reactions; icon: string; label: string }[] = [
  { key: "approve", icon: "✔️", label: "Aprovação" },
  { key: "insight", icon: "💡", label: "Insight" },
  { key: "shield", icon: "🛡️", label: "Segurança" },
];

export function ChatPanel({ userName, sessionId }: { userName: string; sessionId: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Único listener do chat — limit(50) mantém as leituras sob controle
  useEffect(() => {
    const q = query(collection(db, "chat"), orderBy("createdAt", "desc"), limit(50));
    return onSnapshot(q, (snap) => {
      setMessages(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Msg, "id"> ) })).reverse()
      );
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !userName) return;
    setText("");
    await addDoc(collection(db, "chat"), {
      author: userName,
      text: clean,
      createdAt: serverTimestamp(),
      reactions: { approve: [], insight: [], shield: [] },
    });
  }

  // Toggle de reação: 1 write via arrayUnion/arrayRemove, sem read prévio.
  // Usa sessionId (não o nome digitado) pra não colidir entre pessoas com o mesmo nome.
  async function react(msg: Msg, key: keyof Reactions) {
    const has = msg.reactions?.[key]?.includes(sessionId);
    await updateDoc(doc(db, "chat", msg.id), {
      [`reactions.${key}`]: has ? arrayRemove(sessionId) : arrayUnion(sessionId),
    });
  }

  return (
    <aside className="corner-tick flex h-[70dvh] flex-col rounded-2xl border border-line bg-panel/80 shadow-panel lg:sticky lg:top-6 lg:h-[calc(100dvh-3rem)]">
      <header className="border-b border-line px-4 py-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider">
          Log de decisões
        </h2>
      </header>

      <div className="thin-scroll flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="text-sm text-muted">
            Nenhum comentário ainda. Registre o primeiro argumento.
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="rounded-lg border border-line/60 bg-ink/60 p-3">
            <p className="text-xs font-semibold text-blueprint/80">{m.author}</p>
            <p className="mt-1 text-sm leading-relaxed">{m.text}</p>
            <div className="mt-2 flex gap-2">
              {REACTIONS.map((r) => {
                const count = m.reactions?.[r.key]?.length ?? 0;
                const mine = m.reactions?.[r.key]?.includes(sessionId);
                return (
                  <button
                    key={r.key}
                    title={r.label}
                    onClick={() => react(m, r.key)}
                    className={`rounded border px-2 py-0.5 text-xs transition ${
                      mine
                        ? "border-ember/60 text-white"
                        : "border-line text-muted hover:border-blueprint/50"
                    }`}
                  >
                    {r.icon} {count > 0 ? count : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Comentar…"
          className="flex-1 rounded-lg border border-line bg-ink px-3 py-2 text-sm outline-none focus:border-blueprint"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="rounded-lg bg-blueprint/90 px-4 py-2 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-40"
        >
          Enviar
        </button>
      </form>
    </aside>
  );
}
