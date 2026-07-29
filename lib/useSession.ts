"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { TOURNAMENT_STORAGE_KEY } from "./names";

const KEY = "dm_user";

export function useSession() {
  const [name, setName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setName(localStorage.getItem(KEY));
    setReady(true);
  }, []);

  /** Login sem atrito: 1 read (existe?) + 1 write no máximo. */
  const login = useCallback(async (rawName: string) => {
    const clean = rawName.trim().replace(/\s+/g, " ");
    if (!clean) return false;
    localStorage.setItem(KEY, clean);
    setName(clean);
    const ref = doc(db, "sessions", clean);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        name: clean,
        attempts: 0,
        createdAt: serverTimestamp(),
        finishedAt: null,
        champion: null,
        resultOrder: [],
      });
    }
    return true;
  }, []);

  /** Reset do torneio: incrementa "tentativas" sem punição visual. 1 write. */
  const registerReset = useCallback(async () => {
    if (!name) return;
    await updateDoc(doc(db, "sessions", name), { attempts: increment(1) });
  }, [name]);

  /**
   * Progresso ao vivo para o Telão da cerimônia.
   * Com 8 finalistas são no máx. 7 writes por sócio — custo desprezível.
   * Fire-and-forget: nunca bloqueia a UI do duelo.
   */
  const saveProgress = useCallback(
    (duelsDone: number, totalDuels: number) => {
      if (!name) return;
      updateDoc(doc(db, "sessions", name), { duelsDone, totalDuels }).catch(() => {});
    },
    [name]
  );

  /** Grava o resultado agregado do torneio inteiro. 1 write. */
  const saveResult = useCallback(
    async (championId: string, resultOrder: string[]) => {
      if (!name) return;
      await updateDoc(doc(db, "sessions", name), {
        champion: championId,
        resultOrder,
        finishedAt: serverTimestamp(),
      });
    },
    [name]
  );

  /** Sócio recomeça só o próprio torneio, sem afetar os outros 2. 1 write. */
  const restartTournament = useCallback(async () => {
    if (!name) return;
    await updateDoc(doc(db, "sessions", name), {
      champion: null,
      resultOrder: [],
      duelsDone: 0,
      finishedAt: null,
      attempts: increment(1),
    });
  }, [name]);

  /** Troca de sócio no mesmo dispositivo: sai da sessão local sem apagar nada no Firestore. */
  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
    setName(null);
  }, []);

  return {
    name,
    ready,
    login,
    registerReset,
    saveResult,
    saveProgress,
    restartTournament,
    logout,
  };
}
