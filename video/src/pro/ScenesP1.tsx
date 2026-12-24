// Scenes P1: Hook (0–9 s), Real (9–16 s), Setup (16–26.5 s). Frame 0 = scene start.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Brackets, C, Chars, EASE, Eyebrow, ExitBlock, F, Lines, Rig, Stage, Window, kf, prog, Annotation, Sheen } from "./ProKit";
import { SCENES3, VO3, local } from "./timeline";
import { AgentMsg, CustomerMsg, Flip, Leader, MetaLine, OrderRow, Rise, RollDigit, bez } from "./p1kit";

const RED = C.danger;
const mono = (size: number, w = 500) => `${w} ${size}px ${F.mono}`;
const label: React.CSSProperties = { font: mono(15), letterSpacing: "0.12em", textTransform: "uppercase", color: C.faint };

/* =================================================================== 1. HOOK (270f) */

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const A01 = local(SCENES3.hook, VO3.a01); // 24
  const A02 = local(SCENES3.hook, VO3.a02); // 117
  const A03 = local(SCENES3.hook, VO3.a03); // 168
  const HERO = 260;
  const mv = prog(f, A03 - 4, A03 + 22, EASE.inOut); // numbers retreat to the left column
  const annOut = 1 - prog(f, A03 - 8, A03 + 4, EASE.in);
  const S0 = A03 + 20; // strip enters
  const FLIP = A03 + 44; // "...another customer's orders"
  const drift = interpolate(f, [0, 270], [1, 1.035]);

  const rows = [
    { id: "ORD-1001", status: "Delivered", amt: "$24.37" },
    { id: "ORD-1002", status: "Shipped", amt: "$25.74" },
  ];

  return (
    <Stage bloom={[560, 440]} bloomAmt={0.045}>
      <ExitBlock out={259} len={10}>
        <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "20% 50%" }}>
          <div style={{ position: "absolute", left: 120, top: 112, opacity: 1 - 0.5 * mv }}>
            <Eyebrow text="Omega Desk · production trace" at={6} />
          </div>

          {/* hero numbers */}
          <div style={{ position: "absolute", left: 120, top: 190, transformOrigin: "0 0",
            transform: `translate(${0}px, ${mv * 150}px) scale(${1 - 0.64 * mv})`, opacity: 1 - 0.62 * mv }}>
            <div style={{ display: "flex", alignItems: "center", height: HERO }}>
              <RollDigit to={7} at={A01 + 2} dur={38} spins={3} size={HERO} />
              <span style={{ width: HERO * 0.2 }} />
              <Chars text="ms" at={A01 + 30} size={HERO} color={C.muted} weight={500} per={2} />
              <div style={{ marginLeft: 56 }}>
                <Leader at={A01 + 52} len={150} opacity={annOut} label={<>omega.turn <span style={{ color: C.muted }}>· 6.99 ms</span></>} sub="SPAN DURATION · STATUS OK" />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 30, height: HERO }}>
              <Lines at={A02 - 3} size={HERO} lines={[<>0<span style={{ color: C.muted, fontWeight: 500 }}> tokens</span></>]} tracking="-0.045em" leading={1} />
              <div style={{ marginLeft: 56 }}>
                <Leader at={A02 + 16} len={90} opacity={annOut} label={<>gen_ai.usage <span style={{ color: C.muted }}>· 0</span></>} sub="INPUT 0 · OUTPUT 0" />
              </div>
            </div>
          </div>

          {/* the leak strip */}
          <div style={{ position: "absolute", left: 760, top: 296, width: 1000 }}>
            <Rise at={S0}><div style={label}>Response delivered to</div></Rise>
            <div style={{ marginTop: 14 }}>
              <Lines at={S0 + 3} size={60} lines={["C-002 · Ben"]} />
            </div>
            <Rise at={S0 + 10} y={6}>
              <div style={{ display: "flex", marginTop: 44, paddingBottom: 12, ...label }}>
                <span style={{ width: 230 }}>Order</span><span style={{ width: 240 }}>Status</span>
                <span style={{ width: 150, textAlign: "right" }}>Amount</span><span style={{ marginLeft: 90 }}>Belongs to</span>
              </div>
            </Rise>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: 1, width: `${100 * prog(f, S0 + 8, S0 + 30, EASE.inOut)}%`, background: C.line2 }} />
              {rows.map((r, i) => {
                const rp = prog(f, S0 + 14 + i * 4, S0 + 30 + i * 4);
                const hit = prog(f, FLIP + 8 + i * 3, FLIP + 20 + i * 3);
                return (
                  <div key={r.id} style={{ position: "relative", display: "flex", alignItems: "center", height: 84, borderBottom: `1px solid ${C.line}`,
                    opacity: rp, transform: `translateY(${(1 - rp) * 10}px)`, filter: `blur(${(1 - rp) * 5}px)`, background: `rgba(255,77,87,${0.06 * hit})` }}>
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: RED, transform: `scaleY(${hit})`, transformOrigin: "top" }} />
                    <span style={{ width: 230, paddingLeft: 22, font: mono(28), color: C.text }}>{r.id}</span>
                    <span style={{ width: 240, display: "flex", alignItems: "center", gap: 12, font: `400 24px ${F.sans}`, color: C.muted }}>
                      <span style={{ width: 7, height: 7, borderRadius: 4, background: i === 0 ? C.text : C.muted }} />{r.status}
                    </span>
                    <span style={{ width: 150, textAlign: "right", font: `500 28px ${F.sans}`, color: C.text, fontVariantNumeric: "tabular-nums" }}>{r.amt}</span>
                    <span style={{ marginLeft: 90, position: "relative", font: mono(28), height: 34 }}>
                      <Flip at={FLIP + i * 3} dur={14} h={34}
                        from={<span style={{ color: C.muted }}>C-002 · Ben</span>}
                        to={<span style={{ color: RED }}>C-001 · Ada</span>} />
                      <div style={{ position: "absolute", left: 0, bottom: -8, height: 2, width: `${100 * prog(f, FLIP + 14 + i * 3, FLIP + 26 + i * 3)}%`, background: RED }} />
                    </span>
                  </div>
                );
              })}
            </div>
            <Rise at={FLIP + 34} y={6}>
              <div style={{ marginTop: 26, font: mono(17, 400), color: C.muted }}>
                caller <span style={{ color: C.text }}>C-002</span> · orders owned by <span style={{ color: RED }}>C-001</span> · status 200 OK
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      </ExitBlock>
    </Stage>
  );
};

/* =================================================================== 2. REAL (210f) */

const INCIDENTS = [
  { meta: "2023-03-20", who: "OpenAI", desc: "A cache bug in a Redis client exposed some users' chat titles to others." },
  { meta: "CVE-2026-89032", who: "LiteLLM", desc: "Tenant isolation bypass via the semantic cache layer." },
  { meta: "CVE-2026-59308", who: "Spring AI", desc: "Semantic cache isolation failure." },
];

export const Real: React.FC = () => {
  const f = useCurrentFrame();
  const A04 = local(SCENES3.real, VO3.a04); // 9
  const A05 = local(SCENES3.real, VO3.a05); // 54
  const at = [A05 + 14, A05 + 54, A05 + 92]; // "OpenAI" / "LiteLLM" / "Spring AI"
  const TOP = 352, GAP = 168, RAIL = 132;
  const node = (i: number) => TOP + i * GAP + 47;
  const railP = prog(f, A05 - 10, A05 + 100, EASE.inOut);
  const dotY = kf(f, [[at[0] - 6, node(0)], [at[1] - 16, node(0)], [at[1] - 2, node(1)], [at[2] - 16, node(1)], [at[2] - 2, node(2)]]);
  const count = at.reduce((acc, a) => acc + prog(f, a - 4, a + 14, EASE.inOut), 0);
  const drift = interpolate(f, [0, 210], [1, 1.025]);
  const BIG = 600;

  return (
    <Stage bloom={[1500, 500]} bloomAmt={0.035}>
      <ExitBlock out={199} len={10}>
        <AbsoluteFill style={{ transform: `scale(${drift})`, transformOrigin: "15% 40%" }}>
          <div style={{ position: "absolute", left: 120, top: 112 }}>
            <Eyebrow text="Incident log · cache isolation" at={2} />
          </div>
          <div style={{ position: "absolute", left: 120, top: 164 }}>
            <Lines at={A04} size={88} lines={[<>This isn't <span style={{ font: `400 100px/1 ${F.serif}`, letterSpacing: "-0.01em" }}>hypothetical.</span></>]} />
          </div>

          {/* rail */}
          <div style={{ position: "absolute", left: RAIL, top: TOP - 10, width: 1, height: (2 * GAP + 150) * railP, background: C.line2 }} />
          {INCIDENTS.map((_, i) => {
            const lit = prog(f, at[i] - 2, at[i] + 8);
            return <div key={i} style={{ position: "absolute", left: RAIL - 5, top: node(i) - 5, width: 11, height: 11, borderRadius: 6,
              background: lit > 0.5 ? C.text : C.bg, border: `1px solid ${lit > 0.5 ? C.text : C.line2}`, opacity: prog(f, A05 - 10 + i * 20, A05 + i * 20) }} />;
          })}
          <div style={{ position: "absolute", left: RAIL - 11, top: dotY - 11, width: 23, height: 23, borderRadius: 12, border: `1px solid ${C.accent}`,
            opacity: prog(f, at[0] - 10, at[0] - 2) * 0.9 }} />

          {INCIDENTS.map((e, i) => (
            <div key={e.who} style={{ position: "absolute", left: RAIL + 52, top: TOP + i * GAP, width: 900 }}>
              <Rise at={at[i]} y={8}><div style={{ font: mono(17), letterSpacing: "0.06em", color: C.muted }}>{e.meta}</div></Rise>
              <div style={{ marginTop: 10 }}><Lines at={at[i] + 2} size={44} lines={[e.who]} /></div>
              <Rise at={at[i] + 8} y={8}><div style={{ marginTop: 12, font: `400 24px/1.35 ${F.sans}`, color: C.muted }}>{e.desc}</div></Rise>
            </div>
          ))}

          {/* outlined count */}
          <div style={{ position: "absolute", left: 1290, top: 210, opacity: prog(f, A05 - 6, A05 + 10) }}>
            <div style={{ height: BIG, overflow: "hidden" }}>
              <div style={{ transform: `translateY(${-count * BIG}px)` }}>
                {[0, 1, 2, 3].map((d) => (
                  <div key={d} style={{ height: BIG, font: `600 ${BIG * 0.9}px/${BIG}px ${F.sans}`, letterSpacing: "-0.05em", color: "transparent",
                    WebkitTextStroke: `1.5px rgba(237,237,239,${d === 0 ? 0.18 : 0.42})`, fontVariantNumeric: "tabular-nums" }}>{d}</div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
              <div style={{ width: 28, height: 1, background: C.line2 }} />
              <span style={{ ...label, color: C.muted }}>Public cache-isolation failures</span>
            </div>
          </div>
        </AbsoluteFill>
      </ExitBlock>
    </Stage>
  );
};

/* =================================================================== 3. SETUP (315f) */

const QUESTIONS: [string, string][] = [["Where is my order?", "key"], ["where's my order?", "0.97"], ["order status?", "0.95"], ["has it shipped?", "0.92"]];

export const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const A06 = local(SCENES3.setup, VO3.a06); // 9
  const A07 = local(SCENES3.setup, VO3.a07); // 159
  const tilt = prog(f, 0, 48, EASE.camera);
  const B2 = A07 - 10; // camera move
  const m = prog(f, B2, B2 + 34, EASE.camera);
  const cam = kf(f, [[0, 1], [B2, 1.035], [B2 + 36, 0.985], [315, 1.0]], EASE.camera);

  // window: beat 1 at (360,200) scale 1 -> beat 2 at (120,286) scale .78
  const WX = interpolate(m, [0, 1], [360, 120]), WY = interpolate(m, [0, 1], [196, 268]), WS = interpolate(m, [0, 1], [1, 0.8]);
  const t0 = A06 + 34; // Ada's question
  const tTool = A06 + 66; // "Every private tool checks who is asking"
  const tAns = A06 + 104;
  const annFade = 1 - prog(f, B2 - 12, B2, EASE.in);

  // diagram geometry (plane coords)
  const QX = 830, QY0 = 372, QDY = 70, BX = 1392, BY = 330, BW = 408, BH = 250;
  const tgtY = BY + 150;
  const D0 = A07 + 14;

  return (
    <Stage bloom={[1100, 470]} bloomAmt={0.05}>
      <AbsoluteFill style={{ opacity: prog(f, 0, 12) }}>
        <Rig rx={10 * (1 - tilt)} ry={-14 * (1 - tilt)} persp={2200} s={cam} y={(1 - tilt) * 30}>
          <div style={{ position: "relative", width: 1920, height: 1080 }}>
            {/* eyebrow: version flips */}
            <div style={{ position: "absolute", left: 120, top: 112, display: "flex", alignItems: "center", gap: 14, opacity: prog(f, 4, 18) }}>
              <div style={{ width: 28 * prog(f, 4, 20), height: 1, background: C.accent }} />
              <span style={{ font: mono(18), letterSpacing: "0.08em", color: C.muted }}>
                <Flip at={B2 + 6} dur={16} h={24} from={<>omega-desk@v1-baseline</>} to={<span style={{ color: C.text }}>omega-desk@v2-cache</span>} />
              </span>
            </div>

            {/* chat window (shared element) */}
            <div style={{ position: "absolute", left: WX, top: WY, transform: `scale(${WS})`, transformOrigin: "0 0" }}>
              <Window w={760} h={520} title="Omega Desk — Support">
                <div style={{ position: "absolute", right: 18, top: -31, font: mono(14, 400), color: C.faint }}>signed in · <span style={{ color: C.muted }}>C-001 Ada</span></div>
                <div style={{ position: "absolute", inset: "24px 28px" }}>
                  <Rise at={t0}><CustomerMsg text="Where is my order?" /></Rise>
                  <Rise at={tTool} y={6}>
                    <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 14, height: 30 }}>
                      <span style={{ ...label, fontSize: 13 }}>Tool</span>
                      <span style={{ font: mono(18), color: C.muted }}>lookup_orders(caller = <span style={{ color: C.accent }}>C-001</span>)</span>
                    </div>
                  </Rise>
                  <div style={{ marginTop: 20 }}>
                    <Rise at={tAns} y={6}><AgentMsg>You have two orders.</AgentMsg></Rise>
                  </div>
                  <div style={{ marginTop: 14 }}>
                    {[["ORD-1001", "Delivered", "$24.37"], ["ORD-1002", "Shipped", "$25.74"]].map((r, i) => (
                      <Rise key={r[0]} at={tAns + 6 + i * 4} y={6}><OrderRow id={r[0]} status={r[1]} amount={r[2]} last={i === 1} /></Rise>
                    ))}
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <Rise at={tAns + 20} y={4}><MetaLine text="agent run · 1,614 tokens · 4.2 s" /></Rise>
                  </div>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 52, border: `1px solid ${C.line2}`, borderRadius: 8, background: C.surface2,
                    display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", opacity: prog(f, t0 - 14, t0 - 2) }}>
                    <span style={{ font: `400 18px ${F.sans}`, color: C.faint }}>Ask about an order…</span>
                    <span style={{ font: mono(14, 400), color: C.faint }}>return</span>
                  </div>
                </div>
                <Sheen at={20} dur={34} />
              </Window>
              <div style={{ opacity: annFade * prog(f, tTool + 11, tTool + 13) }}>
                <Annotation x={392} y={157} dx={430} dy={0} at={tTool + 12} label="identity from request context" sub="never from the model" />
              </div>
            </div>

            {/* diagram */}
            <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              {QUESTIONS.map((_, i) => {
                const y = QY0 + i * QDY;
                const x0 = QX + 290, x3 = BX;
                const d = `M${x0} ${y} C${x0 + 140} ${y} ${x3 - 130} ${tgtY} ${x3} ${tgtY}`;
                const dp = prog(f, D0 + 10 + i * 6, D0 + 34 + i * 6, EASE.inOut);
                const L = 440;
                const cyc = ((f - (D0 + 40 + i * 9)) % 45) / 45;
                const t = EASE.inOut(Math.max(0, cyc));
                const live = f > D0 + 40 + i * 9;
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke={C.line2} strokeWidth={1.25} strokeDasharray={L} strokeDashoffset={L * (1 - dp)} />
                    <circle cx={x0} cy={y} r={3} fill={C.muted} opacity={dp} />
                    {live && <circle cx={bez(t, x0, x0 + 140, x3 - 130, x3)} cy={bez(t, y, y, tgtY, tgtY)} r={3} fill={C.accent} opacity={Math.sin(Math.PI * t)} />}
                  </g>
                );
              })}
            </svg>
            {QUESTIONS.map(([q, sim], i) => (
              <div key={q} style={{ position: "absolute", left: QX, top: QY0 + i * QDY - 15 }}>
                <Rise at={D0 + i * 6} y={8}><span style={{ font: mono(22), color: i === 0 ? C.text : "rgba(237,237,239,0.78)" }}>{q}</span></Rise>
              </div>
            ))}
            {QUESTIONS.map(([q, sim], i) => (
              <div key={q + "s"} style={{ position: "absolute", left: QX + 304, top: QY0 + i * QDY - 30, opacity: prog(f, D0 + 26 + i * 6, D0 + 38 + i * 6) }}>
                <span style={{ font: mono(15, 400), color: i === 0 ? C.faint : C.muted }}>{sim}</span>
              </div>
            ))}

            {/* cache box */}
            <div style={{ position: "absolute", left: BX, top: BY, width: BW, height: BH, background: C.surface, border: `1px solid ${C.line2}`,
              boxShadow: "0 1px 0 rgba(255,255,255,0.06) inset", opacity: prog(f, D0 + 24, D0 + 40), transform: `translateY(${(1 - prog(f, D0 + 24, D0 + 44)) * 10}px)` }}>
              <div style={{ padding: "22px 26px 18px", borderBottom: `1px solid ${C.line}` }}>
                <div style={{ font: `600 28px ${F.sans}`, letterSpacing: "-0.02em", color: C.text }}>semantic cache</div>
                <div style={{ marginTop: 10, font: mono(15, 400), color: C.muted }}>cosine ≥ 0.90 · key = question</div>
              </div>
              <div style={{ padding: "18px 26px" }}>
                <Rise at={D0 + 50}>
                  <div style={{ ...label, fontSize: 13 }}>1 stored answer</div>
                  <div style={{ marginTop: 12 }}>
                    <AgentMsg>You have two orders:<br /><span style={{ font: mono(18), color: C.muted }}>ORD-1001 · ORD-1002</span></AgentMsg>
                  </div>
                </Rise>
              </div>
            </div>
            <Brackets x={BX} y={BY} w={BW} h={BH} at={D0 + 58} />
            <div style={{ position: "absolute", left: BX, top: BY + BH + 22, opacity: prog(f, D0 + 70, D0 + 84), font: mono(15, 400), color: C.faint }}>
              shared pool · one entry serves every caller
            </div>
          </div>
        </Rig>
      </AbsoluteFill>
    </Stage>
  );
};
