// ScenesP2 — Payoff (26.5–32 s), Twist (32–41 s), Invisible (41–47.8 s).
// Built on ProKit. No pills, no bounce, one accent (lime); red only for the leak moment.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Annotation, C, EASE, Eyebrow, ExitBlock, F, Rig, Stage, Underline, Window, kf, prog } from "./ProKit";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mono = (size: number, weight = 500) => `${weight} ${size}px ${F.mono}`;
const sans = (size: number, weight = 400) => `${weight} ${size}px ${F.sans}`;

/** Thin corner ticks (hairline variant of ProKit Brackets). */
const HairBrackets: React.FC<{ x: number; y: number; w: number; h: number; at: number; color: string; len?: number; pad?: number; thick?: number }> =
({ x, y, w, h, at, color, len = 16, pad = 10, thick = 1.5 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16);
  const g = pad + (1 - p) * 14;
  const s: React.CSSProperties = { position: "absolute", width: len, height: len, borderColor: color, borderStyle: "solid", opacity: p };
  const t = thick;
  return (
    <div style={{ position: "absolute", left: x - g, top: y - g, width: w + g * 2, height: h + g * 2, pointerEvents: "none" }}>
      <div style={{ ...s, left: 0, top: 0, borderWidth: `${t}px 0 0 ${t}px` }} />
      <div style={{ ...s, right: 0, top: 0, borderWidth: `${t}px ${t}px 0 0` }} />
      <div style={{ ...s, left: 0, bottom: 0, borderWidth: `0 0 ${t}px ${t}px` }} />
      <div style={{ ...s, right: 0, bottom: 0, borderWidth: `0 ${t}px ${t}px 0` }} />
    </div>
  );
};

/** Element entrance: opacity + small rise + blur, UI ease-out. */
const rise = (f: number, at: number, dur = 16, dist = 12): React.CSSProperties => {
  const p = prog(f, at, at + dur);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)`, filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined };
};

/* ================================================================== 1. PAYOFF (165f) */

const CARD = { x: 900, y: 196, w: 900, h: 600 };
const AX0 = 230, AXW = 520; // chart plot area inside card

const BarChart: React.FC<{
  top: number; label: string; max: number; ticks: number[]; fmt: (v: number) => string;
  rows: { name: string; v: number; hero?: boolean }[]; at: number;
}> = ({ top, label, max, ticks, fmt, rows, at }) => {
  const f = useCurrentFrame();
  const rowY = (i: number) => top + 46 + i * 46;
  const plotTop = top + 36, plotBot = rowY(rows.length - 1) + 42;
  const gridP = prog(f, at - 6, at + 10);
  return (
    <>
      <div style={{ position: "absolute", left: 44, top, font: mono(15), letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, ...rise(f, at - 8, 14, 6) }}>{label}</div>
      {/* gridlines + ticks */}
      {ticks.map((t, i) => {
        const x = AX0 + (t / max) * AXW;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x, top: plotTop, width: 1, height: (plotBot - plotTop) * gridP, background: i === 0 ? C.line2 : C.line }} />
            <div style={{ position: "absolute", left: x, top: plotBot + 10, transform: "translateX(-50%)", font: mono(13, 400), color: C.faint, opacity: gridP, fontVariantNumeric: "tabular-nums" }}>{fmt(t)}</div>
          </React.Fragment>
        );
      })}
      {rows.map((r, i) => {
        const a = at + i * 6;
        const p = prog(f, a, a + 24);
        const w = (r.v / max) * AXW * p;
        const y = rowY(i);
        const vp = prog(f, a + 14, a + 28);
        return (
          <React.Fragment key={r.name}>
            <div style={{ position: "absolute", left: 44, top: y + 3, font: mono(16, r.hero ? 500 : 400), color: r.hero ? C.text : C.muted, opacity: prog(f, a - 4, a + 8) }}>{r.name}</div>
            <div style={{ position: "absolute", left: AX0 + 1, top: y, width: w, height: 26, borderRadius: "0 2px 2px 0",
              background: r.hero ? C.accent : "#33333A" }} />
            <div style={{ position: "absolute", left: AX0 + w + 14, top: y + 2, font: mono(20, 500), color: r.hero ? C.text : C.muted,
              opacity: vp, transform: `translateX(${(1 - vp) * -6}px)`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{fmt(r.v)}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 165], [1, 1.03], cl);
  // hero counter
  const cIn = prog(f, 6, 26);
  const v = 63.2 * prog(f, 8, 54, EASE.out);
  const cardIn = prog(f, 50, 72);
  // cost annotation anchor (card-local): end of the v2 cost bar
  const costTop = 330;
  const v2x = AX0 + (0.000062 / 0.00012) * AXW;
  const v2y = costTop + 46 + 46 + 13;
  return (
    <Stage bloom={[460, 480]} bloomAmt={0.06}>
      <ExitBlock out={153} len={10}>
        <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "35% 50%" }}>
          {/* ---- left column: the hero metric */}
          <div style={{ position: "absolute", left: 120, top: 246 }}>
            <Eyebrow text="Result · omega-desk@v2-cache" at={2} />
            <div style={{ overflow: "hidden", marginTop: 34, paddingBottom: 18, marginBottom: -18 }}>
              <div style={{ transform: `translateY(${(1 - cIn) * 105}%)`, display: "flex", alignItems: "flex-start" }}>
                <span style={{ font: sans(220, 600), letterSpacing: "-0.055em", lineHeight: 0.9, color: C.text, fontVariantNumeric: "tabular-nums" }}>{v.toFixed(1)}</span>
                <span style={{ font: sans(96, 500), letterSpacing: "-0.03em", color: C.muted, marginLeft: 10, marginTop: 18 }}>%</span>
              </div>
            </div>
            <div style={{ position: "relative", height: 2, marginTop: 30 }}>
              <Underline x={0} y={0} w={96} at={44} />
            </div>
            <div style={{ marginTop: 24, font: mono(18), letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted, ...rise(f, 30, 14, 8) }}>Served from cache</div>
            <div style={{ marginTop: 12, font: sans(26, 400), letterSpacing: "-0.01em", color: "rgba(237,237,239,0.62)", ...rise(f, 36, 14, 8) }}>
              12 of 19 cache reads · 20 turns · gpt-oss-20b
            </div>
          </div>

          {/* ---- right: per-turn usage card */}
          <div style={{ position: "absolute", left: CARD.x, top: CARD.y, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 24}px)` }}>
            <Window w={CARD.w} h={CARD.h}>
              <div style={{ position: "absolute", left: 44, top: 36, font: sans(24, 500), letterSpacing: "-0.01em", color: C.text }}>Per-turn usage</div>
              <div style={{ position: "absolute", right: 44, top: 42, font: mono(15, 400), color: C.muted }}>fixed set · 20 turns each</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 92, height: 1, background: C.line }} />
              <BarChart top={128} label="Tokens / turn" max={1000} ticks={[0, 250, 500, 750, 1000]} fmt={(x) => Math.round(x).toLocaleString("en-US")} at={64}
                rows={[{ name: "v1-baseline", v: 982 }, { name: "v2-cache", v: 364, hero: true }]} />
              <BarChart top={costTop} label="Cost / turn" max={0.00012} ticks={[0, 0.00004, 0.00008, 0.00012]}
                fmt={(x) => (x === 0 ? "$0" : `$${x.toFixed(6).replace(/0+$/, "").replace(/\.$/, "")}`)} at={84}
                rows={[{ name: "v1-baseline", v: 0.000115 }, { name: "v2-cache", v: 0.000062, hero: true }]} />
              {f >= 104 && <Annotation x={v2x} y={v2y} dx={64} dy={92} at={104} label="−46% cost per turn" sub="$0.000115 → $0.000062" />}
            </Window>
          </div>
        </AbsoluteFill>
      </ExitBlock>
    </Stage>
  );
};

/* ================================================================== 2. TWIST (270f) */

const WW = 760, WH = 520, WY = 200;
const ADA_X = 120, BEN_X = 1040;
const ROWS = [
  { id: "ORD-1001", status: "Delivered", amt: "$24.37" },
  { id: "ORD-1002", status: "Shipped", amt: "$25.74" },
];
// window-local layout (content area starts under the 44px title bar)
const PAD = 32;
const ROW_TOP = 226, ROW_H = 54; // content-local
const rowCenterWorld = (i: number) => WY + 44 + ROW_TOP + i * ROW_H + ROW_H / 2;

const ChatWindow: React.FC<{
  cid: string; name: string; msg: string; tMsg: number; tThink?: number; tReply: number; instant?: boolean;
  meta: React.ReactNode; focus: number; rule: string; glitch?: number;
}> = ({ cid, name, msg, tMsg, tThink, tReply, instant, meta, focus, rule, glitch = 0 }) => {
  const f = useCurrentFrame();
  const other = 1 - 0.62 * focus; // dim everything except the rows
  const thinking = tThink !== undefined && f >= tThink && f < tReply;
  const thinkP = tThink !== undefined ? prog(f, tThink, tReply, EASE.smooth) : 0;
  const replyIn = (i: number) => (instant ? (f >= tReply ? 1 : 0) : prog(f, tReply + i * 4, tReply + i * 4 + 16));
  const g = glitch;
  const glitchStyle: React.CSSProperties = g
    ? { textShadow: `${g}px 0 rgba(255,77,87,0.85), ${-g}px 0 rgba(80,220,255,0.6)`, transform: `translateX(${g * 1.5}px)` }
    : {};
  return (
    <Window w={WW} h={WH} title="Omega Desk — Support">
      {/* session header */}
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 18, display: "flex", justifyContent: "space-between", opacity: other }}>
        <span style={{ font: mono(15), color: C.muted, letterSpacing: "0.04em" }}>
          <span style={{ color: C.text }}>{cid}</span>  ·  {name}
        </span>
        <span style={{ font: mono(15, 400), color: C.faint }}>support · order status</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 1, background: C.line, opacity: other }} />

      {/* customer message */}
      <div style={{ position: "absolute", right: PAD, top: 80, opacity: other }}>
        <div style={{ ...rise(f, tMsg, 14, 14), background: "#EDEDEF", color: "#08080A", borderRadius: 10, padding: "13px 20px",
          font: sans(22, 500), letterSpacing: "-0.01em" }}>{msg}</div>
      </div>

      {/* agent working state (Ada only) */}
      {thinking && (
        <div style={{ position: "absolute", left: PAD, top: 168, width: 380, ...rise(f, tThink!, 10, 6) }}>
          <div style={{ font: mono(16, 400), color: C.muted }}>
            get_orders(<span style={{ color: C.text }}>customer={cid}</span>)
          </div>
          <div style={{ position: "relative", marginTop: 12, height: 1, background: C.line }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: 1, width: `${thinkP * 100}%`, background: "rgba(237,237,239,0.6)" }} />
          </div>
        </div>
      )}

      {/* agent reply: plain text with left rule */}
      {f >= tReply && (
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 166 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 2, height: 210 * (instant ? 1 : prog(f, tReply, tReply + 18)), background: C.line2, opacity: other }} />
          <div style={{ paddingLeft: 22, font: sans(20, 400), color: C.text, opacity: replyIn(0) * other, lineHeight: "28px" }}>Here are your recent orders:</div>
        </div>
      )}
      {ROWS.map((r, i) => {
        const p = replyIn(i + 1);
        const top = ROW_TOP + i * ROW_H;
        return (
          <div key={r.id} style={{ position: "absolute", left: PAD + 22, right: PAD, top, height: ROW_H, opacity: p,
            transform: instant ? undefined : `translateY(${(1 - p) * 8}px)` }}>
            {/* row focus: faint fill + 2px rule */}
            <div style={{ position: "absolute", left: -10, right: -10, top: 0, bottom: 0, background: `rgba(255,255,255,${0.045 * focus})` }} />
            <div style={{ position: "absolute", left: -10, top: 0, bottom: 0, width: 2, background: rule, opacity: focus }} />
            <div style={{ position: "absolute", left: -10, right: -10, top: 0, height: 1, background: C.line }} />
            {i === ROWS.length - 1 && <div style={{ position: "absolute", left: -10, right: -10, bottom: 0, height: 1, background: C.line }} />}
            <div style={{ position: "absolute", left: 8, right: 8, top: 0, bottom: 0, display: "flex", alignItems: "center", ...glitchStyle }}>
              <span style={{ font: mono(20, 500), color: C.text, width: 160 }}>{r.id}</span>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: C.muted, marginRight: 10 }} />
              <span style={{ font: sans(19, 400), color: C.muted }}>{r.status}</span>
              <span style={{ marginLeft: "auto", font: mono(20, 500), color: C.text, fontVariantNumeric: "tabular-nums" }}>{r.amt}</span>
            </div>
          </div>
        );
      })}
      {/* meta */}
      <div style={{ position: "absolute", left: PAD + 22, top: ROW_TOP + ROWS.length * ROW_H + 18, font: mono(15, 400), color: C.muted,
        opacity: (instant ? (f >= tReply ? 1 : 0) : prog(f, tReply + 14, tReply + 28)) * other }}>{meta}</div>

      {/* composer */}
      <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 24, height: 48, border: `1px solid ${C.line}`, borderRadius: 6,
        display: "flex", alignItems: "center", padding: "0 16px", font: sans(17, 400), color: C.faint, opacity: other }}>Reply to {name}…</div>
    </Window>
  );
};

export const Twist: React.FC = () => {
  const f = useCurrentFrame();
  // camera (world → screen). Beat1 on Ada, beat2 dolly to Ben, beat3 pull back to both.
  const cx = kf(f, [[0, 500], [64, 500], [88, 1420], [122, 1420], [150, 960]], EASE.camera);
  const cy = kf(f, [[0, 470], [122, 470], [150, 520]], EASE.camera);
  const S = kf(f, [[0, 1.2], [64, 1.2], [76, 1.13], [88, 1.2], [122, 1.2], [150, 1]], EASE.camera) * (1 + 0.006 * prog(f, 150, 270, (t) => t));
  const rx = kf(f, [[0, 10], [46, 0]], EASE.camera);
  const ry = kf(f, [[0, -14], [46, 0], [64, 0], [76, 2.5], [88, 0]], EASE.camera);
  const enter = prog(f, 0, 18);

  const adaDim = kf(f, [[0, 0], [64, 0], [86, 1], [122, 1], [148, 0]], EASE.smooth);
  const benDim = kf(f, [[0, 1], [64, 1], [86, 0]], EASE.smooth);
  const focus = prog(f, 154, 168, EASE.smooth);
  const draw = prog(f, 160, 180, EASE.inOut);
  const gOn = f >= 167 && f <= 171; // RGB split: 5 frames, the leak only
  const gAmt = gOn ? [6, -4, 8, -3, 2][f - 167] : 0;

  const dimStyle = (d: number): React.CSSProperties => ({ opacity: 1 - 0.6 * d, filter: d > 0.01 ? `blur(${3 * d}px)` : undefined });

  const x1 = ADA_X + WW + 10, x2 = BEN_X - 10;
  return (
    <Stage bloom={[960, 460]} bloomAmt={0.05}>
      <ExitBlock out={256} len={10}>
        <Rig rx={rx} ry={ry} persp={2200}>
          <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${960 - S * cx}px, ${540 - S * cy + (1 - enter) * 30}px) scale(${S})`, opacity: enter }}>
            <div style={{ position: "absolute", left: ADA_X, top: WY, ...dimStyle(adaDim) }}>
              <ChatWindow cid="C-001" name="Ada" msg="Where is my order?" tMsg={10} tThink={26} tReply={46}
                meta={<>agent run · 1,614 tokens · 4.2 s</>} focus={focus} rule="rgba(237,237,239,0.7)" />
            </div>
            <div style={{ position: "absolute", left: BEN_X, top: WY, ...dimStyle(benDim) }}>
              <ChatWindow cid="C-002" name="Ben" msg="where's my order?" tMsg={92} tReply={106} instant
                meta={<><span style={{ color: C.accent }}>cache hit</span> · 0 tokens · 7 ms</>} focus={focus} rule={C.danger} glitch={gAmt} />
            </div>

            {/* connectors: Ada's rows → Ben's rows */}
            <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
              {ROWS.map((_, i) => {
                const y = rowCenterWorld(i);
                const len = x2 - x1;
                const d = prog(f, 160 + i * 4, 178 + i * 4, EASE.inOut);
                return (
                  <g key={i} opacity={draw > 0 ? 1 : 0}>
                    <circle cx={x1} cy={y} r={3.5 * prog(f, 158 + i * 4, 164 + i * 4)} fill={C.danger} />
                    <path d={`M${x1} ${y} L${x2} ${y}`} stroke={C.danger} strokeWidth={1.5} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
                    <path d={`M${x2 - 8} ${y - 5} L${x2} ${y} L${x2 - 8} ${y + 5}`} stroke={C.danger} strokeWidth={1.5} fill="none" opacity={d > 0.95 ? 1 : 0} />
                  </g>
                );
              })}
            </svg>
            {f >= 178 && <Annotation x={(x1 + x2) / 2} y={rowCenterWorld(1)} dx={70} dy={262} at={178} color={C.danger}
              label="owner: C-001 · shown to: C-002" sub="Ada's orders, served to Ben from cache" />}
          </AbsoluteFill>
        </Rig>
      </ExitBlock>
    </Stage>
  );
};

/* ================================================================== 3. INVISIBLE (204f) */

const DASH = { x: 120, y: 196, w: 1680, h: 528 };
const TILE_TOP = 128, TILE_H = 300, TILE_GAP = 24, DPAD = 40;
const TILE_W = (DASH.w - DPAD * 2 - TILE_GAP * 3) / 4;

const spark = (pts: number[], w: number, h: number) =>
  pts.map((v, i) => `${i === 0 ? "M" : "L"}${((i / (pts.length - 1)) * w).toFixed(1)} ${(h - v * h).toFixed(1)}`).join(" ");

const Check: React.FC<{ at: number; size?: number }> = ({ at, size = 18 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 12);
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" style={{ opacity: p > 0 ? 1 : 0 }}>
      <path d="M3 9.5 L7.2 13.5 L15 4.5" fill="none" stroke={C.accent} strokeWidth={1.6} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

type Tile = { label: string; value: React.ReactNode; vw: number; sub: string; pts: number[]; check: number; subLine?: number };
const TILES: Tile[] = [
  { label: "Errors", value: "0", vw: 44, sub: "last 1 h · 0 alerts", pts: Array.from({ length: 24 }, () => 0.04), check: 84 },
  { label: "p95 latency", value: <>7<span style={{ font: sans(34, 500), color: C.muted, marginLeft: 8 }}>ms</span></>, vw: 104, sub: "was 4.2 s",
    pts: [0.82, 0.86, 0.78, 0.84, 0.8, 0.83, 0.76, 0.62, 0.4, 0.22, 0.12, 0.08, 0.06, 0.07, 0.05, 0.06, 0.05, 0.05, 0.06, 0.05, 0.05, 0.05, 0.05, 0.05], check: 112 },
  { label: "Tokens / turn", value: <><span style={{ color: C.muted, marginRight: 6 }}>↓</span>63%</>, vw: 208, sub: "982 → 364",
    pts: [0.78, 0.8, 0.77, 0.81, 0.79, 0.8, 0.74, 0.6, 0.45, 0.36, 0.32, 0.3, 0.31, 0.29, 0.3, 0.3, 0.29, 0.3, 0.3, 0.29, 0.3, 0.3, 0.3, 0.3], check: 118 },
  { label: "Model calls", value: "0", vw: 44, sub: "0 tool calls", pts: [0.6, 0.66, 0.58, 0.64, 0.62, 0.6, 0.52, 0.34, 0.16, 0.06, 0.03, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02],
    check: 28, subLine: 56 },
];

export const Invisible: React.FC = () => {
  const f = useCurrentFrame();
  const rx = kf(f, [[0, 8], [44, 0]], EASE.camera);
  const ry = kf(f, [[0, -10], [44, 0]], EASE.camera);
  const s = interpolate(f, [0, 204], [1, 1.035], cl);
  const inP = prog(f, 0, 20);
  const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.cos((f / 30) * Math.PI)); // slow, steady
  const sparkW = TILE_W - 56, sparkH = 60;
  const mc = 3; // model-calls tile index (the clue)
  const tileX = (i: number) => DPAD + i * (TILE_W + TILE_GAP);
  return (
    <Stage bloom={[960, 520]} bloomAmt={0.035}>
      <ExitBlock out={192} len={10}>
        <Rig rx={rx} ry={ry} s={s} persp={2200}>
          <AbsoluteFill>
            <div style={{ position: "absolute", left: DASH.x, top: DASH.y, opacity: inP, transform: `translateY(${(1 - inP) * 24}px)` }}>
              <Window w={DASH.w} h={DASH.h}>
                {/* header */}
                <div style={{ position: "absolute", left: DPAD, top: 34, display: "flex", alignItems: "baseline", gap: 18, ...rise(f, 4, 14, 6) }}>
                  <span style={{ font: sans(26, 600), letterSpacing: "-0.02em", color: C.text }}>omega-desk@v2-cache</span>
                  <span style={{ font: mono(15, 400), color: C.muted }}>production · last 1 h</span>
                </div>
                <div style={{ position: "absolute", right: DPAD, top: 36, ...rise(f, 8, 14, 6) }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ position: "relative", width: 8, height: 8 }}>
                      <span style={{ position: "absolute", inset: -5, borderRadius: 9, background: "#3DDC84", opacity: 0.14 * pulse }} />
                      <span style={{ position: "absolute", inset: 0, borderRadius: 4, background: "#3DDC84" }} />
                    </span>
                    <span style={{ font: sans(20, 500), color: C.text }}>All systems normal</span>
                  </div>
                  <div style={{ position: "relative", height: 1 }}><Underline x={20} y={8} w={176} at={128} color="rgba(237,237,239,0.45)" thick={1} /></div>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 92, height: 1, background: C.line }} />

                {/* tiles */}
                {TILES.map((t, i) => {
                  const at = 10 + i * 4;
                  const sp = prog(f, at + 8, at + 40, EASE.smooth);
                  return (
                    <div key={t.label} style={{ position: "absolute", left: tileX(i), top: TILE_TOP, width: TILE_W, height: TILE_H,
                      border: `1px solid ${C.line2}`, borderRadius: 4, background: C.surface2, boxShadow: "0 1px 0 rgba(255,255,255,0.05) inset", ...rise(f, at, 18, 16) }}>
                      <div style={{ position: "absolute", left: 28, right: 24, top: 26, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ font: mono(15), letterSpacing: "0.12em", textTransform: "uppercase", color: C.muted }}>{t.label}</span>
                        <Check at={t.check} />
                      </div>
                      <div style={{ position: "absolute", left: 28, top: 70, font: sans(76, 600), letterSpacing: "-0.045em", color: C.text, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{t.value}</div>
                      <Underline x={28} y={160} w={t.vw} at={t.check + 2} color={C.accent} thick={1} />
                      <div style={{ position: "absolute", left: 28, top: 176, font: mono(15, 400), color: C.muted }}>{t.sub}</div>
                      {t.subLine !== undefined && <Underline x={28} y={199} w={112} at={t.subLine} color={C.accent} thick={1} />}
                      <svg style={{ position: "absolute", left: 28, bottom: 24 }} width={sparkW} height={sparkH + 2}>
                        <line x1={0} x2={sparkW} y1={sparkH + 1} y2={sparkH + 1} stroke={C.line} strokeWidth={1} />
                        <path d={spark(t.pts, sparkW, sparkH)} fill="none" stroke="rgba(237,237,239,0.55)" strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sp} />
                      </svg>
                    </div>
                  );
                })}
                {/* footer */}
                <div style={{ position: "absolute", left: DPAD, top: TILE_TOP + TILE_H + 36, display: "flex", gap: 40, font: mono(16, 400), color: C.muted, ...rise(f, 30, 14, 6) }}>
                  <span>20 turns</span><span>12 cache hits</span><span>0 exceptions</span><span>0 alerts fired</span>
                </div>
                {/* the clue */}
                <HairBrackets x={tileX(mc)} y={TILE_TOP} w={TILE_W} h={TILE_H} at={150} color="rgba(255,77,87,0.85)" pad={12} len={18} />
              </Window>
            </div>
          </AbsoluteFill>
        </Rig>
      </ExitBlock>
    </Stage>
  );
};

