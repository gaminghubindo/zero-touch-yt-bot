import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SAMPLE_RATE = 22050;

function writeMonoWav(filePath, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
}

function makeArray(durationSec) {
  return new Float32Array(Math.floor(SAMPLE_RATE * durationSec));
}

function generateCoin(outDir) {
  const samples = makeArray(0.32);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = t < 0.08 ? 987.77 : 1318.51;
    const env = Math.exp(-t * 11);
    const wave = Math.sin(2 * Math.PI * freq * t) > 0 ? 0.55 : -0.55;
    samples[i] = wave * env * 0.45;
  }
  writeMonoWav(path.join(outDir, "coin.wav"), samples);
}

function generateVanish(outDir) {
  const samples = makeArray(0.28);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 720 * Math.exp(-t * 9.5) + 95;
    const env = Math.exp(-t * 10);
    const tone = Math.sin(2 * Math.PI * freq * t);
    const noise = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    samples[i] = (tone * 0.7 + noise * 0.15) * env * 0.55;
  }
  writeMonoWav(path.join(outDir, "vanish.wav"), samples);
}

function generateBoom(outDir) {
  const samples = makeArray(0.75);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 140 * Math.exp(-t * 5.2) + 36;
    const env = Math.exp(-t * 4.4);
    const sub = Math.sin(2 * Math.PI * freq * t);
    const punch = Math.sin(2 * Math.PI * (freq * 2) * t) * Math.exp(-t * 18);
    samples[i] = (sub * 0.85 + punch * 0.35) * env * 0.85;
  }
  writeMonoWav(path.join(outDir, "boom.wav"), samples);
}

function generateTick(outDir) {
  const samples = makeArray(0.08);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 50);
    samples[i] = Math.sin(2 * Math.PI * 1450 * t) * env * 0.4;
  }
  writeMonoWav(path.join(outDir, "tick.wav"), samples);
}

function generateWhoosh(outDir) {
  const samples = makeArray(0.32);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.sin((Math.PI * t) / 0.32);
    const noise = Math.sin(i * 19.31) * Math.cos(i * 7.13);
    const sweep = Math.sin(2 * Math.PI * (200 + t * 900) * t) * 0.35;
    samples[i] = (noise * 0.4 + sweep) * env * 0.5;
  }
  writeMonoWav(path.join(outDir, "whoosh.wav"), samples);
}

function generateChime(outDir) {
  const samples = makeArray(0.65);
  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 4.5);
    const f1 = Math.sin(2 * Math.PI * 523.25 * t);
    const f2 = Math.sin(2 * Math.PI * 659.25 * t) * 0.6;
    const f3 = Math.sin(2 * Math.PI * 783.99 * t) * 0.4;
    samples[i] = (f1 + f2 + f3) * 0.25 * env;
  }
  writeMonoWav(path.join(outDir, "chime.wav"), samples);
}

function seamFadeAt(t, duration) {
  return t < 0.04 ? t / 0.04 : t > duration - 0.04 ? (duration - t) / 0.04 : 1;
}

function generateTensionBgm(outDir) {
  const duration = 8.0;
  const samples = makeArray(duration);
  const bassNotes = [110, 110, 130.81, 123.47, 110, 110, 146.83, 130.81];
  const stepSec = 0.5;

  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const stepIdx = Math.floor(t / stepSec) % bassNotes.length;
    const localT = t % stepSec;
    const bassFreq = bassNotes[stepIdx];

    const bassPhase = (t * bassFreq) % 1;
    const bassTri = 1 - 4 * Math.abs(Math.round(bassPhase - 0.25) - (bassPhase - 0.25));
    const bassEnv = Math.exp(-localT * 4.2);
    const pad =
      Math.sin(2 * Math.PI * 220 * t) * 0.32 +
      Math.sin(2 * Math.PI * 261.63 * t) * 0.22 +
      Math.sin(2 * Math.PI * 329.63 * t) * 0.18;
    const tick = Math.sin(2 * Math.PI * 980 * localT) * Math.exp(-localT * 45) * 0.12;

    samples[i] = (bassTri * bassEnv * 0.19 + pad * 0.1 + tick * 0.75) * seamFadeAt(t, duration);
  }
  writeMonoWav(path.join(outDir, "bgm-tension.wav"), samples);
}

function generateHappyBgm(outDir) {
  const duration = 6.0;
  const samples = makeArray(duration);
  const arp = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
  const stepSec = 0.25;

  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const idx = Math.floor(t / stepSec) % arp.length;
    const localT = t % stepSec;
    const lead = Math.sin(2 * Math.PI * arp[idx] * t) * Math.exp(-localT * 6.5) * 0.18;
    const bass = Math.sin(2 * Math.PI * 130.81 * t) * Math.exp(-localT * 3.5) * 0.14;
    samples[i] = (lead + bass) * seamFadeAt(t, duration);
  }
  writeMonoWav(path.join(outDir, "bgm-happy.wav"), samples);
}

function generateSadBgm(outDir) {
  const duration = 16.0;
  const samples = makeArray(duration);
  // Tender felt-piano progression: Am -> F -> C -> G -> Dm -> Am -> F -> E
  const bars = [
    [220.0, 329.63, 440.0, 523.25], // Am
    [174.61, 261.63, 349.23, 440.0], // Fmaj7
    [130.81, 261.63, 329.63, 392.0], // C
    [196.0, 293.66, 392.0, 493.88], // G
    [146.83, 220.0, 293.66, 349.23], // Dm
    [220.0, 261.63, 329.63, 440.0], // Am
    [174.61, 220.0, 329.63, 440.0], // Fmaj7
    [164.81, 246.94, 329.63, 415.3], // E
  ];

  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const barIdx = Math.floor(t / 2.0) % bars.length;
    const barT = t % 2.0;
    const notes = bars[barIdx];
    const arpIdx = Math.min(3, Math.floor(barT / 0.5));
    const noteT = barT % 0.5;
    const f = notes[arpIdx];

    // Felt-piano hammer attack + warm decay across current note
    const hammer = Math.min(1, noteT / 0.028) * Math.exp(-noteT * 2.1);
    const feltPiano =
      (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * (f * 2) * t) * 0.14) *
      hammer *
      0.16;

    // Sustained bar root + soft string pad
    const rootHold = Math.min(1, barT / 0.18) * Math.exp(-barT * 0.75);
    const pad =
      (Math.sin(2 * Math.PI * (notes[0] * 0.5) * t) * 0.55 +
        Math.sin(2 * Math.PI * notes[1] * t) * 0.25 +
        Math.sin(2 * Math.PI * notes[2] * t) * 0.18) *
      0.11 *
      rootHold;

    samples[i] = (feltPiano + pad) * seamFadeAt(t, duration);
  }
  writeMonoWav(path.join(outDir, "bgm-sad.wav"), samples);
}

function generateChaosBgm(outDir) {
  const duration = 4.0;
  const samples = makeArray(duration);
  const notes = [110, 116.54, 130.81, 123.47];
  const stepSec = 0.25;

  for (let i = 0; i < samples.length; i++) {
    const t = i / SAMPLE_RATE;
    const idx = Math.floor(t / stepSec) % notes.length;
    const localT = t % stepSec;
    const f = notes[idx];
    const sq = Math.sin(2 * Math.PI * f * t) > 0 ? 0.16 : -0.16;
    const env = Math.exp(-localT * 5.0);
    const pulse = Math.sin(2 * Math.PI * (f * 3) * t) * Math.exp(-localT * 14) * 0.1;
    samples[i] = (sq * env + pulse) * seamFadeAt(t, duration);
  }
  writeMonoWav(path.join(outDir, "bgm-chaos.wav"), samples);
}

export function ensureLocalAudioAssets(publicDir) {
  const sfxDir = path.join(publicDir, "sfx");
  generateCoin(sfxDir);
  generateVanish(sfxDir);
  generateBoom(sfxDir);
  generateTick(sfxDir);
  generateWhoosh(sfxDir);
  generateChime(sfxDir);
  generateTensionBgm(sfxDir);
  generateHappyBgm(sfxDir);
  generateSadBgm(sfxDir);
  generateChaosBgm(sfxDir);
  return sfxDir;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const sfxDir = ensureLocalAudioAssets(path.resolve("public"));
  console.log("Generated local SFX & mood BGM assets in:", sfxDir);
}
