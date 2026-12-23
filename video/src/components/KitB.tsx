// Motion-graphics kit for ScenesB (trace → rings → showcase → results → end).
// Everything is vector UI rebuilt in HTML/CSS/SVG; frames are deterministic.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = theme.colors;

/** Deterministic hash → [0,1). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Bezier-eased 0→1 over [a,b] frames. */
export const ramp = (f: number, a: number, b: number, easing = theme.ease.out) =>
  interpolate(f, [a, b], [0, 1], { easing, ...clamp });

/** spring helper using an explicit frame (for shared timelines across scenes). */
export const springAt = (f: number, fps: number, config: Record<string, number> = theme.spring.smooth) =>
  spring({ frame: f, fps, config });

/* ------------------------------------------------------------------ */
/* Metallic ring shards → two separate rings (logo: two customers).    */
/* ------------------------------------------------------------------ */

const R = 132; // ring centre-line radius
const SW = 50; // stroke width
const SVG = 2 * R + SW + 24;
const N = 5; // shards per ring

const ShardSvg: React.FC<{ ring: number; i: number; green: number; rot: number; back?: boolean }> = ({ ring, i, green, rot, back }) => {
  const id = `m${ring}${i}${back ? "b" : ""}`;
  const seg = 360 / N;
  const dash = { pathLength: 360, strokeDasharray: `${seg + 1.6} 360`, strokeDashoffset: -i * seg, fill: "none" } as const;
  return (
    <svg width={SVG} height={SVG} style={{ position: "absolute", left: -SVG / 2, top: -SVG / 2, overflow: "visible",
      filter: back ? "brightness(0.28)" : undefined }}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SVG} y2={SVG} gradientTransform={`rotate(${rot} ${SVG / 2} ${SVG / 2})`}>
          <stop offset="0" stopColor="#FBFBFD" /><stop offset="0.22" stopColor="#8A8A91" /><stop offset="0.42" stopColor="#ECECEF" />
          <stop offset="0.58" stopColor="#4A4A51" /><stop offset="0.78" stopColor="#D6D6DA" /><stop offset="1" stopColor="#66666C" />
        </linearGradient>
        <linearGradient id={`${id}v`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SVG} y2={SVG} gradientTransform={`rotate(${rot * 0.6} ${SVG / 2} ${SVG / 2})`}>
          <stop offset="0" stopColor="#B8F5C8" /><stop offset="0.35" stopColor="#5FD98A" /><stop offset="0.6" stopColor="#1F9E57" />
          <stop offset="0.85" stopColor="#7EE6A0" /><stop offset="1" stopColor="#2FBF71" />
        </linearGradient>
      </defs>
      <circle cx={SVG / 2} cy={SVG / 2} r={R} stroke={`url(#${id}g)`} strokeWidth={SW} {...dash} />
      {green > 0 && <circle cx={SVG / 2} cy={SVG / 2} r={R} stroke={`url(#${id}v)`} strokeWidth={SW} opacity={green} {...dash} />}
      <circle cx={SVG / 2} cy={SVG / 2} r={R - SW * 0.28} stroke="#fff" strokeWidth={SW * 0.12} opacity={0.45} {...dash} />
    </svg>
  );
};

/** Two metallic rings assembling from flying shards. `t` = frames since assembly start (shared by Until + Showcase). */
export const MetalRings: React.FC<{ t: number; green?: number; gap?: number }> = ({ t, green = 0, gap = 120 }) => {
  const { fps } = useVideoConfig();
  const groupIn = springAt(t, fps, { damping: 22, stiffness: 50, mass: 1 });
  const rotY = interpolate(groupIn, [0, 1], [42, 0]) + Math.sin(t / 26) * 12;
  const rotX = interpolate(groupIn, [0, 1], [30, 12]) + Math.cos(t / 31) * 5;
  return (
    <AbsoluteFill style={{ perspective: 1400, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 0, height: 0, transformStyle: "preserve-3d",
        transform: `translateY(-30px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${interpolate(groupIn, [0, 1], [0.78, 1])})` }}>
        {[0, 1].map((ring) => (
          <div key={ring} style={{ position: "absolute", left: (ring ? 1 : -1) * (R + SW / 2 + gap / 2), top: 0, transformStyle: "preserve-3d" }}>
            {Array.from({ length: N }).map((_, i) => {
              const k = ring * 10 + i;
              const cfg = { damping: 13, stiffness: 62, mass: 1 };
              const d = i * 3 + ring * 7;
              const p = springAt(t - d, fps, cfg);
              const q = 1 - p;
              const dx = (hash(k + 1) - 0.5) * 1900, dy = (hash(k + 2) - 0.5) * 1200, dz = -500 + hash(k + 3) * 1100;
              const ax = (hash(k + 4) - 0.5) * 360, ay = (hash(k + 5) - 0.5) * 360, az = (hash(k + 6) - 0.5) * 240;
              const vel = Math.abs(springAt(t - d + 1, fps, cfg) - p);
              const tr = `translate3d(${dx * q}px, ${dy * q}px, ${dz * q}px) rotateX(${ax * q}deg) rotateY(${ay * q}deg) rotateZ(${az * q}deg)`;
              const rot = t * 2 + ring * 70;
              return (
                <div key={i} style={{ position: "absolute", transformStyle: "preserve-3d", transform: tr, opacity: interpolate(p, [0, 0.15], [0, 1], clamp),
                  filter: vel > 0.02 ? `blur(${Math.min(6, vel * 60)}px)` : undefined }}>
                  <div style={{ position: "absolute", transform: "translateZ(-16px)" }}><ShardSvg ring={ring} i={i} green={ring ? green : 0} rot={rot} back /></div>
                  <ShardSvg ring={ring} i={i} green={ring ? green : 0} rot={rot} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Dark stage behind the rings (teal-black gradient like the reference). */
export const RingStageBg: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse 80% 70% at 50% 35%, #1B2426 0%, #0B0F10 55%, #030404 100%)" }} />
);

/** Flat brand mark: two separate rings (customer A dark, customer B green). */
export const RingsLogo: React.FC<{ size?: number; a?: string; b?: string; stroke?: number }> = ({ size = 120, a = C.ink, b = C.fix, stroke }) => {
  const sw = stroke ?? size * 0.15;
  const r = size * 0.3;
  return (
    <svg width={size * 1.7} height={size} viewBox={`0 0 ${size * 1.7} ${size}`} style={{ overflow: "visible" }}>
      <circle cx={size * 0.42} cy={size * 0.45} r={r} fill="none" stroke={a} strokeWidth={sw} />
      <circle cx={size * 1.28} cy={size * 0.55} r={r} fill="none" stroke={b} strokeWidth={sw} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Pixel effects                                                       */
/* ------------------------------------------------------------------ */

/** White pixelated flash expanding from a point with RGB fringe, then dissolving. `t` local frames. */
export const PixelFlash: React.FC<{ t: number; cx?: number; cy?: number; cell?: number }> = ({ t, cx = 960, cy = 500, cell = 32 }) => {
  if (t < 0 || t > 30) return null;
  const r = interpolate(t, [0, 12], [60, 1400], { easing: theme.ease.inOut, ...clamp });
  const dissolve = interpolate(t, [14, 28], [0, 1], { easing: theme.ease.inOut, ...clamp });
  const cols = Math.ceil(1920 / cell), rows = Math.ceil(1080 / cell);
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const k = y * cols + x;
    const px = x * cell + cell / 2, py = y * cell + cell / 2;
    const d = Math.hypot(px - cx, py - cy) + (hash(k) - 0.5) * 140;
    if (hash(k + 999) < dissolve) continue;
    if (d < r) cells.push(<rect key={k} x={x * cell} y={y * cell} width={cell} height={cell} fill="#FFFFFF" />);
    else if (d < r + 70 && t < 14) {
      const c = hash(k + 5) > 0.5 ? "#4D7CFF" : "#FF7A3D";
      cells.push(<rect key={k} x={x * cell} y={y * cell} width={cell} height={cell} fill={c} opacity={0.8} />);
    }
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {t < 16 && <div style={{ position: "absolute", left: cx - r * 1.4, top: cy - r * 1.4, width: r * 2.8, height: r * 2.8, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.35) 40%, transparent 70%)" }} />}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">{cells}</svg>
    </AbsoluteFill>
  );
};

const PIX = (() => {
  const s = 30; const n = 12; let rects = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const h = hash(y * 31 + x * 7 + 3);
    if (h > 0.55) rects += `<rect x='${x * s + 2}' y='${y * s + 2}' width='${s - 4}' height='${s - 4}' fill='${h > 0.86 ? "%23A9F0C1" : "%2368E393"}'/>`;
  }
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s * n}' height='${s * n}'%3E${rects}%3C/svg%3E")`;
})();

/** Bright green pixel field (reference 1:04 behind the app window). */
export const GreenPixelBg: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: "#2ED265", backgroundImage: PIX, backgroundSize: "360px 360px",
    backgroundPosition: `${-frame * 0.6}px ${-frame * 0.3}px` }} />;
};

type Cell = { x: number; y: number; c: string; seed: number; rad: number };
const ringCells = (cx: number, cy: number, rin: number, w: number, cell: number): Cell[] => {
  const out: Cell[] = [];
  const greens = ["#2FBF71", "#45CC7F", "#6FDA98", "#9BE6B6", "#C9F2D7", "#2FBF71"];
  const accents = ["#FF6B6B", "#4D8DFF", "#FFC94D", "#B07CFF"];
  for (let y = cy - rin - w; y <= cy + rin + w; y += cell) for (let x = cx - rin - w; x <= cx + rin + w; x += cell) {
    const gx = Math.round(x / cell) * cell, gy = Math.round(y / cell) * cell;
    const d = Math.hypot(gx - cx, gy - cy);
    const u = (d - rin) / w; // 0 inner edge → 1 outer edge
    if (u < -0.1 || u > 1.15) continue;
    const k = gx * 0.37 + gy * 1.91;
    const density = Math.max(0, 1 - Math.pow(Math.abs(u - 0.38) / 0.75, 1.6));
    if (hash(k) > density) continue;
    const a = hash(k + 17);
    out.push({ x: gx, y: gy, c: a < 0.06 ? accents[Math.floor(hash(k + 3) * 4)] : greens[Math.floor(hash(k + 5) * greens.length)], seed: k, rad: u });
  }
  return out;
};
const RING_CELLS = ringCells(960, 500, 360, 210, 20);

/** Dense, breathing, flickering pixel ring (reference 1:12–1:22). `reveal` 0→1 grows it in from the inner edge. */
export const PixelRingB: React.FC<{ reveal?: number }> = ({ reveal = 1 }) => {
  const frame = useCurrentFrame();
  const breathe = 1 + Math.sin(frame / 20) * 0.015;
  const tick = Math.floor(frame / 4);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: `scale(${breathe})`, transformOrigin: "960px 500px" }} shapeRendering="crispEdges">
      {RING_CELLS.map((c, i) => {
        if (c.rad > reveal * 1.3 - 0.15) return null;
        const flick = hash(c.seed + tick * 13.3);
        const o = flick < 0.12 ? 0.25 : 0.55 + 0.45 * hash(c.seed + 9);
        return <rect key={i} x={c.x - 9} y={c.y - 9} width={18} height={18} fill={c.c} opacity={o} />;
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* UI atoms                                                            */
/* ------------------------------------------------------------------ */

export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> =
({ children, size = 30, color = C.ink, style }) => <span style={{ fontFamily: theme.fonts.mono, fontSize: size, color, ...style }}>{children}</span>;

/** iOS-style toggle; p 0→1 = off→on. */
export const Toggle: React.FC<{ p: number; on?: string; size?: number }> = ({ p, on = C.leak, size = 64 }) => {
  const w = size * 1.7;
  return (
    <div style={{ width: w, height: size, borderRadius: size, position: "relative",
      background: `color-mix(in srgb, ${on} ${Math.round(p * 100)}%, #D7D6DB)`, boxShadow: "inset 0 2px 4px rgba(0,0,0,0.12)" }}>
      <div style={{ position: "absolute", top: 4, left: 4 + (w - size) * p, width: size - 8, height: size - 8, borderRadius: size,
        background: "#fff", boxShadow: "0 3px 8px rgba(0,0,0,0.25)" }} />
    </div>
  );
};

/** App glyph (two small rings on a dark tile). */
export const AppGlyph: React.FC<{ size?: number; bg?: string }> = ({ size = 56, bg = "#18181D" }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <RingsLogo size={size * 0.48} a="#fff" b={C.fix} />
  </div>
);

/** iOS notification banner. */
export const Notif: React.FC<{ title: string; body: string; when?: string; tone?: string }> = ({ title, body, when = "now", tone = C.leak }) => (
  <div style={{ width: "100%", display: "flex", gap: 22, alignItems: "center", padding: "20px 26px", borderRadius: 26,
    background: "rgba(236,235,240,0.96)", boxShadow: "0 10px 26px -12px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(0,0,0,0.04)", fontFamily: theme.fonts.body }}>
    <div style={{ position: "relative" }}>
      <AppGlyph size={62} />
      <span style={{ position: "absolute", right: -5, top: -5, width: 20, height: 20, borderRadius: 10, background: tone, border: "3px solid #ECEBF0" }} />
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 27, fontWeight: 700, color: C.ink }}>{title}</span>
        <span style={{ fontSize: 20, color: "#8E8D96" }}>{when}</span>
      </div>
      <div style={{ fontSize: 23, color: "#4A4950", marginTop: 4, fontWeight: 500 }}>{body}</div>
    </div>
  </div>
);

/** Laptop mockup holding a real recording. */
export const Laptop: React.FC<{ children: React.ReactNode; w?: number }> = ({ children, w = 1180 }) => {
  const h = w * 0.5625;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: w + 36, height: h + 36, padding: 18, borderRadius: 30, background: "linear-gradient(180deg,#2B2B31,#111114)",
        boxShadow: "0 0 0 2px #3A3A42, 0 60px 120px -30px rgba(0,0,0,0.8)" }}>
        <div style={{ width: w, height: h, borderRadius: 12, overflow: "hidden", background: "#000", position: "relative" }}>{children}</div>
      </div>
      <div style={{ width: w + 220, height: 26, marginTop: -2, borderRadius: "0 0 26px 26px", background: "linear-gradient(180deg,#C9C9CF,#8C8C93)",
        boxShadow: "0 30px 50px -20px rgba(0,0,0,0.7)" }}>
        <div style={{ width: 200, height: 10, margin: "0 auto", borderRadius: "0 0 10px 10px", background: "#77777E" }} />
      </div>
    </div>
  );
};

/** Number that tweens from→to with a soft spring, tabular. */
export const useCount = (delay: number, from: number, to: number, cfg: Record<string, number> = { damping: 26, stiffness: 60, mass: 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(spring({ frame: frame - delay, fps, config: cfg }), [0, 1], [from, to]);
};
