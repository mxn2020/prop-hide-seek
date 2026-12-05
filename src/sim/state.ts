import { config } from "./config";
import { yawFromDir } from "./frame";
import { SAVE_VERSION, type GameState } from "./types";

export function createState(best: number): GameState {
  const path = config.game.seeker.path;
  const first = path[0];
  const second = path[1];
  if (!first || !second) {
    throw new Error("seeker path");
  }
  const start = config.game.player;
  return {
    version: SAVE_VERSION,
    phase: "play",
    time: 0,
    best,
    lives: start.lives,
    passes: 0,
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
    seekerYaw: yawFromDir(second.x - first.x, second.z - first.z),
    wp: 1,
    camYaw: 0,
  };
}

export function restart(state: GameState): void {
  Object.assign(state, createState(state.best));
}
