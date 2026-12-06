import { initAnalytics, track } from "@phs/analytics";
import { nullAds } from "./ads/nullAds";
import { localPlatform } from "./platform/localPlatform";
import { levelCount } from "./sim/difficulty";
import { loadBest, saveBest } from "./sim/save";
import { createState, restart } from "./sim/state";
import { step } from "./sim/tick";
import type { Control, GameState, Phase } from "./sim/types";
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
  startPressed: false,
  mutePressed: false,
  look: 0,
};
const view = makeView(canvas);
mountHud();
bindInput(control);
initAnalytics("0.1.0");

let last = performance.now();
let seen: Phase = state.phase;
let passes = state.passes;

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  sample(control);
  state.camYaw += control.look;
  control.look = 0;
  if (control.mutePressed) {
    state.muted = !state.muted;
  }
  control.mutePressed = false;
  if (!document.hidden) {
    step(state, dt, control, view.fwd, view.right);
  }
  control.disguisePressed = false;
  control.startPressed = false;
  replayIf(state, control);
  note(state);
  resize(view);
  sync(view, state);
  paintHud(state);
  view.renderer.render(view.scene, view.camera);
  requestAnimationFrame(frame);
}

function replayIf(state: GameState, control: Control): void {
  const done = state.phase === "won" || state.phase === "lost";
  if (!control.restartPressed || !done) {
    control.restartPressed = false;
    return;
  }
  const level = state.phase === "won" && state.level < levelCount() ? state.level + 1 : state.level;
  restart(state, level);
  control.restartPressed = false;
  seen = state.phase;
  passes = 0;
}

function note(state: GameState): void {
  if (seen !== "play" && state.phase === "play") {
    track("level_start", { level: state.level });
  }
  if (state.passes > passes) {
    track("progress", { level: state.level, passes: state.passes });
  }
  if (seen !== "won" && state.phase === "won") {
    track("level_complete", { level: state.level, time: Math.round(state.time) });
  }
  if (seen !== "lost" && state.phase === "lost") {
    track("level_fail", { level: state.level, time: Math.round(state.time) });
  }
  seen = state.phase;
  passes = state.passes;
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
