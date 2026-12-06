import { Vector3 } from "three";
import { tuning } from "./difficulty";
import { basisFromYaw } from "./frame";
import { movePlayer, tryDisguise } from "./player";
import { bank } from "./save";
import { applySpot, seekerSees, stepSeeker } from "./seeker";
import type { Control, GameState } from "./types";

export function step(state: GameState, dt: number, control: Control, fwd: Vector3, right: Vector3): void {
  if (state.phase === "won" || state.phase === "lost") {
    return;
  }
  if (state.phase === "gate") {
    if (control.startPressed || control.disguisePressed) {
      state.phase = "count";
      state.count = 3;
    }
    return;
  }
  if (state.phase === "count") {
    state.count = Math.max(0, state.count - dt);
    body(state, dt, control, fwd, right, false);
    if (state.count <= 0) {
      state.phase = "play";
      state.grace = tuning(state.level).safe;
      state.hintT = 5;
    }
    return;
  }
  state.time += dt;
  state.grace = Math.max(0, state.grace - dt);
  state.hintT = Math.max(0, state.hintT - dt);
  state.spotLock = Math.max(0, state.spotLock - dt);
  state.flashT = Math.max(0, state.flashT - dt);
  body(state, dt, control, fwd, right, state.grace <= 0);
  if (state.phase !== "play") {
    return;
  }
  if (state.grace <= 0 && seekerSees(state, fwd, right)) {
    applySpot(state);
  }
  if (state.phase === "play" && state.passes >= tuning(state.level).passes) {
    state.phase = "won";
    bank(state);
  }
}

function body(
  state: GameState,
  dt: number,
  control: Control,
  fwd: Vector3,
  right: Vector3,
  countPass: boolean,
): void {
  basisFromYaw(state.camYaw, fwd, right);
  movePlayer(state, dt, control, fwd, right);
  if (control.disguisePressed) {
    tryDisguise(state);
  }
  stepSeeker(state, dt, countPass);
}
