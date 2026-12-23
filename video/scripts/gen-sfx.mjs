// Synthesizes a small SFX kit as 16-bit mono WAVs. Deterministic, no downloads.
import { writeFileSync, mkdirSync } from "node:fs";
const SR = 44100;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, data) {
  const b = Buffer.alloc(44 + data.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + data.length * 2, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36);
  b.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => b.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32000, 44 + i * 2));
  mkdirSync("public/sfx", { recursive: true }); writeFileSync(`public/sfx/${name}.wav`, b);
}
const gen = (sec, f) => Array.from({ length: Math.floor(sec * SR) }, (_, i) => f(i / SR, i));
// whoosh: band-limited noise with swelling envelope
let lp = 0; wav("whoosh", gen(0.55, (t) => { lp += (rnd() - lp) * (0.05 + 0.25 * Math.sin(Math.PI * t / 0.55));
  return lp * Math.pow(Math.sin(Math.PI * t / 0.55), 2) * 1.6; }));
// hit: sine thump with pitch drop + click
wav("hit", gen(0.9, (t) => Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-t * 18)) * t) * Math.exp(-t * 4.5) * 0.95
  + rnd() * Math.exp(-t * 90) * 0.35));
// tick: short high blip
wav("tick", gen(0.06, (t) => Math.sin(2 * Math.PI * 2200 * t) * Math.exp(-t * 80) * 0.5));
// riser: rising filtered noise + sine sweep
let lp2 = 0; wav("riser", gen(1.6, (t) => { lp2 += (rnd() - lp2) * (0.02 + 0.3 * t / 1.6);
  return (lp2 * 0.8 + Math.sin(2 * Math.PI * (200 + 600 * t * t) * t) * 0.15) * Math.pow(t / 1.6, 2); }));
// glitch: bit-crushed noise bursts
wav("glitch", gen(0.35, (t, i) => (Math.floor(i / 220) % 3 === 0 ? Math.round(rnd() * 4) / 4 : 0) * 0.45 * (1 - t / 0.35)));
// chime: soft bell for the fix
wav("chime", gen(1.4, (t) => [880, 1320, 1760].reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (3 + k)) / (k + 2), 0) * 0.7));
console.log("sfx ok");
