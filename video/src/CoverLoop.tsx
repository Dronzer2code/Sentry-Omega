// Cinematic dark cover loop (2.38:1, 10 s). 3D glass cards, cache core with orbit rings, neon beam,
// impact glitch, Sentry trace strip, rack-focus headline with light sweep. One accent: neon lime.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

const GEIST = loadGeist("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
const GMONO = loadGeistMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;
const SERIF = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const COVER_FRAMES = 300;
const ACC = "#D4FF3A", INK = "#F4F4F5", DIM = "rgba(244,244,245,0.45)";
const W = 1920, H = 808;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const E = theme.ease;
const mono = GMONO, sans = GEIST;

const ADA = { x: 440, y: 330 }, CORE = { x: 960, y: 330 }, BEN = { x: 1480, y: 330 };
const CARD_W = 430, CARD_H = 300;

const lerp = (f: number, a: number, b: number, from = 0, to = 1, easing = E.inOut) => interpolate(f, [a, b], [from, to], { easing, ...clamp });
type P = [number, number];
const bez = (t: number, p0: P, p1: P, p2: P, p3: P): P => {
  const u = 1 - t;
  return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
          u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
};
const BEAM1: [P, P, P, P] = [[ADA.x + CARD_W / 2, 300], [760, 170], [840, 190], [CORE.x - 70, 318]];
const BEAM2: [P, P, P, P] = [[CORE.x + 70, 342], [1090, 500], [1170, 470], [BEN.x - CARD_W / 2, 360]];
const pathD = (b: [P, P, P, P]) => `M${b[0][0]} ${b[0][1]} C${b[1][0]} ${b[1][1]} ${b[2][0]} ${b[2][1]} ${b[3][0]} ${b[3][1]}`;

/* ---------- atmosphere ---------- */
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = (f * 1.6) % 80;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 50% 38%, #15171C 0%, #0A0B0D 55%, #050506 100%)" }}>
      <AbsoluteFill style={{ perspective: 700, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -1200, right: -1200, top: 470, height: 1400, transformOrigin: "50% 0%",
          transform: "rotateX(74deg)", backgroundImage: "linear-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.07) 1.5px, transparent 1.5px)",
          backgroundSize: "80px 80px", backgroundPosition: `0 ${scroll}px`,
          maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 55%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 55%, transparent 100%)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 360, right: 360, top: 440, height: 90, borderRadius: "50%", filter: "blur(40px)",
        background: "radial-gradient(ellipse, rgba(212,255,58,0.10), transparent 70%)" }} />
      {Array.from({ length: 46 }).map((_, i) => {
        const z = ((i * 37) % 10) / 10; const sx = (i * 911) % W; const sy = (i * 577) % H;
        const x = (sx + f * (0.3 + z * 0.9)) % W; const y = sy + Math.sin(f / 40 + i) * 8;
        const r = 1.5 + z * 4.5;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r,
          background: i % 9 === 0 ? ACC : "#fff", opacity: 0.06 + z * 0.16, filter: `blur(${(1 - z) * 2 + (z > 0.8 ? 2 : 0)}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- glass chat card ---------- */
const Typed: React.FC<{ text: string; at: number; cps?: number }> = ({ text, at, cps = 1.4 }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * cps)));
  const caret = f >= at && n < text.length + 4 && Math.floor(f / 8) % 2 === 0;
  return <span>{text.slice(0, n)}<span style={{ opacity: caret ? 1 : 0, color: ACC }}>|</span></span>;
};
const Row: React.FC<{ id: string; status: string; price: string; at: number; leak?: boolean }> = ({ id, status, price, at, leak }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: theme.spring.snappy });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 12, marginTop: 10,
      background: leak ? "rgba(212,255,58,0.10)" : "rgba(255,255,255,0.05)", border: `1px solid ${leak ? "rgba(212,255,58,0.6)" : "rgba(255,255,255,0.08)"}`,
      boxShadow: leak ? `0 0 22px rgba(212,255,58,0.25)` : undefined,
      opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.96 + 0.04 * p})` }}>
      <span style={{ font: `600 20px ${mono}`, color: leak ? ACC : INK }}>{id}</span>
      <span style={{ font: `500 17px ${sans}`, color: DIM }}>{status}</span>
      <span style={{ marginLeft: "auto", font: `600 19px ${sans}`, color: INK }}>{price}</span>
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; ry: number; who: string; id: string; q: string; qAt: number; rowsAt: number; leak?: boolean;
  meta: string; metaAt: number; hit?: number; enter: number }> = ({ x, y, ry, who, id, q, qAt, rowsAt, leak, meta, metaAt, hit = 0, enter }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: f - enter, fps, config: theme.spring.smooth });
  const float = Math.sin((f + enter * 3) / 34) * 6;
  const glow = hit;
  const sweep = (f * 0.6) % 140;
  return (
    <div style={{ position: "absolute", left: x - CARD_W / 2, top: y - CARD_H / 2 + float, width: CARD_W, height: CARD_H,
      transform: `rotateY(${ry}deg) translateZ(${(1 - p) * -200}px)`, opacity: p, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, padding: "20px 22px",
        background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.025) 40%, rgba(255,255,255,0.04))",
        border: `1.5px solid ${glow > 0 ? `rgba(212,255,58,${0.4 + 0.6 * glow})` : "rgba(255,255,255,0.13)"}`,
        boxShadow: `0 40px 80px -20px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.18)${glow > 0 ? `, 0 0 ${60 * glow}px rgba(212,255,58,${0.35 * glow})` : ""}`,
        backdropFilter: "blur(14px)", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: "linear-gradient(140deg,#3a3d45,#1c1e23)", border: "1px solid rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center", font: `700 18px ${sans}`, color: INK }}>{who[0]}</div>
          <span style={{ font: `600 22px ${sans}`, color: INK }}>{who}</span>
          <span style={{ font: `500 16px ${mono}`, color: DIM }}>{id}</span>
          <span style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: 4, background: glow > 0 ? ACC : "#5f6", boxShadow: `0 0 10px ${glow > 0 ? ACC : "#5f6"}` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <div style={{ padding: "9px 16px", borderRadius: 16, background: "rgba(255,255,255,0.92)", color: "#0B0B0C", font: `600 19px ${sans}`,
            opacity: f >= qAt ? 1 : 0 }}><Typed text={q} at={qAt} /></div>
        </div>
        <Row id="ORD-1001" status="Delivered" price="$24.37" at={rowsAt} leak={leak} />
        <Row id="ORD-1002" status="Shipped" price="$25.74" at={rowsAt + 4} leak={leak} />
        <div style={{ marginTop: 12, font: `500 15px ${mono}`, color: leak ? ACC : DIM, opacity: lerp(f, metaAt, metaAt + 8) }}>{meta}</div>
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none",
        background: `linear-gradient(115deg, transparent ${20 + sweep}%, rgba(255,255,255,0.07) ${26 + sweep}%, transparent ${32 + sweep}%)` }} />
    </div>
  );
};

/* ---------- cache core ---------- */
const Core: React.FC<{ pulse: number; hit: number }> = ({ pulse, hit }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: f - 8, fps, config: theme.spring.smooth });
  const rot = f * 1.4;
  return (
    <div style={{ position: "absolute", left: CORE.x - 160, top: CORE.y - 160, width: 320, height: 320, opacity: p,
      transform: `scale(${0.8 + 0.2 * p + pulse * 0.06})`, transformStyle: "preserve-3d" }}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: "absolute", inset: 30 + k * 22, borderRadius: "50%",
          border: `1.5px solid ${k === 1 && hit > 0 ? ACC : "rgba(255,255,255,0.22)"}`,
          transform: `rotateX(${68 + k * 6}deg) rotateZ(${rot * (k % 2 ? -1 : 1) + k * 40}deg)`,
          borderTopColor: k === 0 ? ACC : undefined, boxShadow: k === 0 ? `0 0 16px rgba(212,255,58,0.25)` : undefined }} />
      ))}
      <div style={{ position: "absolute", left: 100, top: 100, width: 120, height: 120, borderRadius: 30,
        background: "linear-gradient(150deg, rgba(255,255,255,0.14), rgba(255,255,255,0.03))", border: "1.5px solid rgba(255,255,255,0.22)",
        backdropFilter: "blur(10px)", boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 0 ${40 + 80 * pulse}px rgba(212,255,58,${0.12 + 0.4 * pulse})`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, transform: `rotate(${Math.sin(f / 30) * 4}deg)` }}>
        {[46, 58, 36].map((w, i) => <div key={i} style={{ width: w, height: 4, borderRadius: 2, background: i === 1 && pulse > 0.1 ? ACC : "rgba(255,255,255,0.4)" }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", font: `500 15px ${mono}`, letterSpacing: 5, color: DIM }}>SEMANTIC CACHE</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", font: `700 18px ${mono}`, letterSpacing: 3, color: ACC,
        opacity: hit, transform: `translateY(${(1 - hit) * 10}px)` }}>HIT</div>
    </div>
  );
};

/* ---------- beams & chips ---------- */
const Beam: React.FC<{ b: [P, P, P, P]; a: number; d: number; strong?: boolean }> = ({ b, a, d, strong }) => {
  const f = useCurrentFrame();
  const t = lerp(f, a, a + d, 0, 1, E.out);
  const len = 900;
  return (
    <g>
      <path d={pathD(b)} fill="none" stroke={strong ? ACC : "rgba(255,255,255,0.28)"} strokeWidth={strong ? 3 : 1.6} strokeDasharray={len} strokeDashoffset={len * (1 - t)}
        style={strong ? { filter: `drop-shadow(0 0 8px ${ACC})` } : undefined} strokeLinecap="round" />
      {!strong && <path d={pathD(b)} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={1} strokeDasharray="4 10" strokeDashoffset={-f * 1.5} />}
    </g>
  );
};
const Traveler: React.FC<{ b: [P, P, P, P]; a: number; d: number; label: string; accent?: boolean }> = ({ b, a, d, label, accent }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + d + 1) return null;
  const at = (ff: number) => bez(lerp(ff, a, a + d, 0, 1, E.inOut), ...b);
  const [x, y] = at(f);
  const w = label.length * 12 + 34;
  return (
    <g>
      {[6, 5, 4, 3, 2, 1].map((k) => { const [tx, ty] = at(f - k * 1.2); return <circle key={k} cx={tx} cy={ty} r={14 - k * 1.6} fill={accent ? ACC : "#fff"} opacity={0.22 - k * 0.03} />; })}
      <g transform={`translate(${x} ${y})`}>
        <rect x={-w / 2} y={-19} width={w} height={38} rx={19} fill={accent ? ACC : "rgba(30,32,38,0.95)"} stroke={accent ? "none" : "rgba(255,255,255,0.35)"}
          style={{ filter: `drop-shadow(0 0 ${accent ? 22 : 10}px ${accent ? ACC : "rgba(255,255,255,0.5)"})` }} />
        <text y={7} textAnchor="middle" fill={accent ? "#0A0A0B" : INK} style={{ font: `700 18px ${mono}` }}>{label}</text>
      </g>
    </g>
  );
};

/* ---------- Sentry trace strip ---------- */
const Trace: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const rows = [
    { name: "omega.turn", w: 1, x: 0, label: "6.99 ms", c: "rgba(255,255,255,0.55)" },
    { name: "cache.get", w: 0.76, x: 0.17, label: "hit · from C-001", c: ACC },
    { name: "gen_ai.chat", w: 0, x: 0, label: "none", c: "" },
    { name: "execute_tool", w: 0, x: 0, label: "none", c: "" },
  ];
  const ping = (f - at - 40) % 30;
  return (
    <div style={{ position: "absolute", left: 600, top: 560, width: 720, opacity: lerp(f, at, at + 10) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, font: `600 15px ${mono}`, color: DIM, letterSpacing: 2, marginBottom: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: "#8B5CF6" }} />SENTRY · TRACE 19b891f0 · C-002
      </div>
      {rows.map((r, i) => {
        const p = spring({ frame: f - at - 4 - i * 5, fps, config: theme.spring.snappy });
        const grow = lerp(f, at + 6 + i * 5, at + 22 + i * 5, 0, 1, E.out);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", height: 30, opacity: p, transform: `translateX(${(1 - p) * -20}px)` }}>
            <span style={{ width: 150, font: `500 15px ${mono}`, color: r.w ? INK : "rgba(244,244,245,0.3)", textDecoration: r.w ? "none" : "line-through" }}>{r.name}</span>
            <div style={{ position: "relative", flex: 1, height: 14 }}>
              {r.w > 0 ? <div style={{ position: "absolute", left: `${r.x * 100}%`, width: `${r.w * grow * 100}%`, height: 14, borderRadius: 4, background: r.c,
                boxShadow: r.c === ACC ? `0 0 14px ${ACC}88` : undefined }} />
                : <div style={{ position: "absolute", left: "10%", width: "60%", height: 14, borderRadius: 4, border: "1.5px dashed rgba(255,255,255,0.18)" }} />}
            </div>
            <span style={{ width: 170, textAlign: "right", font: `500 15px ${mono}`, color: r.c === ACC ? ACC : DIM }}>{r.label}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", right: -230, top: 40, display: "flex", alignItems: "center", gap: 12, opacity: lerp(f, at + 30, at + 40) }}>
        <div style={{ position: "relative", width: 14, height: 14 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 7, background: ACC }} />
          {ping >= 0 && <div style={{ position: "absolute", inset: -ping * 0.9, borderRadius: "50%", border: `1.5px solid ${ACC}`, opacity: 1 - ping / 30 }} />}
        </div>
        <span style={{ font: `600 16px ${mono}`, color: ACC }}>tenant.crossed = true</span>
      </div>
    </div>
  );
};

/* ---------- headline ---------- */
const MaskLine: React.FC<{ text: React.ReactNode; at: number; out: number; size: number; color?: string; weight?: number; font?: string; tracking?: string }> =
({ text, at, out, size, color = INK, weight = 700, font = GEIST, tracking = "-0.045em" }) => {
  const f = useCurrentFrame();
  const i = lerp(f, at, at + 16, 0, 1, E.out), o = lerp(f, out, out + 10, 0, 1, E.in);
  return (
    <div style={{ overflow: "hidden", paddingBottom: size * 0.12 }}>
      <div style={{ font: `${weight} ${size}px ${font}`, letterSpacing: tracking, color, lineHeight: 1.04,
        transform: `translateY(${(1 - i) * 110 - o * 110}%)` }}>{text}</div>
    </div>
  );
};
const Shine: React.FC<{ children: React.ReactNode; at: number }> = ({ children, at }) => {
  const f = useCurrentFrame();
  const x = lerp(f, at, at + 26, -30, 130);
  return <span style={{ backgroundImage: `linear-gradient(100deg, ${ACC} ${x - 12}%, #FBFFE6 ${x}%, ${ACC} ${x + 12}%)`,
    WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 24px rgba(212,255,58,0.35))` }}>{children}</span>;
};

/* ---------- composition ---------- */
export const CoverLoop: React.FC = () => {
  const f = useCurrentFrame();
  const store = lerp(f, 92, 100) - lerp(f, 104, 120);
  const hitP = lerp(f, 128, 136) - lerp(f, 186, 200);
  const impact = f >= 154 ? lerp(f, 154, 172, 0, 1, E.out) : 0;
  const benGlow = f >= 154 ? 1 - lerp(f, 240, 270) : 0;
  const rack = lerp(f, 196, 214) - lerp(f, 262, 280);
  const glitch = f >= 154 && f < 160;
  const orbit = Math.sin((f / COVER_FRAMES) * Math.PI * 2) * 7;
  const dolly = lerp(f, 0, 150, 0.94, 1.0) - rack * 0.05;
  const shakeX = glitch ? ((f * 37) % 9) - 4 : 0;
  const fade = lerp(f, 0, 10) * (1 - lerp(f, 286, 299));

  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: fade, filter: `blur(${rack * 7}px) brightness(${1 - rack * 0.55})` }}>
        <AbsoluteFill style={{ perspective: 1500 }}>
          <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translate(${shakeX}px, 46px) rotateX(${6 - rack * 2}deg) rotateY(${orbit}deg) scale(${dolly})` }}>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <Beam b={BEAM1} a={58} d={30} />
              <Beam b={BEAM2} a={96} d={22} />
              <Beam b={BEAM2} a={136} d={18} strong />
            </svg>
            <Core pulse={Math.max(store, hitP)} hit={hitP} />
            <Card x={ADA.x} y={ADA.y} ry={12} who="Ada" id="C-001" q="Where is my order?" qAt={22} rowsAt={50} meta="agent run · 1,614 tokens" metaAt={58} enter={0} />
            <Card x={BEN.x} y={BEN.y} ry={-12} who="Ben" id="C-002" q="where's my order?" qAt={100} rowsAt={156} leak meta="cache hit · 0 tokens · 7 ms" metaAt={162} hit={benGlow} enter={6} />
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <Traveler b={BEAM1} a={64} d={30} label="ORD-1001 · ORD-1002" />
              <Traveler b={[BEAM2[3], BEAM2[2], BEAM2[1], BEAM2[0]]} a={110} d={16} label="where's my order?" />
              <Traveler b={BEAM2} a={136} d={18} label="ORD-1001 · ORD-1002" accent />
              {impact > 0 && impact < 1 && <circle cx={BEN.x - CARD_W / 2} cy={360} r={20 + impact * 160} fill="none" stroke={ACC} strokeWidth={3 * (1 - impact)} opacity={1 - impact} />}
            </svg>
            <Trace at={168} />
          </AbsoluteFill>
        </AbsoluteFill>
        {glitch && <>
          <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5, transform: "translateX(10px)", background: "rgba(255,0,80,0.08)" }} />
          <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5, transform: "translateX(-10px)", background: "rgba(0,200,255,0.08)" }} />
        </>}
      </AbsoluteFill>
      {impact > 0 && impact < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 356, height: 4, opacity: (1 - impact) * 0.9,
        background: `linear-gradient(90deg, transparent, ${ACC}55 40%, #fff 72%, ${ACC}55 85%, transparent)`, filter: "blur(2px)" }} />}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fade, textAlign: "center" }}>
        <MaskLine text="Right order." at={204} out={262} size={112} weight={600} />
        <MaskLine text={<Shine at={222}>Wrong customer.</Shine>} at={212} out={266} size={140} weight={400} font={SERIF} tracking="-0.01em" />
        <div style={{ height: 18 }} />
        <MaskLine text="tenant.crossed = true  ·  caught by Sentry Agent Tracing" at={226} out={268} size={26} color={DIM} weight={500} font={mono} tracking="0.02em" />
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};
