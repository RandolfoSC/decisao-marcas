"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FINALISTS } from "@/lib/names";
import { useSession } from "@/lib/useSession";

export default function LoginPage() {
  const { name, ready, login } = useSession();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  // Sessão já existe → segue direto para o torneio
  useEffect(() => {
    if (ready && name) router.replace("/torneio");
  }, [ready, name, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await login(value);
    if (ok) router.push("/torneio");
    else setBusy(false);
  }

  return (
    <main className="min-h-dvh flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="corner-tick w-full max-w-md rounded-2xl border border-line bg-panel/80 p-8 shadow-panel backdrop-blur"
      >
        <p className="text-xs uppercase tracking-[0.25em] text-blueprint/70">
          Seletiva oficial · Fase 1
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold leading-tight">
          Decisão de Marcas
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Torneio individual entre os {FINALISTS.length} nomes finalistas. Seu resultado
          entra no ranking geral em tempo real.
        </p>

        <form onSubmit={onSubmit} className="mt-8">
          <label htmlFor="nome" className="mb-2 block text-sm text-muted">
            Seu nome
          </label>
          <input
            id="nome"
            autoFocus
            autoComplete="name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ex: Randolfo"
            className="w-full rounded-lg border border-line bg-ink px-4 py-3 text-base outline-none transition focus:border-ember focus:shadow-glowEmber"
          />
          <button
            type="submit"
            disabled={busy || !value.trim()}
            className="mt-4 w-full rounded-lg bg-ember px-4 py-3 font-display font-semibold text-white transition hover:brightness-110 disabled:opacity-40"
          >
            {busy ? "Registrando sessão…" : "Entrar no torneio"}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
