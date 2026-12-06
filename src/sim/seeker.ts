import { Vector3 } from "three";
import { config } from "./config";
import { tuning, viewCos } from "./difficulty";
import { basisFromYaw, yawFromDir } from "./frame";
import { occluded } from "./los";
import { bank } from "./save";
import type { GameState } from "./types";

export function stepSeeker(state: GameState, dt: number, countPass: boolean): void {
  const path = config.game.seeker.path;
  const target = path[state.wp];
  if (!target) {
    return;
  }
  if (state.lookT > 0) {
    state.lookT = Math.max(0, state.lookT - dt);
    state.seekerYaw = yawFromDir(-state.seekerX, -state.seekerZ);
    return;
  }
  const dx = target.x - state.seekerX;
  const dz = target.z - state.seekerZ;
  const dist = Math.hypot(dx, dz);
  const step = tuning(state.level).speed * dt;
  if (dist <= step + 1e-4) {
    state.seekerX = target.x;
    state.seekerZ = target.z;
    if (countPass && state.wp === 0) {
      state.passes += 1;
    }
    state.wp = (state.wp + 1) % path.length;
    state.lookT = tuning(state.level).look;
    state.seekerYaw = yawFromDir(-state.seekerX, -state.seekerZ);
    return;
  }
  state.seekerX += (dx / dist) * step;
  state.seekerZ += (dz / dist) * step;
  state.seekerYaw = yawFromDir(dx, dz);
}

export function seekerSees(state: GameState, fwd: Vector3, right: Vector3): boolean {
  if (state.disguised || state.spotLock > 0 || state.grace > 0) {
    return false;
  }
  const tune = tuning(state.level);
  basisFromYaw(state.seekerYaw, fwd, right);
  const dx = state.player.x - state.seekerX;
  const dz = state.player.z - state.seekerZ;
  const dist = Math.hypot(dx, dz);
  if (dist > tune.viewRange || dist < 1e-4) {
    return false;
  }
  const dot = (dx / dist) * fwd.x + (dz / dist) * fwd.z;
  if (dot < viewCos(state.level)) {
    return false;
  }
  return !occluded(state.seekerX, state.seekerZ, state.player.x, state.player.z);
}

export function applySpot(state: GameState): void {
  state.disguised = false;
  state.propIndex = -1;
  state.lives -= 1;
  state.spotLock = tuning(state.level).spotLock;
  state.flash = config.texts.spotted;
  state.flashT = 1.1;
  if (state.lives <= 0) {
    state.phase = "lost";
    bank(state);
  }
}
