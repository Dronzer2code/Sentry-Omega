// ProKit — shared motion-design system for the v3 film (SaaS-launch style: Linear / Vercel / Stripe).
// Rules: no rounded "pill/capsule" labels; highlight with hairlines, corner brackets, underlines,
// spotlight masks and leader-line annotations. One accent. Type does the storytelling.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const F = {
  sans: loadGeist("normal", { weights: ["300", "400", "500", "600", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadGeistMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily,
  serif: loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

export const C = {
  bg: "#08080A",
  surface: "#0F0F12",
  surface2: "#16161A",
  line: "rgba(255,255,255,0.08)",
  line2: "rgba(255,255,255,0.16)",
  text: "#EDEDEF",
  muted: "#8A8A93",
  faint: "#55555E",
  accent: "#D4FF3A", // the ONLY accent
  accentDim: "rgba(212,255,58,0.14)",
  danger: "#FF4D57", // semantic red, ONLY for the leak itself
  sentry: "#8B5CF6", // brand mark only, tiny
};

export const EASE = {
  out: Easing.bezier(0.23, 1, 0.32, 1), // entrances (Emil Kowalski standard)
  inOut: Easing.bezier(0.77, 0, 0.175, 1), // on-screen moves, morphs
  camera: Easing.bezier(0.65, 0, 0.35, 1), // camera dolly/tilt
  smooth: Easing.bezier(0.65, 0, 0.35, 1), // UI state changes
  in: Easing.bezier(0.7, 0, 0.84, 0), // exits
};

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0→1 progress between frames a and b with an easing. */
export const prog = (f: number, a: number, b: number, e = EASE.out) => interpolate(f, [a, b], [0, 1], { easing: e, ...cl });
/** Keyframes [[frame, value], ...] eased between keys. */
export const kf = (f: number, keys: [number, number][], e = EASE.inOut) =>
  interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { easing: e, ...cl });

/* ------------------------------------------------------------------ typography */

/** Line mask reveal: each line slides up from behind a mask, staggered. Exit = slides up & out. */
export const Lines: React.FC<{
  lines: React.ReactNode[]; at: number; out?: number; size: number; weight?: number; color?: string; font?: string;
  tracking?: string; leading?: number; stagger?: number; align?: "left" | "center" | "right"; style?: React.CSSProperties;
}> = ({ lines, at, out = 1e9, size, weight = 600, color = C.text, font = F.sans, tracking = "-0.035em", leading = 1.02, stagger = 4, align = "left", style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ textAlign: align, ...style }}>
      {lines.map((ln, i) => {
        const p = prog(f, at + i * stagger, at + i * stagger + 18);
        const o = prog(f, out + i * 2, out + i * 2 + 12, EASE.in);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: size * 0.14, marginBottom: -size * 0.14 }}>
            <div style={{ font: `${weight} ${size}px/${leading} ${font}`, letterSpacing: tracking, color,
              transform: `translateY(${(1 - p) * 105 - o * 105}%)` }}>{ln}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Per-character reveal with slight blur (for short hero words / numbers). */
export const Chars: React.FC<{ text: string; at: number; size: number; color?: string; font?: string; weight?: number; tracking?: string; per?: number }> =
({ text, at, size, color = C.text, font = F.sans, weight = 600, tracking = "-0.04em", per = 1.2 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ font: `${weight} ${size}px/1 ${font}`, letterSpacing: tracking, color, whiteSpace: "pre", display: "inline-flex" }}>
      {text.split("").map((ch, i) => {
        const p = prog(f, at + i * per, at + i * per + 14);
        return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 0.35}em)`, filter: `blur(${(1 - p) * 8}px)` }}>{ch}</span>;
      })}
    </span>
  );
};

/** Rolling counter with tabular figures. */
export const Counter: React.FC<{ from: number; to: number; at: number; dur?: number; decimals?: number; prefix?: string; suffix?: string;
  size: number; color?: string; weight?: number }> = ({ from, to, at, dur = 36, decimals = 0, prefix = "", suffix = "", size, color = C.text, weight = 600 }) => {
  const f = useCurrentFrame();
  const v = from + (to - from) * prog(f, at, at + dur, EASE.out);
  return <span style={{ font: `${weight} ${size}px/1 ${F.sans}`, letterSpacing: "-0.045em", color, fontVariantNumeric: "tabular-nums" }}>
    {prefix}{v.toFixed(decimals)}{suffix}</span>;
};

/** Small mono eyebrow label (section kicker), e.g. "01 — THE HOOK". */
export const Eyebrow: React.FC<{ text: string; at: number; color?: string; style?: React.CSSProperties }> = ({ text, at, color = C.muted, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16);
  return <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p, ...style }}>
    <div style={{ width: 28 * p, height: 1, background: C.accent }} />
    <span style={{ font: `500 18px ${F.mono}`, letterSpacing: "0.14em", textTransform: "uppercase", color }}>{text}</span>
  </div>;
};

/* ------------------------------------------------------------------ highlights (no pills) */

/** Four corner brackets that snap around a rect (x,y,w,h in parent px). */
export const Brackets: React.FC<{ x: number; y: number; w: number; h: number; at: number; color?: string; len?: number; pad?: number }> =
({ x, y, w, h, at, color = C.accent, len = 18, pad = 10 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 14);
  const g = pad + (1 - p) * 24;
  const s: React.CSSProperties = { position: "absolute", width: len, height: len, borderColor: color, borderStyle: "solid", opacity: p };
  return (
    <div style={{ position: "absolute", left: x - g, top: y - g, width: w + g * 2, height: h + g * 2, pointerEvents: "none" }}>
      <div style={{ ...s, left: 0, top: 0, borderWidth: "2px 0 0 2px" }} />
      <div style={{ ...s, right: 0, top: 0, borderWidth: "2px 2px 0 0" }} />
      <div style={{ ...s, left: 0, bottom: 0, borderWidth: "0 0 2px 2px" }} />
      <div style={{ ...s, right: 0, bottom: 0, borderWidth: "0 2px 2px 0" }} />
    </div>
  );
};

/** Underline that draws left→right under a rect. */
export const Underline: React.FC<{ x: number; y: number; w: number; at: number; color?: string; thick?: number }> = ({ x, y, w, at, color = C.accent, thick = 2 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: x, top: y, height: thick, width: w * prog(f, at, at + 16), background: color }} />;
};

/** Dims everything except a rect (spotlight). Place as the top layer of a UI plane. */
export const Spotlight: React.FC<{ x: number; y: number; w: number; h: number; at: number; out?: number; dim?: number; radius?: number }> =
({ x, y, w, h, at, out = 1e9, dim = 0.62, radius = 10 }) => {
  const f = useCurrentFrame();
  const a = prog(f, at, at + 14, EASE.smooth) * (1 - prog(f, out, out + 12, EASE.smooth));
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: radius, pointerEvents: "none",
    boxShadow: `0 0 0 9999px rgba(8,8,10,${dim * a})`, outline: `1px solid rgba(212,255,58,${0.7 * a})` }} />;
};

/** Annotation: a dot on the target, an elbow leader line, then a mono label (no box). */
export const Annotation: React.FC<{ x: number; y: number; dx: number; dy: number; at: number; label: string; sub?: string; color?: string; align?: "left" | "right" }> =
({ x, y, dx, dy, at, label, sub, color = C.accent, align = "left" }) => {
  const f = useCurrentFrame();
  const p1 = prog(f, at, at + 8), p2 = prog(f, at + 6, at + 18), p3 = prog(f, at + 14, at + 28);
  const ex = x + dx, ey = y + dy;
  const len1 = Math.abs(dy), len2 = Math.abs(dx);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
        <circle cx={x} cy={y} r={5 * p1} fill={color} />
        <circle cx={x} cy={y} r={5 + 14 * p1} fill="none" stroke={color} strokeOpacity={0.35 * (1 - p1 * 0.5)} />
        <path d={`M${x} ${y} L${x} ${ey} L${ex} ${ey}`} fill="none" stroke={color} strokeWidth={1.5}
          strokeDasharray={len1 + len2} strokeDashoffset={(len1 + len2) * (1 - p2)} />
      </svg>
      <div style={{ position: "absolute", left: align === "left" ? ex + 12 : undefined, right: align === "right" ? -ex + 12 : undefined, top: ey - 13,
        opacity: p3, transform: `translateX(${(1 - p3) * (align === "left" ? -10 : 10)}px)`, whiteSpace: "nowrap", textAlign: align }}>
        <div style={{ font: `500 22px ${F.mono}`, color }}>{label}</div>
        {sub && <div style={{ font: `400 17px ${F.sans}`, color: C.muted, marginTop: 6 }}>{sub}</div>}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ surfaces & atmosphere */

/** Hi-fi app window: hairline border, 12px radius, subtle top light, optional title bar. */
export const Window: React.FC<{ w: number; h: number; title?: string; children?: React.ReactNode; style?: React.CSSProperties }> =
({ w, h, title, children, style }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 12, overflow: "hidden", background: C.surface,
    border: `1px solid ${C.line2}`, boxShadow: "0 1px 0 rgba(255,255,255,0.06) inset, 0 40px 120px -40px rgba(0,0,0,0.9)", ...style }}>
    {title !== undefined && (
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", borderBottom: `1px solid ${C.line}` }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 11, height: 11, borderRadius: 6, background: "#2A2A30" }} />)}
        <span style={{ marginLeft: 12, font: `500 15px ${F.sans}`, color: C.muted }}>{title}</span>
      </div>
    )}
    <div style={{ position: "absolute", inset: title !== undefined ? "44px 0 0 0" : 0 }}>{children}</div>
  </div>
);

/** 3D camera rig over a plane; dolly/tilt values come from the caller (use kf()). */
export const Rig: React.FC<{ children: React.ReactNode; rx?: number; ry?: number; rz?: number; x?: number; y?: number; s?: number; persp?: number }> =
({ children, rx = 0, ry = 0, rz = 0, x = 0, y = 0, s = 1, persp = 1800 }) => (
  <AbsoluteFill style={{ perspective: persp }}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transformStyle: "preserve-3d",
      transform: `translate3d(${x}px,${y}px,0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

/** Background: near-black, faint 80px grid fading out, one soft accent bloom, grain + vignette. */
export const Stage: React.FC<{ children?: React.ReactNode; bloom?: [number, number]; bloomAmt?: number; grid?: boolean }> =
({ children, bloom = [960, 420], bloomAmt = 0.08, grid = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {grid && <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
        backgroundSize: "80px 80px", backgroundPosition: "-1px -1px", opacity: 0.55,
        maskImage: "radial-gradient(ellipse 60% 55% at 50% 45%, #000 20%, transparent 80%)", WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 50% 45%, #000 20%, transparent 80%)" }} />}
      <div style={{ position: "absolute", left: bloom[0] - 700, top: bloom[1] - 450, width: 1400, height: 900, borderRadius: "50%",
        background: `radial-gradient(closest-side, rgba(212,255,58,${bloomAmt}), transparent)`, filter: "blur(40px)" }} />
      {children}
      <Grain />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ amt?: number }> = ({ amt = 0.06 }) => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundPosition: `${(f * 37) % 200}px ${(f * 53) % 200}px`, opacity: amt, mixBlendMode: "overlay" }} />;
};

/** Specular light sweep across a surface (place inside the surface, overflow hidden). */
export const Sheen: React.FC<{ at: number; dur?: number }> = ({ at, dur = 30 }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [at, at + dur], [-40, 140], cl);
  return <AbsoluteFill style={{ pointerEvents: "none", background: `linear-gradient(105deg, transparent ${x - 14}%, rgba(255,255,255,0.10) ${x}%, transparent ${x + 14}%)` }} />;
};

/** macOS-style cursor that eases between points; click = ring ripple. pts: [frame, x, y][] */
export const Cursor: React.FC<{ pts: [number, number, number][]; clicks?: number[] }> = ({ pts, clicks = [] }) => {
  const f = useCurrentFrame();
  const x = kf(f, pts.map((p) => [p[0], p[1]]), EASE.inOut), y = kf(f, pts.map((p) => [p[0], p[2]]), EASE.inOut);
  const c = clicks.map((cf) => prog(f, cf, cf + 14)).find((v) => v > 0 && v < 1) ?? 0;
  const press = clicks.some((cf) => f >= cf && f < cf + 4) ? 0.88 : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", opacity: prog(f, pts[0][0] - 6, pts[0][0]) }}>
      {c > 0 && <div style={{ position: "absolute", left: -18 * (1 + c), top: -18 * (1 + c), width: 36 * (1 + c), height: 36 * (1 + c), borderRadius: "50%", border: `1.5px solid ${C.accent}`, opacity: 1 - c }} />}
      <svg width={26} height={30} viewBox="0 0 26 30" style={{ transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))" }}>
        <path d="M2 2 L2 24 L8 18.5 L12.5 28 L16 26.5 L11.5 17 L19.5 17 Z" fill="#fff" stroke="#000" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Fast exit for a whole block over [out, out+len]: fade + slight rise + blur. */
export const ExitBlock: React.FC<{ out: number; len?: number; children: React.ReactNode }> = ({ out, len = 10, children }) => {
  const f = useCurrentFrame();
  const p = prog(f, out, out + len, EASE.in);
  return <AbsoluteFill style={{ opacity: 1 - p, transform: `translateY(${-24 * p}px) scale(${1 - 0.02 * p})`, filter: `blur(${p * 6}px)` }}>{children}</AbsoluteFill>;
};
