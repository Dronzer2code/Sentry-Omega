// v3 film timeline (seconds). Narration cue times for public/vo3/*.mp3 (see public/vo3/manifest.json for durations).
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);
export const TOTAL3 = 86;
export const SCENES3 = {
  hook: [0, 9], real: [9, 16], setup: [16, 26.5], payoff: [26.5, 32], twist: [32, 41], invisible: [41, 47.8],
  investigate: [47.8, 60.5], fix: [60.5, 69.5], proof: [69.5, 77], close: [77, 86],
} as const;
export const VO3: Record<string, number> = {
  a01: 0.8, a02: 3.9, a03: 5.6, a04: 9.3, a05: 10.8, a06: 16.3, a07: 21.3, a08: 26.7, a09: 32.3, a10: 34.5, a11: 36.9,
  a12: 41.3, a13: 48.1, a14: 51.0, a15: 60.8, a16: 69.8, a17: 72.8, a18: 77.4,
};
/** local frame inside a scene for an absolute second */
export const local = (scene: readonly [number, number], sec: number) => s(sec - scene[0]);
