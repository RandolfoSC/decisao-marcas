import { BrandName } from "./names";

/**
 * FASE 1 — Matemática Estrita.
 * Motor puro: nenhum efeito colateral, nenhuma chamada de rede.
 * O estado inteiro é serializável (persistimos em localStorage para
 * sobreviver a refresh sem custar leituras no Firestore).
 */

export type TournamentState = {
  currentRound: string[]; // ids
  nextRound: string[];
  matchIndex: number;
  roundNumber: number;
  eliminated: string[]; // ordem de eliminação (primeiro = primeiro a cair)
  history: Omit<TournamentState, "history">[];
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createTournament(names: BrandName[]): TournamentState {
  return {
    currentRound: shuffle(names.map((n) => n.id)),
    nextRound: [],
    matchIndex: 0,
    roundNumber: 1,
    eliminated: [],
    history: [],
  };
}

export type Match =
  | { done: true; championId: string }
  | { done: false; aId: string; bId: string; phase: string; matchNumber: number; totalMatches: number; remaining: number };

/** Resolve byes e viradas de rodada até chegar num duelo válido ou no campeão. */
export function currentMatch(s: TournamentState): Match {
  let { currentRound, nextRound, matchIndex, roundNumber } = s;

  // Normaliza: se a rodada acabou, promove (com bye se ímpar) até haver duelo
  while (true) {
    if (currentRound.length === 1) {
      return { done: true, championId: currentRound[0] };
    }
    const totalMatches = Math.floor(currentRound.length / 2);
    if (matchIndex < totalMatches) {
      const aId = currentRound[matchIndex * 2];
      const bId = currentRound[matchIndex * 2 + 1];
      return {
        done: false,
        aId,
        bId,
        phase: phaseName(currentRound.length, roundNumber),
        matchNumber: matchIndex + 1,
        totalMatches,
        remaining: currentRound.length,
      };
    }
    // rodada encerrada — bye para o último se ímpar
    if (currentRound.length % 2 !== 0) {
      nextRound = [...nextRound, currentRound[currentRound.length - 1]];
    }
    currentRound = nextRound;
    nextRound = [];
    matchIndex = 0;
    roundNumber += 1;
  }
}

/** Aplica a escolha e retorna um NOVO estado (imutável, com histórico p/ undo). */
export function pickWinner(s: TournamentState, winnerId: string): TournamentState {
  const m = currentMatch(s);
  if (m.done) return s;

  // Sincroniza o estado com a normalização feita em currentMatch
  const normalized = normalize(s);
  const loserId = m.aId === winnerId ? m.bId : m.aId;

  const snapshot = { ...normalized, history: undefined } as any;
  delete snapshot.history;

  return {
    ...normalized,
    nextRound: [...normalized.nextRound, winnerId],
    matchIndex: normalized.matchIndex + 1,
    eliminated: [...normalized.eliminated, loserId],
    history: [...s.history, snapshot],
  };
}

export function undo(s: TournamentState): TournamentState {
  if (s.history.length === 0) return s;
  const prev = s.history[s.history.length - 1];
  return { ...prev, history: s.history.slice(0, -1) };
}

function normalize(s: TournamentState): TournamentState {
  let { currentRound, nextRound, matchIndex, roundNumber } = s;
  while (true) {
    if (currentRound.length === 1) break;
    const totalMatches = Math.floor(currentRound.length / 2);
    if (matchIndex < totalMatches) break;
    if (currentRound.length % 2 !== 0) {
      nextRound = [...nextRound, currentRound[currentRound.length - 1]];
    }
    currentRound = nextRound;
    nextRound = [];
    matchIndex = 0;
    roundNumber += 1;
  }
  return { ...s, currentRound, nextRound, matchIndex, roundNumber };
}

function phaseName(remaining: number, round: number): string {
  if (remaining === 2) return "Final";
  if (remaining <= 4) return "Semifinal";
  if (remaining <= 8) return "Quartas de final";
  if (remaining <= 16) return "Oitavas de final";
  return `Fase ${round} · ${remaining} nomes`;
}

/** resultOrder gravado no Firestore: eliminados em ordem + campeão no fim. */
export function toResultOrder(s: TournamentState, championId: string): string[] {
  return [...s.eliminated, championId];
}
