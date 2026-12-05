import { SAVE_VERSION, type GameState, type SaveBlob } from "./types";

const KEY = "prop-hide-seek";

export function loadBest(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return 0;
    }
    const data = JSON.parse(raw) as Partial<SaveBlob>;
    if (data.version !== SAVE_VERSION || typeof data.best !== "number") {
      return 0;
    }
    if (!Number.isFinite(data.best) || data.best < 0) {
      return 0;
    }
    return data.best;
  } catch {
    return 0;
  }
}

export function saveBest(best: number): void {
  const blob: SaveBlob = {
    version: SAVE_VERSION,
    best,
  };
  localStorage.setItem(KEY, JSON.stringify(blob));
}

export function bank(state: GameState): void {
  if (state.time > state.best) {
    state.best = state.time;
  }
  saveBest(state.best);
}
