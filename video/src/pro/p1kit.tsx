// p1kit — small helpers for scenes P1 (Hook / Real / Setup). Built on ProKit; no pills.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, EASE, F, prog } from "./ProKit";

/** Element entrance: opacity + blur 6→0 + y 12→0 (per-word / per-block standard). */
export const Rise: React.FC<{ at: number; dur?: number; y?: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> =
({ at, dur = 14, y = 12, out = 1e9, children, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur);
  const o = prog(f, out, out + 10, EASE.in);
  return <div style={{ opacity: p * (1 - o), transform: `translateY(${(1 - p) * y - o * 8}px)`, filter: `blur(${(1 - p) * 6 + o * 4}px)`, ...style }}>{children}</div>;
};

/** Odometer slot: spins `spins` full cycles and lands on digit `to`, with velocity blur. */
export const RollDigit: React.FC<{ to: number; at: number; dur?: number; spins?: number; size: number; color?: string; weight?: number }> =
({ to, at, dur = 32, spins = 2, size, color = C.text, weight = 600 }) => {
  const f = useCurrentFrame();
  const total = spins * 10 + to;
  const pos = prog(f, at, at + dur, EASE.out) * total;
  const vel = Math.abs(prog(f + 1, at, at + dur, EASE.out) - prog(f - 1, at, at + dur, EASE.out)) / 2 * total; // digits / frame
  const lh = size;
  return (
    <span style={{ display: "inline-block", height: lh, overflow: "hidden", verticalAlign: "top", opacity: prog(f, at - 4, at + 4) }}>
      <span style={{ display: "block", transform: `translateY(${-pos * lh}px)`, filter: `blur(${Math.min(vel * 3.5, 9)}px)` }}>
        {Array.from({ length: total + 1 }, (_, i) => (
          <span key={i} style={{ display: "block", height: lh, font: `${weight} ${size}px/1 ${F.sans}`, letterSpacing: "-0.04em", color, fontVariantNumeric: "tabular-nums" }}>{i % 10}</span>
        ))}
      </span>
    </span>
  );
};

/** Vertical flip between two labels inside a mask (old rises out, new rises in). */
export const Flip: React.FC<{ from: React.ReactNode; to: React.ReactNode; at: number; dur?: number; h: number }> = ({ from, to, at, dur = 16, h }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, EASE.inOut);
  return (
    <span style={{ position: "relative", display: "inline-block", height: h, overflow: "hidden", verticalAlign: "top" }}>
      <span style={{ display: "block", height: h, transform: `translateY(${-p * 100}%)`, opacity: 1 - p }}>{from}</span>
      <span style={{ position: "absolute", left: 0, top: 0, height: h, whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 100}%)` }}>{to}</span>
    </span>
  );
};

/** Leader: accent dot, hairline that draws, then a two-line mono label. Inline (flex item). */
export const Leader: React.FC<{ at: number; len?: number; label: React.ReactNode; sub?: string; opacity?: number }> = ({ at, len = 120, label, sub, opacity = 1 }) => {
  const f = useCurrentFrame();
  const p1 = prog(f, at, at + 8), p2 = prog(f, at + 4, at + 18), p3 = prog(f, at + 12, at + 26);
  return (
    <div style={{ display: "flex", alignItems: "center", opacity }}>
      <div style={{ width: 7, height: 7, borderRadius: 4, background: C.accent, transform: `scale(${p1})` }} />
      <div style={{ width: len * p2, height: 1, background: C.line2, marginLeft: 10 }} />
      <div style={{ marginLeft: 16 + (1 - p3) * -8, opacity: p3, whiteSpace: "nowrap" }}>
        <div style={{ font: `500 20px ${F.mono}`, color: C.text }}>{label}</div>
        {sub && <div style={{ font: `400 15px ${F.mono}`, color: C.muted, marginTop: 6, letterSpacing: "0.04em" }}>{sub}</div>}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- shared chat UI spec */

export const CustomerMsg: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "flex", justifyContent: "flex-end" }}>
    <div style={{ background: "#EDEDEF", color: "#08080A", font: `500 22px ${F.sans}`, letterSpacing: "-0.01em", padding: "12px 18px", borderRadius: 10 }}>{text}</div>
  </div>
);

export const AgentMsg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ borderLeft: `2px solid ${C.line2}`, paddingLeft: 16, font: `400 20px/1.4 ${F.sans}`, color: C.text }}>{children}</div>
);

const dotColor: Record<string, string> = { Delivered: "#EDEDEF", Shipped: "#8A8A93", Processing: "#55555E" };
export const OrderRow: React.FC<{ id: string; status: string; amount: string; last?: boolean }> = ({ id, status, amount, last }) => (
  <div style={{ display: "flex", alignItems: "center", height: 48, borderTop: `1px solid ${C.line}`, borderBottom: last ? `1px solid ${C.line}` : undefined }}>
    <span style={{ width: 150, font: `500 20px ${F.mono}`, color: C.text }}>{id}</span>
    <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, font: `400 18px ${F.sans}`, color: C.muted }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: dotColor[status] ?? C.muted }} />{status}
    </span>
    <span style={{ font: `500 20px ${F.sans}`, color: C.text, fontVariantNumeric: "tabular-nums" }}>{amount}</span>
  </div>
);

export const MetaLine: React.FC<{ text: string }> = ({ text }) => <div style={{ font: `400 15px ${F.mono}`, color: C.muted }}>{text}</div>;

/** Point on a cubic bezier. */
export const bez = (t: number, p0: number, p1: number, p2: number, p3: number) => {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
};
