// v3 film — scenes 7–10: Investigate · Fix · Proof · Close.
// Built on ProKit: hairlines, row focus, brackets, underlines, leader-line annotations. No pills.
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  Annotation, Brackets, C, Counter, EASE, Eyebrow, F, Lines, Rig, Spotlight, Stage, Underline, Window, kf, prog,
} from "./ProKit";

/* ------------------------------------------------------------------ local helpers */

const lin = (t: number) => t;
const rv = (f: number, at: number, d = 16, dist = 12): React.CSSProperties => {
  const p = prog(f, at, at + d);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)`, filter: `blur(${(1 - p) * 6}px)` };
};
const out = (f: number, at: number, d = 10): React.CSSProperties => {
  const p = prog(f, at, at + d, EASE.in);
  return { opacity: 1 - p, transform: `translateY(${-8 * p}px)`, filter: `blur(${4 * p}px)` };
};
const mono = (size: number, color: string = C.text, weight = 400): React.CSSProperties => ({
  font: `${weight} ${size}px/1.2 ${F.mono}`, color, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums",
});
const label = (color: string = C.faint): React.CSSProperties => ({
  font: `500 14px/1 ${F.mono}`, letterSpacing: "0.12em", textTransform: "uppercase", color, whiteSpace: "nowrap",
});
const SentryMark: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <span style={{ display: "inline-block", width: 8, height: 8, background: C.sentry, borderRadius: 1, ...style }} />
);
const Dot: React.FC<{ color?: string }> = ({ color = C.muted }) => (
  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: 3, background: color, marginRight: 10, verticalAlign: "middle" }} />
);

/* ================================================================== 1. INVESTIGATE (381f) */
// VO a13 @9f "Sentry Agent Tracing showed the whole turn."  a14 @96f: "C-001" ≈155f, "guard flagged" ≈202f, "monitor fired" ≈259f.

const IW = 1500, IH = 580;
const CH = IH - 44;
const X0 = 360; // waterfall origin (window content px)
const ROW0 = 136, RH = 56;
const MS = 7; // ruler span
const TW_FULL = 1110, TW_OPEN = 580;
const DRAWER_X = 960, DRAWER_W = IW - DRAWER_X;

type Span = { name: string; desc?: string; start: number; dur: number; depth: number; tone: "neutral" | "accent" };
const SPANS: Span[] = [
  { name: "omega.turn", desc: "Omega Desk turn", start: 0, dur: 6.99, depth: 0, tone: "neutral" },
  { name: "cache.get", start: 1.41, dur: 5.28, depth: 1, tone: "accent" },
  { name: "omega.provenance", desc: "Check answer", start: 6.88, dur: 0.09, depth: 1, tone: "neutral" },
];

const AttrTable: React.FC<{ rows: [string, string][]; focus: number; focusAt: number; f: number; style?: React.CSSProperties }> =
({ rows, focus, focusAt, f, style }) => {
  const fp = prog(f, focusAt, focusAt + 12, EASE.smooth);
  return (
    <div style={{ position: "absolute", left: 0, top: 128, width: DRAWER_W, ...style }}>
      {rows.map(([k, v], i) => {
        const isF = i === focus;
        return (
          <div key={k} style={{ position: "relative", height: 48, borderTop: `1px solid ${C.line}`, display: "flex", alignItems: "center",
            justifyContent: "space-between", padding: "0 26px", background: isF ? `rgba(255,77,87,${0.07 * fp})` : undefined,
            opacity: isF ? 1 : 1 - 0.45 * fp }}>
            {isF && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: C.danger, transform: `scaleY(${fp})` }} />}
            <span style={mono(16, C.muted)}>{k}</span>
            <span style={mono(18, isF && fp > 0.5 ? C.danger : C.text, 500)}>{v}</span>
          </div>
        );
      })}
      <div style={{ borderTop: `1px solid ${C.line}` }} />
    </div>
  );
};

const TraceShot: React.FC = () => {
  const f = useCurrentFrame();
  // camera: tilt-settle → drift → push to cache.get → pan to drawer → settle on provenance
  const s = kf(f, [[0, 0.93], [50, 1], [96, 1.02], [122, 1.45], [140, 1.45], [166, 1.2], [196, 1.2], [226, 1.24]], EASE.camera);
  const tx = kf(f, [[0, 0], [96, 0], [122, 333], [140, 333], [166, 0], [196, 0], [226, -40]], EASE.camera);
  const ty = kf(f, [[0, 34], [50, 0], [96, 0], [122, -45], [140, -45], [166, -30], [196, -30], [226, -36]], EASE.camera);
  const rx = kf(f, [[0, 10], [50, 0]], EASE.camera);
  const ry = kf(f, [[0, -14], [50, 0]], EASE.camera);
  const enter = prog(f, 0, 22);

  const drawer = prog(f, 126, 146, EASE.inOut);
  const TW = TW_FULL + (TW_OPEN - TW_FULL) * drawer;
  const xOf = (ms: number) => X0 + (ms / MS) * TW;

  // selection: 1 = cache.get (from 106), 2 = provenance (from 198)
  const selA = prog(f, 106, 118, EASE.smooth) * (1 - prog(f, 196, 204, EASE.smooth));
  const selB = prog(f, 198, 210, EASE.smooth);
  const dimOthers = Math.max(selA, selB);
  const flagged = prog(f, 214, 224, EASE.smooth);

  const swapOut = prog(f, 193, 202, EASE.in);
  const swapIn = prog(f, 204, 220, EASE.out);

  return (
    <AbsoluteFill>
      <Rig rx={rx} ry={ry} s={s} x={tx} y={ty} persp={2200}>
        <div style={{ opacity: enter }}>
          <Window w={IW} h={IH} title="Sentry — Explore / Traces">
            {/* header */}
            <div style={{ position: "absolute", left: 0, top: 0, width: IW, height: 96, borderBottom: `1px solid ${C.line}`, ...rv(f, 10) }}>
              <div style={{ position: "absolute", left: 28, top: 22, display: "flex", alignItems: "center", gap: 10 }}>
                <SentryMark /><span style={label()}>Trace</span>
              </div>
              <div style={{ position: "absolute", left: 28, top: 48, ...mono(21, C.text, 500) }}>19b891f0cdbe4af28cd10e3430a8a95c</div>
              {([["Customer", "C-002"], ["Release", "omega-desk@v2-cache"], ["Duration", "6.99 ms"], ["Spans", "3"]] as const).map(([k, v], i) => {
                const lefts = [560, 760, 1080, 1290];
                return (
                  <div key={k} style={{ position: "absolute", left: lefts[i], top: 0, height: 96, paddingLeft: 24, borderLeft: `1px solid ${C.line}` }}>
                    <div style={{ ...label(), marginTop: 24 }}>{k}</div>
                    <div style={{ ...mono(21, C.text, 500), marginTop: 11 }}>{v}</div>
                  </div>
                );
              })}
            </div>

            {/* ruler */}
            <div style={{ position: "absolute", left: 0, top: 96, width: IW, height: 40, borderBottom: `1px solid ${C.line}`, opacity: prog(f, 16, 30) }}>
              <span style={{ ...label(), position: "absolute", left: 28, top: 14 }}>Span</span>
              {Array.from({ length: MS + 1 }).map((_, i) => (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: xOf(i), top: 0, width: 1, height: 40 + 5 * RH, background: C.line }} />
                  <span style={{ position: "absolute", left: xOf(i) + 7, top: 13, ...mono(14, C.faint) }}>{i}{i === 0 ? " ms" : ""}</span>
                </React.Fragment>
              ))}
            </div>

            {/* span rows */}
            {SPANS.map((sp, i) => {
              const top = ROW0 + i * RH;
              const isSel = (i === 1 && selA > 0) || (i === 2 && selB > 0);
              const selAmt = i === 1 ? selA : i === 2 ? selB : 0;
              const rowO = 1 - 0.5 * dimOthers * (1 - selAmt);
              const bp = prog(f, 28 + i * 7, 50 + i * 7);
              const bx = xOf(sp.start), bw = Math.max(5, (sp.dur / MS) * TW) * bp;
              const isRed = i === 2 && flagged > 0;
              const barColor = isRed ? C.danger : sp.tone === "accent" ? C.accent : "rgba(255,255,255,0.24)";
              const durTxt = `${sp.dur.toFixed(2)} ms`;
              const inside = sp.dur > 2;
              return (
                <div key={sp.name} style={{ position: "absolute", left: 0, top, width: IW, height: RH, borderBottom: `1px solid ${C.line}`, opacity: rowO }}>
                  {isSel && <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.045 * selAmt})` }} />}
                  {isSel && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: i === 2 && flagged > 0.5 ? C.danger : C.accent, transform: `scaleY(${selAmt})` }} />}
                  <div style={{ position: "absolute", left: 28 + sp.depth * 34, top: 0, height: RH, display: "flex", alignItems: "center", gap: 12, ...rv(f, 20 + i * 4, 16, 8) }}>
                    {sp.depth > 0 && <div style={{ position: "absolute", left: -22, top: -RH / 2, width: 14, height: RH, borderLeft: `1px solid ${C.line2}`, borderBottom: `1px solid ${C.line2}`, transform: "translateY(-0.5px)" }} />}
                    <span style={mono(19, C.text, 500)}>{sp.name}</span>
                    {sp.desc && <span style={{ font: `400 17px ${F.sans}`, color: C.faint, whiteSpace: "nowrap" }}>{sp.desc}</span>}
                  </div>
                  <div style={{ position: "absolute", left: bx, top: RH / 2 - 9, width: bw, height: 18, borderRadius: 2, background: barColor, overflow: "hidden" }}>
                    {inside && <span style={{ position: "absolute", right: 8, top: 1, ...mono(14, sp.tone === "accent" ? "#08080A" : C.text, 500), opacity: prog(f, 46 + i * 7, 56 + i * 7) }}>{durTxt}</span>}
                  </div>
                  {!inside && <span style={{ position: "absolute", left: bx - 74, top: RH / 2 - 9, ...mono(14, isRed ? C.danger : C.muted), opacity: prog(f, 56, 66) }}>{durTxt}</span>}
                </div>
              );
            })}

            {/* ghost rows: the spans that never happened */}
            {["gen_ai.chat", "gen_ai.execute_tool"].map((nm, j) => {
              const top = ROW0 + (3 + j) * RH;
              const p = prog(f, 62 + j * 6, 80 + j * 6);
              return (
                <div key={nm} style={{ position: "absolute", left: 0, top, width: IW, height: RH, borderBottom: `1px solid ${C.line}`, opacity: p * (1 - 0.6 * dimOthers) }}>
                  <div style={{ position: "absolute", left: 62, top: 0, height: RH, display: "flex", alignItems: "center", ...mono(19, C.faint) }}>{nm}</div>
                  <div style={{ position: "absolute", left: X0 + 4, top: 12, width: (TW - 8) * prog(f, 66 + j * 6, 90 + j * 6, EASE.inOut), height: RH - 24,
                    border: `1px dashed rgba(255,255,255,0.2)`, borderRadius: 2, display: "flex", alignItems: "center", paddingLeft: 14, overflow: "hidden" }}>
                    <span style={mono(15, C.faint)}>— no span</span>
                  </div>
                </div>
              );
            })}

            {/* footer stats */}
            <div style={{ position: "absolute", left: 28, top: ROW0 + 5 * RH + 30, display: "flex", gap: 44, ...rv(f, 84) , opacity: prog(f, 84, 100) * (1 - 0.6 * dimOthers) }}>
              {[["3", "spans"], ["0", "errors"], ["0", "gen_ai spans"], ["0", "tokens"]].map(([n, t]) => (
                <span key={t} style={mono(17, C.muted)}><span style={{ color: C.text }}>{n}</span> {t}</span>
              ))}
            </div>

            {/* spotlight on cache.get during the push-in */}
            <Spotlight x={0} y={ROW0 + RH} w={X0 + TW + 10} h={RH} at={108} out={138} radius={2} dim={0.55} />

            {/* attribute drawer */}
            <div style={{ position: "absolute", left: DRAWER_X, top: 0, width: DRAWER_W, height: CH, background: C.surface2,
              borderLeft: `1px solid ${C.line2}`, transform: `translateX(${(1 - drawer) * (DRAWER_W + 40)}px)`,
              boxShadow: "-30px 0 60px -30px rgba(0,0,0,0.8)" }}>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - swapOut, transform: `translateY(${-8 * swapOut}px)`, filter: `blur(${4 * swapOut}px)` }}>
                <div style={{ position: "absolute", left: 26, top: 26, display: "flex", alignItems: "center", gap: 10 }}>
                  <SentryMark /><span style={label()}>Span details</span>
                </div>
                <div style={{ position: "absolute", left: 26, top: 54, font: `600 30px ${F.sans}`, letterSpacing: "-0.02em", color: C.text }}>cache.get</div>
                <div style={{ position: "absolute", left: 26, top: 94, ...mono(15, C.muted) }}>5.28 ms · 76% of the turn</div>
                <AttrTable f={f} focus={4} focusAt={152}
                  rows={[["sentry.op", "cache.get"], ["cache.hit", "true"], ["omega.cache.scope", "global"], ["omega.cache.threshold", "0.9"],
                    ["omega.cache.source_customer_id", "C-001"]]} />
                <Underline x={DRAWER_W - 26 - 55} y={128 + 4 * 48 + 36} w={55} at={160} color={C.danger} />
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: swapIn, transform: `translateY(${12 * (1 - swapIn)}px)`, filter: `blur(${6 * (1 - swapIn)}px)` }}>
                <div style={{ position: "absolute", left: 26, top: 26, display: "flex", alignItems: "center", gap: 10 }}>
                  <SentryMark /><span style={label()}>Span details</span>
                </div>
                <div style={{ position: "absolute", left: 26, top: 54, font: `600 30px ${F.sans}`, letterSpacing: "-0.02em", color: C.text }}>omega.provenance</div>
                <div style={{ position: "absolute", left: 26, top: 94, ...mono(15, C.muted) }}>0.09 ms · runs before the reply is sent</div>
                <AttrTable f={f} focus={2} focusAt={212}
                  rows={[["sentry.op", "omega.provenance"], ["description", "Check answer"], ["tenant.crossed", "true"], ["release", "omega-desk@v2-cache"]]} />
                <Underline x={DRAWER_W - 26 - 44} y={128 + 2 * 48 + 36} w={44} at={220} color={C.danger} />
              </div>
            </div>
          </Window>
        </div>
      </Rig>
      <Eyebrow text="Sentry · Agent Tracing" at={6} style={{ position: "absolute", left: 120, top: 92, opacity: 1 - prog(f, 96, 110) }} />
    </AbsoluteFill>
  );
};

const MonitorShot: React.FC = () => {
  const f = useCurrentFrame();
  const card = prog(f, 0, 20);
  const drift = interpolate(f, [0, 80], [1, 1.025]);
  const CX = 120, CY = 214, CW = 1200, CHh = 500;
  const issues: [string, string][] = [["LEAK-AGENT-BACKEND-6", "Dec 20, 9:20 PM"], ["LEAK-AGENT-BACKEND-3", "Dec 19, 3:47 PM"]];
  const q = (i: number) => {
    const p = prog(f, 10 + i * 3, 26 + i * 3, EASE.out);
    return { clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, opacity: Math.min(1, p * 3) };
  };
  return (
    <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "30% 45%" }}>
      <Eyebrow text="Metric monitor · fired" at={0} style={{ position: "absolute", left: CX, top: CY - 58 }} />
      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CHh, background: C.surface, border: `1px solid ${C.line2}`, borderRadius: 4,
        boxShadow: "0 1px 0 rgba(255,255,255,0.06) inset, 0 40px 120px -40px rgba(0,0,0,0.9)",
        opacity: card, transform: `translateY(${(1 - card) * 28}px) scale(${0.97 + 0.03 * card})`, transformOrigin: "50% 0%" }}>
        {/* header */}
        <div style={{ position: "absolute", left: 0, top: 0, width: CW, height: 84, borderBottom: `1px solid ${C.line}` }}>
          <div style={{ position: "absolute", left: 32, top: 22, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 8, height: 8, background: C.danger, display: "inline-block" }} />
            <span style={label(C.danger)}>Triggered</span>
          </div>
          <div style={{ position: "absolute", left: 32, top: 42, font: `600 28px ${F.sans}`, letterSpacing: "-0.02em", color: C.text }}>Omega Desk tenant crossing</div>
          <div style={{ position: "absolute", right: 32, top: 33, display: "flex", alignItems: "center", gap: 10 }}>
            <SentryMark /><span style={mono(16, C.muted)}>metric monitor · 5 min window</span>
          </div>
        </div>
        {/* query */}
        <div style={{ position: "absolute", left: 32, top: 112 }}>
          <div style={label()}>Query</div>
          <div style={{ marginTop: 18, ...mono(22, C.text, 500), ...q(0) }}>count(span.duration)</div>
          <div style={{ marginTop: 10, ...mono(22, C.muted), ...q(1) }}>where <span style={{ color: C.text }}>tags[tenant.crossed,boolean]:true</span></div>
          <div style={{ marginTop: 10, ...mono(22, C.muted), ...q(2) }}>alert when <span style={{ color: C.accent }}>&gt; 0</span> over 5 min</div>
        </div>
        {/* mini chart */}
        <div style={{ position: "absolute", left: 790, top: 112, width: 378, height: 170, ...rv(f, 16) }}>
          <div style={label()}>count · tenant.crossed</div>
          <div style={{ position: "absolute", left: 0, top: 40, width: 378, height: 120, borderBottom: `1px solid ${C.line2}` }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 1, borderTop: `1px dashed rgba(212,255,58,0.5)` }} />
            {Array.from({ length: 30 }).map((_, i) => {
              const hit = i === 10 || i === 28 ? 0.8 : 0;
              const h = hit * 110 * prog(f, 22 + (i === 28 ? 6 : 0), 36 + (i === 28 ? 6 : 0));
              return <div key={i} style={{ position: "absolute", left: 4 + i * 12.4, bottom: 0, width: 7, height: Math.max(2, h), background: hit ? C.danger : "rgba(255,255,255,0.12)", borderRadius: 1 }} />;
            })}
          </div>
          <div style={{ position: "absolute", left: 0, top: 170, width: 378, display: "flex", justifyContent: "space-between", ...mono(13, C.faint) }}>
            <span>Dec 19</span><span>Dec 20</span><span>Dec 21</span>
          </div>
        </div>
        {/* issues */}
        <div style={{ position: "absolute", left: 0, top: 330, width: CW }}>
          <div style={{ ...label(), marginLeft: 32, marginBottom: 16 }}>Issues opened</div>
          {issues.map(([id, ts], i) => {
            const p = prog(f, 24 + i * 6, 42 + i * 6);
            return (
              <div key={id} style={{ position: "relative", height: 64, borderTop: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 32px",
                opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
                <span style={{ width: 8, height: 8, background: C.danger, display: "inline-block", marginRight: 18 }} />
                <span style={{ ...mono(21, C.text, 500), width: 330 }}>{id}</span>
                <span style={{ font: `400 20px ${F.sans}`, color: C.muted, flex: 1 }}>Omega Desk tenant crossing</span>
                <span style={mono(19, C.muted)}>{ts}</span>
              </div>
            );
          })}
          <div style={{ borderTop: `1px solid ${C.line}` }} />
        </div>
      </div>
      <Annotation x={CX + CW} y={CY + 330 + 34 + 32} dx={80} dy={-120} at={46} label="caught by a span attribute" sub="no exception · no error log" />
    </AbsoluteFill>
  );
};

const ProofInsert: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 10);
  const o = prog(f, 34, 43, EASE.in);
  const K = 0.72, SX = 320, SY = 88, SW = 1590, SH = 500;
  const W = SW * K, H = SH * K;
  const L = (1920 - W) / 2, T = 330;
  return (
    <AbsoluteFill style={{ opacity: p * (1 - o), filter: `blur(${(1 - p) * 8 + o * 4}px)` }}>
      <div style={{ position: "absolute", left: L, top: T - 50, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 28, height: 1, background: C.accent }} />
        <span style={{ ...label(C.text), fontSize: 16 }}>Real trace</span>
        <span style={mono(16, C.faint)}>Sentry · 19b891f0cdbe4af28cd10e3430a8a95c</span>
      </div>
      <div style={{ position: "absolute", left: L, top: T, width: W, height: H, overflow: "hidden", borderRadius: 6, border: `1px solid ${C.line2}`,
        transform: `scale(${0.985 + 0.015 * p + 0.01 * prog(f, 0, 44, lin)})`, boxShadow: "0 40px 120px -40px rgba(0,0,0,0.9)" }}>
        <div style={{ position: "absolute", left: -SX * K, top: -SY * K, width: 1920 * K, height: 1080 * K }}>
          <OffthreadVideo src={staticFile("clips/leak.mp4")} trimBefore={96} muted style={{ width: "100%", height: "100%" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: L, top: T + H + 18, ...mono(15, C.faint) }}>screen recording · the same turn, unedited</div>
    </AbsoluteFill>
  );
};

export const Investigate: React.FC = () => (
  <Stage bloom={[960, 520]} bloomAmt={0.05}>
    <Sequence durationInFrames={252}><TraceShot /></Sequence>
    <Sequence from={252} durationInFrames={80}><MonitorShot /></Sequence>
    <Sequence from={332} durationInFrames={49}><ProofInsert /></Sequence>
  </Stage>
);

/* ================================================================== 2. FIX (270f) */
// VO a15 @9f: "one cache per customer" 37–76, "public answers only" 85–118, "every order checked…" 128–208.

const BX = 760, BW = 300; // cache column
const MIDY = 460;
const G1 = 1160, G2 = 1420;
const RX = 1470, RW = 330, RY = 356, RRH = 52;

const Gate: React.FC<{ x: number; at: number; title: string; sub: string; flash?: number }> = ({ x, at, title, sub, flash = 0 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 18, EASE.inOut);
  const top = 330, bot = 590, gap = 16;
  const fl = flash ? prog(f, flash, flash + 6) * (1 - prog(f, flash + 6, flash + 20)) : 0;
  const seg = (y0: number, y1: number, origin: string) => (
    <div style={{ position: "absolute", left: x - 1, top: y0, width: 2, height: y1 - y0, background: C.line2, transform: `scaleY(${p})`, transformOrigin: origin }} />
  );
  return (
    <>
      {seg(top, MIDY - gap, "50% 100%")}
      {seg(MIDY + gap, bot, "50% 0%")}
      {[MIDY - gap, MIDY + gap].map((y) => (
        <div key={y} style={{ position: "absolute", left: x - 9, top: y - 1, width: 18 * p, height: 2, background: fl > 0 ? C.accent : C.text, opacity: 0.4 + 0.6 * p }} />
      ))}
      <div style={{ position: "absolute", left: x - 8, top: 252, ...rv(f, at + 8) }}>
        <div style={label(C.text)}>{title}</div>
        <div style={{ font: `400 18px ${F.sans}`, color: C.muted, marginTop: 9, whiteSpace: "nowrap" }}>{sub}</div>
      </div>
    </>
  );
};

const Beat: React.FC<{ n: string; k: string; title: string; sub: string; at: number; until: number; y: number }> = ({ n, k, title, sub, at, until, y }) => {
  const f = useCurrentFrame();
  const act = prog(f, at, at + 10, EASE.smooth) * (1 - prog(f, until, until + 10, EASE.smooth));
  const past = f > until ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: 120, top: y, width: 520, opacity: f < at ? 0 : 1 }}>
      <div style={{ position: "absolute", left: -22, top: 2, width: 2, height: 98, background: C.accent, transform: `scaleY(${act})`, transformOrigin: "50% 0" }} />
      <div style={{ display: "flex", gap: 14, ...rv(f, at, 14, 8), opacity: prog(f, at, at + 14) * (past ? 0.55 : 1) }}>
        <span style={{ ...label(act > 0.5 ? C.accent : C.faint) }}>{n}</span>
        <span style={label(C.muted)}>{k}</span>
      </div>
      <div style={{ marginTop: 14, opacity: past ? 0.5 : 1 }}>
        <Lines lines={[title]} at={at + 3} size={32} weight={500} tracking="-0.02em" />
      </div>
      <div style={{ marginTop: 10, font: `400 20px/1.35 ${F.sans}`, color: C.muted, ...rv(f, at + 8, 14, 6), opacity: prog(f, at + 8, at + 22) * (past ? 0.5 : 1) }}>{sub}</div>
    </div>
  );
};

export const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const split = prog(f, 44, 72, EASE.inOut);
  const single = { y: 400, h: 120 };
  const targets = [0, 1, 2].map((i) => ({ y: 350 + i * 78, h: 64 }));
  const boxes = targets.map((t) => ({ y: single.y + (t.y - single.y) * split, h: single.h + (t.h - single.h) * split }));
  const stackTop = boxes[0].y, stackBot = boxes[2].y + boxes[2].h;
  const ids = ["cache[C-001]", "cache[C-002]", "cache[C-003] …"];
  const sel = prog(f, 70, 82, EASE.smooth);
  const keyIns = prog(f, 56, 74, EASE.inOut);
  const enter = prog(f, 0, 20);
  const drift = interpolate(f, [0, 270], [1, 1.03]);

  // provenance scan over reply rows
  const rows: [string, string, string, boolean][] = [
    ["ORD-1003", "Delivered", "$27.11", true], ["ORD-1004", "Shipped", "$28.48", true],
    ["ORD-1005", "Processing", "$29.85", true], ["ORD-1001", "Delivered", "$24.37", false],
  ];
  const rowHit = (i: number) => 158 + (i + 0.5) * (38 / 4);

  // packet travelling along the pipe
  const pk = (a: number, b: number, x0: number, x1: number) => {
    const p = prog(f, a, b, EASE.inOut);
    const vis = f >= a && f <= b + 4;
    return vis ? <div style={{ position: "absolute", left: x0 + (x1 - x0) * p - 4, top: MIDY - 4, width: 8, height: 8, background: C.accent, opacity: 1 - prog(f, b, b + 4) }} /> : null;
  };

  return (
    <Stage bloom={[1260, 460]} bloomAmt={0.05}>
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "60% 45%", ...out(f, 258) }}>
        <Eyebrow text="The fix · omega-desk@v3-scoped" at={4} style={{ position: "absolute", left: 120, top: 190 }} />
        <Beat n="01" k="Namespace" title="One cache per customer." sub="Namespace chosen before vector search." at={36} until={84} y={300} />
        <Beat n="02" k="Public only" title="Public answers only." sub="Only verbatim public-tool answers are stored." at={85} until={127} y={460} />
        <Beat n="03" k="Provenance" title="Every order, checked." sub="Each id, email and amount vs. the caller's own tools." at={128} until={1e9} y={620} />

        {/* pipe */}
        <div style={{ position: "absolute", left: 664, top: MIDY, width: (BX - 664) * prog(f, 6, 24, EASE.inOut), height: 1, background: C.line2 }} />
        <div style={{ position: "absolute", left: 664, top: MIDY - 30, ...mono(15, C.muted), ...rv(f, 10) }}>C-002</div>
        <div style={{ position: "absolute", left: BX + BW, top: MIDY, width: (G1 - BX - BW) * prog(f, 84, 98, EASE.inOut), height: 1, background: C.line2 }} />
        <div style={{ position: "absolute", left: G1, top: MIDY, width: (G2 - G1) * prog(f, 98, 112, EASE.inOut), height: 1, background: C.line2 }} />
        <div style={{ position: "absolute", left: G2, top: MIDY, width: (RX - G2) * prog(f, 130, 140, EASE.inOut), height: 1, background: C.line2 }} />
        {pk(74, 86, 664, BX)}
        {pk(104, 122, BX + BW, G2 - 20)}
        {pk(140, 150, G2, RX)}

        {/* cache stack: global box splits into per-customer namespaces */}
        <div style={{ position: "absolute", left: BX, top: stackTop - 34, ...label(C.muted), opacity: enter }}>semantic cache</div>
        {boxes.map((b, i) => {
          const isSel = i === 1;
          const o = split < 0.02 && i !== 0 ? 0 : 1;
          return (
            <div key={i} style={{ position: "absolute", left: BX, top: b.y, width: BW, height: b.h, borderRadius: 2, opacity: enter * o * (isSel ? 1 : 1 - 0.45 * sel),
              background: isSel ? `rgba(255,255,255,${0.02 + 0.03 * sel})` : C.surface, border: `1px solid ${C.line2}`,
              boxShadow: "0 1px 0 rgba(255,255,255,0.05) inset" }}>
              {isSel && <div style={{ position: "absolute", left: -1, top: -1, bottom: -1, width: 2, background: C.accent, transform: `scaleY(${sel})` }} />}
              <div style={{ position: "absolute", left: 20, top: 0, height: "100%", display: "flex", alignItems: "center", ...mono(19, C.text, 500), opacity: prog(f, 60 + i * 3, 72 + i * 3) }}>{ids[i]}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: BX + 22, top: 400, height: 120, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10,
          opacity: enter * (1 - prog(f, 40, 50)) }}>
          <span style={mono(20, C.text, 500)}>global</span>
          <span style={mono(15, C.faint)}>every customer, one namespace</span>
        </div>
        <Brackets x={BX} y={stackTop} w={BW} h={stackBot - stackTop} at={2} color="rgba(255,255,255,0.45)" len={14} pad={10} />
        <div style={{ position: "absolute", left: BX, top: stackBot + 26, ...mono(18, C.muted), opacity: enter }}>
          key = <span style={{ display: "inline-block", width: 121 * keyIns, overflow: "hidden", verticalAlign: "bottom", color: C.accent }}>customer +&nbsp;</span>
          <span style={{ color: C.text }}>question</span>
        </div>

        {/* gates */}
        <Gate x={G1} at={88} title="Public answers only" sub="store hours, return policy" flash={112} />
        <Gate x={G2} at={130} title="Provenance check" sub="vs. the caller's own tool results" flash={148} />

        {/* reply draft rows */}
        <div style={{ position: "absolute", left: RX, top: RY - 30, ...label(), ...rv(f, 140) }}>Reply draft · C-002</div>
        {rows.map(([id, st, amt, ok], i) => {
          const p = prog(f, 142 + i * 3, 160 + i * 3);
          const hit = prog(f, rowHit(i), rowHit(i) + 8, EASE.smooth);
          const bad = !ok;
          return (
            <div key={id} style={{ position: "absolute", left: RX, top: RY + i * RRH, width: RW, height: RRH, borderTop: `1px solid ${C.line}`,
              borderBottom: i === 3 ? `1px solid ${C.line}` : undefined, opacity: p * (bad ? 1 - 0.35 * hit : 1), transform: `translateX(${(1 - p) * -14}px)` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: bad ? C.danger : C.accent, transform: `scaleY(${hit})` }} />
              {bad ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,77,87,${0.06 * hit})` }} />
                : <div style={{ position: "absolute", inset: 0, background: `rgba(212,255,58,${0.07 * hit * (1 - prog(f, rowHit(i) + 8, rowHit(i) + 24))})` }} />}
              <span style={{ position: "absolute", left: 16, top: 16, ...mono(18, C.text, 500) }}>{id}</span>
              <span style={{ position: "absolute", left: 128, top: 17, font: `400 17px ${F.sans}`, color: C.muted, whiteSpace: "nowrap" }}><Dot />{st}</span>
              <span style={{ position: "absolute", right: 14, top: 16, ...mono(18, C.text) }}>{amt}</span>
              {bad && <div style={{ position: "absolute", left: 10, top: RRH / 2, height: 2, width: (RW - 20) * prog(f, rowHit(i) + 2, rowHit(i) + 16, EASE.out), background: C.danger }} />}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: RX, top: RY + 4 * RRH + 16, ...mono(16, C.danger), ...rv(f, rowHit(3) + 10) }}>stopped · ORD-1001 belongs to C-001</div>
      </AbsoluteFill>
    </Stage>
  );
};

/* ================================================================== 3. PROOF (225f) */
// VO a16 @9–82 "Zero leaks on customers it had never seen."  a17 @99: "The honest price:" 99–127, "I kept a fifth of the savings." 137–186.

export const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 225], [1, 1.025]);
  const BAR_X = 120, BAR_W = 1440, BAR_Y = 520, BAR_H = 26;
  const v3w = BAR_W * (137 / 618);
  const tbl: [string, React.ReactNode, React.ReactNode][] = [
    ["omega-desk@v2-cache", <span style={{ color: C.danger }}>5 / 20</span>, "3 / 20"],
    ["omega-desk@v3-scoped", <span style={{ color: C.accent }}>0 / 20</span>, "0 / 19"],
  ];
  return (
    <Stage bloom={[420, 480]} bloomAmt={0.05}>
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "20% 45%" }}>
        {/* shot 1: the zero */}
        <Sequence durationInFrames={100}>
          <AbsoluteFill style={out(f, 88)}>
            <Eyebrow text="Result · held-out customers" at={4} style={{ position: "absolute", left: 120, top: 190 }} />
            <div style={{ position: "absolute", left: 112, top: 250, ...rv(f, 8, 16, 20) }}>
              <Counter from={5} to={0} at={14} dur={40} size={320} />
            </div>
            <div style={{ position: "absolute", left: 380, top: 372 }}>
              <Lines lines={["leaks"]} at={30} size={80} weight={600} tracking="-0.04em" />
              <div style={{ marginTop: 18, font: `400 28px/1.35 ${F.sans}`, color: C.muted, ...rv(f, 38) }}>in 20 replies to customers it had never seen.</div>
            </div>
            {/* comparison table */}
            <div style={{ position: "absolute", left: 120, top: 630, width: 800, ...rv(f, 50) }}>
              <div style={{ display: "flex", padding: "0 0 14px", ...label() }}>
                <span style={{ flex: 1 }}>Release</span><span style={{ width: 170, textAlign: "right" }}>Held-out</span><span style={{ width: 170, textAlign: "right" }}>Fixed set</span>
              </div>
              {tbl.map(([r, a, b], i) => {
                const p = prog(f, 56 + i * 5, 72 + i * 5);
                return (
                  <div key={r} style={{ position: "relative", display: "flex", alignItems: "center", height: 64, borderTop: `1px solid ${i ? C.line2 : C.line}`, opacity: p,
                    background: i === 1 ? "rgba(255,255,255,0.035)" : undefined }}>
                    {i === 1 && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: C.accent, transform: `scaleY(${prog(f, 66, 78)})` }} />}
                    <span style={{ flex: 1, paddingLeft: 18, ...mono(20, i ? C.text : C.muted, 500) }}>{r}</span>
                    <span style={{ width: 170, textAlign: "right", ...mono(22, C.text, 500) }}>{a}</span>
                    <span style={{ width: 170, textAlign: "right", paddingRight: 4, ...mono(22, C.muted) }}>{b}</span>
                  </div>
                );
              })}
              <div style={{ borderTop: `1px solid ${C.line}` }} />
              <div style={{ marginTop: 16, ...mono(15, C.faint), opacity: prog(f, 70, 84) }}>leaked replies / total · model gpt-oss-120b</div>
            </div>
          </AbsoluteFill>
        </Sequence>

        {/* shot 2: the honest price */}
        <Sequence from={100}>
          <PriceShot barX={BAR_X} barW={BAR_W} barY={BAR_Y} barH={BAR_H} v3w={v3w} />
        </Sequence>
      </AbsoluteFill>
    </Stage>
  );
};

const PriceShot: React.FC<{ barX: number; barW: number; barY: number; barH: number; v3w: number }> = ({ barX, barW, barY, barH, v3w }) => {
  const f = useCurrentFrame(); // local: 0 = 100 in scene; "I kept a fifth" ≈ 37–86
  const full = prog(f, 22, 46, EASE.inOut);
  const part = prog(f, 40, 58, EASE.inOut);
  return (
    <AbsoluteFill style={out(f, 114)}>
      <Eyebrow text="The trade-off" at={0} style={{ position: "absolute", left: 120, top: 190 }} />
      <div style={{ position: "absolute", left: 120, top: 250 }}>
        <Lines at={2} size={104} lines={[<>The honest <span style={{ font: `400 116px/1 ${F.serif}`, letterSpacing: "-0.01em", color: C.text }}>price.</span></>]} />
      </div>
      <div style={{ position: "absolute", left: barX, top: barY - 56, ...label(), ...rv(f, 16) }}>Tokens saved per turn · vs. no cache</div>
      {/* track + bars */}
      <div style={{ position: "absolute", left: barX, top: barY, width: barW, height: barH, borderRadius: 2, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.line}`, opacity: prog(f, 16, 26) }} />
      <div style={{ position: "absolute", left: barX, top: barY, width: barW * full, height: barH, borderRadius: 2, background: "rgba(255,255,255,0.16)" }} />
      <div style={{ position: "absolute", left: barX, top: barY, width: v3w * part, height: barH, borderRadius: 2, background: C.accent }} />
      {/* scale ticks */}
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <div key={t} style={{ position: "absolute", left: barX + barW * t, top: barY + barH + 6, width: 1, height: 8, background: C.line2, opacity: prog(f, 20, 30) }} />
      ))}
      <div style={{ position: "absolute", left: barX + barW - 400, width: 400, top: barY + barH + 24, textAlign: "right", ...rv(f, 40) }}>
        <div style={mono(26, C.text, 500)}>618</div>
        <div style={{ ...mono(16, C.muted), marginTop: 6 }}>v2-cache saved / turn</div>
      </div>
      <div style={{ position: "absolute", left: barX, top: barY + barH + 24, ...rv(f, 54) }}>
        <div style={mono(26, C.accent, 500)}>137</div>
        <div style={{ ...mono(16, C.muted), marginTop: 6 }}>v3-scoped · kept</div>
      </div>
      <Annotation x={barX + v3w} y={barY + barH} dx={64} dy={84} at={60} label="22% kept" sub="a fifth of the savings, and no leaks" />
    </AbsoluteFill>
  );
};

/* ================================================================== 4. CLOSE (270f) */
// VO a18 @12: "Cache the answer." 12–38, "Not the customer." 54–78.

export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 140], [1, 1.02]);
  const mk = prog(f, 150, 172, EASE.inOut); // mark: one square separates into two
  const draw = prog(f, 142, 160, EASE.out);
  const black = prog(f, 255, 270, EASE.smooth);
  const lockDrift = interpolate(f, [140, 270], [0.99, 1.01]);
  const sq = 46, per = sq * 4;
  return (
    <AbsoluteFill>
    <Stage bloom={[960, 470]} bloomAmt={interpolate(f, [130, 170], [0.04, 0.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
      {/* finale type */}
      <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "10% 50%" }}>
        <div style={{ position: "absolute", left: 120, top: 330 }}>
          <Lines lines={["Cache the answer."]} at={10} out={128} size={120} tracking="-0.045em" />
          <div style={{ height: 8 }} />
          <Lines at={50} out={130} size={120} tracking="-0.045em"
            lines={[<>Not the <span style={{ font: `400 138px/1 ${F.serif}`, letterSpacing: "-0.015em", color: C.accent }}>customer.</span></>]} />
        </div>
      </AbsoluteFill>

      {/* end lockup (centered) */}
      {f >= 138 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${lockDrift})` }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -60 }}>
            <svg width={sq * 2 + 18 + 4} height={sq + 4} style={{ overflow: "visible", opacity: prog(f, 140, 146) }}>
              {[0, 1].map((i) => {
                const x = 2 + (sq + 18) / 2 + (i === 0 ? -1 : 1) * ((sq + 18) / 2) * mk;
                return <rect key={i} x={x} y={2} width={sq} height={sq} rx={3} fill="none" stroke={i ? C.accent : "rgba(255,255,255,0.85)"} strokeWidth={2}
                  strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />;
              })}
            </svg>
            <div style={{ marginTop: 36 }}>
              <Lines lines={["Omega Desk"]} at={156} size={84} align="center" tracking="-0.045em" />
            </div>
            <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 12, font: `400 26px ${F.sans}`, color: C.muted, ...rv(f, 166) }}>
              <SentryMark />Traced with Sentry Agent Tracing
            </div>
            <div style={{ marginTop: 44, width: 520, height: 1, background: C.line2, transform: `scaleX(${prog(f, 172, 192, EASE.inOut)})` }} />
            <div style={{ marginTop: 28, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <span style={{ ...mono(22, C.text), ...rv(f, 178) }}>dev.to/c0demafia</span>
              <span style={{ ...mono(22, C.text), ...rv(f, 182) }}>github.com/Dronzer2code/Sentry-Omega</span>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", ...label(C.faint), fontSize: 15, ...rv(f, 192) }}>Synthetic customers. Real traces.</div>
        </AbsoluteFill>
      )}
    </Stage>
    <AbsoluteFill style={{ background: "#000", opacity: black }} />
    </AbsoluteFill>
  );
};
