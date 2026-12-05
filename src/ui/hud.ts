import { config } from "../sim/config";
import type { GameState } from "../sim/types";

let livesEl: HTMLElement;
let passEl: HTMLElement;
let timeEl: HTMLElement;
let bestEl: HTMLElement;
let hintEl: HTMLElement;
let flashEl: HTMLElement;
let resultEl: HTMLElement;
let titleEl: HTMLElement;
let scoreEl: HTMLElement;

export function mountHud(): void {
  const top = must("#top");
  livesEl = span();
  passEl = span();
  timeEl = span();
  bestEl = span();
  top.append(livesEl, passEl, timeEl, bestEl);
  hintEl = must("#hint");
  flashEl = must("#flash");
  resultEl = must("#result");
  titleEl = must("#result-title");
  scoreEl = must("#result-score");
  const hide = must("#hide");
  hide.textContent = config.texts.hide;
  const again = must("#again");
  again.textContent = config.texts.again;
  hintEl.textContent = config.texts.hint;
}

export function paintHud(state: GameState): void {
  const texts = config.texts;
  const goal = config.game.seeker.passes;
  livesEl.textContent = `${texts.lives} ${state.lives}`;
  passEl.textContent = `${texts.pass} ${Math.min(state.passes, goal)}/${goal}`;
  timeEl.textContent = `${texts.time} ${formatTime(state.time)}`;
  bestEl.textContent = `${texts.best} ${formatTime(state.best)}`;
  const showFlash = state.flashT > 0 && state.flash.length > 0;
  flashEl.hidden = !showFlash;
  flashEl.textContent = showFlash ? state.flash : "";
  const done = state.phase !== "play";
  resultEl.hidden = !done;
  if (!done) {
    return;
  }
  titleEl.textContent = state.phase === "won" ? texts.won : texts.lost;
  scoreEl.textContent = `${texts.score} ${formatTime(state.time)}`;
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
  const node = document.createElement("span");
  return node;
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(selector);
  }
  return node;
}
