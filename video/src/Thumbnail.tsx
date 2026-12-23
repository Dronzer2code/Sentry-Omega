// YouTube thumbnail (1280×720 still): bold condensed type left, 3D glass "cache leak" illustration right.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";

const ANTON = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const GEIST = loadGeist("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
const MONO = loadGeistMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const LIME = "#D4FF3A", RED = "#FF3B4E", PURPLE = "#8B5CF6";

const Glass: React.FC<{ style: React.CSSProperties; children: React.ReactNode; glow?: string }> = ({ style, children, glow }) => (
  <div style={{ position: "absolute", borderRadius: 22, padding: "18px 20px", backdropFilter: "blur(10px)",
    background: "linear-gradient(155deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.07))",
    border: `2px solid ${glow ?? "rgba(255,255,255,0.22)"}`,
    boxShadow: `0 30px 60px -10px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.3)${glow ? `, 0 0 50px ${glow}88` : ""}`, ...style }}>{children}</div>
);
const Row: React.FC<{ id: string; hot?: boolean }> = ({ id, hot }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, padding: "9px 14px", borderRadius: 11,
    background: hot ? "rgba(212,255,58,0.16)" : "rgba(255,255,255,0.07)", border: `1.5px solid ${hot ? LIME : "rgba(255,255,255,0.12)"}` }}>
    <span style={{ font: `700 20px ${MONO}`, color: hot ? LIME : "#fff" }}>{id}</span>
    <span style={{ font: `700 18px ${GEIST}`, color: "#fff" }}>{id.endsWith("1") ? "$24.37" : "$25.74"}</span>
  </div>
);

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 90% at 72% 45%, #2A1450 0%, #120A24 40%, #07060B 75%)", overflow: "hidden" }}>
    {/* floor grid */}
    <AbsoluteFill style={{ perspective: 600 }}>
      <div style={{ position: "absolute", left: -800, right: -800, top: 470, height: 900, transformOrigin: "50% 0%", transform: "rotateX(72deg)",
        backgroundImage: `linear-gradient(${PURPLE}55 2px, transparent 2px), linear-gradient(90deg, ${PURPLE}55 2px, transparent 2px)`, backgroundSize: "70px 70px",
        maskImage: "linear-gradient(180deg, transparent, #000 25%, transparent 85%)", WebkitMaskImage: "linear-gradient(180deg, transparent, #000 25%, transparent 85%)" }} />
    </AbsoluteFill>
    {/* glows */}
    <div style={{ position: "absolute", left: 640, top: 120, width: 620, height: 520, borderRadius: "50%", background: `radial-gradient(circle, ${LIME}30, transparent 65%)`, filter: "blur(20px)" }} />
    <div style={{ position: "absolute", left: -120, top: 200, width: 700, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${PURPLE}40, transparent 65%)`, filter: "blur(30px)" }} />

    {/* ---------- illustration (right) ---------- */}
    <div style={{ position: "absolute", left: 660, top: 30, width: 620, height: 680, perspective: 1100 }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: "rotateY(-16deg) rotateX(8deg)" }}>
        {/* Ada card (back) */}
        <Glass style={{ left: 110, top: 50, width: 290, transform: "translateZ(-120px) rotate(-6deg)", opacity: 0.85 }}>
          <div style={{ font: `700 22px ${GEIST}`, color: "#fff" }}>Ada <span style={{ font: `500 16px ${MONO}`, color: "rgba(255,255,255,0.55)" }}>C-001</span></div>
          <Row id="ORD-1001" /><Row id="ORD-1002" />
        </Glass>
        {/* cache cube */}
        <div style={{ position: "absolute", left: 210, top: 250, width: 170, height: 170, borderRadius: 30, transform: "rotate(10deg)",
          background: "linear-gradient(150deg, rgba(255,255,255,0.25), rgba(255,255,255,0.05))", border: `3px solid ${LIME}`,
          boxShadow: `0 0 70px ${LIME}aa, inset 0 0 40px ${LIME}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {[80, 104, 64].map((w, i) => <div key={i} style={{ width: w, height: 8, borderRadius: 4, background: i === 1 ? LIME : "rgba(255,255,255,0.7)" }} />)}
          <div style={{ font: `700 15px ${MONO}`, color: LIME, letterSpacing: 3, marginTop: 6 }}>CACHE</div>
        </div>
        {/* shards */}
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.3, r = 130 + (i % 4) * 26;
          return <div key={i} style={{ position: "absolute", left: 295 + Math.cos(a) * r, top: 335 + Math.sin(a) * r * 0.8, width: 10 + (i % 3) * 8, height: 6 + (i % 2) * 8,
            background: i % 3 ? LIME : "#fff", transform: `rotate(${i * 47}deg)`, boxShadow: `0 0 14px ${LIME}`, opacity: 0.9, clipPath: "polygon(0 0, 100% 30%, 70% 100%)" }} />;
        })}
        {/* beam + flying chip */}
        <svg width={640} height={680} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M 330 330 C 420 300, 440 420, 520 470" stroke={LIME} strokeWidth={7} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${LIME})` }} />
        </svg>
        <div style={{ position: "absolute", left: 360, top: 330, padding: "12px 22px", borderRadius: 999, background: LIME, color: "#0A0A0B",
          font: `700 24px ${MONO}`, transform: "rotate(14deg) translateZ(80px)", boxShadow: `0 0 40px ${LIME}` }}>ORD-1001</div>
        {/* Ben card (front) */}
        <Glass glow={LIME} style={{ left: 300, top: 430, width: 320, transform: "translateZ(90px) rotate(4deg)" }}>
          <div style={{ font: `700 22px ${GEIST}`, color: "#fff" }}>Ben <span style={{ font: `500 16px ${MONO}`, color: "rgba(255,255,255,0.55)" }}>C-002</span></div>
          <Row id="ORD-1001" hot /><Row id="ORD-1002" hot />
          <div style={{ marginTop: 10, font: `700 16px ${MONO}`, color: LIME }}>cache hit · 0 tokens · 7 ms</div>
        </Glass>
      </div>
    </div>
    {/* trace magnifier */}
    <div style={{ position: "absolute", right: 40, top: 40, width: 150, height: 150, borderRadius: "50%", border: `6px solid ${PURPLE}`,
      background: "rgba(139,92,246,0.18)", boxShadow: `0 0 40px ${PURPLE}aa`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
      {[70, 52, 86].map((w, i) => <div key={i} style={{ width: w, height: 10, borderRadius: 3, background: i === 2 ? LIME : "rgba(255,255,255,0.8)", alignSelf: "flex-start", marginLeft: 30 + i * 6 }} />)}
      <div style={{ font: `700 16px ${MONO}`, color: "#fff", letterSpacing: 3 }}>TRACE</div>
    </div>

    {/* ---------- type (left) ---------- */}
    <div style={{ position: "absolute", left: 56, top: 48 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999,
        background: `linear-gradient(90deg, ${PURPLE}, #6D28D9)`, font: `800 30px ${GEIST}`, color: "#fff", letterSpacing: 1,
        boxShadow: `0 10px 30px ${PURPLE}66` }}>AI AGENT</div>
    </div>
    <div style={{ position: "absolute", left: 44, top: 118, font: `400 206px/0.92 ${ANTON}`, letterSpacing: "-0.01em",
      backgroundImage: `linear-gradient(180deg, #F4FF9A 0%, ${LIME} 45%, #8BD400 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
      filter: `drop-shadow(0 8px 0 #2B3A00) drop-shadow(0 0 30px ${LIME}66)` }}>0 TOKENS</div>
    <div style={{ position: "absolute", left: 50, top: 352, font: `400 64px/1 ${ANTON}`, color: "#fff", letterSpacing: "0.01em" }}>SENT TO THE</div>
    <div style={{ position: "absolute", left: 46, top: 418, font: `400 150px/0.95 ${ANTON}`, color: "#fff", fontStyle: "italic",
      transform: "skewX(-6deg)", textShadow: "0 8px 0 rgba(0,0,0,0.55)" }}>WRONG</div>
    <div style={{ position: "absolute", left: 46, top: 556, font: `400 112px/0.95 ${ANTON}`, color: "#fff", fontStyle: "italic", transform: "skewX(-6deg)",
      textShadow: "0 8px 0 rgba(0,0,0,0.55)" }}>CUSTOMER</div>
    <svg width={520} height={40} style={{ position: "absolute", left: 40, top: 668 }}>
      <path d="M6 26 C 120 10, 300 6, 512 14" stroke={RED} strokeWidth={13} fill="none" strokeLinecap="round" />
    </svg>
  </AbsoluteFill>
);
