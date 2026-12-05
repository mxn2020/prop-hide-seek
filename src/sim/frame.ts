import { Vector3 } from "three";

const YAW0_FWD = new Vector3(0, 0, -1);
const YAW0_RIGHT = new Vector3(1, 0, 0);
const YAW90_FWD = new Vector3(1, 0, 0);
const YAW90_RIGHT = new Vector3(0, 0, 1);

/** Only sin/cos of a yaw. yaw 0 faces (0, 0, -1). Positive yaw turns toward +x. */
export function basisFromYaw(yaw: number, fwd: Vector3, right: Vector3): void {
  const s = Math.sin(yaw);
  const c = Math.cos(yaw);
  fwd.set(s, 0, -c);
  right.set(c, 0, s);
}

/** Planar direction to yaw. mesh.rotation.y must be -this value. */
export function yawFromDir(x: number, z: number): number {
  return Math.atan2(x, -z);
}

export function assertBasis(): void {
  const fwd = new Vector3();
  const right = new Vector3();
  basisFromYaw(0, fwd, right);
  if (fwd.distanceTo(YAW0_FWD) > 1e-6 || right.distanceTo(YAW0_RIGHT) > 1e-6) {
    throw new Error("yaw 0 basis");
  }
  basisFromYaw(Math.PI / 2, fwd, right);
  if (fwd.distanceTo(YAW90_FWD) > 1e-6 || right.distanceTo(YAW90_RIGHT) > 1e-6) {
    throw new Error("yaw pi/2 basis");
  }
}
