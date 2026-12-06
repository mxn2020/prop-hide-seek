export const SAVE_VERSION = 1;

export type Phase = "gate" | "count" | "play" | "won" | "lost";

export interface SaveBlob {
  version: number;
  best: number;
}

export interface Player {
  x: number;
  z: number;
  yaw: number;
}

export interface Control {
  forward: number;
  strafe: number;
  disguisePressed: boolean;
  restartPressed: boolean;
  startPressed: boolean;
  mutePressed: boolean;
  look: number;
}

export interface GameState {
  version: number;
  phase: Phase;
  level: number;
  time: number;
  best: number;
  lives: number;
  passes: number;
  count: number;
  grace: number;
  hintT: number;
  muted: boolean;
  disguised: boolean;
  propIndex: number;
  spotLock: number;
  flash: string;
  flashT: number;
  player: Player;
  seekerX: number;
  seekerZ: number;
  seekerYaw: number;
  lookT: number;
  wp: number;
  camYaw: number;
}
