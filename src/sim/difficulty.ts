import { config } from "./config";

export type Tune = (typeof config.difficulty.levels)[number];

export function levelCount(): number {
  return config.difficulty.levels.length;
}

export function tuning(level: number): Tune {
  const levels = config.difficulty.levels;
  const index = Math.min(levels.length, Math.max(1, level)) - 1;
  const tune = levels[index];
  if (!tune) {
    throw new Error("level");
  }
  return tune;
}

export function viewCos(level: number): number {
  return Math.cos((tuning(level).viewDeg * Math.PI) / 360);
}
