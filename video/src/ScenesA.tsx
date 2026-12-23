// Rebuilt scenes 3–6 (Wrong, Incidents, Build, Chats) — motion-graphics first, vector UI, virtual camera.
import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, s } from "./theme";
import { Badge, Camera, DepthOfField, ScreenTexture, kf } from "./components/Kit";
import { BgMesh, Grade, Grain, Vignette } from "./components/Layers";
import {
  Bell, BoxGlyph, Bolt, Camera3D, Caret, FilterDefs, Keyboard, PaperGrain, Scanlines, SensorNoise, Shield, SpeechBubble, TypingDots, clamp, lerp, useCount,
} from "./components/KitA";

const C = theme.colors;
const E = theme.ease;
const F = theme.fonts;

/* ───────────────────────────── 1 · WRONG — CCTV night vision ───────────────────────────── */

const pad2 = (n: number) => String(n).padStart(2, "0");

export const Wrong: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const gStart = s(2.2), gLen = 7;
  const gi = frame - gStart;
  const glitch = gi >= 0 && gi < gLen;
  const rnd = (k: number) => random(`wrong-${frame}-${k}`);

  // camera: CRT power-on, slow push, handheld drift; CRT power-off on exit
  const on = interpolate(frame, [0, 6], [0, 1], { easing: E.out, ...clamp });
  const off = interpolate(frame, [D - 7, D - 1], [0, 1], { easing: E.in, ...clamp });
  const push = interpolate(frame, [0, D], [0.9, 0.99], { easing: E.inOut, ...clamp });
  const hx = Math.sin(frame / 23) * 7 + Math.sin(frame / 6.7) * 1.6 + (glitch ? (rnd(1) - 0.5) * 40 : 0);
  const hy = Math.cos(frame / 29) * 5 + Math.sin(frame / 8.9) * 1.3 + (glitch ? (rnd(2) - 0.5) * 14 : 0);
  const hr = Math.sin(frame / 41) * 0.3;
  const scaleY = Math.max(0.006, on * (1 - off));
  const scaleX = 1 - off * 0.15;

  const secs = 7 + Math.floor(frame / fps);
  const stamp = `TUE 02:${pad2(14 + Math.floor(secs / 60))}:${pad2(secs % 60)} AM`;
  const rec = Math.floor(frame / 15) % 2 === 0;

  // notification card (lands right after the glitch)
  const np = spring({ frame: frame - (gStart + gLen), fps, config: theme.spring.snappy });
  const glow = 0.5 + Math.sin(frame / 6) * 0.5;

  const W = 1600, H = 900;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilterDefs id="wrong" split={glitch ? 10 + rnd(3) * 14 : 0} slice={glitch ? 36 + rnd(4) * 60 : 0} seed={Math.floor(frame)} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: W, height: H, position: "relative", overflow: "hidden", background: "#050805",
          transform: `translate(${hx}px, ${hy - 20}px) rotate(${hr}deg) scale(${push}) scaleX(${scaleX}) scaleY(${scaleY})`,
          filter: glitch ? "url(#wrong-rgb)" : `brightness(${1 + (1 - on) * 3 + off * 3})`,
          boxShadow: "0 0 0 2px rgba(150,190,150,0.08), 0 40px 120px rgba(0,0,0,0.8)" }}>
          {/* footage, graded to night vision */}
          <OffthreadVideo src={staticFile("stock/night_phone.mp4")} startFrom={s(1.2)} muted
            style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
              transform: `scale(${1.06 + frame / D * 0.05})`,
              filter: "grayscale(1) contrast(1.35) brightness(1.55)" }} />
          <AbsoluteFill style={{ background: "#9CF7A6", mixBlendMode: "multiply", opacity: 0.55 }} />
          <AbsoluteFill style={{ background: "#0E2412", mixBlendMode: "screen", opacity: 0.7 }} />
          <SensorNoise opacity={0.5} />
          <Scanlines opacity={0.4} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />

          {/* notification on the phone */}
          <div style={{ position: "absolute", left: 470, top: 560, width: 360, height: 300, borderRadius: "50%", opacity: np * (0.55 + glow * 0.15),
            background: "radial-gradient(ellipse, rgba(220,255,220,0.55), transparent 65%)", mixBlendMode: "screen", filter: "blur(10px)" }} />
          <div style={{ position: "absolute", left: 150, top: 300, width: 540, opacity: np,
            transform: `translateY(${interpolate(np, [0, 1], [-46, 0])}px) scale(${interpolate(np, [0, 1], [0.92, 1])})`,
            filter: `blur(${interpolate(np, [0, 1], [8, 0])}px)` }}>
            <div style={{ position: "relative", display: "flex", gap: 18, alignItems: "flex-start", padding: "20px 22px", borderRadius: 26,
              background: "rgba(232,240,232,0.86)", backdropFilter: "blur(14px)",
              boxShadow: `0 0 ${40 + glow * 30}px rgba(200,255,200,${0.25 + glow * 0.15}), 0 20px 40px rgba(0,0,0,0.5)` }}>
              <div style={{ width: 58, height: 58, borderRadius: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                background: "linear-gradient(160deg, #3D3D46, #16161B)" }}><BoxGlyph size={32} color="#fff" /></div>
              <div style={{ fontFamily: F.body, color: "#16181a", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 600, color: "#4b5150", letterSpacing: "0.04em" }}>
                  <span>OMEGA SUPPORT</span><span style={{ letterSpacing: 0, fontWeight: 500 }}>now</span>
                </div>
                <div style={{ fontSize: 25, fontWeight: 700, marginTop: 4, letterSpacing: "-0.01em" }}>Your order ORD-1001 has shipped</div>
                <div style={{ fontSize: 21, fontWeight: 500, marginTop: 2, color: "#3a3f3e" }}>Arriving Thursday. Tap to track.</div>
              </div>
            </div>
          </div>

          {/* HUD burned in */}
          <div style={{ position: "absolute", left: 54, top: 42, display: "flex", alignItems: "center", gap: 16, fontFamily: F.mono, fontSize: 30,
            color: "#E6F4E2", letterSpacing: "0.08em", textShadow: "0 0 6px rgba(200,255,200,0.6)" }}>
            <span style={{ width: 18, height: 18, borderRadius: 9, background: C.leak, opacity: rec ? 1 : 0.15, boxShadow: rec ? `0 0 12px ${C.leak}` : "none" }} />
            <span>REC</span><span style={{ marginLeft: 18 }}>CAM 02 · BEDROOM</span>
          </div>
          <div style={{ position: "absolute", right: 54, top: 42, fontFamily: F.mono, fontSize: 30, color: "#E6F4E2", letterSpacing: "0.08em",
            textShadow: "0 0 6px rgba(200,255,200,0.6)", fontVariantNumeric: "tabular-nums" }}>{stamp}</div>
          <div style={{ position: "absolute", left: 54, bottom: 40, fontFamily: F.mono, fontSize: 22, color: "rgba(230,244,226,0.75)", letterSpacing: "0.12em" }}>
            IR ON · 1080p · {pad2(Math.floor(frame % fps))}f
          </div>
          {/* corner brackets */}
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy], i) => (
            <div key={i} style={{ position: "absolute", width: 46, height: 46, left: cx ? undefined : 24, right: cx ? 24 : undefined,
              top: cy ? undefined : 100, bottom: cy ? 84 : undefined,
              borderColor: "rgba(230,244,226,0.6)", borderStyle: "solid", borderWidth: 0,
              [cx ? "borderRightWidth" : "borderLeftWidth"]: 3, [cy ? "borderBottomWidth" : "borderTopWidth"]: 3 } as React.CSSProperties} />
          ))}
          {glitch && <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${rnd(5) * 70}%, rgba(255,77,87,0.35) ${rnd(5) * 70 + 2}%, transparent ${rnd(5) * 70 + 9}%)` }} />}
        </div>
      </AbsoluteFill>
      <Grain /><Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ───────────────────────────── 2 · INCIDENTS — history collage ───────────────────────────── */

const Newspaper: React.FC = () => (
  <div style={{ width: 570, padding: "26px 30px 30px", background: "#EEE7D7", color: "#1d1b17", position: "relative",
    boxShadow: "0 30px 60px -12px rgba(0,0,0,0.85)", clipPath: "polygon(0 2%, 4% 0, 30% 1%, 62% 0, 100% 1.5%, 99% 40%, 100% 98%, 70% 100%, 35% 99%, 2% 100%, 0 60%)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontWeight: 700, fontSize: 15, letterSpacing: "0.16em",
      borderBottom: "3px double #1d1b17", paddingBottom: 8 }}><span>MARCH 2023</span><span>TECHNOLOGY</span></div>
    <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: 46, lineHeight: 1.04, marginTop: 14, letterSpacing: "-0.01em" }}>
      Chatbot bug exposed users' chat titles</div>
    <div style={{ display: "flex", gap: 18, marginTop: 18 }}>
      {[0, 1].map((c) => (
        <div key={c} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 9 }}>
          {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ height: 8, borderRadius: 2, background: "#8c8577",
            width: `${[96, 88, 100, 74, 92, 60][(i + c * 3) % 6]}%`, opacity: 0.55 }} />)}
        </div>
      ))}
    </div>
    <PaperGrain opacity={0.28} />
  </div>
);

const Advisory: React.FC = () => (
  <div style={{ width: 540, borderRadius: 16, background: "#0D1015", border: "1px solid #262c37", overflow: "hidden",
    boxShadow: "0 30px 70px -12px rgba(0,0,0,0.9)", fontFamily: F.mono, color: "#E7EAF0" }}>
    <div style={{ display: "flex", gap: 9, padding: "14px 18px", background: "#151a22", borderBottom: "1px solid #262c37" }}>
      {["#3a4150", "#3a4150", "#3a4150"].map((c, i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
      <span style={{ marginLeft: 12, fontSize: 16, color: "#7c8596" }}>advisory.txt</span>
    </div>
    <div style={{ padding: "24px 28px 28px" }}>
      <div style={{ fontSize: 17, color: "#7c8596" }}>$ cat advisory</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
        <span style={{ fontSize: 36, fontWeight: 500 }}>CVE-2026-89032</span>
        <span style={{ fontFamily: F.body, fontWeight: 800, fontSize: 18, letterSpacing: "0.08em", color: "#1a1203", background: "#F5A524",
          padding: "6px 14px", borderRadius: 8 }}>HIGH</span>
      </div>
      <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 30, marginTop: 10 }}>LiteLLM</div>
      <div style={{ fontSize: 19, color: "#9aa3b2", marginTop: 6 }}>tenant isolation bypass · semantic cache</div>
    </div>
  </div>
);

const Bulletin: React.FC = () => (
  <div style={{ width: 500, borderRadius: 6, background: "#F7F8FA", overflow: "hidden", boxShadow: "0 30px 60px -12px rgba(0,0,0,0.85)", fontFamily: F.body }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 22px", background: "#2E3A4F", color: "#fff",
      fontWeight: 700, fontSize: 16, letterSpacing: "0.16em" }}><Shield size={22} color="#fff" />SECURITY BULLETIN</div>
    <div style={{ padding: "20px 24px 24px", color: "#1a1f29" }}>
      <div style={{ fontFamily: F.mono, fontSize: 30 }}>CVE-2026-59308</div>
      <div style={{ fontWeight: 700, fontSize: 28, marginTop: 6 }}>Spring AI</div>
      <div style={{ fontSize: 20, color: "#5a6474", marginTop: 4 }}>semantic cache isolation</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
        {[100, 84, 66].map((w, i) => <div key={i} style={{ height: 7, width: `${w}%`, borderRadius: 4, background: "#cdd3dc" }} />)}
      </div>
    </div>
  </div>
);

const BlogCard: React.FC = () => (
  <div style={{ width: 520, borderRadius: 12, background: "#fff", border: "2px solid #111", boxShadow: "6px 6px 0 #111, 0 30px 60px -12px rgba(0,0,0,0.8)",
    padding: "22px 26px 24px", fontFamily: F.body, color: "#111" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 38, height: 38, borderRadius: 19, background: "linear-gradient(140deg,#8B5CF6,#22D3EE)" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ width: 120, height: 9, borderRadius: 4, background: "#c9c9cf" }} />
        <span style={{ width: 80, height: 7, borderRadius: 4, background: "#e0e0e4" }} />
      </div>
    </div>
    <div style={{ fontWeight: 800, fontSize: 33, lineHeight: 1.12, marginTop: 16, letterSpacing: "-0.02em" }}>KV-cache leak: other users' prompts — rebuilt</div>
    <div style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 18, color: "#5f5f6a" }}><span>#llm</span><span>#security</span><span>#cache</span>
      <span style={{ marginLeft: "auto" }}>6 min read</span></div>
  </div>
);

const Sticky: React.FC = () => (
  <div style={{ width: 290, height: 260, padding: "34px 28px", background: "linear-gradient(170deg, #FFF18A, #F7DD4F)",
    boxShadow: "0 24px 40px -10px rgba(0,0,0,0.75)", position: "relative", fontFamily: F.body, fontStyle: "italic", fontWeight: 600,
    fontSize: 36, lineHeight: 1.18, color: "#3b3315", transform: "skewX(-2deg)" }}>
    <div style={{ position: "absolute", top: -14, left: 100, width: 90, height: 30, background: "rgba(255,255,255,0.45)", transform: "rotate(-4deg)" }} />
    cache key =<br />question only?
    <svg width={230} height={30} style={{ position: "absolute", left: 24, bottom: 52 }} viewBox="0 0 230 30">
      <path d="M4 18 C 60 8, 120 26, 226 10" stroke="#2C4BB8" strokeWidth={4} fill="none" strokeLinecap="round" />
    </svg>
    <PaperGrain opacity={0.2} />
  </div>
);

type Art = { el: React.ReactNode; x: number; y: number; r: number; z: number; at: number; from: [number, number]; count?: number };
const ARTS: Art[] = [
  { el: <Newspaper />, x: 410, y: 260, r: -6, z: 40, at: 0.5, from: [-700, -300], count: 1 },
  { el: <BlogCard />, x: 1440, y: 755, r: -4, z: 10, at: 1.9, from: [700, 400], count: 2 },
  { el: <Advisory />, x: 1430, y: 265, r: 5, z: 60, at: 3.9, from: [700, -380], count: 3 },
  { el: <Bulletin />, x: 470, y: 755, r: 4, z: 20, at: 5.3, from: [-700, 400], count: 4 },
  { el: <Sticky />, x: 960, y: 770, r: 7, z: 80, at: 6.7, from: [0, 600] },
];

const SwapLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const swap = s(7.9);
  const base: React.CSSProperties = { fontFamily: F.display, fontWeight: 700, fontSize: 66, color: "#fff", letterSpacing: "-0.03em", whiteSpace: "nowrap" };
  const word = (w: string, i: number, delay: number, outAt?: number) => {
    const p = spring({ frame: frame - delay - i * 4, fps, config: theme.spring.snappy });
    const o = outAt === undefined ? 0 : interpolate(frame, [outAt + i * 2, outAt + i * 2 + 7], [0, 1], { easing: E.in, ...clamp });
    return <span key={w + i} style={{ display: "inline-block", opacity: p * (1 - o),
      transform: `translateY(${interpolate(p, [0, 1], [34, 0]) - o * 26}px)`, filter: `blur(${interpolate(p, [0, 1], [10, 0]) + o * 12}px)` }}>{w}</span>;
  };
  const p2 = spring({ frame: frame - swap - 6, fps, config: theme.spring.snappy });
  return (
    <div style={{ ...base, display: "flex", gap: 18, alignItems: "baseline" }}>
      {word("It", 0, s(0.4))}
      <span style={{ position: "relative", display: "inline-flex", gap: 18 }}>
        <span style={{ display: "inline-flex", gap: 18, opacity: frame < swap + 12 ? 1 : 0 }}>
          {word("happened", 1, s(0.4), swap)}{word("before.", 2, s(0.4), swap)}
        </span>
        <span style={{ position: "absolute", left: 0, top: 0, display: "inline-flex", gap: 18 }}>
          {word("keeps", 0, swap + 6)}
          <span style={{ display: "inline-block", opacity: p2, color: frame > swap + 14 ? C.leak : "#fff",
            transform: `translateY(${interpolate(p2, [0, 1], [34, 0])}px) scale(${interpolate(p2, [0, 1], [1.2, 1])})`,
            filter: `blur(${interpolate(p2, [0, 1], [12, 0])}px)` }}>happening.</span>
        </span>
      </span>
    </div>
  );
};

export const Incidents: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const exit = interpolate(frame, [D - 10, D], [0, 1], { easing: E.in, ...clamp });
  const camZ = interpolate(frame, [0, D], [0, 120], { easing: E.inOut, ...clamp });
  const camR = interpolate(frame, [0, D], [-1.2, 0.8], { easing: E.inOut, ...clamp });
  const landed = ARTS.filter((a) => a.count && frame >= s(a.at) + 8).length;
  const lastLand = Math.max(0, ...ARTS.filter((a) => a.count && frame >= s(a.at) + 8).map((a) => s(a.at) + 8));
  const bp = spring({ frame: frame - lastLand, fps, config: theme.spring.bouncy });
  const iconIn = spring({ frame: frame - s(0.25), fps, config: theme.spring.smooth });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <BgMesh tint={C.leak} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${1 + exit * 0.12})`, filter: `blur(${exit * 14}px)` }}>
        <Camera z={camZ} rz={camR} rx={4} ry={-2} perspective={1400}>
          {ARTS.map((a, i) => {
            const d = s(a.at);
            const p = spring({ frame: frame - d, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } });
            const vel = Math.abs(spring({ frame: frame - d + 1, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } }) - p);
            const drift = Math.sin((frame + i * 37) / 34) * 5;
            const spin = Math.sin((frame + i * 51) / 60) * 0.6;
            if (frame < d) return null;
            return (
              <div key={i} style={{ position: "absolute", left: a.x, top: a.y, transformStyle: "preserve-3d",
                transform: `translate3d(-50%, -50%, ${a.z}px) translate(${a.from[0] * (1 - p)}px, ${a.from[1] * (1 - p) + drift}px) rotate(${a.r + (1 - p) * (i % 2 ? 28 : -28) + spin}deg) scale(${interpolate(p, [0, 1], [1.35, 1], clamp)})`,
                opacity: interpolate(p, [0, 0.25], [0, 1], clamp), filter: `blur(${Math.min(16, vel * 220)}px)` }}>
                {a.el}
              </div>
            );
          })}
        </Camera>
        {/* center kinetic line */}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${1 + camZ / 2400})` }}>
          <div style={{ padding: "10px 30px", borderRadius: 18, background: "radial-gradient(ellipse, rgba(0,0,0,0.75), rgba(0,0,0,0) 70%)" }}><SwapLine /></div>
        </AbsoluteFill>
        {/* app badge counter */}
        <div style={{ position: "absolute", right: 140, top: 96, opacity: iconIn,
          transform: `translateY(${interpolate(iconIn, [0, 1], [-30, 0])}px) scale(${interpolate(iconIn, [0, 1], [0.8, 1])})` }}>
          <div style={{ width: 104, height: 104, borderRadius: 26, background: "linear-gradient(160deg, #3A3A44, #17171C)", display: "flex",
            alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)" }}>
            <Bell size={54} color="#F5F5F7" />
          </div>
          {landed > 0 && <div style={{ position: "absolute", right: -22, top: -22, transform: `scale(${interpolate(bp, [0, 1], [0.4, 1])})` }}>
            <Badge value={landed} size={54} /></div>}
        </div>
      </AbsoluteFill>
      <Grade tint={C.leak} amount={0.08} /><Grain /><Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ───────────────────────────── 3 · BUILD — bubble rain into a cache ───────────────────────────── */

const QUESTIONS = ["where's my order?", "Where is my order?", "order status?", "has it shipped?", "where is my package", "track my order",
  "return policy?", "store hours?", "refund?", "is it on the way?", "change address?", "hi", "cancel order", "promo code?", "where's my stuff",
  "order #?", "delivery date?", "thanks!", "my package?", "is it late?"];
const SIMILAR = new Set(["where's my order?", "Where is my order?", "order status?", "has it shipped?", "where is my package", "track my order",
  "is it on the way?", "where's my stuff", "my package?"]);
const BUBBLES = Array.from({ length: 62 }).map((_, i) => {
  const r = (k: string) => random(`b-${i}-${k}`);
  const text = QUESTIONS[(i * 7 + Math.floor(r("t") * 3)) % QUESTIONS.length];
  const x = 90 + r("x") * 1740;
  const y = 700 + Math.pow(r("y"), 0.6) * 220;
  return { text, x, y, rot: (r("r") - 0.5) * 80, rot0: (r("r0") - 0.5) * 160, start: -120 - r("s") * 360, delay: Math.floor(r("d") * 44 + i * 0.35),
    size: 17 + Math.floor(r("z") * 5), flip: r("f") > 0.5, similar: SIMILAR.has(text), k: 0 };
});
BUBBLES.filter((b) => b.similar).forEach((b, k) => { b.k = k; });

export const Build: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const pull = s(2.6);
  const boxP = spring({ frame: frame - s(2.25), fps, config: theme.spring.snappy });
  const pct = useCount(0, 63, s(2.75), s(0.9));
  const exit = interpolate(frame, [D - 9, D], [0, 1], { easing: E.in, ...clamp });
  const boxX = 960, boxY = 545;
  const titleP = spring({ frame: frame - s(0.35), fps, config: theme.spring.smooth });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3B82F6 0%, #2E4FD6 45%, #1E1B4B 100%)" }}>
      <AbsoluteFill>
        <div style={{ position: "absolute", width: 1200, height: 1200, borderRadius: "50%", left: -300 + Math.sin(frame / 30) * 60, top: -600,
          background: "radial-gradient(circle, rgba(125,211,252,0.55), transparent 60%)", filter: "blur(40px)" }} />
        <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", right: -350, bottom: -500 + Math.cos(frame / 34) * 50,
          background: "radial-gradient(circle, rgba(139,92,246,0.5), transparent 62%)", filter: "blur(50px)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateY(${-exit * 60}px) scale(${1 + exit * 0.05})`, filter: `blur(${exit * 10}px)` }}>
        {/* bubbles */}
        {BUBBLES.map((b, i) => {
          const p = spring({ frame: frame - b.delay, fps, config: { damping: 11, stiffness: 95, mass: 0.8 } });
          if (frame < b.delay) return null;
          let x = b.x, y = lerp(b.start, b.y, p), rot = lerp(b.rot0, b.rot, Math.min(1, p)), sc = 1, op = 1;
          if (b.similar) {
            const q = spring({ frame: frame - pull - b.k * 0.7, fps, config: { damping: 16, stiffness: 110, mass: 0.7 } });
            x = lerp(x, boxX + (random(`bx-${i}`) - 0.5) * 120, q);
            y = lerp(y, boxY + (random(`by-${i}`) - 0.5) * 50, q);
            rot = lerp(rot, 0, q);
            sc = lerp(1, 0.35, q);
            op = interpolate(q, [0.45, 0.8], [1, 0], clamp);
          }
          return <div key={i} style={{ position: "absolute", left: x, top: y, opacity: op, zIndex: b.similar ? 5 : 1,
            transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})` }}>
            <SpeechBubble text={b.text} size={b.size} flip={b.flip} />
          </div>;
        })}
        {/* headline */}
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 205 }}>
          <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 76, color: "#fff", letterSpacing: "-0.035em", opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [30, 0])}px)`, filter: `blur(${interpolate(titleP, [0, 1], [10, 0])}px)`,
            textShadow: "0 6px 30px rgba(20,30,90,0.45)" }}>One answer for everyone?</div>
        </AbsoluteFill>
        {/* cache box */}
        <div style={{ position: "absolute", left: boxX, top: boxY, zIndex: 10, opacity: boxP,
          transform: `translate(-50%, -50%) scale(${interpolate(boxP, [0, 1], [0.7, 1])})`, filter: `blur(${interpolate(boxP, [0, 1], [10, 0])}px)` }}>
          <div style={{ width: 600, height: 230, borderRadius: 40, background: "linear-gradient(180deg, rgba(59,92,230,0.92), rgba(40,50,170,0.92))",
            border: "2px solid rgba(255,255,255,0.75)", boxShadow: `0 0 ${60 + Math.sin(frame / 5) * 14}px rgba(147,197,253,0.75), inset 0 0 40px rgba(255,255,255,0.15)`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: "rgba(255,255,255,0.9)", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 12 }}>
              <Bolt size={26} color="#FDE68A" />semantic cache</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, color: "#fff", fontFamily: F.display }}>
              <span style={{ fontWeight: 800, fontSize: 96, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{Math.round(pct)}%</span>
              <span style={{ fontWeight: 600, fontSize: 32, opacity: 0.9 }}>served from cache</span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Grade tint="#1E1B4B" amount={0.12} /><Grain /><Vignette strength={0.38} />
    </AbsoluteFill>
  );
};

/* ───────────────────────────── 4 · CHATS — tilted vector support chat ───────────────────────────── */

const PW = 2700, PH = 1500;
const CW = 1040, CH = 960;
const ADA = { x: 80, y: 170 }, BEN = { x: 1580, y: 170 };
const REPLY_TOP = 300, ROW1 = 398, ROW_H = 84, ROW_GAP = 14;
const ROWS = [
  { id: "ORD-1001", st: "Delivered", amt: "$24.37" },
  { id: "ORD-1002", st: "Shipped", amt: "$25.74" },
];

type ThreadProps = {
  name: string; cid: string; avatar: string; question: string; typeAt: number; replyAt: number; thinking: boolean;
  chips: { label: string; bolt?: boolean; pulse?: number }[]; leakAt: number; hlAt: number;
};

const Thread: React.FC<ThreadProps> = ({ name, cid, avatar, question, typeAt, replyAt, thinking, chips, leakAt, hlAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const per = 2;
  const sendAt = typeAt + question.length * per + 4;
  const typed = frame < sendAt ? question.slice(0, Math.max(0, Math.floor((frame - typeAt) / per))) : "";
  const sp = spring({ frame: frame - sendAt, fps, config: theme.spring.snappy });
  const tp = thinking ? spring({ frame: frame - sendAt - 6, fps, config: theme.spring.snappy }) : 0;
  const rp = spring({ frame: frame - replyAt, fps, config: theme.spring.snappy });
  const red = frame >= leakAt;
  const glitching = frame >= leakAt && frame < leakAt + 6;
  return (
    <div style={{ width: CW, height: CH, borderRadius: 44, background: "#FFFFFF", position: "relative", overflow: "hidden",
      boxShadow: "0 50px 120px -30px rgba(30,25,20,0.35), 0 0 0 1px rgba(0,0,0,0.05)", fontFamily: F.body, color: C.ink }}>
      {/* header */}
      <div style={{ height: 130, display: "flex", alignItems: "center", gap: 22, padding: "0 40px", borderBottom: "1px solid #ECEAE6", background: "#FBFAF8" }}>
        <div style={{ width: 74, height: 74, borderRadius: 37, background: avatar, color: "#fff", fontWeight: 700, fontSize: 34,
          display: "flex", alignItems: "center", justifyContent: "center" }}>{name[0]}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 42, letterSpacing: "-0.02em" }}>{name}</span>
            <span style={{ fontFamily: F.mono, fontSize: 26, color: "#8a8790" }}>· {cid}</span>
          </div>
          <span style={{ fontSize: 22, color: "#2FBF71", fontWeight: 600 }}>online</span>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 22, fontWeight: 600, color: "#9a979f", letterSpacing: "0.08em" }}>OMEGA SUPPORT</div>
      </div>
      {/* customer bubble */}
      <div style={{ position: "absolute", right: 40, top: 182, opacity: sp, transformOrigin: "100% 100%",
        transform: `translateY(${interpolate(sp, [0, 1], [560, 0])}px) scale(${interpolate(sp, [0, 1], [0.8, 1])})` }}>
        <div style={{ background: "#1C1C22", color: "#fff", fontSize: 38, fontWeight: 500, padding: "20px 32px", borderRadius: 36, borderBottomRightRadius: 10,
          letterSpacing: "-0.01em" }}>{question}</div>
      </div>
      {/* typing indicator */}
      {thinking && frame < replyAt && <div style={{ position: "absolute", left: 40, top: REPLY_TOP, opacity: tp,
        transform: `scale(${interpolate(tp, [0, 1], [0.6, 1])})`, transformOrigin: "0 100%",
        background: "#EFEDE9", padding: "28px 40px", borderRadius: 40, borderBottomLeftRadius: 12 }}><TypingDots size={22} /></div>}
      {/* reply */}
      <div style={{ position: "absolute", left: 40, top: REPLY_TOP, width: 880, opacity: rp, transformOrigin: "0 0",
        transform: `translateY(${interpolate(rp, [0, 1], [40, 0])}px) scale(${interpolate(rp, [0, 1], [0.9, 1])})`,
        background: "#EFEDE9", borderRadius: 36, borderTopLeftRadius: 10, padding: "28px 30px 30px" }}>
        <div style={{ fontSize: 36, fontWeight: 500, letterSpacing: "-0.01em", height: 56 }}>Here's the latest on your orders:</div>
        <div style={{ display: "flex", flexDirection: "column", gap: ROW_GAP, marginTop: 14 }}>
          {ROWS.map((r, i) => {
            const q = spring({ frame: frame - replyAt - 3 - i * (thinking ? 5 : 2), fps, config: theme.spring.snappy });
            const hl = interpolate(frame - hlAt - i * 4, [0, 9], [0, 1], { easing: E.out, ...clamp });
            const jx = glitching ? (random(`j-${name}-${frame}-${i}`) - 0.5) * 22 : 0;
            return <div key={r.id} style={{ height: ROW_H, borderRadius: 20, background: "#fff", position: "relative", overflow: "hidden",
              display: "flex", alignItems: "center", gap: 22, padding: "0 26px", opacity: q,
              transform: `translate(${interpolate(q, [0, 1], [-30, 0]) + jx}px, 0)`,
              boxShadow: red ? `0 0 0 3px ${C.leak}` : "0 2px 0 rgba(0,0,0,0.04)" }}>
              <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `scaleX(${hl})`,
                background: red ? "rgba(255,77,87,0.16)" : "#E4F15A" }} />
              <span style={{ position: "relative", fontFamily: F.mono, fontSize: 32, fontWeight: 500, color: red ? C.leak : C.ink }}>{r.id}</span>
              <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, fontSize: 30, fontWeight: 500, color: "#4a4850" }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: r.st === "Delivered" ? "#2FBF71" : "#F6A623" }} />{r.st}</span>
              <span style={{ position: "relative", marginLeft: "auto", fontSize: 32, fontWeight: 700, fontVariantNumeric: "tabular-nums",
                color: red ? C.leak : C.ink }}>{r.amt}</span>
            </div>;
          })}
        </div>
      </div>
      {/* meta chips */}
      <div style={{ position: "absolute", left: 40, top: 650, display: "flex", gap: 14 }}>
        {chips.map((c, i) => {
          const q = spring({ frame: frame - replyAt - (thinking ? 10 : 4) - i * (thinking ? 4 : 3), fps, config: theme.spring.snappy });
          const pulse = c.pulse === undefined ? 0 : Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, (frame - c.pulse) / 12 * Math.PI))));
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 999,
            background: c.bolt ? "#111114" : "#F2F0EC", color: c.bolt ? "#fff" : "#55535b", fontFamily: F.mono, fontSize: 26,
            opacity: q, transform: `translateY(${interpolate(q, [0, 1], [18, 0])}px) scale(${interpolate(q, [0, 1], [0.85, 1]) + pulse * 0.14})`,
            boxShadow: pulse > 0.05 ? `0 0 0 3px #111114` : "none" }}>
            {c.bolt && <Bolt size={24} color="#FDE68A" />}{c.label}</div>;
        })}
      </div>
      {/* input bar */}
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 96, borderRadius: 48, border: "2px solid #E7E4DF", background: "#FBFAF8",
        display: "flex", alignItems: "center", padding: "0 18px 0 36px", gap: 16 }}>
        <span style={{ fontSize: 36, color: typed ? C.ink : "#B3B0B8", flex: 1 }}>
          {typed || (frame < typeAt || frame >= sendAt ? "Message" : "")}
          {frame >= typeAt - 10 && frame < sendAt && <Caret h={40} />}
        </span>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: typed ? "#1C1C22" : "#D9D6D0", display: "flex", alignItems: "center", justifyContent: "center",
          transform: `scale(${frame >= sendAt - 2 && frame < sendAt + 4 ? 0.85 : 1})` }}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  );
};

/** Keyboard docked under a thread while its customer types. */
const ThreadKeys: React.FC<{ x: number; question: string; typeAt: number; sugg: string[] }> = ({ x, question, typeAt, sugg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const per = 2;
  const sendAt = typeAt + question.length * per + 4;
  const n = Math.max(0, Math.min(question.length, Math.floor((frame - typeAt) / per)));
  const up = spring({ frame: frame - typeAt + 12, fps, config: theme.spring.smooth });
  const down = interpolate(frame, [sendAt + 2, sendAt + 12], [0, 1], { easing: E.in, ...clamp });
  if (down >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: ADA.y + CH + 24, opacity: up * (1 - down),
      transform: `translateY(${interpolate(up, [0, 1], [120, 0]) + down * 160}px)` }}>
      <Keyboard w={CW} typed={question.slice(0, n)} suggestions={sugg} keyFrame={(frame - typeAt) % per} />
    </div>
  );
};

/** Red link between Ada's order rows and Ben's (plane coordinates). */
const Connector: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - at, [0, 14], [0, 1], { easing: E.out, ...clamp });
  if (p <= 0) return null;
  const x0 = ADA.x + 40 + 880, x1 = BEN.x + 40;
  return (
    <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 1].map((i) => {
        const y = ADA.y + ROW1 + i * (ROW_H + ROW_GAP) + ROW_H / 2;
        const d = `M ${x0} ${y} C ${x0 + 260} ${y - 120 + i * 60}, ${x1 - 260} ${y + 120 - i * 60}, ${x1} ${y}`;
        return <g key={i}>
          <path d={d} stroke={C.leak} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1}
            strokeDasharray="1" strokeDashoffset={1 - interpolate(p, [i * 0.15, 1], [0, 1], clamp)}
            style={{ filter: `drop-shadow(0 0 14px ${C.leak})` }} />
          <circle cx={x0} cy={y} r={14} fill={C.leak} />
          <circle cx={x1} cy={y} r={14 * interpolate(p, [0.85, 1], [0, 1], clamp)} fill={C.leak} />
        </g>;
      })}
    </svg>
  );
};

export const Chats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const A1 = 0, WH0 = s(4.4), WH1 = s(4.4) + 8, PB0 = s(7.8), PB1 = s(7.8) + 24;
  const hlAt = s(9.2), leakAt = s(9.9), linkAt = s(10.0), labelAt = s(10.3);

  // camera path (focus point on the plane + scale + tilt)
  const cam = (f: number) => ({
    fx: kf(f, [[A1, 600], [WH0, 600], [WH1, 2100], [PB0, 2100], [PB1, 1400]]),
    fy: kf(f, [[A1, 1180], [44, 1150], [64, 600], [WH0, 650], [WH1, 1180], [WH1 + 42, 1150], [WH1 + 60, 610], [PB0, 650], [PB1, 650], [D, 640]]),
    sc: kf(f, [[A1, 1.3], [44, 1.22], [64, 1.04], [WH0, 1.12], [WH1, 1.28], [WH1 + 42, 1.2], [WH1 + 60, 1.06], [PB0, 1.14], [PB1, 0.68], [D, 0.71]]),
    rx: kf(f, [[A1, 20], [WH0, 16], [WH1, 18], [PB0, 15], [PB1, 11], [D, 10]]),
    ry: kf(f, [[A1, -14], [WH0, -10], [WH0 + 4, 4], [WH1, -12], [PB0, -9], [PB1, -5], [D, -3]]),
    rz: kf(f, [[A1, -4], [WH0, -3], [WH1, -3.5], [PB0, -2], [PB1, -1.5], [D, -1]]),
  });
  const c = cam(frame), cPrev = cam(frame - 1);
  const vx = Math.abs(c.fx - cPrev.fx) * c.sc;
  const blurX = Math.min(48, vx * 0.22);
  const exit = interpolate(frame, [D - 10, D], [0, 1], { easing: E.in, ...clamp });
  const intro = spring({ frame, fps, config: theme.spring.smooth });
  const shake = frame >= leakAt && frame < leakAt + 6 ? (random(`sh-${frame}`) - 0.5) * 18 : 0;
  const lp = spring({ frame: frame - labelAt, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });

  const thread = (who: "ada" | "ben") => who === "ada"
    ? <Thread name="Ada" cid="C-001" avatar="linear-gradient(140deg,#F59E7B,#E2557A)" question="Where is my order?" typeAt={9} replyAt={88} thinking
      chips={[{ label: "agent run" }, { label: "1,614 tokens" }, { label: "4.2 s" }]} leakAt={leakAt} hlAt={hlAt} />
    : <Thread name="Ben" cid="C-002" avatar="linear-gradient(140deg,#34D3B4,#2B7DE0)" question="where's my order?" typeAt={WH1 + 6} replyAt={WH1 + 6 + 17 * 2 + 4 + 3} thinking={false}
      chips={[{ label: "cache hit", bolt: true }, { label: "0 tokens", pulse: s(8.6) }, { label: "13 ms", pulse: s(8.0) }]} leakAt={leakAt} hlAt={hlAt + 6} />;

  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <BgMesh light tint={frame > leakAt ? C.leak : "#B9B2A6"} />
      <FilterDefs id="chats" blurX={blurX} />
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateX(${shake}px) scale(${1 + exit * 0.08})`, filter: exit > 0 ? `blur(${exit * 14}px)` : undefined }}>
        <AbsoluteFill style={{ filter: blurX > 0.5 ? "url(#chats-mb)" : undefined }}>
          <Camera3D w={PW} h={PH} fx={c.fx} fy={c.fy - interpolate(intro, [0, 1], [70, 0])}
            scale={c.sc * interpolate(intro, [0, 1], [0.94, 1])} rx={c.rx} ry={c.ry} rz={c.rz} perspective={1500}>
            {/* dotted desk surface so the tilt reads */}
            <div style={{ position: "absolute", inset: -400, backgroundImage: "radial-gradient(rgba(60,50,40,0.16) 2px, transparent 2.5px)", backgroundSize: "44px 44px" }} />
            <div style={{ position: "absolute", left: ADA.x, top: ADA.y }}>{thread("ada")}</div>
            <div style={{ position: "absolute", left: BEN.x, top: BEN.y }}>{thread("ben")}</div>
            <ThreadKeys x={ADA.x} question="Where is my order?" typeAt={9} sugg={["order", "my", "orders"]} />
            <ThreadKeys x={BEN.x} question="where's my order?" typeAt={WH1 + 6} sugg={["order", "my", "package"]} />
            <Connector at={linkAt} />
          </Camera3D>
        </AbsoluteFill>
        <DepthOfField amount={interpolate(frame, [PB0, PB1], [9, 4], clamp)} />
        <ScreenTexture opacity={0.05} />
        {/* kinetic verdict */}
        {frame >= labelAt && <AbsoluteFill style={{ alignItems: "center", paddingTop: 92 }}>
          <div style={{ opacity: interpolate(lp, [0, 0.3], [0, 1], clamp), transform: `scale(${interpolate(lp, [0, 1], [1.6, 1])}) rotate(${interpolate(lp, [0, 1], [-7, -2])}deg)`,
            filter: `blur(${interpolate(lp, [0, 1], [14, 0], clamp)}px)`, background: C.leak, color: "#fff", fontFamily: F.display, fontWeight: 800,
            fontSize: 72, letterSpacing: "-0.035em", padding: "16px 44px", borderRadius: 999, boxShadow: `0 20px 60px -10px ${C.leak}aa` }}>
            Ben got Ada's orders.</div>
        </AbsoluteFill>}
      </AbsoluteFill>
      <Grade tint={frame > leakAt ? C.leak : "#8B7E6A"} amount={0.07} /><Grain dark={false} /><Vignette strength={0.26} />
    </AbsoluteFill>
  );
};
