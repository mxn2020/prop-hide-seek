import {
  AmbientLight,
  BoxGeometry,
  Color,
  ConeGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { config } from "../sim/config";
import { assertBasis } from "../sim/frame";
import { hex } from "./color";
import type { View } from "./scene";

export function makeView(canvas: HTMLCanvasElement): View {
  assertBasis();
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.background = new Color(hex(config.game.palette.sky));
  const camera = new PerspectiveCamera(52, 1, 0.1, 80);
  scene.add(new AmbientLight(0xffffff, 0.74));
  const sun = new DirectionalLight(0xffffff, 1.1);
  sun.position.set(5, 12, 4);
  scene.add(sun);
  addRoom(scene);
  const props = addProps(scene);
  const player = addPlayer(scene);
  const seeker = addSeeker(scene);
  const cone = addCone(seeker);
  const decoyMat = new MeshLambertMaterial({ color: 0xffffff });
  const decoy = new Mesh(new BoxGeometry(1, 1, 1), decoyMat);
  decoy.visible = false;
  scene.add(decoy);
  return {
    renderer,
    scene,
    camera,
    player,
    seeker,
    cone,
    decoy,
    decoyMat,
    props,
    fwd: new Vector3(),
    right: new Vector3(),
    look: new Vector3(),
    width: 0,
    height: 0,
  };
}

function addRoom(scene: Scene): void {
  const room = config.game.room;
  const span = room.half * 2 + room.wall * 2;
  const floor = config.game.palette.floor;
  const wall = config.game.palette.wall;
  addBox(scene, span, 0.2, span, floor, 0, -0.1, 0);
  const y = room.wallHeight / 2;
  const edge = room.half + room.wall / 2;
  addBox(scene, span, room.wallHeight, room.wall, wall, 0, y, -edge);
  addBox(scene, span, room.wallHeight, room.wall, wall, 0, y, edge);
  addBox(scene, room.wall, room.wallHeight, room.half * 2, wall, -edge, y, 0);
  addBox(scene, room.wall, room.wallHeight, room.half * 2, wall, edge, y, 0);
}

function addProps(scene: Scene): Mesh[] {
  const meshes: Mesh[] = [];
  for (const prop of config.game.props) {
    const mesh = addBox(scene, prop.w, prop.h, prop.d, prop.color, prop.x, prop.h / 2, prop.z);
    meshes.push(mesh);
  }
  return meshes;
}

function addCone(parent: Group): Mesh {
  const mesh = new Mesh(
    new ConeGeometry(1, 1, 18, 1, true),
    new MeshBasicMaterial({
      color: 0xf2c14d,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  mesh.rotation.x = Math.PI / 2;
  parent.add(mesh);
  return mesh;
}

function addPlayer(scene: Scene): Group {
  const group = new Group();
  const color = config.game.palette.player;
  addBox(group, 0.4, 0.62, 0.28, color, 0, 0.42, 0);
  const head = new Mesh(
    new SphereGeometry(0.16, 12, 10),
    new MeshLambertMaterial({ color: hex(color) }),
  );
  head.position.set(0, 0.88, 0);
  group.add(head);
  addBox(group, 0.1, 0.1, 0.16, config.game.palette.nose, 0, 0.88, -0.22);
  scene.add(group);
  return group;
}

function addSeeker(scene: Scene): Group {
  const group = new Group();
  const color = config.game.palette.seeker;
  addBox(group, 0.5, 0.95, 0.36, color, 0, 0.58, 0);
  const head = new Mesh(
    new SphereGeometry(0.2, 12, 10),
    new MeshLambertMaterial({ color: hex(color) }),
  );
  head.position.set(0, 1.22, 0);
  group.add(head);
  const gaze = new Mesh(
    new BoxGeometry(0.08, 0.08, 2.1),
    new MeshBasicMaterial({ color: hex(color), transparent: true, opacity: 0.45 }),
  );
  gaze.position.set(0, 1.22, -1.2);
  group.add(gaze);
  scene.add(group);
  return group;
}

function addBox(
  parent: Scene | Group,
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
): Mesh {
  const mesh = new Mesh(
    new BoxGeometry(w, h, d),
    new MeshLambertMaterial({ color: hex(color) }),
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
