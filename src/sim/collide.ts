import { config } from "./config";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function surfaceGap(
  px: number,
  pz: number,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
): number {
  const dx = Math.max(Math.abs(px - cx) - hx, 0);
  const dz = Math.max(Math.abs(pz - cz) - hz, 0);
  return Math.hypot(dx, dz);
}

export function collide(x: number, z: number): { x: number; z: number } {
  const radius = config.game.player.radius;
  const limit = config.game.room.half - radius;
  let px = clamp(x, -limit, limit);
  let pz = clamp(z, -limit, limit);
  for (const prop of config.game.props) {
    const next = pushCircle(px, pz, radius, prop.x, prop.z, prop.w / 2, prop.d / 2);
    px = next.x;
    pz = next.z;
  }
  return {
    x: clamp(px, -limit, limit),
    z: clamp(pz, -limit, limit),
  };
}

function pushCircle(
  px: number,
  pz: number,
  radius: number,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
): { x: number; z: number } {
  const nx = clamp(px, cx - hx, cx + hx);
  const nz = clamp(pz, cz - hz, cz + hz);
  const dx = px - nx;
  const dz = pz - nz;
  const dist = Math.hypot(dx, dz);
  if (dist >= radius) {
    return { x: px, z: pz };
  }
  if (dist < 1e-6) {
    return pushOutOfBox(px, pz, radius, cx, cz, hx, hz);
  }
  const scale = (radius - dist) / dist;
  return {
    x: px + dx * scale,
    z: pz + dz * scale,
  };
}

function pushOutOfBox(
  px: number,
  pz: number,
  radius: number,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
): { x: number; z: number } {
  const left = px - (cx - hx);
  const right = cx + hx - px;
  const south = pz - (cz - hz);
  const north = cz + hz - pz;
  const minX = Math.min(left, right);
  const minZ = Math.min(south, north);
  if (minX < minZ) {
    const sign = left < right ? -1 : 1;
    return { x: px + sign * (minX + radius), z: pz };
  }
  const sign = south < north ? -1 : 1;
  return { x: px, z: pz + sign * (minZ + radius) };
}
