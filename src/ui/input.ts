import type { Control } from "../sim/types";

const held = new Set<string>();
const stick = { x: 0, y: 0 };

export function bindInput(control: Control): void {
  window.addEventListener("keydown", (event) => {
    onKeyDown(event, control);
  });
  window.addEventListener("keyup", (event) => {
    held.delete(event.code);
  });
  const canvas = document.querySelector("#view");
  if (canvas instanceof HTMLCanvasElement) {
    bindLook(canvas, control);
  }
  const stickEl = document.querySelector("#stick");
  const nub = document.querySelector("#nub");
  if (stickEl instanceof HTMLElement && nub instanceof HTMLElement) {
    bindStick(stickEl, nub);
  }
  const hide = document.querySelector("#hide");
  if (hide instanceof HTMLButtonElement) {
    hide.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      control.disguisePressed = true;
    });
  }
  const again = document.querySelector("#again");
  if (again instanceof HTMLButtonElement) {
    again.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      control.restartPressed = true;
    });
  }
  const start = document.querySelector("#start");
  if (start instanceof HTMLButtonElement) {
    start.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      control.startPressed = true;
    });
  }
  const mute = document.querySelector("#mute");
  if (mute instanceof HTMLButtonElement) {
    mute.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      control.mutePressed = true;
    });
  }
}

export function sample(control: Control): void {
  const keyForward = axis(held.has("KeyW") || held.has("ArrowUp"), held.has("KeyS") || held.has("ArrowDown"));
  const keyStrafe = axis(held.has("KeyD") || held.has("ArrowRight"), held.has("KeyA") || held.has("ArrowLeft"));
  control.forward = clamp1(keyForward + stick.y);
  control.strafe = clamp1(keyStrafe + stick.x);
}

function onKeyDown(event: KeyboardEvent, control: Control): void {
  if (scrollKey(event.code)) {
    event.preventDefault();
  }
  held.add(event.code);
  if (event.repeat) {
    return;
  }
  if (event.target instanceof Element && event.target.closest("button")) {
    return;
  }
  if (event.code === "KeyE" || event.code === "Space") {
    control.disguisePressed = true;
  }
  if (event.code === "Enter") {
    control.startPressed = true;
  }
  if (event.code === "KeyR") {
    control.restartPressed = true;
  }
  if (event.code === "KeyQ") {
    control.look -= 0.35;
  }
  if (event.code === "KeyX") {
    control.look += 0.35;
  }
}

function scrollKey(code: string): boolean {
  return code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight" || code === "Space";
}

function bindLook(canvas: HTMLCanvasElement, control: Control): void {
  let lookId: number | null = null;
  let lastX = 0;
  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    lookId = event.pointerId;
    lastX = event.clientX;
  });
  canvas.addEventListener("pointermove", (event) => {
    if (lookId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    control.look += dx * 0.007;
  });
  const end = (event: PointerEvent): void => {
    if (event.pointerId === lookId) {
      lookId = null;
    }
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

function bindStick(el: HTMLElement, nub: HTMLElement): void {
  let id: number | null = null;
  const place = (clientX: number, clientY: number): void => {
    const box = el.getBoundingClientRect();
    const dx = clientX - (box.left + box.width / 2);
    const dy = clientY - (box.top + box.height / 2);
    const max = box.width / 2;
    const mag = Math.hypot(dx, dy);
    const scale = mag > max && mag > 0 ? max / mag : 1;
    const sx = dx * scale;
    const sy = dy * scale;
    stick.x = sx / max;
    stick.y = -sy / max;
    nub.style.transform = `translate(${sx}px, ${sy}px)`;
  };
  const reset = (): void => {
    id = null;
    stick.x = 0;
    stick.y = 0;
    nub.style.transform = "translate(0px, 0px)";
  };
  el.addEventListener("pointerdown", (event) => {
    el.setPointerCapture(event.pointerId);
    id = event.pointerId;
    place(event.clientX, event.clientY);
  });
  el.addEventListener("pointermove", (event) => {
    if (id !== event.pointerId) {
      return;
    }
    place(event.clientX, event.clientY);
  });
  const end = (event: PointerEvent): void => {
    if (event.pointerId === id) {
      reset();
    }
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
}

function axis(positive: boolean, negative: boolean): number {
  return (positive ? 1 : 0) - (negative ? 1 : 0);
}

function clamp1(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
