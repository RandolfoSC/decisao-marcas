"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, increment, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { TOURNAMENT_STORAGE_KEY } from "./names";

export const USER_STORAGE_KEY = "dm_user";
export const SESSION_STORAGE_KEY = "dm_session_id";

function newSessionId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `sid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }
}

export function useSession() {
  const [name, setName] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedName = localStorage.getItem(USER_STORAGE_KEY);
    const storedSid = localStorage.getItem(SESSION_STORAGE_KEY);
    // Um sem o outro é um schema antigo/incompleto: limpa os dois e força relogin.
    if (storedName && storedSid) {
      setName(storedName);
      setSessionId(storedSid);
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    setReady(true);
  }, []);

  /**
   * Login sem atrito: sessionId é sempre novo (nunca reaproveitado entre
   * pessoas diferentes no mesmo navegador), então é 1 write direto, sem
   * read prévio.
   */
  const login = useCallback(async (rawName: string) => {
    const clean = rawName.trim().replace(/\s+/g, " ");
    if (!clean) return false;
    const sid = newSessionId();
    localStorage.setItem(USER_STORAGE_KEY, clean);
    localStorage.setItem(SESSION_STORAGE_KEY, sid);
    setName(clean);
    setSessionId(sid);
    await setDoc(doc(db, "sessions", sid), {
      name: clean,
      attempts: 0,
      createdAt: serverTimestamp(),
      finishedAt: null,
      champion: null,
      resultOrder: [],
    });
    return true;
  }, []);

  /** Reset do torneio: incrementa "tentativas" sem punição visual. 1 write. */
  const registerReset = useCallback(async () => {
    if (!sessionId) return;
    await setDoc(doc(db, "sessions", sessionId), { attempts: increment(1) }, { merge: true });
  }, [sessionId]);

  /**
   * Progresso ao vivo para o Telão da cerimônia.
   * Com 8 finalistas são no máx. 7 writes por pessoa — custo desprezível.
   * Fire-and-forget: nunca bloqueia a UI do duelo.
   */
  const saveProgress = useCallback(
    (duelsDone: number, totalDuels: number) => {
      if (!sessionId) return;
      setDoc(doc(db, "sessions", sessionId), { duelsDone, totalDuels }, { merge: true }).catch(
        () => {}
      );
    },
    [sessionId]
  );

  /** Grava o resultado agregado do torneio inteiro. 1 write. */
  const saveResult = useCallback(
    async (championId: string, resultOrder: string[]) => {
      if (!sessionId) return;
      await setDoc(
        doc(db, "sessions", sessionId),
        { champion: championId, resultOrder, finishedAt: serverTimestamp() },
        { merge: true }
      );
    },
    [sessionId]
  );

  /** A pessoa recomeça só o próprio torneio, sem afetar os demais participantes. 1 write. */
  const restartTournament = useCallback(async () => {
    if (!sessionId) return;
    await setDoc(
      doc(db, "sessions", sessionId),
      { champion: null, resultOrder: [], duelsDone: 0, finishedAt: null, attempts: increment(1) },
      { merge: true }
    );
  }, [sessionId]);

  /** Troca de pessoa no mesmo dispositivo: sai da sessão local sem apagar nada no Firestore. */
  const logout = useCallback(() => {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
    setName(null);
    setSessionId(null);
  }, []);

  return {
    name,
    sessionId,
    ready,
    login,
    registerReset,
    saveResult,
    saveProgress,
    restartTournament,
    logout,
  };
}
