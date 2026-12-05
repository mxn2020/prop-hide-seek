import { nullAds } from "./ads/nullAds";
import { localPlatform } from "./platform/localPlatform";
import { loadBest, saveBest } from "./sim/save";
import { createState, restart } from "./sim/state";
import { step } from "./sim/tick";
import type { Control } from "./sim/types";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput, sample } from "./ui/input";
import { makeView } from "./view/boot";
import { resize, sync } from "./view/scene";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const platform = localPlatform();
const state = createState(loadBest());
const control: Control = {
  forward: 0,
  strafe: 0,
  disguisePressed: false,
  restartPressed: false,
  look: 0,
};
const view = makeView(canvas);
mountHud();
bindInput(control);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  sample(control);
  state.camYaw += control.look;
  control.look = 0;
  if (control.restartPressed && state.phase !== "play") {
    restart(state);
  }
  control.restartPressed = false;
  if (!document.hidden) {
    step(state, dt, control, view.fwd, view.right);
  }
  control.disguisePressed = false;
  resize(view);
  sync(view, state);
  paintHud(state);
  view.renderer.render(view.scene, view.camera);
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => {
  resize(view);
});
window.addEventListener("pagehide", () => {
  saveBest(state.best);
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    saveBest(state.best);
  }
});

requestAnimationFrame(frame);
