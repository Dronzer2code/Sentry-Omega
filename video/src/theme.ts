// Single source of truth: colors, easings, springs, fonts, timeline.
import { Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const inter = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["500"], subsets: ["latin"] });

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

export const theme = {
  colors: {
    bg: "#07070A",
    paper: "#F4F2EE",
    ink: "#111114",
    text: "#F5F5F7",
    dim: "#9A9AA5",
    leak: "#FF4D57", // hero in the problem half
    fix: "#2FBF71", // hero in the solution half
    sentry: "#8B5CF6",
    caption: "#F2E7A6",
  },
  fonts: { display: inter.fontFamily, body: inter.fontFamily, mono: mono.fontFamily },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;

// Scene boundaries (seconds) and voice-over cue times (seconds).
export const T = {
  cold: [0, 6], montage: [6, 12.5], wrong: [12.5, 16], incidents: [16, 25.2], build: [25.2, 29.5],
  chats: [29.5, 41.5], trace: [41.5, 47.3], until: [47.3, 49.6], showcase: [49.6, 64.6],
  results: [64.6, 73], end: [73, 82],
} as const;

export const VO: Record<string, number> = {
  l01: 1.0, l01b: 3.7, w1: 6.05, w2: 6.95, w3: 7.85, w4: 8.75, w5: 9.68, w6: 10.28, w7: 10.88, l03: 12.8, l05b: 24.0, l04: 16.3, l05: 19.8, l06: 25.5, l07: 29.8, l08: 34.1, l09: 37.5,
  l10: 41.8, l11: 47.6, l12: 49.9, l13: 54.1, l14: 57.1, l15: 60.4, l16: 64.9, l17: 70.0, l18: 73.4,
};
export const TOTAL = 82;
