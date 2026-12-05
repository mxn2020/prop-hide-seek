import { Vector3 } from "three";
import { config } from "./config";
import { basisFromYaw, yawFromDir } from "./frame";
import { bank } from "./save";
import type { GameState } from "./types";

export function stepSeeker(state: GameState, dt: number): void {
  const path = config.game.seeker.path;
  const target = path[state.wp];
  if (!target) {
    return;
  }
  const dx = target.x - state.seekerX;
  const dz = target.z - state.seekerZ;
  const dist = Math.hypot(dx, dz);
  const step = config.game.seeker.speed * dt;
  if (dist <= step + 1e-4) {
    state.seekerX = target.x;
    state.seekerZ = target.z;
    if (state.wp === 0) {
      state.passes += 1;
    }
    state.wp = (state.wp + 1) % path.length;
    return;
  }
  state.seekerX += (dx / dist) * step;
  state.seekerZ += (dz / dist) * step;
  state.seekerYaw = yawFromDir(dx, dz);
}

export function seekerSees(state: GameState, fwd: Vector3, right: Vector3): boolean {
  if (state.disguised || state.spotLock > 0) {
    return false;
  }
  basisFromYaw(state.seekerYaw, fwd, right);
  const dx = state.player.x - state.seekerX;
  const dz = state.player.z - state.seekerZ;
  const dist = Math.hypot(dx, dz);
  if (dist > config.game.seeker.viewRange || dist < 1e-4) {
    return false;
  }
  const dot = (dx / dist) * fwd.x + (dz / dist) * fwd.z;
  return dot >= config.game.seeker.viewCos;
}

export function applySpot(state: GameState): void {
  state.disguised = false;
  state.propIndex = -1;
  state.lives -= 1;
  state.spotLock = config.game.seeker.spotLock;
  state.flash = config.texts.spotted;
  state.flashT = 1.1;
  if (state.lives <= 0) {
    state.phase = "lost";
    bank(state);
  }
}
