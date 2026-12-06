import { config } from "../sim/config";
import { levelCount, tuning } from "../sim/difficulty";
import type { GameState } from "../sim/types";

let livesEl: HTMLElement;
let passEl: HTMLElement;
let timeEl: HTMLElement;
let bestEl: HTMLElement;
let levelEl: HTMLElement;
let hintEl: HTMLElement;
let flashEl: HTMLElement;
let resultEl: HTMLElement;
let titleEl: HTMLElement;
let scoreEl: HTMLElement;
let gateEl: HTMLElement;
let countEl: HTMLElement;
let againEl: HTMLButtonElement;
let muteEl: HTMLButtonElement;

export function mountHud(): void {
  const top = must("#top");
  levelEl = span();
  livesEl = span();
  passEl = span();
  timeEl = span();
  bestEl = span();
  top.append(levelEl, livesEl, passEl, timeEl, bestEl);
  hintEl = must("#hint");
  flashEl = must("#flash");
  resultEl = must("#result");
  titleEl = must("#result-title");
  scoreEl = must("#result-score");
  gateEl = must("#gate");
  countEl = must("#count");
  againEl = button("#again");
  muteEl = button("#mute");
  must("#hide").textContent = config.texts.hide;
  must("#start").textContent = config.texts.start;
  must("#gate-title").textContent = config.texts.title;
  must("#step1").textContent = config.texts.step1;
  must("#step2").textContent = config.texts.step2;
  must("#step3").textContent = config.texts.step3;
  hintEl.textContent = config.texts.hint;
}

export function paintHud(state: GameState): void {
  const texts = config.texts;
  const goal = tuning(state.level).passes;
  levelEl.textContent = `${texts.level} ${state.level}`;
  livesEl.textContent = `${texts.lives} ${state.lives}`;
  passEl.textContent = `${texts.pass} ${Math.min(state.passes, goal)}/${goal}`;
  timeEl.textContent = `${texts.time} ${formatTime(state.time)}`;
  bestEl.textContent = `${texts.best} ${formatTime(state.best)}`;
  const showFlash = state.phase === "play" && state.flashT > 0 && state.flash.length > 0;
  flashEl.hidden = !showFlash;
  flashEl.textContent = showFlash ? state.flash : "";
  hintEl.hidden = state.phase !== "play" || state.hintT <= 0;
  gateEl.hidden = state.phase !== "gate";
  paintCount(state);
  const done = state.phase === "won" || state.phase === "lost";
  resultEl.hidden = !done;
  muteEl.textContent = state.muted ? texts.mute : texts.sound;
  muteEl.setAttribute("aria-pressed", state.muted ? "true" : "false");
  if (!done) {
    return;
  }
  titleEl.textContent = state.phase === "won" ? texts.won : texts.lost;
  scoreEl.textContent = `${texts.score} ${formatTime(state.time)}`;
  const more = state.phase === "won" && state.level < levelCount();
  againEl.textContent = more ? texts.next : texts.again;
}

function paintCount(state: GameState): void {
  if (state.phase === "count") {
    countEl.hidden = false;
    countEl.textContent = String(Math.max(1, Math.ceil(state.count)));
    return;
  }
  if (state.phase === "play" && state.grace > 0) {
    countEl.hidden = false;
    countEl.textContent = `${config.texts.safe} ${Math.ceil(state.grace)}`;
    return;
  }
  countEl.hidden = true;
  countEl.textContent = "";
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe - minutes * 60;
  const whole = Math.floor(rest);
  const tenth = Math.floor((rest - whole) * 10);
  const padded = whole < 10 ? `0${whole}` : `${whole}`;
  return `${minutes}:${padded}.${tenth}`;
}

function span(): HTMLElement {
  return document.createElement("span");
}

function button(selector: string): HTMLButtonElement {
  const node = must(selector);
  if (!(node instanceof HTMLButtonElement)) {
    throw new Error(selector);
  }
  return node;
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(selector);
  }
  return node;
}
