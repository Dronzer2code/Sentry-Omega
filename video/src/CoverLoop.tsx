// Minimal dark cover loop (2.38:1) — one neon accent, thin strokes, kinetic type. Seamless 8 s loop.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";

const BG = "#09090B", INK = "#F4F4F5", DIM = "rgba(244,244,245,0.38)", ACC = "#D4FF3A";
const W = 1920, H = 808;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const E = theme.ease;
const L = { x: 430, y: 300 }, C = { x: 960, y: 300 }, R = { x: 1490, y: 300 };
const OUT = 214; // frame where the exit begins (loop = 240)

const draw = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { easing: E.out, ...clamp });
const exitP = (f: number, d = 0) => interpolate(f, [OUT + d, OUT + d + 14], [0, 1], { easing: E.in, ...clamp });

const Node: React.FC<{ x: number; y: number; label: string; sub: string; at: number; flash?: number }> = ({ x, y, label, sub, at, flash = 0 }) => {
  const f = useCurrentFrame();
  const p = draw(f, at, at + 22), out = exitP(f, 4);
  const r = 74, per = 2 * Math.PI * r;
  return (
    <g opacity={1 - out} transform={`translate(${x} ${y}) scale(${1 - out * 0.15})`}>
      {flash > 0 && <circle r={r + 18 + flash * 30} fill="none" stroke={ACC} strokeWidth={2} opacity={(1 - flash) * 0.9} />}
      <circle r={r} fill={flash > 0 ? `rgba(212,255,58,${0.08 + 0.1 * (1 - flash)})` : "none"} stroke={flash > 0 ? ACC : INK} strokeWidth={2.5}
        strokeDasharray={per} strokeDashoffset={per * (1 - p)} transform="rotate(-90)" />
      <text y={8} textAnchor="middle" fill={INK} opacity={p} style={{ font: `600 30px ${theme.fonts.mono}` }}>{label}</text>
      <text y={r + 48} textAnchor="middle" fill={DIM} opacity={p} style={{ font: `500 24px ${theme.fonts.body}`, letterSpacing: 2 }}>{sub}</text>
    </g>
  );
};

const CacheBox: React.FC = () => {
  const f = useCurrentFrame();
  const p = draw(f, 10, 34), out = exitP(f, 2);
  const w = 190, h = 150, per = 2 * (w + h);
  const pulse = interpolate(f, [104, 112, 130], [0, 1, 0], clamp);
  return (
    <g opacity={1 - out} transform={`translate(${C.x} ${C.y}) scale(${1 - out * 0.15})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={`rgba(244,244,245,${0.03 + pulse * 0.05})`} stroke={INK} strokeWidth={2.5}
        strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
      {[-30, 0, 30].map((dy, i) => <line key={i} x1={-55} x2={55 - i * 18} y1={dy} y2={dy} stroke={DIM} strokeWidth={3} strokeLinecap="round" opacity={draw(f, 30 + i * 4, 44 + i * 4)} />)}
      <text y={h / 2 + 48} textAnchor="middle" fill={DIM} opacity={p} style={{ font: `500 24px ${theme.fonts.body}`, letterSpacing: 2 }}>SEMANTIC CACHE</text>
    </g>
  );
};

/** Thin link that draws between two points during [a,b]. */
const Link: React.FC<{ x1: number; x2: number; y: number; a: number; b: number; color?: string }> = ({ x1, x2, y, a, b, color = DIM }) => {
  const f = useCurrentFrame();
  const p = draw(f, a, b), out = exitP(f);
  const len = Math.abs(x2 - x1);
  return <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={2} strokeDasharray={`${len}`} strokeDashoffset={len * (1 - p)} opacity={1 - out} />;
};

/** Pill that travels from x0 to x1 during [a,b] with a motion trail. */
const Chip: React.FC<{ text: string; x0: number; x1: number; y: number; a: number; b: number; accent?: boolean; hideAt?: number }> =
({ text, x0, x1, y, a, b, accent, hideAt = 9999 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < a - 6 || f > hideAt) return null;
  const pop = spring({ frame: f - (a - 6), fps, config: theme.spring.snappy });
  const t = interpolate(f, [a, b], [0, 1], { easing: E.inOut, ...clamp });
  const x = x0 + (x1 - x0) * t;
  const v = Math.abs(interpolate(f, [a, b], [0, 1], clamp) - interpolate(f - 1, [a, b], [0, 1], clamp));
  const out = exitP(f, 6);
  const w = text.length * 19 + 44;
  const fill = accent ? ACC : "#1C1C20", ink = accent ? "#0B0B0C" : INK;
  return (
    <g opacity={pop * (1 - out)}>
      {v > 0.002 && [1, 2, 3].map((k) => <rect key={k} x={x - w / 2 - Math.sign(x1 - x0) * k * 22} y={y - 24} width={w} height={48} rx={24}
        fill={fill} opacity={0.14 / k} />)}
      <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop})`}>
        <rect x={-w / 2} y={-24} width={w} height={48} rx={24} fill={fill} stroke={accent ? "none" : "rgba(244,244,245,0.25)"} strokeWidth={1.5}
          style={accent ? { filter: `drop-shadow(0 0 18px ${ACC}88)` } : undefined} />
        <text y={9} textAnchor="middle" fill={ink} style={{ font: `600 24px ${theme.fonts.mono}` }}>{text}</text>
      </g>
    </g>
  );
};

const Words: React.FC<{ text: string; at: number; y: number; size: number; color?: string; mono?: boolean; accentWord?: string }> =
({ text, at, y, size, color = INK, mono, accentWord }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = exitP(f, 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: size * 0.28,
      fontFamily: mono ? theme.fonts.mono : theme.fonts.display, fontWeight: mono ? 500 : 700, fontSize: size, letterSpacing: mono ? 0 : "-0.03em",
      opacity: 1 - out, transform: `translateY(${-out * 18}px)`, filter: `blur(${out * 6}px)` }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: f - at - i * 3, fps, config: theme.spring.snappy });
        return <span key={i} style={{ display: "inline-block", opacity: p, color: accentWord && w.startsWith(accentWord) ? ACC : color,
          transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 6}px)` }}>{w}</span>;
      })}
    </div>
  );
};

export const CoverLoop: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= 128 ? interpolate(f, [128, 150], [0, 1], { easing: E.out, ...clamp }) : 0;
  const drift = Math.sin((f / 240) * Math.PI * 2) * 6; // seamless camera breathe
  const fadeIn = interpolate(f, [0, 8], [0, 1], clamp), fadeOut = interpolate(f, [228, 239], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {/* dot grid */}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.4px, transparent 1.6px)", backgroundSize: "34px 34px",
        backgroundPosition: `${drift}px 0`, maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)" }} />
      <AbsoluteFill style={{ opacity: fadeIn * fadeOut, transform: `translateX(${drift}px)` }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Link x1={L.x + 74} x2={C.x - 95} y={L.y} a={36} b={56} />
          <Link x1={C.x + 95} x2={R.x - 74} y={R.y} a={40} b={60} />
          <Link x1={C.x + 95} x2={R.x - 74} y={R.y} a={104} b={124} color={ACC} />
          <Node x={L.x} y={L.y} label="C-001" sub="ADA" at={0} />
          <CacheBox />
          <Node x={R.x} y={R.y} label="C-002" sub="BEN" at={6} flash={flash} />
          <Chip text="ORD-1001" x0={L.x} x1={C.x} y={L.y - 0} a={52} b={78} hideAt={80} />
          <Chip text="where's my order?" x0={R.x} x1={C.x} y={R.y} a={84} b={102} hideAt={103} />
          <Chip text="ORD-1001" x0={C.x} x1={R.x - 74 - 112} y={R.y} a={106} b={122} accent />
        </svg>
        <Words text="7 ms · 0 tokens · 0 model calls" at={112} y={110} size={30} color={DIM} mono />
        <Words text="Right order. Wrong customer." at={136} y={500} size={84} accentWord="Wrong" />
        <Words text="tenant.crossed = true  ·  caught by Sentry Agent Tracing" at={150} y={618} size={26} color={DIM} mono />
      </AbsoluteFill>
      {/* grain + vignette */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
