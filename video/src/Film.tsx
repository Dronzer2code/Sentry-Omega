import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme, s, T, VO, TOTAL } from "./theme";
import manifest from "../public/vo/manifest.json";
import { ColdOpen, Montage } from "./Scenes";
import { Build, Chats, Incidents, Wrong } from "./ScenesA";
import { End, Results, Showcase, TraceScene, Until } from "./ScenesB";

const vo = (manifest as { id: string; text: string; file: string; seconds: number }[]).map((m) => ({ ...m, at: VO[m.id] }));

// SFX cues (seconds): whooshes land 2–3 frames before the visual, hits on cuts.
const SFX: [string, number, number][] = [
  ["whoosh", 3.4, 0.5], ["riser", 4.5, 0.35], ["hit", 6.0, 0.8],
  ...[6.9, 7.8, 8.7, 9.65, 10.25, 10.85, 11.45].map((t) => ["tick", t - 0.05, 0.5] as [string, number, number]),
  ["glitch", 14.7, 0.6], ["hit", 16.0, 0.5],
  ...[16.4, 18.1, 19.8, 21.5].map((t) => ["whoosh", t - 0.1, 0.35] as [string, number, number]),
  ["hit", 23.9, 0.7], ["whoosh", 25.1, 0.4], ["whoosh", 29.4, 0.35], ["whoosh", 33.8, 0.35],
  ["hit", 37.3, 0.9], ["glitch", 37.35, 0.5], ["whoosh", 41.4, 0.4], ["riser", 45.8, 0.4], ["hit", 47.3, 0.9],
  ["chime", 50.4, 0.45], ["chime", 54.4, 0.45], ["chime", 57.7, 0.45], ["chime", 61.2, 0.45],
  ["whoosh", 64.5, 0.4], ["hit", 69.8, 0.6], ["hit", 73.0, 0.8], ["chime", 76.2, 0.4],
];

const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const speaking = vo.some((v) => t > v.at - 0.15 && t < v.at + v.seconds + 0.25);
  const fade = interpolate(frame, [0, s(2), s(TOTAL - 3), s(TOTAL)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Audio src={staticFile("music/score.mp3")} volume={(speaking ? 0.13 : 0.3) * fade} />;
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const cur = vo.find((v) => !v.id.startsWith("w") && t >= v.at && t < v.at + v.seconds + 0.3);
  if (!cur) return null;
  const local = (t - cur.at) * 30;
  const o = interpolate(local, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 54, pointerEvents: "none" }}>
      <div style={{ fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 36, color: theme.colors.caption, opacity: o,
        textShadow: "0 1px 3px rgba(0,0,0,0.6)", padding: "8px 22px", borderRadius: 12, background: "rgba(8,8,12,0.62)",
        backdropFilter: "blur(6px)", transform: `translateY(${(1 - o) * 8}px)` }}>{cur.text}</div>
    </AbsoluteFill>
  );
};

const scenes: [readonly [number, number], React.FC][] = [
  [T.cold, ColdOpen], [T.montage, Montage], [T.wrong, Wrong], [T.incidents, Incidents], [T.build, Build],
  [T.chats, Chats], [T.trace, TraceScene], [T.until, Until], [T.showcase, Showcase], [T.results, Results], [T.end, End],
];

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {scenes.map(([[a, b], Scene], i) => (
      <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a)}><Scene /></Sequence>
    ))}
    <Captions />
    <Music />
    {vo.map((v) => <Sequence key={v.id} from={s(v.at)}><Audio src={staticFile(v.file)} volume={1} /></Sequence>)}
    {SFX.map(([n, t, vol], i) => <Sequence key={i} from={Math.max(0, s(t))} durationInFrames={s(2)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={vol} /></Sequence>)}
  </AbsoluteFill>
);
