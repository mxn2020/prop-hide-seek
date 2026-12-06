import { Vector3 } from "three";
import { surfaceGap } from "../src/sim/collide.ts";
import { config } from "../src/sim/config.ts";
import { levelCount } from "../src/sim/difficulty.ts";
import { createState } from "../src/sim/state.ts";
import { step } from "../src/sim/tick.ts";

const DT = 0.05;
const RUNS = 24;
const CAP = 90;

function nearest(state) {
  let best = null;
  let gap = Infinity;
  for (const prop of config.game.props) {
    const next = surfaceGap(state.player.x, state.player.z, prop.x, prop.z, prop.w / 2, prop.d / 2);
    if (next < gap) {
      gap = next;
      best = prop;
    }
  }
  return { prop: best, gap };
}

function drive(state, control, policy) {
  control.forward = 0;
  control.strafe = 0;
  control.disguisePressed = false;
  control.startPressed = false;
  control.restartPressed = false;
  control.look = 0;
  if (state.phase === "gate") {
    control.startPressed = true;
    return;
  }
  if (policy !== "hide" || state.disguised) {
    return;
  }
  if (state.phase !== "count" && state.phase !== "play") {
    return;
  }
  const found = nearest(state);
  if (!found.prop) {
    return;
  }
  const dx = found.prop.x - state.player.x;
  const dz = found.prop.z - state.player.z;
  state.camYaw = Math.atan2(dx, -dz);
  if (found.gap <= config.difficulty.disguiseRange) {
    control.disguisePressed = true;
    return;
  }
  control.forward = 1;
}

function run(level, policy) {
  const fwd = new Vector3();
  const right = new Vector3();
  let wins = 0;
  let timeSum = 0;
  let slow = 0;
  for (let i = 0; i < RUNS; i += 1) {
    const state = createState(0, level);
    const control = {
      forward: 0,
      strafe: 0,
      disguisePressed: false,
      restartPressed: false,
      startPressed: false,
      mutePressed: false,
      look: 0,
    };
    let t = 0;
    while (state.phase !== "won" && state.phase !== "lost" && t < CAP) {
      drive(state, control, policy);
      step(state, DT, control, fwd, right);
      t += DT;
    }
    if (state.phase === "won") {
      wins += 1;
      timeSum += state.time;
      if (state.time > 60) {
        slow += 1;
      }
    }
  }
  const rate = Math.round((100 * wins) / RUNS);
  const avg = wins > 0 ? (timeSum / wins).toFixed(1) : "-";
  console.log(`level ${level} ${policy} win ${wins}/${RUNS} (${rate}%) avg ${avg}s over60 ${slow}`);
  return { wins, slow };
}

let hideWins = 0;
let openWins = 0;
let slow = 0;
const levels = levelCount();
for (let level = 1; level <= levels; level += 1) {
  const hide = run(level, "hide");
  const open = run(level, "open");
  hideWins += hide.wins;
  openWins += open.wins;
  slow += hide.slow;
}
const hideRate = Math.round((100 * hideWins) / (levels * RUNS));
const openRate = Math.round((100 * openWins) / (levels * RUNS));
console.log(`hide win rate ${hideRate}% open win rate ${openRate}% slow wins ${slow}`);
