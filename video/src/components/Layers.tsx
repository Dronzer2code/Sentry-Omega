import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC<{ light?: boolean; tint?: string }> = ({ light, tint = theme.colors.sentry }) => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 50, d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: light ? theme.colors.paper : theme.colors.bg }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", top: -500, left: -300 + d1,
        filter: "blur(60px)", background: `radial-gradient(circle, ${tint}${light ? "22" : "2a"}, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", bottom: -450, right: -250 - d2,
        filter: "blur(70px)", background: `radial-gradient(circle, ${tint}${light ? "18" : "1c"}, transparent 65%)` }} />
    </AbsoluteFill>
  );
};

export const Grade: React.FC<{ tint?: string; amount?: number }> = ({ tint = theme.colors.sentry, amount = 0.12 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: tint, mixBlendMode: "soft-light", opacity: amount }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 28%, transparent 70%, rgba(0,0,0,0.28))" }} />
  </AbsoluteFill>
);

export const Grain: React.FC<{ dark?: boolean }> = ({ dark = true }) => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px",
    backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: dark ? 0.07 : 0.05,
    mixBlendMode: dark ? "overlay" : "multiply" }} />;
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.35 }) => (
  <AbsoluteFill style={{ pointerEvents: "none",
    background: `radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,${strength}) 100%)` }} />
);

/** Full-bleed stock clip with a slow push (Ken Burns for video). */
export const StockShot: React.FC<{ src: string; from?: number; zoomTo?: number; dir?: 1 | -1; filter?: string }> =
({ src, from = 0.5, zoomTo = 1.12, dir = 1, filter }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames], [0, 1], { easing: theme.ease.inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = dir === 1 ? 1 + (zoomTo - 1) * p : zoomTo - (zoomTo - 1) * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translateX(${-20 * p}px)`, filter }} />
    </AbsoluteFill>
  );
};

/** Still with Ken Burns. */
export const KenBurns: React.FC<{ src: string; zoomTo?: number }> = ({ src, zoomTo = 1.1 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [1, zoomTo], { easing: theme.ease.inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />;
};
