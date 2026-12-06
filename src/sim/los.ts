import { config } from "./config";

export function occluded(x0: number, z0: number, x1: number, z1: number): boolean {
  for (const prop of config.game.props) {
    const inset = 0.08;
    const hx = Math.max(0.05, prop.w / 2 - inset);
    const hz = Math.max(0.05, prop.d / 2 - inset);
    if (segmentHits(x0, z0, x1, z1, prop.x, prop.z, hx, hz)) {
      return true;
    }
  }
  return false;
}

function segmentHits(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
): boolean {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const p = [-dx, dx, -dz, dz];
  const q = [x0 - (cx - hx), cx + hx - x0, z0 - (cz - hz), cz + hz - z0];
  let t0 = 0;
  let t1 = 1;
  for (let i = 0; i < 4; i += 1) {
    const pi = p[i] ?? 0;
    const qi = q[i] ?? 0;
    if (Math.abs(pi) < 1e-8) {
      if (qi < 0) {
        return false;
      }
      continue;
    }
    const t = qi / pi;
    if (pi < 0) {
      if (t > t1) {
        return false;
      }
      if (t > t0) {
        t0 = t;
      }
    } else {
      if (t < t0) {
        return false;
      }
      if (t < t1) {
        t1 = t;
      }
    }
  }
  return t0 < t1 && t0 < 0.96 && t1 > 0;
}
