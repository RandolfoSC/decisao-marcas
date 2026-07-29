"use client";

import { useState } from "react";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

const CONFIRM_WORD = "RESETAR";

export default function AdminPage() {
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [log, setLog] = useState<string[]>([]);

  async function wipeCollection(name: string) {
    const snap = await getDocs(collection(db, name));
    for (const d of snap.docs) {
      await deleteDoc(d.ref);
    }
    setLog((l) => [...l, `${name}: ${snap.size} documento(s) apagado(s)`]);
  }

  async function resetAll() {
    setStatus("running");
    setLog([]);
    try {
      await wipeCollection("sessions");
      await wipeCollection("proposals");
      await wipeCollection("chat");
      await deleteDoc(doc(db, "app", "state")).catch(() => {});
      setLog((l) => [...l, "app/state (martelo): apagado"]);
      // Limpa também os dados locais deste navegador
      localStorage.removeItem("dm_user");
      localStorage.removeItem("dm_tournament_v3_finalists");
      setLog((l) => [...l, "localStorage deste navegador: limpo"]);
      setStatus("done");
    } catch (err) {
      console.error(err);
      setLog((l) => [...l, `ERRO: ${String(err)}`]);
      setStatus("error");
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-4 py-10">
      <p className="text-xs uppercase tracking-[0.25em] text-blueprint/70">
        Área administrativa
      </p>
      <h1 className="font-display mt-2 text-2xl font-semibold">Reset total do sistema</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Apaga <span className="text-white">todos</span> os dados do Firestore: sessões dos
        sócios, propostas, chat e o Martelo Batido. Use para zerar testes antes da
        cerimônia. <span className="text-ember">Não há desfazer.</span>
      </p>

      <label className="mt-6 block text-xs uppercase tracking-wider text-muted">
        Digite <span className="text-white">{CONFIRM_WORD}</span> para liberar o botão
      </label>
      <input
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className="mt-2 w-full rounded-lg border border-line bg-ink px-4 py-3 outline-none focus:border-ember"
        placeholder={CONFIRM_WORD}
      />

      <button
        onClick={resetAll}
        disabled={confirm.trim().toUpperCase() !== CONFIRM_WORD || status === "running"}
        className="mt-4 w-full rounded-lg bg-ember px-4 py-3 font-display font-semibold text-white transition hover:brightness-110 disabled:opacity-30"
      >
        {status === "running" ? "Apagando…" : "Resetar todo o sistema"}
      </button>

      {log.length > 0 && (
        <ul className="mt-6 space-y-1 rounded-xl border border-line bg-panel/60 p-4 text-xs text-muted">
          {log.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}

      {status === "done" && (
        <p className="mt-4 text-sm text-blueprint">
          Sistema zerado. Cada sócio que já testou deve limpar os dados do navegador ou
          simplesmente fazer login e jogar de novo (o resultado novo sobrescreve).
        </p>
      )}
    </main>
  );
}
