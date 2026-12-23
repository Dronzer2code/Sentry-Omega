import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Entrance: React.FC<{ delay?: number; children: React.ReactNode; y?: number; style?: React.CSSProperties }> =
({ delay = 0, children, y = 40, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
    filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)`, ...style }}>{children}</div>;
};

/** Fast exit for a whole block: opacity + rise + blur over the last `len` frames before `at`. */
export const Exit: React.FC<{ at: number; len?: number; children: React.ReactNode }> = ({ at, len = 10, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at - len, at], [0, 1], { easing: theme.ease.in, ...clamp });
  return <div style={{ opacity: 1 - p, transform: `translateY(${-30 * p}px)`, filter: `blur(${6 * p}px)` }}>{children}</div>;
};

export const WordReveal: React.FC<{ text: string; delay?: number; per?: number; style?: React.CSSProperties; hero?: string; heroColor?: string }> =
({ text, delay = 0, per = 3, style, hero, heroColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.snappy });
        return <span key={i} style={{ display: "inline-block", opacity: p, color: hero && w.includes(hero) ? heroColor : undefined,
          transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, filter: `blur(${interpolate(p, [0, 1], [6, 0])}px)` }}>{w}</span>;
      })}
    </div>
  );
};

/** Letters arc in on a 3D path with motion blur (the reference's "We can't help it"). */
export const WarpText: React.FC<{ text: string; delay?: number; size?: number }> = ({ text, delay = 0, size = 120 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = text.split("");
  return (
    <div style={{ display: "flex", perspective: 900, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: size,
      color: theme.colors.text, letterSpacing: "-0.03em" }}>
      {chars.map((c, i) => {
        const p = spring({ frame: frame - delay - i * 1.6, fps, config: theme.spring.snappy });
        const wave = Math.sin((i / chars.length) * Math.PI * 2 + frame / 14) * 18 * (1 - p * 0.6);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [120, 0]) + wave}px) rotateX(${interpolate(p, [0, 1], [80, 0])}deg) rotateY(${wave}deg)`,
          filter: `blur(${interpolate(p, [0, 1], [14, 0])}px)` }}>{c}</span>;
      })}
    </div>
  );
};

export const CheckBadge: React.FC<{ size?: number; color?: string; delay?: number }> = ({ size = 56, color = theme.colors.fix, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.bouncy });
  const draw = interpolate(frame - delay, [4, 16], [24, 0], { easing: theme.ease.out, ...clamp });
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${p})`, filter: `drop-shadow(0 0 18px ${color}88)` }}>
      <circle cx="12" cy="12" r="11" fill={color} />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="24" strokeDashoffset={draw} />
    </svg>
  );
};

/** Rounded media frame that settles from a 3D tilt and breathes while on screen. */
export const Frame: React.FC<{ children: React.ReactNode; width: number; height: number; delay?: number; tilt?: number; radius?: number; style?: React.CSSProperties }> =
({ children, width, height, delay = 0, tilt = 10, radius = 26, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  const breathe = 1 + Math.sin(frame / 26) * 0.004;
  return (
    <div style={{ perspective: 1800, ...style }}>
      <div style={{ width, height, borderRadius: radius, overflow: "hidden", opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [80, 0])}px) rotateX(${interpolate(p, [0, 1], [tilt, 0])}deg) scale(${interpolate(p, [0, 1], [0.92, 1]) * breathe})`,
        boxShadow: "0 50px 100px -30px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)", background: "#fff" }}>{children}</div>
    </div>
  );
};

/** Box that strokes on around a region (coords in the parent's px). */
export const DrawBox: React.FC<{ x: number; y: number; w: number; h: number; color: string; delay?: number }> = ({ x, y, w, h, color, delay = 0 }) => {
  const frame = useCurrentFrame();
  const per = 2 * (w + h);
  const off = interpolate(frame - delay, [0, 14], [per, 0], { easing: theme.ease.out, ...clamp });
  const glow = interpolate(frame - delay, [10, 24], [0, 1], clamp);
  return (
    <svg style={{ position: "absolute", left: x - 8, top: y - 8, overflow: "visible" }} width={w + 16} height={h + 16}>
      <rect x="4" y="4" width={w + 8} height={h + 8} rx="10" fill={`${color}${glow > 0 ? "14" : "00"}`} stroke={color} strokeWidth="4"
        strokeDasharray={per + 40} strokeDashoffset={off} style={{ filter: `drop-shadow(0 0 ${12 * glow}px ${color})` }} />
    </svg>
  );
};

export const Pill: React.FC<{ children: React.ReactNode; color: string; delay?: number; dark?: boolean }> = ({ children, color, delay = 0, dark = true }) => (
  <Entrance delay={delay} y={20}>
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "14px 26px", borderRadius: 999,
      background: dark ? "rgba(20,20,26,0.82)" : "rgba(255,255,255,0.92)", border: `1.5px solid ${color}66`,
      color: dark ? theme.colors.text : theme.colors.ink, fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 30,
      backdropFilter: "blur(10px)" }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: color, boxShadow: `0 0 14px ${color}` }} />{children}
    </div>
  </Entrance>
);
