"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FINALISTS } from "@/lib/names";
import { useSession } from "@/lib/useSession";

type Match = { id: string; attempts?: number };

export default function LoginPage() {
  const { name, ready, login, findExistingSessions, resumeSession } = useSession();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const router = useRouter();

  // Sessão já existe → segue direto para o torneio
  useEffect(() => {
    if (ready && name) router.replace("/torneio");
  }, [ready, name, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const found = await findExistingSessions(value);
    if (found.length > 0) {
      setMatches(found);
      setBusy(false);
      return;
    }
    const ok = await login(value);
    if (ok) router.push("/torneio");
    else setBusy(false);
  }

  function continueAs(matchId: string) {
    resumeSession(matchId, value);
    router.push("/torneio");
  }

  async function createNew() {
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

        {!matches ? (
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
              {busy ? "Verificando…" : "Entrar no torneio"}
            </button>
          </form>
        ) : (
          <div className="mt-8">
            <p className="text-sm leading-relaxed text-muted">
              Já existe um voto registrado como{" "}
              <span className="text-white">{value.trim()}</span>. É você continuando, ou
              é outra pessoa?
            </p>
            <button
              onClick={() => continueAs(matches[0].id)}
              className="mt-4 w-full rounded-lg bg-ember px-4 py-3 font-display font-semibold text-white transition hover:brightness-110"
            >
              Sou eu, continuar meu voto
            </button>
            <button
              onClick={createNew}
              disabled={busy}
              className="mt-3 w-full rounded-lg border border-line px-4 py-3 text-sm text-muted transition hover:border-blueprint/50 hover:text-white disabled:opacity-40"
            >
              {busy ? "Criando…" : "Sou outra pessoa, criar novo"}
            </button>
            <button
              onClick={() => setMatches(null)}
              className="mt-3 w-full text-xs text-muted underline-offset-2 hover:underline"
            >
              Voltar e digitar de novo
            </button>
          </div>
        )}
      </motion.div>
    </main>
  );
}
