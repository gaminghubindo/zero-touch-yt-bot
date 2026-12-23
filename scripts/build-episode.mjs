import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureLocalAudioAssets } from "./lib/synth-wav.mjs";
import { synthesizeBeats } from "./lib/tts.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, "..");

const DEFAULT_HIGHLIGHTS = {
  gratis: { highlight: "yellow", icon: "coin" },
  uang: { highlight: "yellow", icon: "coin" },
  juta: { highlight: "yellow", icon: "coin" },
  ribu: { highlight: "yellow", icon: "coin" },
  miliar: { highlight: "yellow", icon: "coin" },
  hilang: { highlight: "red", icon: "alert" },
  lenyap: { highlight: "red", icon: "alert" },
  panik: { highlight: "red", icon: "alert" },
  bahaya: { highlight: "red", icon: "alert" },
  marah: { highlight: "red", icon: "fire" },
  menangis: { highlight: "cyan", icon: "heart" },
  nangis: { highlight: "cyan", icon: "heart" },
  mati: { highlight: "red", icon: "skull" },
  setia: { highlight: "cyan", icon: "heart" },
  rindu: { highlight: "cyan", icon: "heart" },
  selamat: { highlight: "green", icon: "heart" },
  nyawa: { highlight: "red", icon: "heart" },
  fakta: { highlight: "yellow", icon: "eye" },
  ajaib: { highlight: "yellow", icon: "eye" },
  like: { highlight: "yellow", icon: "heart" },
  komen: { highlight: "cyan", icon: "heart" },
};

function styleWords(rawWords, episodeHighlights) {
  const mergedMap = { ...DEFAULT_HIGHLIGHTS, ...(episodeHighlights ?? {}) };
  const styled = [];

  for (let i = 0; i < rawWords.length; i++) {
    const w = rawWords[i];
    const next = rawWords[i + 1];
    const clean = w.text.toLowerCase().replace(/[^a-z0-9]/g, "");
    const rule = mergedMap[clean];

    let endMs = w.endMs;
    if (next && next.startMs > w.endMs && next.startMs - w.endMs <= 380) {
      endMs = next.startMs - 8;
    }

    const highlight = rule?.highlight ?? "none";
    const tiltDeg =
      highlight === "red" || highlight === "yellow"
        ? i % 2 === 0
          ? -2.5
          : 2.5
        : 0;

    styled.push({
      text: w.text,
      startMs: w.startMs,
      endMs: Math.max(w.startMs + 80, endMs),
      highlight,
      icon: rule?.icon ?? "none",
      tiltDeg,
    });
  }

  return styled;
}

export async function buildEpisodeProps(episodePath) {
  const resolvedEpisode = path.resolve(PROJECT_ROOT, episodePath);
  const spec = JSON.parse(fs.readFileSync(resolvedEpisode, "utf8"));

  const projectRoot = PROJECT_ROOT;
  const publicDir = path.join(projectRoot, "public");
  ensureLocalAudioAssets(publicDir);

  const publicEpisodeDir = path.join(publicDir, "episodes", spec.id);
  const publicRelativeBase = `episodes/${spec.id}`;

  const synth = await synthesizeBeats({
    beats: spec.beats,
    publicEpisodeDir,
    publicRelativeBase,
    projectRoot,
    defaultCast: spec.voiceCast,
    voice: spec.voice ?? "id-ID-GadisNeural",
  });

  const allWords = [];
  const scenes = [];
  const sfxCues = [];

  for (let i = 0; i < spec.beats.length; i++) {
    const beat = spec.beats[i];
    const timed = synth.beats[i];
    const beatEndMs =
      i === spec.beats.length - 1
        ? synth.totalDurationMs
        : synth.beats[i + 1].startMs;

    allWords.push(...timed.words);

    const resolvedProps = (beat.props ?? []).map((p) => {
      const next = { ...p };
      if (typeof p.disappearOffsetMs === "number") {
        next.disappearAtMs = timed.startMs + p.disappearOffsetMs;
        delete next.disappearOffsetMs;
      }
      if (typeof p.appearOffsetMs === "number") {
        next.appearAtMs = timed.startMs + p.appearOffsetMs;
        delete next.appearOffsetMs;
      }
      return next;
    });

    scenes.push({
      id: beat.id,
      startMs: timed.startMs,
      endMs: beatEndMs,
      environment: beat.environment,
      lighting: beat.lighting,
      ...(beat.particles ? { particles: beat.particles } : {}),
      ...(beat.flashAtStart ? { flashAtStart: true } : {}),
      ...(beat.imageSrc ? { imageSrc: beat.imageSrc } : {}),
      ...(beat.speaker ? { speaker: beat.speaker } : {}),
      ...(beat.speakerColor ? { speakerColor: beat.speakerColor } : {}),
      camera: beat.camera,
      characters: beat.characters ?? [],
      props: resolvedProps,
      ...(beat.hudBadge ? { hudBadge: beat.hudBadge } : {}),
    });

    for (const s of beat.sfx ?? []) {
      sfxCues.push({
        file: s.file,
        atMs: timed.startMs + (s.offsetMs ?? 0),
        volume: s.volume ?? 0.5,
      });
    }
  }

  const audioTracks = synth.beats.map((b) => ({
    src: b.audioSrc,
    atMs: b.startMs,
    durationMs: b.durationMs,
    volume: 1,
  }));

  const props = {
    id: spec.id,
    ...(spec.composition ? { composition: spec.composition } : {}),
    ...(spec.seriesBadge ? { seriesBadge: spec.seriesBadge } : {}),
    title: spec.title,
    description: spec.description,
    tags: spec.tags ?? ["Shorts"],
    durationInMs: synth.totalDurationMs,
    audioSrc: "",
    audioTracks,
    bgmSrc: spec.bgm ?? "sfx/bgm-tension.wav",
    voiceVolume: 1,
    bgmVolume: typeof spec.bgmVolume === "number" ? spec.bgmVolume : 0.075,
    words: styleWords(allWords, spec.highlights),
    scenes,
    sfxCues,
  };

  const renderedDir = path.join(projectRoot, "data", "rendered");
  fs.mkdirSync(renderedDir, { recursive: true });
  const propsOutPath = path.join(renderedDir, `${spec.id}-props.json`);
  fs.writeFileSync(propsOutPath, JSON.stringify(props, null, 2));

  console.log(`Built episode props: ${propsOutPath}`);
  console.log(
    `Total duration: ${(props.durationInMs / 1000).toFixed(2)}s (${props.words.length} words, ${props.scenes.length} scenes)`,
  );

  return { propsOutPath, props };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const arg = process.argv[2] ?? "data/episodes/ep01-kedip-utang.json";
  await buildEpisodeProps(arg);
}
