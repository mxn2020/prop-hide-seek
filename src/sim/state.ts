import { config } from "./config";
import { tuning } from "./difficulty";
import { yawFromDir } from "./frame";
import { SAVE_VERSION, type GameState } from "./types";

export function createState(best: number, level = 1): GameState {
  const path = config.game.seeker.path;
  const first = path[0];
  const second = path[1];
  if (!first || !second) {
    throw new Error("seeker path");
  }
  const start = config.game.player;
  const tune = tuning(level);
  return {
    version: SAVE_VERSION,
    phase: "gate",
    level,
    time: 0,
    best,
    lives: tune.lives,
    passes: 0,
    count: 0,
    grace: 0,
    hintT: 0,
    muted: false,
    disguised: false,
    propIndex: -1,
    spotLock: 0,
    flash: "",
    flashT: 0,
    player: {
      x: start.startX,
      z: start.startZ,
      yaw: 0,
    },
    seekerX: first.x,
    seekerZ: first.z,
    seekerYaw: yawFromDir(start.startX - first.x, start.startZ - first.z),
    lookT: 0,
    wp: 1,
    camYaw: yawFromDir(first.x - start.startX, first.z - start.startZ),
  };
}

export function restart(state: GameState, level = state.level): void {
  const muted = state.muted;
  Object.assign(state, createState(state.best, level));
  state.muted = muted;
}
