import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadElevenLabsConfig } from "./lib/tts.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  const cfg = loadElevenLabsConfig(PROJECT_ROOT);
  if (!cfg) {
    throw new Error(
      "API Key ElevenLabs belum ditemukan. Simpan ke vid-remotion/secrets/elevenlabs.json atau set ELEVENLABS_API_KEY.",
    );
  }

  const headers = { "xi-api-key": cfg.apiKey };

  console.log("=== Suara di Akun ElevenLabs Anda ===");
  const myRes = await fetch("https://api.elevenlabs.io/v1/voices", { headers });
  if (!myRes.ok) {
    throw new Error(`Gagal mengambil daftar voice (${myRes.status}): ${await myRes.text()}`);
  }
  const myData = await myRes.json();
  for (const v of myData.voices ?? []) {
    const lang = v.labels?.language ?? v.labels?.accent ?? "";
    const desc = v.labels?.descriptive ?? v.labels?.use_case ?? "";
    console.log(`- ${v.name} | ID: ${v.voice_id} | ${lang} ${desc}`);
  }

  console.log("\n=== Rekomendasi Suara Komunitas Bahasa Indonesia ===");
  const sharedRes = await fetch(
    "https://api.elevenlabs.io/v1/shared-voices?language=id&page_size=15&sort=usage_character_count_1y",
    { headers },
  );
  if (sharedRes.ok) {
    const sharedData = await sharedRes.json();
    for (const v of sharedData.voices ?? []) {
      console.log(
        `- ${v.name} (${v.gender ?? "?"}, ${v.age ?? "?"}) | ID: ${v.voice_id} | owner: ${v.public_owner_id} | ${v.use_case ?? ""}`,
      );
    }
  } else {
    console.log("(Tidak bisa mengambil shared voices:", sharedRes.status, ")");
  }
}

await main();
