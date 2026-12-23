import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, s } from "./theme";
import { BgMesh, Grade, Grain, KenBurns, StockShot, Vignette } from "./components/Layers";
import { CheckBadge, DrawBox, Entrance, Exit, Frame, Pill, WarpText, WordReveal } from "./components/Motion";

const C = theme.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const display: React.CSSProperties = { fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.02 };
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) =>
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>;

/* 1 — cold open: white words on black, then warped kinetic line. */
export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {frame < s(3.4) && <Center><Exit at={s(3.4)}>
        <WordReveal text="Every answer we send" delay={s(0.9)} per={4} style={{ ...display, fontWeight: 600, fontSize: 64, color: C.text }} />
        <div style={{ height: 18 }} />
        <WordReveal text="goes to someone." delay={s(1.7)} per={4} style={{ ...display, fontWeight: 600, fontSize: 64, color: C.dim }} />
      </Exit></Center>}
      {frame >= s(3.5) && <Center><Exit at={s(6)} len={8}><WarpText text="It can't be unsent." delay={s(3.5)} size={118} /></Exit></Center>}
      <Grain /><Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* 2 — montage: huge words over stock, accelerating cuts. */
const MONTAGE: { word?: string; src: string; len: number }[] = [
  { word: "Orders", src: "stock/orders.mp4", len: 0.9 },
  { word: "Addresses", src: "stock/addresses.mp4", len: 0.9 },
  { word: "Payments", src: "stock/payments.mp4", len: 0.9 },
  { word: "Promises", src: "stock/package_open.mp4", len: 0.95 },
  { word: "Support", src: "stock/support.mp4", len: 0.6 },
  { word: "Answers", src: "stock/typing_night.mp4", len: 0.6 },
  { word: "Data", src: "stock/servers.mp4", len: 0.6 },
  { src: "stock/city_night.mp4", len: 1.05 },
];
const BigWord: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: theme.spring.snappy });
  return <Center><div style={{ ...display, fontSize: 230, color: "#fff", textShadow: "0 8px 60px rgba(0,0,0,0.55)",
    transform: `scale(${interpolate(p, [0, 1], [1.12, 1])})`, opacity: p, filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)` }}>{word}</div></Center>;
};
export const Montage: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {MONTAGE.map((m, i) => {
        const from = s(at); at += m.len;
        return <Sequence key={i} from={from} durationInFrames={s(m.len) + 1}>
          <StockShot src={m.src} from={1 + i * 0.3} zoomTo={1.15} dir={i % 2 ? -1 : 1} filter="saturate(0.85) contrast(1.08) brightness(0.8)" />
          {m.word && <BigWord word={m.word} />}
        </Sequence>;
      })}
      <Grade amount={0.1} /><Grain /><Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* 3 — the wrong someone: night phone, push in, red glitch. */
export const Wrong: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame > s(2.2) && frame < s(2.55);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: g ? `translateX(${(frame % 3) * 14 - 14}px)` : undefined }}>
        <StockShot src="stock/night_phone.mp4" from={1} zoomTo={1.18} filter="saturate(0.7) brightness(0.75)" />
      </AbsoluteFill>
      {g && <AbsoluteFill style={{ background: C.leak, mixBlendMode: "screen", opacity: 0.25 }} />}
      <Grade tint={C.leak} amount={0.16} /><Grain /><Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* 4 — real incidents: cards drop onto black like the reference's history collage. */
const CARDS = [
  { tag: "MARCH 2023", body: "A chat assistant bug showed some users other people's conversation titles.", src: "Public incident report", x: -560, y: -230, r: -7 },
  { tag: "CVE-2026-89032", body: "LiteLLM — tenant isolation bypass via the semantic cache layer.", src: "VulnCheck advisory", x: 540, y: -250, r: 6 },
  { tag: "CVE-2026-59308", body: "Spring AI — semantic cache isolation failure.", src: "spring.io security", x: -520, y: 250, r: 5 },
  { tag: "KV-CACHE LEAK", body: "Another provider's model leaked other users' prompts through a shared KV cache.", src: "Rebuilt on DEV", x: 560, y: 240, r: -5 },
];
export const Incidents: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <BgMesh tint={C.leak} />
      {CARDS.map((c, i) => {
        const d = s(0.4) + i * s(1.7);
        const p = spring({ frame: frame - d, fps, config: theme.spring.smooth });
        const drift = Math.sin((frame + i * 40) / 40) * 4;
        return <div key={i} style={{ position: "absolute", left: 960 + c.x - 290, top: 540 + c.y - 120 + drift, width: 580, padding: "34px 38px",
          background: "#F1ECE3", borderRadius: 10, color: "#1b1a17", opacity: p, fontFamily: theme.fonts.body,
          transform: `translateY(${interpolate(p, [0, 1], [-160, 0])}px) rotate(${c.r * (2 - p)}deg) scale(${interpolate(p, [0, 1], [1.25, 1])})`,
          boxShadow: "0 30px 60px -10px rgba(0,0,0,0.7)" }}>
          <div style={{ fontFamily: theme.fonts.mono, fontSize: 24, color: C.leak, marginBottom: 14 }}>{c.tag}</div>
          <div style={{ fontSize: 33, fontWeight: 700, lineHeight: 1.18, letterSpacing: "-0.01em" }}>{c.body}</div>
          <div style={{ fontSize: 20, marginTop: 16, color: "#6f6a62" }}>{c.src}</div>
        </div>;
      })}
      <Sequence from={s(7.7)}><Center><Entrance><div style={{ ...display, fontSize: 92, color: "#fff", padding: "18px 44px",
        background: "rgba(7,7,10,0.86)", borderRadius: 22 }}>It keeps <span style={{ color: C.leak }}>happening.</span></div></Entrance></Center></Sequence>
      <Grade tint={C.leak} amount={0.08} /><Grain /><Vignette />
    </AbsoluteFill>
  );
};

/* 5 — I built it: typing at night + product card with a counter. */
export const Build: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hit = interpolate(spring({ frame: frame - s(1.6), fps, config: { damping: 30, stiffness: 60 } }), [0, 1], [0, 63.2]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <StockShot src="stock/typing_night.mp4" from={2} zoomTo={1.1} filter="brightness(0.55) saturate(0.8)" />
      <AbsoluteFill style={{ padding: "0 150px", justifyContent: "center" }}>
        <Entrance delay={s(0.3)}><div style={{ fontFamily: theme.fonts.mono, fontSize: 30, color: C.sentry }}>omega-desk@v2-cache</div></Entrance>
        <Entrance delay={s(0.5)}><div style={{ ...display, fontSize: 130, color: "#fff", margin: "14px 0 26px" }}>Omega Desk</div></Entrance>
        <Entrance delay={s(0.8)}><div style={{ fontFamily: theme.fonts.body, fontSize: 40, color: C.dim, fontWeight: 500 }}>A support agent with a semantic cache.</div></Entrance>
        <Entrance delay={s(1.4)} style={{ marginTop: 50 }}><div style={{ display: "flex", alignItems: "baseline", gap: 22, color: "#fff", fontFamily: theme.fonts.body }}>
          <span style={{ ...display, fontSize: 110, fontVariantNumeric: "tabular-nums" }}>{hit.toFixed(1)}%</span>
          <span style={{ fontSize: 34, color: C.dim }}>of answers served from cache</span></div></Entrance>
      </AbsoluteFill>
      <Grade amount={0.14} /><Grain /><Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* 6 — the leak, live: two real chat recordings side by side. */
const CHAT_W = 760, CHAT_H = 820, K = 0.9;
const ChatPanel: React.FC<{ clip: string; end: string; from: number; rate: number; playFor: number; who: string; children?: React.ReactNode }> =
({ clip, end, from, rate, playFor, who, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div>
      <Entrance delay={4}><div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 30, color: C.ink, marginBottom: 18, letterSpacing: "-0.01em" }}>{who}</div></Entrance>
      <Frame width={CHAT_W * K} height={CHAT_H * K}>
        <div style={{ position: "relative", width: CHAT_W, height: CHAT_H, transform: `scale(${K})`, transformOrigin: "0 0" }}>
          {frame < s(playFor)
            ? <OffthreadVideo src={staticFile(clip)} startFrom={Math.round(from * fps)} playbackRate={rate} muted style={{ width: CHAT_W, height: CHAT_H }} />
            : <Img src={staticFile(end)} style={{ width: CHAT_W, height: CHAT_H }} />}
          {children}
        </div>
      </Frame>
    </div>
  );
};
export const Chats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leakAt = s(7.8);
  const shake = frame > leakAt && frame < leakAt + 8 ? Math.sin(frame * 3) * 6 : 0;
  const slide = spring({ frame: frame - s(4.4), fps, config: theme.spring.smooth });
  return (
    <AbsoluteFill>
      <BgMesh light tint={C.leak} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 70, paddingTop: 50, transform: `translateX(${shake}px)` }}>
        <div style={{ transform: `translateX(${interpolate(slide, [0, 1], [440, 0])}px)` }}>
          <ChatPanel clip="clips/chat-v2-cache-C-001.mp4" end="img/chat-v2-cache-C-001-end.png" from={1} rate={1.5} playFor={7.1} who="Ada · C-001">
            <Sequence layout="none" from={leakAt}><DrawBox x={50} y={370} w={555} h={72} color={C.leak} /></Sequence>
          </ChatPanel>
        </div>
        {frame >= s(4.4) && <div style={{ opacity: slide, transform: `translateX(${interpolate(slide, [0, 1], [300, 0])}px)` }}>
          <Sequence layout="none" from={s(4.4)}>
            <ChatPanel clip="clips/chat-v2-cache-C-002.mp4" end="img/chat-v2-cache-C-002-end.png" from={0.5} rate={1} playFor={7.6} who="Ben · C-002">
              <Sequence layout="none" from={leakAt - s(4.4)}><DrawBox x={50} y={370} w={555} h={72} color={C.leak} /></Sequence>
              <Sequence layout="none" from={leakAt - s(4.4) + 6}><DrawBox x={50} y={457} w={222} h={30} color={C.leak} /></Sequence>
            </ChatPanel>
          </Sequence>
        </div>}
      </AbsoluteFill>
      <Sequence from={leakAt + 10}><AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 36 }}>
        <Pill color={C.leak} dark>Ben received Ada's orders · cache hit · 0 tokens</Pill></AbsoluteFill></Sequence>
      <Grade tint={C.leak} amount={0.05} /><Grain dark={false} /><Vignette strength={0.22} />
    </AbsoluteFill>
  );
};

/* 7 — the trace: real Sentry recording, punch-in on three lonely spans. */
export const TraceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [s(1.2), s(2.6)], [1, 1.3], { easing: theme.ease.inOut, ...clamp });
  return (
    <AbsoluteFill>
      <BgMesh tint={C.leak} />
      <Center>
        <Frame width={1500} height={844} tilt={14}>
          <div style={{ width: 1500, height: 844, transform: `scale(${z})`, transformOrigin: "50% 38%" }}>
            <OffthreadVideo src={staticFile("clips/leak.mp4")} startFrom={s(3.2)} muted style={{ width: 1500, height: 844 }} />
          </div>
        </Frame>
      </Center>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-end", padding: "0 110px 150px 0", gap: 16 }}>
        <Pill color={C.leak} delay={s(2.6)}>cache.get — answer came from C-001</Pill>
        <Pill color="#666" delay={s(3.1)}>gen_ai.chat — none</Pill>
        <Pill color="#666" delay={s(3.5)}>execute_tool — none</Pill>
        <Pill color="#666" delay={s(3.9)}>errors — 0</Pill>
      </AbsoluteFill>
      <Grade tint={C.leak} amount={0.08} /><Grain /><Vignette />
    </AbsoluteFill>
  );
};

/* 8 — "Until I traced it." */
export const Until: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Center><WordReveal text="Until I traced it." delay={4} per={4} style={{ ...display, fontSize: 120, color: "#fff" }} /></Center>
    <Grain /><Vignette strength={0.5} />
  </AbsoluteFill>
);

/* 9 — showcase: framed Sentry evidence + one word and a check, like "Heard ✓". */
const Ring: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const dots = 120;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    {Array.from({ length: dots }).map((_, i) => {
      const a = (i / dots) * Math.PI * 2 + frame / 240;
      const r = 470 + Math.sin(i * 1.7 + frame / 20) * 26;
      return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r * 1.55 - 9, top: 540 + Math.sin(a) * r - 9,
        width: 18, height: 18, borderRadius: 3, background: color, opacity: 0.18 + 0.5 * ((i * 37) % 10) / 10 }} />;
    })}
  </AbsoluteFill>;
};
const Beat: React.FC<{ word: string; children: React.ReactNode; color?: string }> = ({ word, children, color = C.fix }) => (
  <AbsoluteFill>
    <Center>{children}</Center>
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-start", padding: "0 0 150px 200px" }}>
      <Entrance delay={s(0.5)}><div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 16px 30px",
        background: "rgba(255,255,255,0.95)", borderRadius: 24, boxShadow: "0 20px 50px -18px rgba(0,0,0,0.35)" }}>
        <span style={{ ...display, fontSize: 96, color: C.ink }}>{word}</span><CheckBadge size={70} color={color} delay={s(0.8)} /></div></Entrance>
    </AbsoluteFill>
  </AbsoluteFill>
);
const ZoomShot: React.FC<{ src: string; ox: string; oy: string; to: number; box?: [number, number, number, number] }> = ({ src, ox, oy, to, box }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [s(0.4), s(1.8)], [1, to], { easing: theme.ease.inOut, ...clamp });
  return <Frame width={1500} height={983} tilt={10}>
    <div style={{ position: "relative", width: 1500, height: 983, transform: `scale(${z})`, transformOrigin: `${ox} ${oy}` }}>
      <Img src={staticFile(src)} style={{ width: 1500, height: 983 }} />
      {box && <Sequence layout="none" from={s(1.7)}><DrawBox x={box[0]} y={box[1]} w={box[2]} h={box[3]} color={C.fix} /></Sequence>}
    </div>
  </Frame>;
};
export const Showcase: React.FC = () => (
  <AbsoluteFill>
    <BgMesh light tint={C.fix} />
    <Ring color={C.fix} />
    <Sequence durationInFrames={s(3.9)}><Beat word="Seen."><ZoomShot src="img/04-hit.png" ox="82%" oy="84%" to={2.0} box={[1046, 833, 196, 32]} /></Beat></Sequence>
    <Sequence from={s(3.9)} durationInFrames={s(3.1)}><Beat word="Flagged."><ZoomShot src="img/04b-crossed.png" ox="72%" oy="60%" to={2.3} box={[1015, 570, 135, 46]} /></Beat></Sequence>
    <Sequence from={s(7)} durationInFrames={s(3.6)}><Beat word="Alerted.">
      <Frame width={1500} height={844} tilt={10}><div style={{ position: "relative", width: 1500, height: 844 }}><OffthreadVideo src={staticFile("clips/monitor.mp4")} startFrom={s(9.5)} muted style={{ width: 1500, height: 844 }} /><Sequence layout="none" from={s(1.4)}><DrawBox x={252} y={578} w={1235} h={118} color={C.fix} /></Sequence></div></Frame>
    </Beat></Sequence>
    <Sequence from={s(10.6)} durationInFrames={s(4.4)}><Beat word="Scoped.">
      <div style={{ display: "flex", gap: 50 }}>
        {(["C-001", "C-002"] as const).map((c, i) => <Frame key={c} width={CHAT_W * 0.92} height={CHAT_H * 0.92} delay={i * 5}>
          <div style={{ position: "relative", width: CHAT_W, height: CHAT_H, transform: "scale(0.92)", transformOrigin: "0 0" }}>
            <Img src={staticFile(`img/chat-v3-scoped-${c}-end.png`)} style={{ width: CHAT_W, height: CHAT_H }} />
            <Sequence layout="none" from={s(1.2) + i * 6}><DrawBox x={i ? 50 : 38} y={i ? 370 : 322} w={i ? 540 : 530} h={i ? 100 : 58} color={C.fix} /></Sequence>
          </div>
        </Frame>)}
      </div>
    </Beat></Sequence>
    <Grade tint={C.fix} amount={0.06} /><Grain dark={false} /><Vignette strength={0.2} />
  </AbsoluteFill>
);

/* 10 — results: counters over a blurred dashboard recording. */
const Stat: React.FC<{ label: string; from: number; to: number; suffix?: string; delay: number; color: string; decimals?: number; note: string }> =
({ label, from, to, suffix = "", delay, color, decimals = 0, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = interpolate(spring({ frame: frame - delay - 8, fps, config: { damping: 30, stiffness: 55 } }), [0, 1], [from, to]);
  return <Entrance delay={delay}><div style={{ width: 470, padding: "36px 40px", borderRadius: 28, background: "rgba(14,14,18,0.78)",
    border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(14px)", fontFamily: theme.fonts.body }}>
    <div style={{ fontSize: 28, color: C.dim, fontWeight: 600 }}>{label}</div>
    <div style={{ ...display, fontSize: 120, color, fontVariantNumeric: "tabular-nums", margin: "10px 0" }}>{v.toFixed(decimals)}{suffix}</div>
    <div style={{ fontSize: 24, color: C.dim }}>{note}</div></div></Entrance>;
};
export const Results: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "blur(16px) brightness(0.45)", transform: "scale(1.08)" }}>
      <OffthreadVideo src={staticFile("clips/dashboard.mp4")} startFrom={s(4)} muted style={{ width: 1920, height: 1080 }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 46, marginTop: -60 }}>
      <Stat label="Leaked replies" from={15} to={0} suffix="%" delay={s(0.2)} color={C.fix} note="v2-cache 3 of 20 → v3-scoped 0" />
      <Stat label="Tokens per turn" from={364} to={846} delay={s(1.4)} color="#fff" note="v1 982 · v2 364 · v3 846" />
      <Stat label="Savings kept" from={100} to={22} suffix="%" delay={s(2.6)} color="#fff" note="of the tokens v2 'saved'" />
    </AbsoluteFill>
    <Sequence from={s(5.3)}><AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 170 }}>
      <Entrance><div style={{ ...display, fontSize: 64, color: "#fff" }}>The other 78% came from <span style={{ color: C.leak }}>other customers' answers.</span></div></Entrance>
    </AbsoluteFill></Sequence>
    <Grade amount={0.1} /><Grain /><Vignette strength={0.45} />
  </AbsoluteFill>
);

/* 11 — tagline + end card. */
export const End: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: frame < s(3.2) ? "#000" : C.paper }}>
      {frame < s(3.2) ? <>
        <Center><Exit at={s(3.2)}>
          <WordReveal text="Cache the answer." delay={4} per={4} style={{ ...display, fontSize: 120, color: "#fff" }} />
          <div style={{ height: 20 }} />
          <WordReveal text="Not the customer." delay={s(1.1)} per={4} style={{ ...display, fontSize: 120, color: C.fix }} />
        </Exit></Center><Grain /><Vignette strength={0.5} />
      </> : <>
        <BgMesh light tint={C.sentry} />
        <Center style={{ fontFamily: theme.fonts.body, color: C.ink }}>
          <Entrance delay={s(3.3)}><div style={{ ...display, fontSize: 120 }}>Omega Desk</div></Entrance>
          <Entrance delay={s(3.5)}><div style={{ fontSize: 40, color: "#55545c", marginTop: 14, fontWeight: 500 }}>A cache leak, found with Sentry Agent Tracing</div></Entrance>
          <Entrance delay={s(3.9)} style={{ marginTop: 60 }}><div style={{ display: "flex", gap: 40, fontSize: 32, fontWeight: 600 }}>
            <span style={{ padding: "16px 28px", borderRadius: 16, background: "#fff", boxShadow: "0 10px 30px -12px rgba(0,0,0,0.25)" }}>github.com/Dronzer2code/Sentry-Omega</span>
            <span style={{ padding: "16px 28px", borderRadius: 16, background: "#fff", boxShadow: "0 10px 30px -12px rgba(0,0,0,0.25)" }}>dev.to/c0demafia</span>
          </div></Entrance>
          <Entrance delay={s(4.4)} style={{ marginTop: 70 }}><div style={{ fontSize: 22, color: "#77767e" }}>Synthetic customers. Real traces. #sentrychallenge</div></Entrance>
        </Center><Grain dark={false} /><Vignette strength={0.15} />
      </>}
    </AbsoluteFill>
  );
};
