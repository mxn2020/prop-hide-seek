import {
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  Group,
  Mesh,
} from "three";
import { config } from "../sim/config";
import { tuning } from "../sim/difficulty";
import { basisFromYaw } from "../sim/frame";
import type { GameState } from "../sim/types";
import { hex } from "./color";

export interface View {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  player: Group;
  seeker: Group;
  cone: Mesh;
  decoy: Mesh;
  decoyMat: MeshLambertMaterial;
  props: Mesh[];
  fwd: Vector3;
  right: Vector3;
  look: Vector3;
  width: number;
  height: number;
}

export function resize(view: View): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width === view.width && height === view.height) {
    return;
  }
  view.width = width;
  view.height = height;
  view.camera.aspect = width / Math.max(1, height);
  view.camera.fov = width < 520 ? 70 : 52;
  view.camera.updateProjectionMatrix();
  view.renderer.setSize(width, height, false);
}

export function sync(view: View, state: GameState): void {
  const cam = config.game.camera;
  basisFromYaw(state.camYaw, view.fwd, view.right);
  const px = state.player.x;
  const pz = state.player.z;
  view.camera.position.set(
    px - view.fwd.x * cam.distance,
    cam.height,
    pz - view.fwd.z * cam.distance,
  );
  view.look.set(px, cam.lookHeight, pz);
  view.camera.lookAt(view.look);
  view.player.position.set(px, 0, pz);
  view.player.rotation.y = -state.player.yaw;
  const blink = state.spotLock <= 0 || Math.floor(state.time * 10) % 2 === 0;
  view.player.visible = !state.disguised && blink;
  view.seeker.position.set(state.seekerX, 0, state.seekerZ);
  view.seeker.rotation.y = -state.seekerYaw;
  const tune = tuning(state.level);
  const radius = Math.tan((tune.viewDeg * Math.PI) / 360) * tune.viewRange;
  view.cone.scale.set(radius, tune.viewRange, radius);
  view.cone.position.set(0, 1.22, -tune.viewRange / 2);
  paintDecoy(view, state);
}

function paintDecoy(view: View, state: GameState): void {
  const prop = config.game.props[state.propIndex];
  if (!state.disguised || !prop) {
    view.decoy.visible = false;
    return;
  }
  view.decoy.visible = true;
  view.decoy.scale.set(prop.w, prop.h, prop.d);
  view.decoy.position.set(state.player.x, prop.h / 2, state.player.z);
  view.decoyMat.color.set(hex(prop.color));
}
