// Scenes 7–11 rebuilt as motion graphics (reference: Bondhu launch film).
// Frame 0 of every component = scene start. Durations: 174, 69, 450, 252, 270.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { Camera, Highlight, ScreenTexture, AppWindow, kf } from "./components/Kit";
import { Grade, Grain, Vignette } from "./components/Layers";
import { CheckBadge } from "./components/Motion";
import {
  AppGlyph, GreenPixelBg, Laptop, MetalRings, Mono, Notif, PixelFlash, PixelRingB, RingStageBg, RingsLogo, Toggle,
  clamp, ramp,
} from "./components/KitB";

const C = theme.colors;
const display: React.CSSProperties = { fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.04 };
const body: React.CSSProperties = { fontFamily: theme.fonts.body };
const LIME = "#E4F15A";

/** Kinetic line: words rise + unblur with stagger; per-word colour. */
const Kinetic: React.FC<{ words: [string, string?][]; delay?: number; per?: number; size?: number; color?: string; style?: React.CSSProperties }> =
({ words, delay = 0, per = 4, size = 120, color = "#fff", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.24, ...display, fontSize: size, color, ...style }}>
      {words.map(([w, c], i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.snappy });
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, color: c,
          transform: `translateY(${interpolate(p, [0, 1], [size * 0.45, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
          filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)` }}>{w}</span>;
      })}
    </div>
  );
};
const W = (s: string, c?: string): [string, string?][] => s.split(" ").map((w) => [w, c]);

/* ================================================================== */
/* 1 — TraceScene (174 f): tilted vector trace waterfall.              */
/* ================================================================== */
const PW = 2000, PH = 1080;
const TL_X = 820, TL_W = 1080; // timeline column
const MS = 7; // timeline span in ms
const msX = (ms: number) => TL_X + (ms / MS) * TL_W;

const SpanRow: React.FC<{ y: number; name: string; op: string; indent: number; start: number; dur: number; at: number; color: string;
  label: string; sub?: React.ReactNode }> = ({ y, name, op, indent, start, dur, at, color, label, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: theme.spring.snappy });
  const grow = ramp(frame, at + 3, at + 21);
  const bw = Math.max(10, (dur / MS) * TL_W) * grow;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: PW, height: 130, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: "rgba(0,0,0,0.07)" }} />
      <div style={{ position: "absolute", left: 70 + indent * 54, top: 26, display: "flex", alignItems: "center", gap: 18 }}>
        {indent > 0 && <span style={{ position: "absolute", left: -38, top: -40, width: 26, height: 62, borderLeft: "3px solid #CFCDD6", borderBottom: "3px solid #CFCDD6", borderBottomLeftRadius: 10 }} />}
        <span style={{ width: 16, height: 16, borderRadius: 4, background: color }} />
        <Mono size={38} style={{ fontWeight: 500 }}>{name}</Mono>
      </div>
      <div style={{ position: "absolute", left: 104 + indent * 54, top: 78, ...body, fontSize: 24, color: "#8A8893", fontWeight: 500 }}>{op}</div>
      <div style={{ position: "absolute", left: msX(start), top: 24, width: bw, height: 46, borderRadius: 8, background: color,
        boxShadow: `0 8px 20px -10px ${color}` }} />
      <div style={{ position: "absolute", left: dur > 3 ? msX(start) + 20 : msX(start) + bw + 16, top: 30, opacity: grow }}>
        <Mono size={30} color={dur > 3 ? "#FFFFFF" : "#3D3C44"} style={{ fontWeight: 500 }}>{label}</Mono></div>
      {sub && <div style={{ position: "absolute", left: msX(start), top: 80, opacity: ramp(frame, at + 12, at + 22) }}>{sub}</div>}
    </div>
  );
};

const GhostRow: React.FC<{ y: number; name: string; at: number }> = ({ y, name, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: theme.spring.snappy });
  const strike = ramp(frame, at + 6, at + 16);
  const dash = ramp(frame, at + 2, at + 18);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: PW, height: 130, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: "absolute", left: 124, top: 30, display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ width: 16, height: 16, borderRadius: 4, border: "2.5px dashed #A9A7B2" }} />
        <span style={{ position: "relative" }}>
          <Mono size={38} color="#A9A7B2">{name}</Mono>
          <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 4, background: C.leak, transformOrigin: "0 50%", transform: `scaleX(${strike})` }} />
        </span>
      </div>
      <svg style={{ position: "absolute", left: TL_X, top: 24 }} width={TL_W} height={50}>
        <rect x={2} y={2} width={TL_W - 4} height={44} rx={8} fill="none" stroke="#C4C2CC" strokeWidth={3} strokeDasharray="14 10"
          pathLength={1000} strokeDashoffset={0} opacity={dash} />
      </svg>
      <div style={{ position: "absolute", left: TL_X + TL_W / 2 - 70, top: 22, opacity: dash, background: "#F8F7F4", padding: "4px 20px" }}><Mono size={30} color="#8A8893">none</Mono></div>
    </div>
  );
};

const SentryGlyph: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, background: C.sentry, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24"><path d="M4 19 L12 5 L20 19 M8.5 19 a5 5 0 0 1 7 -6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

export const TraceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const issuesPop = spring({ frame: frame - 56, fps, config: theme.spring.bouncy });
  const insertIn = spring({ frame: frame - 126, fps, config: { damping: 18, stiffness: 120, mass: 0.8 } });
  const insertOut = ramp(frame, 160, 170, theme.ease.in);
  const dim = insertIn * (1 - insertOut);
  const cam = {
    rx: kf(frame, [[0, 30], [70, 22], [174, 17]]), ry: kf(frame, [[0, -12], [174, -5]]), rz: kf(frame, [[0, -5], [174, -2.5]]),
    scale: kf(frame, [[0, 1.02], [76, 1.06], [130, 1.2]]), x: kf(frame, [[0, 90], [76, 70], [130, 10]]), y: kf(frame, [[0, 120], [76, 40], [130, -20]]),
  };
  return (
    <AbsoluteFill style={{ background: "#0A0A0D" }}>
      <AbsoluteFill style={{ filter: dim > 0.01 ? `blur(${dim * 10}px) brightness(${1 - dim * 0.55})` : undefined }}>
        <Camera w={PW} h={PH} {...cam} dof={9} perspective={1500}>
          <div style={{ position: "absolute", inset: 0, background: "#F8F7F4", borderRadius: 28, overflow: "hidden", boxShadow: "0 80px 160px rgba(0,0,0,0.6)" }}>
            {/* top bar */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 100, display: "flex", alignItems: "center", gap: 26, padding: "0 60px",
              borderBottom: "2px solid rgba(0,0,0,0.07)", background: "#FFFFFF" }}>
              <SentryGlyph />
              <span style={{ ...body, fontSize: 30, color: "#6B6A73", fontWeight: 500 }}>Explore&nbsp;&nbsp;›&nbsp;&nbsp;Traces&nbsp;&nbsp;›&nbsp;&nbsp;<b style={{ color: C.ink }}>omega.turn</b></span>
              <div style={{ flex: 1 }} />
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 22px", borderRadius: 16, background: "#F1F0F4",
                transform: `scale(${1 + Math.sin(issuesPop * Math.PI) * 0.12})` }}>
                <span style={{ ...body, fontSize: 30, fontWeight: 600, color: "#3D3C44" }}>Issues</span>
                <span style={{ minWidth: 54, height: 54, borderRadius: 27, background: frame > 56 ? C.ink : "#D9D8DE", color: "#fff", ...body, fontWeight: 700,
                  fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * issuesPop})` }}>0</span>
              </div>
            </div>
            {/* header */}
            <div style={{ position: "absolute", left: 70, top: 140, opacity: ramp(frame, -6, 8), transform: `translateY(${(1 - ramp(frame, -6, 12)) * 30}px)` }}>
              <div style={{ ...display, fontSize: 64, color: C.ink }}>Omega Desk turn <span style={{ color: "#A3A1AC", fontWeight: 600 }}>· C-002 · v2-cache · 6.99 ms</span></div>
              <div style={{ ...body, fontSize: 26, color: "#8A8893", marginTop: 12, fontWeight: 500 }}>trace · Dec 20, 9:20 PM · synthetic customers</div>
            </div>
            {/* ruler */}
            <div style={{ position: "absolute", left: 0, top: 290, width: PW, height: 50, borderBottom: "2px solid rgba(0,0,0,0.08)", opacity: ramp(frame, 0, 10) }}>
              {[0, 1.75, 3.5, 5.25, 7].map((m) => (
                <div key={m} style={{ position: "absolute", left: msX(m) - (m === 7 ? 90 : 0), top: 4 }}><Mono size={24} color="#9A98A3">{m}ms</Mono></div>
              ))}
            </div>
            {[0, 1.75, 3.5, 5.25].map((m) => <div key={m} style={{ position: "absolute", left: msX(m), top: 340, width: 2, height: 680, background: "rgba(0,0,0,0.05)" }} />)}
            <SpanRow y={350} name="omega.turn" op="agent turn" indent={0} start={0} dur={6.99} at={1} color={C.sentry} label="6.99 ms" />
            <SpanRow y={480} name="cache.get" op="cache" indent={1} start={0.55} dur={5.28} at={5} color="#A78BFA" label="5.28 ms"
              sub={<Mono size={30} color="#3D3C44">hit · <Highlight delay={80} dur={10} color={LIME}>from C-001</Highlight></Mono>} />
            <SpanRow y={610} name="omega.provenance" op="check" indent={1} start={5.95} dur={0.09} at={9} color="#C4B5FD" label="0.09 ms" />
            <GhostRow y={740} name="gen_ai.chat" at={12} />
            <GhostRow y={870} name="gen_ai.execute_tool" at={34} />
            <ScreenTexture opacity={0.07} />
          </div>
        </Camera>
      </AbsoluteFill>
      {/* proof insert: the real recording inside a laptop */}
      <Sequence from={124} durationInFrames={50}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1600 }}>
          <div style={{ opacity: insertIn * (1 - insertOut), filter: `blur(${insertOut * 12}px)`,
            transform: `translateY(${(1 - insertIn) * 380 + insertOut * 120 - 40}px) rotateX(${interpolate(insertIn, [0, 1], [32, 7])}deg) scale(${interpolate(insertIn, [0, 1], [0.8, 0.86]) - insertOut * 0.06})` }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,0.94)", ...body,
                fontSize: 30, fontWeight: 600, color: C.ink }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: C.leak, opacity: Math.floor(frame / 6) % 2 ? 1 : 0.35 }} />real trace
              </div>
            </div>
            <Laptop w={1180}>
              <OffthreadVideo src={staticFile("clips/leak.mp4")} trimBefore={105} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </Laptop>
          </div>
        </AbsoluteFill>
      </Sequence>
      <Grade tint={C.sentry} amount={0.08} /><Grain /><Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 2 — Until (69 f): kinetic line → metallic shards start assembling.  */
/* ================================================================== */
export const RING_START = 30; // Until frame where the shard assembly begins
export const Until: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - RING_START;
  const lift = ramp(frame, 26, 44, theme.ease.inOut);
  const textOut = ramp(frame, 56, 68, theme.ease.in);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {t >= 0 && <><RingStageBg o={ramp(t, 0, 22)} /><MetalRings t={t} /></>}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ opacity: 1 - textOut, filter: `blur(${textOut * 8}px)`,
          transform: `translateY(${-lift * 340 - 30}px) scale(${1 - lift * 0.52})` }}>
          <Kinetic words={W("Until I traced it.")} delay={3} per={5} size={128} style={{ fontWeight: 700 }} />
        </div>
      </AbsoluteFill>
      <Grain /><Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 3 — Showcase (450 f): rings → flash → app window → four beats.      */
/* ================================================================== */
const AppIntro: React.FC = () => {
  const frame = useCurrentFrame(); // local, starts at Showcase f26
  const { fps } = useVideoConfig();
  const pull = ramp(frame, 0, 30, theme.ease.out);
  const out = ramp(frame, 30, 42, theme.ease.in);
  const word = "Omega Desk".split("");
  const side = ["Traces", "Issues", "Monitors", "Caches"];
  return (
    <AbsoluteFill>
      <GreenPixelBg />
      <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 14}px)` }}>
        <div style={{ position: "absolute", left: 260, top: 70, transformOrigin: "120px 150px",
          transform: `scale(${interpolate(pull, [0, 1], [1.9, 1]) + out * 1.1}) rotate(${interpolate(pull, [0, 1], [-3, 0])}deg)` }}>
          <AppWindow w={1560} h={960} title="Omega Desk · traced with Sentry">
            <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(47,191,113,0.18) 2px, transparent 2.5px)", backgroundSize: "34px 34px" }} />
            <div style={{ position: "absolute", left: 60, top: 50, display: "flex", alignItems: "center", gap: 30 }}>
              <div style={{ transform: `scale(${spring({ frame: frame - 2, fps, config: theme.spring.bouncy })})` }}><RingsLogo size={120} /></div>
              <div style={{ display: "flex", ...display, fontSize: 120, color: C.ink }}>
                {word.map((ch, i) => {
                  const p = spring({ frame: frame - 6 - i * 1.5, fps, config: theme.spring.snappy });
                  return <span key={i} style={{ whiteSpace: "pre", display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 12}px)`,
                    transform: `translateX(${(1 - p) * 60}px)` }}>{ch}</span>;
                })}
              </div>
            </div>
            <div style={{ position: "absolute", left: 50, right: 50, top: 230, borderTop: "3px dashed rgba(0,0,0,0.14)", transformOrigin: "0 0", transform: `scaleX(${ramp(frame, 8, 26)})` }} />
            {side.map((s, i) => {
              const p = spring({ frame: frame - 12 - i * 3, fps, config: theme.spring.smooth });
              return (
                <div key={s} style={{ position: "absolute", left: 50, top: 270 + i * 96, width: 420, height: 78, borderRadius: 18, display: "flex", alignItems: "center",
                  gap: 22, padding: "0 26px", background: i === 0 ? "#fff" : "transparent", boxShadow: i === 0 ? "0 8px 22px -12px rgba(0,0,0,0.3)" : undefined,
                  opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, border: `3px solid ${i === 0 ? C.fix : "#B9B7C1"}` }} />
                  <span style={{ ...body, fontSize: 38, fontWeight: 600, color: i === 0 ? C.ink : "#6B6A73" }}>{s}</span>
                  {i === 0 && <span style={{ marginLeft: "auto", width: 16, height: 16, background: C.fix }} />}
                </div>
              );
            })}
          </AppWindow>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Meta: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, ...body, fontSize: 22, color: "#8A8893", fontWeight: 500, marginTop: 10 }}>
    <AppGlyph size={30} /><span>{children}</span>
  </div>
);

/** A floating beat card (title, meta, content, then big word + check). Rendered in Showcase coords. */
const Beat: React.FC<{ start: number; end: number; title: string; meta: string; word: string; wordAt: number; children: React.ReactNode; last?: boolean }> =
({ start, end, title, meta, word, wordAt, children, last }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < start - 2 || frame > end) return null;
  const l = frame - start;
  const p = spring({ frame: l, fps, config: { damping: 17, stiffness: 110, mass: 0.8 } });
  const e = last ? 0 : ramp(frame, end - 8, end, theme.ease.in);
  const w = spring({ frame: l - wordAt, fps, config: theme.spring.snappy });
  const len = end - start;
  const rx = interpolate(p, [0, 1], [38, 0]) + Math.sin(frame / 24) * 1.6 + 4;
  const ry = interpolate(l, [0, len], [-7, 6], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 80, perspective: 1700 }}>
      <div style={{ width: 980, borderRadius: 34, background: "#FFFFFF", padding: "44px 56px 40px", position: "relative",
        boxShadow: "0 50px 100px -40px rgba(20,60,35,0.45), 0 0 0 1px rgba(0,0,0,0.05)",
        opacity: Math.min(1, p * 1.4) * (1 - e), filter: e > 0 ? `blur(${e * 12}px)` : undefined,
        transform: `translateY(${(1 - p) * 300 - e * 90}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${interpolate(p, [0, 1], [0.86, 1]) * (1 + Math.sin(frame / 30) * 0.006) - e * 0.08})` }}>
        <div style={{ ...display, fontSize: 62, color: C.ink, fontWeight: 700 }}>{title}</div>
        <Meta>{meta}</Meta>
        <div style={{ marginTop: 30 }}>{children}</div>
        <div style={{ height: interpolate(w, [0, 1], [0, 150]), overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, paddingTop: 30, opacity: w, transform: `translateY(${(1 - w) * 40}px)` }}>
            <span style={{ ...display, fontSize: 104, color: C.ink }}>{word}</span>
            <CheckBadge size={80} delay={start + wordAt + 4} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const AttrRow: React.FC<{ k: string; v: React.ReactNode; at: number }> = ({ k, v, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: theme.spring.snappy });
  return (
    <div style={{ display: "flex", padding: "14px 0", borderTop: "2px solid #F0EFF3", opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
      <Mono size={32} color="#8A8893" style={{ width: 430 }}>{k}</Mono><Mono size={32} style={{ fontWeight: 500 }}>{v}</Mono>
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg = "#F1F0F4", color = C.ink }) => (
  <span style={{ display: "inline-flex", alignItems: "center", padding: "8px 18px", borderRadius: 12, background: bg, color, fontFamily: theme.fonts.mono, fontSize: 30, whiteSpace: "nowrap" }}>{children}</span>
);

const B1 = 62, B2 = 129, B3 = 222, B4 = 324;

const BeatAnswer: React.FC = () => {
  const frame = useCurrentFrame();
  const l = frame - B1;
  return (
    <Beat start={B1} end={B2} title="The answer?" meta="Sentry trace · Ben (C-002) · Dec 20, 9:20 PM" word="Seen." wordAt={40}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 14, opacity: ramp(l, 2, 10) }}>
        <span style={{ width: 14, height: 40, borderRadius: 4, background: C.sentry }} />
        <Mono size={36} style={{ fontWeight: 500 }}>cache.get</Mono>
        <Chip bg="#EDE7FE" color="#5B34D6">hit</Chip>
        <div style={{ flex: 1 }} />
        <Mono size={30} color="#8A8893">5.28 ms</Mono>
      </div>
      <Sequence from={B1} layout="none">
        <AttrRow k="scope" v="global" at={6} />
        <AttrRow k="source_customer_id" v={<Highlight delay={22} dur={10} color={LIME}>C-001</Highlight>} at={10} />
        <AttrRow k="caller" v="C-002" at={14} />
      </Sequence>
    </Beat>
  );
};

const BeatCrossing: React.FC = () => {
  const frame = useCurrentFrame();
  const l = frame - B2;
  const tog = ramp(l, 14, 26, theme.ease.inOut);
  const arrow = ramp(l, 26, 40);
  return (
    <Beat start={B2} end={B3} title="The crossing?" meta="omega.provenance · 0.09 ms" word="Flagged." wordAt={48}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "10px 0 22px", opacity: ramp(l, 4, 12) }}>
        <Mono size={38} style={{ fontWeight: 500 }}>tenant.crossed</Mono>
        <div style={{ flex: 1 }} />
        <Mono size={38} color={tog > 0.5 ? C.leak : "#A9A7B2"} style={{ fontWeight: 500 }}>{tog > 0.5 ? "true" : "false"}</Mono>
        <Toggle p={tog} size={62} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 0 8px", borderTop: "2px solid #F0EFF3", opacity: ramp(l, 10, 18) }}>
        <Chip>C-001</Chip>
        <svg width={300} height={40} style={{ overflow: "visible" }}>
          <line x1={6} y1={20} x2={6 + 270 * arrow} y2={20} stroke={C.leak} strokeWidth={5} strokeLinecap="round" />
          {arrow > 0.95 && <path d="M262 8 L284 20 L262 32" fill="none" stroke={C.leak} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <Chip>C-002</Chip>
        <div style={{ flex: 1 }} />
        <Mono size={28} color="#8A8893">source → caller</Mono>
      </div>
    </Beat>
  );
};

const NOTIFS: [string, string, string][] = [
  ["Omega Desk tenant crossing", "Critical · count(span.duration) > 0", "now"],
  ["LEAK-AGENT-BACKEND-6", "opened Dec 20, 9:20 PM", "Dec 20"],
  ["LEAK-AGENT-BACKEND-3", "opened Dec 19, 3:47 PM", "Dec 19"],
];
const BeatAlert: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l = frame - B3;
  return (
    <Beat start={B3} end={B4} title="The alert?" meta="Sentry monitor · Omega Desk" word="Alerted." wordAt={62}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {NOTIFS.map(([t, b, w], i) => {
          const p = spring({ frame: l - 8 - i * 14, fps, config: { damping: 15, stiffness: 140, mass: 0.7 } });
          return (
            <div key={t} style={{ height: interpolate(p, [0, 1], [0, 112], clamp), opacity: p,
              transform: `translateY(${(1 - p) * -30}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
              <Notif title={t} body={b} when={w} tone={i === 0 ? C.leak : "#F6A23B"} />
            </div>
          );
        })}
      </div>
    </Beat>
  );
};

const CacheBox: React.FC<{ name: string; items: string[]; ring: string; at: number; side: -1 | 1 }> = ({ name, items, ring, at, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: theme.spring.smooth });
  const apart = ramp(frame, at + 14, at + 30, theme.ease.inOut);
  return (
    <div style={{ width: 380, padding: "24px 26px", borderRadius: 24, background: "#F6F5F9", border: "2px solid #ECEBF0", opacity: p,
      transform: `translateX(${side * (-70 + 70 * apart)}px) translateY(${(1 - p) * 40}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
        <svg width={34} height={34}><circle cx={17} cy={17} r={12} fill="none" stroke={ring} strokeWidth={6} /></svg>
        <span style={{ ...body, fontSize: 34, fontWeight: 700, color: C.ink }}>{name}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {items.map((it, i) => {
          const q = spring({ frame: frame - at - 6 - i * 4, fps, config: theme.spring.snappy });
          return <span key={it} style={{ opacity: q, transform: `scale(${0.8 + 0.2 * q})`, display: "inline-block" }}><Chip bg="#fff">{it}</Chip></span>;
        })}
      </div>
    </div>
  );
};
const BeatFix: React.FC = () => {
  const frame = useCurrentFrame();
  const l = frame - B4;
  const wall = ramp(l, 20, 38, theme.ease.inOut);
  return (
    <Beat start={B4} end={450} title="The fix?" meta="omega-desk@v3-scoped" word="Scoped." wordAt={66} last>
      <Sequence from={B4} layout="none">
        <div style={{ display: "flex", alignItems: "stretch", justifyContent: "center", gap: 28 }}>
          <CacheBox name="Ada's cache" items={["ORD-1001", "ORD-1002"]} ring={C.ink} at={4} side={-1} />
          <div style={{ width: 20, display: "flex", alignItems: "center" }}>
            <div style={{ width: 14, height: `${wall * 100}%`, borderRadius: 7, margin: "0 auto",
              background: `repeating-linear-gradient(180deg, ${C.fix} 0 14px, #1E8E50 14px 22px)`, boxShadow: `0 0 ${24 * wall}px ${C.fix}88` }} />
          </div>
          <CacheBox name="Ben's cache" items={["ORD-1003", "ORD-1004", "ORD-1005"]} ring={C.fix} at={8} side={1} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 22, opacity: ramp(l, 36, 48), transform: `translateY(${(1 - ramp(l, 36, 50)) * 20}px)` }}>
          <Mono size={30} color="#55545C">cache key = customer + question</Mono>
        </div>
      </Sequence>
    </Beat>
  );
};

export const Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame + (69 - RING_START); // continues the Until assembly
  const green = ramp(frame, 6, 18, theme.ease.inOut);
  const beatsIn = ramp(frame, 56, 70, theme.ease.out);
  // camera over the beats layer: slow push per beat + drift
  const beatStarts = [B1, B2, B3, B4, 450];
  const bi = Math.max(0, beatStarts.findIndex((b, i) => frame >= b && frame < beatStarts[i + 1]));
  const bl = ramp(frame, beatStarts[bi], beatStarts[bi + 1], theme.ease.inOut);
  const camScale = interpolate(beatsIn, [0, 1], [1.25, 1]) * (0.97 + 0.06 * bl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {frame < 34 && <><RingStageBg /><MetalRings t={t} green={green} /></>}
      {frame >= 26 && frame < 70 && <Sequence from={26} layout="none"><AppIntro /></Sequence>}
      {frame >= 54 && (
        <AbsoluteFill style={{ opacity: beatsIn }}>
          <AbsoluteFill style={{ background: "#F6F5F1" }} />
          <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(47,191,113,0.16) 2px, transparent 2.5px)", backgroundSize: "34px 34px",
            backgroundPosition: `${frame * 0.4}px 0px` }} />
          <AbsoluteFill style={{ transform: `scale(${camScale}) rotate(${Math.sin(frame / 60) * 0.8}deg) translateY(${Math.cos(frame / 45) * 6}px)`, transformOrigin: "960px 500px" }}>
            <PixelRingB reveal={ramp(frame, 56, 84)} />
            <BeatAnswer /><BeatCrossing /><BeatAlert /><BeatFix />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <PixelFlash t={frame - 20} cx={960} cy={510} />
      {frame < 34 ? <><Grain /><Vignette strength={0.5} /></> : <><Grade tint={C.fix} amount={0.05} /><Grain dark={false} /><Vignette strength={0.18} /></>}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 4 — Results (252 f): counter, bars, donut, the honest line.         */
/* ================================================================== */
const LeakCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame, fps, config: theme.spring.smooth });
  const out = ramp(frame, 50, 58, theme.ease.in);
  const raw = interpolate(frame, [14, 36], [3, 0], { easing: theme.ease.inOut, ...clamp });
  const v = Math.ceil(raw - 0.001);
  const stepAge = frame - (14 + ((3 - v) / 3) * 22);
  const pop = 1 + Math.max(0, 0.22 - stepAge * 0.03);
  const col = v === 0 ? C.fix : C.leak;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - out, filter: `blur(${out * 14}px)`,
      transform: `scale(${interpolate(inP, [0, 1], [0.8, 1]) + out * 0.25})` }}>
      <div style={{ position: "relative", marginTop: -80, filter: `blur(${(1 - inP) * 12}px)` }}>
        <AppGlyph size={280} />
        <div style={{ position: "absolute", right: -60, top: -60, minWidth: 140, height: 140, borderRadius: 70, background: col, color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", ...display, fontWeight: 700, fontSize: 92, fontVariantNumeric: "tabular-nums",
          boxShadow: `0 0 0 12px #000, 0 0 60px ${col}88`, transform: `scale(${pop * spring({ frame: frame - 4, fps, config: theme.spring.bouncy })})` }}>{v}</div>
      </div>
      <div style={{ ...display, fontSize: 64, color: "#fff", marginTop: 54, opacity: ramp(frame, 8, 18) }}>leaked replies</div>
      <div style={{ display: "flex", gap: 26, marginTop: 18, opacity: ramp(frame, 14, 24), alignItems: "center" }}>
        <Mono size={30} color={C.dim}>v2-cache  3 of 20 turns · 15%</Mono>
        <Mono size={30} color={C.dim}>→</Mono>
        <Mono size={30} color={C.fix} style={{ opacity: ramp(frame, 34, 42) }}>v3-scoped  0</Mono>
      </div>
    </AbsoluteFill>
  );
};

const Bars: React.FC = () => {
  const frame = useCurrentFrame(); // local from 54
  const { fps } = useVideoConfig();
  const out = ramp(frame, 56, 64, theme.ease.in);
  const data: [string, number, string][] = [["v1-baseline", 982, "#4A4A55"], ["v2-cache", 364, "#7C7C8A"], ["v3-scoped", 846, C.fix]];
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out, filter: `blur(${out * 12}px)`, transform: `translateY(${-out * 60}px)` }}>
      <div style={{ ...display, fontSize: 60, color: "#fff", marginTop: 150, opacity: ramp(frame, 0, 10), transform: `translateY(${(1 - ramp(frame, 0, 12)) * 30}px)` }}>tokens per turn</div>
      <div style={{ position: "absolute", top: 782, width: 1100, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.14)", transformOrigin: "50% 50%", transform: `scaleX(${ramp(frame, 0, 16)})` }} />
      <div style={{ position: "absolute", top: 300, height: 480, display: "flex", alignItems: "flex-end", gap: 120,
        transform: `perspective(1400px) rotateX(${interpolate(frame, [0, 60], [10, 4], clamp)}deg) rotateY(${interpolate(frame, [0, 60], [-6, 4], clamp)}deg)` }}>
        {data.map(([n, v, c], i) => {
          const p = spring({ frame: frame - 4 - i * 6, fps, config: { damping: 18, stiffness: 70, mass: 1 } });
          const h = (v / 982) * 400 * p;
          return (
            <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 210 }}>
              <div style={{ ...display, fontSize: 58, color: i === 2 ? C.fix : "#fff", fontVariantNumeric: "tabular-nums", marginBottom: 14, opacity: p }}>{Math.round(v * p)}</div>
              <div style={{ width: 170, height: h, borderRadius: "18px 18px 6px 6px", background: i === 1
                ? `repeating-linear-gradient(135deg, ${c} 0 10px, #5F5F6C 10px 20px)` : c, boxShadow: i === 2 ? `0 0 50px ${C.fix}55` : undefined }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 800, display: "flex", gap: 120 }}>
        {data.map(([n], i) => <div key={n} style={{ width: 210, textAlign: "center", opacity: ramp(frame, 8 + i * 6, 18 + i * 6) }}><Mono size={28} color={C.dim}>{n}</Mono></div>)}
      </div>
    </AbsoluteFill>
  );
};

const Donut: React.FC = () => {
  const frame = useCurrentFrame(); // local from 112
  const { fps } = useVideoConfig();
  const inP = spring({ frame, fps, config: theme.spring.smooth });
  const fill = interpolate(frame, [6, 32], [0, 0.22], { easing: theme.ease.out, ...clamp });
  const phase2 = ramp(frame, 44, 62, theme.ease.inOut); // VO l17 → move up, fill the other 78% red
  const red = interpolate(frame, [52, 80], [0, 0.78], { easing: theme.ease.inOut, ...clamp });
  const r = 210, circ = 2 * Math.PI * r;
  const num = frame < 52 ? Math.round(fill * 100) : Math.round(22 + (red / 0.78) * 56);
  const numCol = frame < 52 ? C.fix : C.leak;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 120, opacity: inP, transform: `translateY(${(1 - inP) * 80 - phase2 * 40}px) scale(${(0.85 + 0.15 * inP) * (1 - phase2 * 0.3)})`,
        transformOrigin: "50% 0%" }}>
        <svg width={560} height={560} viewBox="0 0 560 560" style={{ transform: "rotate(-90deg)" }}>
          <circle cx={280} cy={280} r={r} fill="none" stroke="#1E1E24" strokeWidth={56} />
          <circle cx={280} cy={280} r={r} fill="none" stroke={C.fix} strokeWidth={56} strokeLinecap="butt"
            strokeDasharray={`${circ * fill} ${circ}`} style={{ filter: phase2 < 0.5 ? `drop-shadow(0 0 18px ${C.fix}99)` : undefined }} />
          <circle cx={280} cy={280} r={r} fill="none" stroke={C.leak} strokeWidth={56}
            strokeDasharray={`${circ * red} ${circ}`} strokeDashoffset={-circ * 0.22 - 3} opacity={red > 0 ? 1 : 0} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...display, fontSize: 130,
          color: numCol, fontVariantNumeric: "tabular-nums" }}>{num}%</div>
      </div>
      <div style={{ position: "absolute", top: 720, display: "flex", flexDirection: "column", alignItems: "center", opacity: ramp(frame, 10, 20) * (1 - ramp(frame, 42, 50)) }}>
        <div style={{ ...display, fontSize: 58, color: "#fff" }}>of the savings kept</div>
        <div style={{ marginTop: 14 }}><Mono size={28} color={C.dim}>v2 saved 618 tokens/turn · v3 keeps 136</Mono></div>
      </div>
      <Sequence from={47} layout="none">
        <div style={{ position: "absolute", top: 560, left: 0, right: 0 }}>
          <Kinetic size={78} per={3} words={W("The other 78% came from")} style={{ fontWeight: 700 }} />
          <div style={{ height: 14 }} />
          <Kinetic size={96} per={4} delay={15} words={W("other customers' answers.", C.leak)} />
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};

export const Results: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = frame < 54 ? interpolate(frame, [20, 36], [0, 1], clamp) : 1;
  const tint = frame < 30 ? C.leak : C.fix;
  return (
    <AbsoluteFill style={{ background: "#050507" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 45%, ${tint}${frame < 160 ? "24" : "14"}, transparent 70%)`, opacity: 0.6 + 0.4 * glow }} />
      <AbsoluteFill style={{ transform: `scale(${1 + frame * 0.00022}) rotate(${Math.sin(frame / 70) * 0.6}deg) translate(${Math.sin(frame / 50) * 8}px, ${Math.cos(frame / 60) * 6}px)` }}>
        <Sequence durationInFrames={60}><LeakCounter /></Sequence>
        <Sequence from={54} durationInFrames={66}><Bars /></Sequence>
        <Sequence from={112}><Donut /></Sequence>
      </AbsoluteFill>
      <Grade amount={0.1} /><Grain /><Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 5 — End (270 f): tagline then light end card.                       */
/* ================================================================== */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame(); // local from 92
  const { fps } = useVideoConfig();
  const wipe = ramp(frame, 0, 14, theme.ease.inOut);
  const logo = spring({ frame: frame - 6, fps, config: theme.spring.bouncy });
  const toGreen = ramp(frame, 36, 48, theme.ease.inOut);
  const left = spring({ frame: frame - 14, fps, config: theme.spring.smooth });
  const right = spring({ frame: frame - 18, fps, config: theme.spring.smooth });
  const line = ramp(frame, 32, 54, theme.ease.inOut);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${wipe * 1200}px at 960px 470px)`, background: "#FBFAF7" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + frame * 0.00018})` }}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
            <div style={{ width: 420, textAlign: "right", ...body, fontSize: 46, fontWeight: 600, color: C.ink, opacity: left, filter: `blur(${(1 - left) * 8}px)`,
              transform: `translateX(${(1 - left) * 80}px)` }}>Read the story</div>
            <div style={{ width: 190, height: 190, borderRadius: 46, transform: `scale(${logo})`, display: "flex", alignItems: "center", justifyContent: "center",
              background: `color-mix(in srgb, ${C.fix} ${Math.round(toGreen * 100)}%, #FFFFFF)`,
              boxShadow: "0 30px 60px -24px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.06)" }}>
              <RingsLogo size={86} a={C.ink} b={toGreen > 0.5 ? "#FFFFFF" : C.fix} />
            </div>
            <div style={{ width: 420, ...body, fontSize: 46, fontWeight: 600, color: C.ink, opacity: right, filter: `blur(${(1 - right) * 8}px)`,
              transform: `translateX(${(1 - right) * -80}px)` }}>
              <span style={{ position: "relative", display: "inline-block" }}>dev.to/c0demafia
                <span style={{ position: "absolute", left: 0, right: 0, bottom: -8, height: 5, borderRadius: 3, background: C.fix, transformOrigin: "0 50%", transform: `scaleX(${line})` }} />
              </span>
            </div>
          </div>
          <div style={{ marginTop: 56, opacity: ramp(frame, 30, 44), transform: `translateY(${(1 - ramp(frame, 30, 46)) * 20}px)` }}>
            <Mono size={34} color="#55545C">github.com/Dronzer2code/Sentry-Omega</Mono>
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 190 }}>
          <div style={{ ...body, fontSize: 22, color: "#8A8893", fontWeight: 500, opacity: ramp(frame, 48, 62) }}>
            Synthetic customers. Real traces. Built for the Sentry Agent Tracing Challenge.
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Grain dark={false} /><Vignette strength={0.12} />
    </AbsoluteFill>
  );
};

export const End: React.FC = () => {
  const frame = useCurrentFrame();
  const out = ramp(frame, 84, 96, theme.ease.in);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {frame < 108 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - out, filter: `blur(${out * 14}px)`,
          transform: `scale(${1 + frame * 0.0009 + out * 0.08})` }}>
          <Kinetic words={W("Cache the answer.")} delay={8} per={4} size={128} />
          <div style={{ height: 24 }} />
          <Kinetic words={W("Not the customer.", C.fix)} delay={44} per={4} size={128} />
        </AbsoluteFill>
      )}
      <Grain /><Vignette strength={0.5} />
      {frame >= 92 && <Sequence from={92} layout="none"><EndCard /></Sequence>}
    </AbsoluteFill>
  );
};

