import { Vector3 } from "three";
import { collide, surfaceGap } from "./collide";
import { config } from "./config";
import { yawFromDir } from "./frame";
import type { Control, GameState } from "./types";

export function tryDisguise(state: GameState): void {
  if (state.phase !== "play") {
    return;
  }
  if (state.disguised) {
    state.disguised = false;
    state.propIndex = -1;
    return;
  }
  const found = nearestProp(state.player.x, state.player.z);
  if (found < 0) {
    state.flash = config.texts.tooFar;
    state.flashT = 0.9;
    return;
  }
  state.disguised = true;
  state.propIndex = found;
  state.flash = config.texts.hidden;
  state.flashT = 0.8;
}

export function movePlayer(state: GameState, dt: number, control: Control, fwd: Vector3, right: Vector3): void {
  const forward = dead(control.forward);
  const strafe = dead(control.strafe);
  const mx = fwd.x * forward + right.x * strafe;
  const mz = fwd.z * forward + right.z * strafe;
  const len = Math.hypot(mx, mz);
  if (len < 0.12) {
    return;
  }
  state.disguised = false;
  state.propIndex = -1;
  const nx = mx / len;
  const nz = mz / len;
  const speed = config.difficulty.playerSpeed * dt;
  const next = collide(state.player.x + nx * speed, state.player.z + nz * speed);
  state.player.x = next.x;
  state.player.z = next.z;
  state.player.yaw = yawFromDir(nx, nz);
}

function dead(value: number): number {
  if (Math.abs(value) < 0.18) {
    return 0;
  }
  return value;
}

function nearestProp(x: number, z: number): number {
  const range = config.difficulty.disguiseRange;
  let best = -1;
  let bestGap = range + 1;
  const props = config.game.props;
  for (let i = 0; i < props.length; i += 1) {
    const prop = props[i];
    if (!prop) {
      continue;
    }
    const gap = surfaceGap(x, z, prop.x, prop.z, prop.w / 2, prop.d / 2);
    if (gap <= range && gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  }
  return best;
}
