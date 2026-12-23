// Extra kit for ScenesA (Wrong / Incidents / Build / Chats). Vector UI pieces + SVG filters.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * SVG filter defs. `#${id}-mb` = horizontal motion blur, `#${id}-rgb` = RGB split + horizontal slice
 * displacement (glitch). Mount once inside the scene; reference with filter: url(#id-...).
 */
export const FilterDefs: React.FC<{ id: string; blurX?: number; split?: number; slice?: number; seed?: number }> =
({ id, blurX = 0, split = 0, slice = 0, seed = 1 }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id={`${id}-mb`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation={`${blurX} 0`} />
      </filter>
      <filter id={`${id}-rgb`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.00001 0.035" numOctaves={1} seed={seed} result="noise" />
        <feComponentTransfer in="noise" result="bands">
          <feFuncR type="discrete" tableValues="0.5 0.15 0.5 0.5 0.85 0.5 0.3 0.5 0.95 0.5 0.5 0.05" />
          <feFuncG type="discrete" tableValues="0.5" />
        </feComponentTransfer>
        <feDisplacementMap in="SourceGraphic" in2="bands" scale={slice} xChannelSelector="R" yChannelSelector="G" result="disp" />
        <feColorMatrix in="disp" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={split} result="r2" />
        <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset in="b" dx={-split} result="b2" />
        <feBlend in="r2" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b2" mode="screen" />
      </filter>
    </defs>
  </svg>
);

const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E")`;

/** Heavy sensor noise for night-vision / CCTV. */
export const SensorNoise: React.FC<{ opacity?: number }> = ({ opacity = 0.22 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: NOISE, backgroundSize: "260px",
    backgroundPosition: `${(f * 97) % 260}px ${(f * 61) % 260}px`, opacity, mixBlendMode: "overlay" }} />;
};

/** CRT/CCTV scanlines + a slow rolling bright band. */
export const Scanlines: React.FC<{ opacity?: number }> = ({ opacity = 0.35 }) => {
  const f = useCurrentFrame();
  const bandY = ((f * 9) % 1400) - 200;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ opacity, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0 1px, transparent 1px 4px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: bandY, height: 160, mixBlendMode: "screen",
        background: "linear-gradient(180deg, transparent, rgba(190,255,190,0.07), transparent)" }} />
    </AbsoluteFill>
  );
};

/** Paper fibre texture (multiply) for physical artifacts. */
export const PaperGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.18 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: NOISE, backgroundSize: "200px",
    opacity, mixBlendMode: "multiply", borderRadius: "inherit" }} />
);

/** Speech bubble with tail (reference: falling bubble pile). */
export const SpeechBubble: React.FC<{ text: string; size?: number; flip?: boolean; style?: React.CSSProperties }> =
({ text, size = 24, flip, style }) => (
  <div style={{ position: "relative", display: "inline-block", ...style }}>
    <div style={{ background: "#fff", borderRadius: size * 1.1, padding: `${size * 0.5}px ${size * 0.8}px`, whiteSpace: "nowrap",
      fontFamily: theme.fonts.body, fontWeight: 600, fontSize: size, color: "#2B2D3A", letterSpacing: "-0.01em",
      boxShadow: "0 10px 22px -8px rgba(15,23,80,0.45), inset 0 -2px 0 rgba(0,0,0,0.06)" }}>{text}</div>
    <svg width={size * 1.1} height={size * 0.9} viewBox="0 0 22 18" style={{ position: "absolute", bottom: -size * 0.55,
      [flip ? "right" : "left"]: size * 0.6, transform: flip ? "scaleX(-1)" : undefined } as React.CSSProperties}>
      <path d="M2 0 C4 8 2 14 0 18 C8 16 14 10 18 0 Z" fill="#fff" />
    </svg>
  </div>
);

/** Three bouncing dots (typing indicator). */
export const TypingDots: React.FC<{ size?: number; color?: string }> = ({ size = 14, color = "#8E8C94" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: size * 0.7, alignItems: "center", height: size * 2 }}>
      {[0, 1, 2].map((i) => {
        const b = Math.max(0, Math.sin(f / 3.2 - i * 0.9));
        return <span key={i} style={{ width: size, height: size, borderRadius: size, background: color,
          opacity: 0.45 + b * 0.55, transform: `translateY(${-b * size * 0.55}px)` }} />;
      })}
    </div>
  );
};

export const Bolt: React.FC<{ size?: number; color?: string }> = ({ size = 22, color = "#111" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M13.5 2L4 14h7l-1.5 8L19 10h-7l1.5-8z" fill={color} /></svg>
);

export const Bell: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 3a6 6 0 0 0-6 6v3.6L4.4 15.4A1 1 0 0 0 5.3 17h13.4a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6z" fill={color} />
    <path d="M9.5 18.5a2.5 2.5 0 0 0 5 0z" fill={color} />
  </svg>
);

export const Shield: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z" fill={color} /></svg>
);

/** Package/box glyph for the shipping notification icon. */
export const BoxGlyph: React.FC<{ size?: number; color?: string }> = ({ size = 30, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
    <path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5L12 12l9-4.5M12 12v9" /><path d="M7.5 5.2l9 4.5" />
  </svg>
);

/** Blinking text caret. */
export const Caret: React.FC<{ h: number; color?: string }> = ({ h, color = "#0A84FF" }) => {
  const f = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 3, height: h, marginLeft: 3, background: color, borderRadius: 2,
    verticalAlign: "middle", opacity: Math.floor(f / 9) % 2 === 0 ? 1 : 0.1 }} />;
};

/** Eased counter value. */
export const useCount = (from: number, to: number, start: number, dur: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [from, to], { easing: theme.ease.out, ...clamp });
};

/**
 * Same idea as Kit's Camera, but the plane never flex-shrinks (planes larger than the frame keep
 * their size, so plane coordinates stay exact) and focus is given in plane coordinates.
 */
export const Camera3D: React.FC<{
  children: React.ReactNode; w: number; h: number; fx: number; fy: number; scale?: number;
  rx?: number; ry?: number; rz?: number; z?: number; perspective?: number; style?: React.CSSProperties;
}> = ({ children, w, h, fx, fy, scale = 1, rx = 0, ry = 0, rz = 0, z = 0, perspective = 1600, style }) => (
  <AbsoluteFill style={{ overflow: "hidden", perspective, perspectiveOrigin: "50% 50%", ...style }}>
    <div style={{ position: "absolute", left: 960 - fx, top: 540 - fy, width: w, height: h, transformStyle: "preserve-3d",
      transformOrigin: `${fx}px ${fy}px`,
      transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})` }}>
      {children}
    </div>
  </AbsoluteFill>
);

/** iOS-like keyboard; the key for the character being typed pops. `typed` = text typed so far. */
export const Keyboard: React.FC<{ w: number; typed: string; suggestions: string[]; keyFrame: number }> = ({ w, typed, suggestions, keyFrame }) => {
  const last = typed.slice(-1).toLowerCase();
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const kw = (w - 40 - 9 * 10) / 10;
  const press = Math.max(0, 1 - keyFrame / 2);
  return (
    <div style={{ width: w, padding: "14px 20px 26px", borderRadius: 40, background: "#D5D3D9", fontFamily: theme.fonts.body,
      boxShadow: "0 40px 80px -30px rgba(30,25,20,0.35)" }}>
      <div style={{ display: "flex", justifyContent: "space-around", padding: "6px 0 16px", fontSize: 30, color: "#3a3940" }}>
        {suggestions.map((sg, i) => <span key={i} style={{ fontWeight: i === 1 ? 600 : 400 }}>{sg}</span>)}
      </div>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: ri ? 14 : 0 }}>
          {r.split("").map((ch) => {
            const on = ch === last ? press : 0;
            return <div key={ch} style={{ width: kw, height: 72, borderRadius: 12, background: on ? "#fff" : "#FBFBFC", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: 34, color: "#111", boxShadow: "0 2px 0 rgba(0,0,0,0.25)",
              transform: `translateY(${-on * 18}px) scale(${1 + on * 0.35})`, zIndex: on ? 2 : 1 }}>{ch}</div>;
          })}
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
        <div style={{ width: w * 0.5, height: 72, borderRadius: 12, background: last === " " ? "#fff" : "#FBFBFC", boxShadow: "0 2px 0 rgba(0,0,0,0.25)" }} />
      </div>
    </div>
  );
};
