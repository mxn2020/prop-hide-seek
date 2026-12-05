export const SAVE_VERSION = 1;

export type Phase = "play" | "won" | "lost";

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
  look: number;
}

export interface GameState {
  version: number;
  phase: Phase;
  time: number;
  best: number;
  lives: number;
  passes: number;
  disguised: boolean;
  propIndex: number;
  spotLock: number;
  flash: string;
  flashT: number;
  player: Player;
  seekerX: number;
  seekerZ: number;
  seekerYaw: number;
  wp: number;
  camYaw: number;
}
