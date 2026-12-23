// Shared cinematic kit for the rebuilt film (reference: Bondhu launch film).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = theme.ease;

/** Keyframed value helper: kf(frame, [[f0,v0],[f1,v1],...]) with easeInOut between keys. */
export const kf = (frame: number, keys: [number, number][], easing = theme.ease.inOut) =>
  interpolate(frame, keys.map((k) => k[0]), keys.map((k) => k[1]), { easing, ...clamp });

/**
 * Virtual camera over a flat "UI plane": perspective, rotation and dolly, with depth-of-field
 * (blurred top/bottom bands like a macro lens). Children are laid out on a W×H plane.
 */
export const Camera: React.FC<{
  children: React.ReactNode; w?: number; h?: number;
  rx?: number; ry?: number; rz?: number; x?: number; y?: number; z?: number; scale?: number;
  dof?: number; perspective?: number; bg?: string;
}> = ({ children, w = 1920, h = 1080, rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0, scale = 1, dof = 0, perspective = 1600, bg }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", perspective, perspectiveOrigin: "50% 50%" }}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: w, height: h, position: "relative", transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})` }}>
        {children}
      </div>
    </AbsoluteFill>
    {dof > 0 && <DepthOfField amount={dof} />}
  </AbsoluteFill>
);

/** Macro-lens blur bands at top and bottom (and soft sides). */
export const DepthOfField: React.FC<{ amount?: number }> = ({ amount = 10 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backdropFilter: `blur(${amount}px)`, WebkitMaskImage: "linear-gradient(180deg, #000 0%, transparent 28%, transparent 68%, #000 100%)",
      maskImage: "linear-gradient(180deg, #000 0%, transparent 28%, transparent 68%, #000 100%)" }} />
    <AbsoluteFill style={{ backdropFilter: `blur(${amount * 0.6}px)`, WebkitMaskImage: "linear-gradient(90deg, #000 0%, transparent 18%, transparent 82%, #000 100%)",
      maskImage: "linear-gradient(90deg, #000 0%, transparent 18%, transparent 82%, #000 100%)" }} />
  </AbsoluteFill>
);

/** Screen moiré / paper texture overlay seen on the reference's close-ups of screens. */
export const ScreenTexture: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "multiply",
    backgroundImage: `repeating-linear-gradient(${118 + Math.sin(frame / 50) * 3}deg, rgba(0,0,0,0.6) 0 2px, transparent 2px 9px)` }} />;
};

/** Lime-yellow highlighter that sweeps behind text (reference: "3:12 AM", "Maa"). */
export const Highlight: React.FC<{ children: React.ReactNode; delay?: number; color?: string; dur?: number }> =
({ children, delay = 0, color = "#E4F15A", dur = 8 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, dur], [0, 1], { easing: theme.ease.out, ...clamp });
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ position: "absolute", left: -4, right: -4, top: "8%", bottom: "4%", background: color, borderRadius: 4,
        transformOrigin: "0 50%", transform: `scaleX(${p})`, zIndex: 0 }} />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Spring helper returning 0→1 for a delay. */
export const useSpring = (delay = 0, config: Record<string, number> = theme.spring.smooth) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

/** macOS-like window chrome with traffic lights (reference 1:04 app window). */
export const AppWindow: React.FC<{ w: number; h: number; children: React.ReactNode; title?: string; style?: React.CSSProperties }> =
({ w, h, children, title, style }) => (
  <div style={{ width: w, height: h, borderRadius: 26, background: "#F7F5F0", overflow: "hidden", position: "relative",
    boxShadow: "0 60px 120px -40px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.06)", ...style }}>
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: "2px dashed rgba(0,0,0,0.12)" }}>
      {["#F2545B", "#F6C344", "#34C759"].map((c) => <span key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
      {title && <span style={{ marginLeft: 18, fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 22, color: "#55545c" }}>{title}</span>}
    </div>
    <div style={{ position: "absolute", inset: "64px 0 0 0" }}>{children}</div>
  </div>
);

/** Pixel ring of squares (reference 1:12–1:22) — breathing, multi-tone. */
export const PixelRing: React.FC<{ color?: string; rx?: number; ry?: number; count?: number; size?: number; alt?: string[] }> =
({ color = theme.colors.fix, rx = 620, ry = 430, count = 420, size = 16, alt = ["#9BE3B4", "#C8F0D5", "#5BD08A"] }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const ring = i % 6; const a = (i / count) * Math.PI * 2 * 6 / 6 + ring * 0.13 + frame / 400;
        const rr = 1 + ring * 0.055 + Math.sin(i * 2.3 + frame / 18) * 0.012;
        const on = ((i * 7919) % 13) / 13;
        const c = on > 0.55 ? color : alt[i % alt.length];
        return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * rx * rr - size / 2, top: 540 + Math.sin(a) * ry * rr - size / 2,
          width: size, height: size, background: c, opacity: 0.35 + on * 0.6 }} />;
      })}
    </AbsoluteFill>
  );
};

/** Red app-badge counter (reference 0:34–0:38: 7 → 99). */
export const Badge: React.FC<{ value: number; size?: number; color?: string }> = ({ value, size = 64, color = "#FF3B30" }) => (
  <div style={{ minWidth: size, height: size, padding: `0 ${size * 0.28}px`, borderRadius: size, background: color, color: "#fff",
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.fonts.body, fontWeight: 700,
    fontSize: size * 0.56, fontVariantNumeric: "tabular-nums", boxShadow: `0 0 0 ${size * 0.08}px #000` }}>{value}</div>
);
