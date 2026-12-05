import { Vector3 } from "three";
import { config } from "./config";
import { basisFromYaw } from "./frame";
import { movePlayer, tryDisguise } from "./player";
import { bank } from "./save";
import { applySpot, seekerSees, stepSeeker } from "./seeker";
import type { Control, GameState } from "./types";

export function step(state: GameState, dt: number, control: Control, fwd: Vector3, right: Vector3): void {
  if (state.phase !== "play") {
    return;
  }
  state.time += dt;
  state.spotLock = Math.max(0, state.spotLock - dt);
  state.flashT = Math.max(0, state.flashT - dt);
  if (control.disguisePressed) {
    tryDisguise(state);
  }
  basisFromYaw(state.camYaw, fwd, right);
  movePlayer(state, dt, control, fwd, right);
  stepSeeker(state, dt);
  if (state.phase !== "play") {
    return;
  }
  if (seekerSees(state, fwd, right)) {
    applySpot(state);
  }
  if (state.phase === "play" && state.passes >= config.game.seeker.passes) {
    state.phase = "won";
    bank(state);
  }
}
