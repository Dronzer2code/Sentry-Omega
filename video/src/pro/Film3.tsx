// v3 master: SaaS-launch-style film assembled from the three scene files.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import manifest from "../../public/vo3/manifest.json";
import { C, F } from "./ProKit";
import { SCENES3, VO3, TOTAL3, s } from "./timeline";
import { Hook, Real, Setup } from "./ScenesP1";
import { Payoff, Twist, Invisible } from "./ScenesP2";
import { Investigate, Fix, Proof, Close } from "./ScenesP3";

const vo = (manifest as { id: string; text: string; file: string; seconds: number }[]).map((m) => ({ ...m, at: VO3[m.id] }));

const SCENES: [readonly [number, number], React.FC][] = [
  [SCENES3.hook, Hook], [SCENES3.real, Real], [SCENES3.setup, Setup], [SCENES3.payoff, Payoff], [SCENES3.twist, Twist],
  [SCENES3.invisible, Invisible], [SCENES3.investigate, Investigate], [SCENES3.fix, Fix], [SCENES3.proof, Proof], [SCENES3.close, Close],
];

// Minimal sound design: soft whoosh on each scene cut, low hit on the leak reveal and the trace reveal.
const SFX: [string, number, number][] = [
  ...[9, 16, 26.5, 32, 41, 47.8, 60.5, 69.5, 77].map((t) => ["whoosh", t - 0.12, 0.18] as [string, number, number]),
  ["hit", 5.7, 0.35], ["hit", 36.95, 0.45], ["glitch", 37.55, 0.18], ["hit", 51.1, 0.3], ["chime", 69.9, 0.18], ["hit", 77.4, 0.3],
];

const Music: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const speaking = vo.some((v) => t > v.at - 0.2 && t < v.at + v.seconds + 0.3);
  const fade = interpolate(f, [0, s(1.5), s(TOTAL3 - 3), s(TOTAL3)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Audio src={staticFile("music/score.mp3")} volume={(speaking ? 0.11 : 0.24) * fade} />;
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cur = vo.find((v) => t >= v.at && t < v.at + v.seconds + 0.35);
  if (!cur) return null;
  const o = interpolate((t - cur.at) * 30, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 58, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1400, textAlign: "center", font: `500 30px/1.35 ${F.sans}`, letterSpacing: "-0.005em", color: C.text, opacity: 0.92 * o,
        textShadow: "0 2px 12px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)", transform: `translateY(${(1 - o) * 6}px)` }}>{cur.text}</div>
    </AbsoluteFill>
  );
};

export const Film3: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {SCENES.map(([[a, b], Scene], i) => (
      <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a)}><Scene /></Sequence>
    ))}
    <Captions />
    <Music />
    {vo.map((v) => <Sequence key={v.id} from={s(v.at)}><Audio src={staticFile(v.file)} volume={1} /></Sequence>)}
    {SFX.map(([n, t, vol], i) => <Sequence key={i} from={s(t)} durationInFrames={s(2)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={vol} /></Sequence>)}
  </AbsoluteFill>
);
