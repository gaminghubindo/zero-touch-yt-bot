import fs from "node:fs";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const VOICE_CAST = {
  liam: "TX3LPaxmHKxFdv7VOQHJ",     // Energetic, young male social creator
  chris: "iP95p4xoKVk53GoZ742B",    // Charming, casual funny guy
  george: "JBFqnCBsd6RMkjVDRZzb",   // Warm, captivating storyteller
  brian: "nPczCjzI2devNBz1zQrb",    // Deep, resonant emotional narrator
  charlie: "IKne3meq5aSn9XLyUdCD",  // Hyped, intense young male
  harry: "SOYHLrjzK2X1ezoPC6cr",    // Fierce, angry voice
  callum: "N2lVS1w4EtoT3dr4eOWO",   // Husky mysterious trickster
  jessica: "cgSgspJ2msm6clMCkdW9",  // Playful, bright young female
  lily: "pFZP5JQG7iQjIQuC4Bku",     // Velvety dramatic actress
  laura: "FGY2WhTYpPnrIDTdsKH5",    // Sassy, expressive female
};

export const EMOTION_SETTINGS = {
  neutral: { stability: 0.45, similarity_boost: 0.78, style: 0.35, speed: 1.04 },
  excited: { stability: 0.30, similarity_boost: 0.78, style: 0.65, speed: 1.09 },
  happy: { stability: 0.32, similarity_boost: 0.78, style: 0.60, speed: 1.06 },
  smug: { stability: 0.40, similarity_boost: 0.80, style: 0.50, speed: 1.02 },
  sad: { stability: 0.52, similarity_boost: 0.82, style: 0.40, speed: 0.91 },
  cry: { stability: 0.34, similarity_boost: 0.82, style: 0.62, speed: 0.90 },
  angry: { stability: 0.25, similarity_boost: 0.80, style: 0.80, speed: 1.11 },
  panic: { stability: 0.25, similarity_boost: 0.78, style: 0.78, speed: 1.14 },
  dramatic: { stability: 0.36, similarity_boost: 0.82, style: 0.65, speed: 0.95 },
  whisper: { stability: 0.55, similarity_boost: 0.80, style: 0.35, speed: 0.92 },
};

export function getMp3DurationMs(mp3Buffer) {
  let offset = 0;
  if (mp3Buffer.length > 10 && mp3Buffer.toString("ascii", 0, 3) === "ID3") {
    const size =
      ((mp3Buffer[6] & 0x7f) << 21) |
      ((mp3Buffer[7] & 0x7f) << 14) |
      ((mp3Buffer[8] & 0x7f) << 7) |
      (mp3Buffer[9] & 0x7f);
    offset = 10 + size;
  }

  const bitratesV2L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const bitratesV1L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  const sampleRatesV1 = [44100, 48000, 32000, 0];
  const sampleRatesV2 = [22050, 24000, 16000, 0];

  let totalMs = 0;
  let frames = 0;

  while (offset + 4 < mp3Buffer.length) {
    if (mp3Buffer[offset] !== 0xff || (mp3Buffer[offset + 1] & 0xe0) !== 0xe0) {
      offset += 1;
      continue;
    }

    const b1 = mp3Buffer[offset + 1];
    const b2 = mp3Buffer[offset + 2];
    const versionBits = (b1 >> 3) & 0x03;
    const layerBits = (b1 >> 1) & 0x03;
    const bitrateIdx = (b2 >> 4) & 0x0f;
    const sampleRateIdx = (b2 >> 2) & 0x03;
    const padding = (b2 >> 1) & 0x01;

    if (layerBits !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset += 1;
      continue;
    }

    const isV1 = versionBits === 3;
    const bitrate = (isV1 ? bitratesV1L3[bitrateIdx] : bitratesV2L3[bitrateIdx]) * 1000;
    const sampleRate = isV1 ? sampleRatesV1[sampleRateIdx] : sampleRatesV2[sampleRateIdx];
    const samplesPerFrame = isV1 ? 1152 : 576;

    if (!bitrate || !sampleRate) {
      offset += 1;
      continue;
    }

    const frameSize = Math.floor(((samplesPerFrame / 8) * bitrate) / sampleRate) + padding;
    if (frameSize < 4 || offset + frameSize > mp3Buffer.length) {
      break;
    }

    totalMs += (samplesPerFrame / sampleRate) * 1000;
    frames += 1;
    offset += frameSize;
  }

  if (frames > 0) {
    return Math.ceil(totalMs);
  }
  return Math.ceil((mp3Buffer.length / 16000) * 1000);
}

export function loadElevenLabsConfig(projectRoot) {
  const cfgPath = path.join(projectRoot, "secrets", "elevenlabs.json");
  let fileCfg = {};
  if (fs.existsSync(cfgPath)) {
    fileCfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  }
  const apiKey = process.env.ELEVENLABS_API_KEY ?? fileCfg.apiKey;
  if (!apiKey) {
    return null;
  }
  return {
    apiKey,
    voiceId: process.env.ELEVENLABS_VOICE_ID ?? fileCfg.voiceId ?? VOICE_CAST.liam,
    modelId: process.env.ELEVENLABS_MODEL_ID ?? fileCfg.modelId ?? "eleven_multilingual_v2",
    voiceSettings: fileCfg.voiceSettings ?? EMOTION_SETTINGS.neutral,
  };
}

function resolveElevenLabsVoiceId(castOrId, defaultVoiceId) {
  if (!castOrId) return defaultVoiceId;
  return VOICE_CAST[castOrId] ?? castOrId;
}

function groupElevenLabsAlignmentToWords(alignment, cursorMs) {
  if (!alignment?.characters?.length) {
    return [];
  }
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } =
    alignment;

  const words = [];
  let buf = "";
  let wordStartSec = null;
  let wordEndSec = null;

  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    const s = starts[i];
    const e = ends[i];

    if (/\s/.test(ch)) {
      if (buf.length > 0 && wordStartSec !== null && wordEndSec !== null) {
        words.push({
          text: buf.replace(/[.,;:"']+$/g, "") || buf,
          startMs: cursorMs + Math.round(wordStartSec * 1000),
          endMs: cursorMs + Math.round(wordEndSec * 1000),
        });
      }
      buf = "";
      wordStartSec = null;
      wordEndSec = null;
    } else {
      if (wordStartSec === null) {
        wordStartSec = s;
      }
      wordEndSec = e;
      buf += ch;
    }
  }

  if (buf.length > 0 && wordStartSec !== null && wordEndSec !== null) {
    words.push({
      text: buf.replace(/[.,;:"']+$/g, "") || buf,
      startMs: cursorMs + Math.round(wordStartSec * 1000),
      endMs: cursorMs + Math.round(wordEndSec * 1000),
    });
  }

  return words;
}

async function synthesizeBeatWithElevenLabs({
  text,
  previousText,
  nextText,
  voiceId,
  emotion,
  config,
  outMp3Path,
  cursorMs,
}) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId,
  )}/with-timestamps?output_format=mp3_44100_128`;

  const emotionPreset = EMOTION_SETTINGS[emotion] ?? config.voiceSettings;
  const voiceSettings = {
    stability: emotionPreset.stability,
    similarity_boost: emotionPreset.similarity_boost,
    style: emotionPreset.style,
    use_speaker_boost: true,
    speed: emotionPreset.speed ?? 1.04,
  };

  const body = {
    text,
    model_id: config.modelId,
    language_code: "id",
    voice_settings: voiceSettings,
    ...(previousText ? { previous_text: previousText } : {}),
    ...(nextText ? { next_text: nextText } : {}),
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": config.apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs TTS HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const mp3Buf = Buffer.from(data.audio_base64, "base64");
  fs.writeFileSync(outMp3Path, mp3Buf);

  const durationMs = getMp3DurationMs(mp3Buf);
  const words = groupElevenLabsAlignmentToWords(
    data.alignment ?? data.normalized_alignment,
    cursorMs,
  );

  return { durationMs, words };
}

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function synthesizeBeatWithEdgeTts({ text, voice, tempWorkDir, outMp3Path, cursorMs }) {
  const safeText = escapeXml(text);
  let audioFilePath = null;
  let metadataFilePath = null;
  let lastErr = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    const tts = new MsEdgeTTS({
      connectionTimeoutMs: 15000,
      synthesisTimeoutMs: 45000,
    });
    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
        wordBoundaryEnabled: true,
        sentenceBoundaryEnabled: false,
      });
      const out = await tts.toFile(tempWorkDir, safeText);
      audioFilePath = out.audioFilePath;
      metadataFilePath = out.metadataFilePath;
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    } finally {
      tts.close();
    }
  }

  if (lastErr || !audioFilePath) {
    throw lastErr ?? new Error("Edge TTS synthesis failed");
  }

  const mp3Buf = fs.readFileSync(audioFilePath);
  fs.writeFileSync(outMp3Path, mp3Buf);

  const durationMs = getMp3DurationMs(mp3Buf);
  const rawMeta = metadataFilePath
    ? JSON.parse(fs.readFileSync(metadataFilePath, "utf8"))
    : { Metadata: [] };

  const words = (rawMeta.Metadata ?? [])
    .filter((m) => m.Type === "WordBoundary" && m.Data?.text?.Text)
    .map((m) => ({
      text: m.Data.text.Text,
      startMs: cursorMs + Math.round(m.Data.Offset / 10000),
      endMs: cursorMs + Math.round((m.Data.Offset + m.Data.Duration) / 10000),
    }));

  return { durationMs, words };
}

export async function synthesizeBeats({
  beats,
  publicEpisodeDir,
  publicRelativeBase,
  projectRoot = process.cwd(),
  defaultCast,
  voice = "id-ID-GadisNeural",
}) {
  fs.mkdirSync(publicEpisodeDir, { recursive: true });
  const elevenConfig = loadElevenLabsConfig(projectRoot);
  const provider = elevenConfig ? "elevenlabs" : "edge-tts";
  const episodeDefaultVoice = elevenConfig
    ? resolveElevenLabsVoiceId(defaultCast, elevenConfig.voiceId)
    : voice;

  const beatDescriptors = beats.map((b) => ({
    text: b.narration,
    pauseAfterMs: b.pauseAfterMs ?? 90,
    emotion: b.emotion ?? "neutral",
    voiceId: elevenConfig
      ? resolveElevenLabsVoiceId(b.voiceCast, episodeDefaultVoice)
      : voice,
  }));

  const cachePath = path.join(publicEpisodeDir, "tts-cache.json");
  const signature = JSON.stringify({
    provider,
    modelId: elevenConfig?.modelId ?? "edge",
    beats: beatDescriptors,
  });

  if (fs.existsSync(cachePath)) {
    try {
      const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
      const allMp3Exist = (cached.results ?? []).every((r) =>
        fs.existsSync(path.join(publicEpisodeDir, path.basename(r.audioSrc))),
      );
      if (cached.signature === signature && allMp3Exist) {
        console.log(`Menggunakan cache TTS (${provider}, defaultVoice=${episodeDefaultVoice})`);
        return {
          provider,
          beats: cached.results,
          totalDurationMs: cached.totalDurationMs,
        };
      }
    } catch {
      // Ignore malformed cache and re-synthesize
    }
  }

  console.log(`Menghasilkan narasi dengan ${provider} (cast utama=${defaultCast ?? "default"})...`);

  const tempWorkDir = path.join(publicEpisodeDir, "_tts_tmp");
  fs.mkdirSync(tempWorkDir, { recursive: true });

  const results = [];
  let cursorMs = 0;

  try {
    for (let i = 0; i < beats.length; i++) {
      const beat = beats[i];
      const desc = beatDescriptors[i];
      const targetName = `beat-${String(i).padStart(2, "0")}.mp3`;
      const targetPath = path.join(publicEpisodeDir, targetName);

      // Only pass previous/next context when the same speaker continues
      const samePrev = i > 0 && beatDescriptors[i - 1].voiceId === desc.voiceId;
      const sameNext =
        i < beats.length - 1 && beatDescriptors[i + 1].voiceId === desc.voiceId;

      const synthOut = elevenConfig
        ? await synthesizeBeatWithElevenLabs({
            text: beat.narration,
            previousText: samePrev ? beats[i - 1].narration : undefined,
            nextText: sameNext ? beats[i + 1].narration : undefined,
            voiceId: desc.voiceId,
            emotion: desc.emotion,
            config: elevenConfig,
            outMp3Path: targetPath,
            cursorMs,
          })
        : await synthesizeBeatWithEdgeTts({
            text: beat.narration,
            voice,
            tempWorkDir,
            outMp3Path: targetPath,
            cursorMs,
          });

      results.push({
        beatIndex: i,
        audioSrc: `${publicRelativeBase}/${targetName}`,
        startMs: cursorMs,
        durationMs: synthOut.durationMs,
        endMs: cursorMs + synthOut.durationMs,
        words: synthOut.words,
      });

      cursorMs += synthOut.durationMs + desc.pauseAfterMs;
    }
  } finally {
    fs.rmSync(tempWorkDir, { recursive: true, force: true });
  }

  const totalDurationMs = cursorMs + 350;
  fs.writeFileSync(
    cachePath,
    JSON.stringify({ signature, results, totalDurationMs }, null, 2),
  );

  return {
    provider,
    beats: results,
    totalDurationMs,
  };
}
