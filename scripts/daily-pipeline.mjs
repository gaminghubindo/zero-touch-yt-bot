import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildEpisodeProps } from "./build-episode.mjs";
import { renderEpisode } from "./render-episode.mjs";
import { uploadShortToYouTube } from "./youtube-upload.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const episodesDir = path.join(projectRoot, "data", "episodes");
const historyPath = path.join(projectRoot, "data", "upload-history.json");
const lockPath = path.join(projectRoot, "data", ".pipeline.lock");

function acquireLock() {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  if (fs.existsSync(lockPath)) {
    const stat = fs.statSync(lockPath);
    const ageMs = Date.now() - stat.mtimeMs;
    if (ageMs < 20 * 60 * 1000) {
      return false;
    }
  }
  fs.writeFileSync(lockPath, String(process.pid));
  return true;
}

function releaseLock() {
  fs.rmSync(lockPath, { force: true });
}

function loadHistory() {
  if (!fs.existsSync(historyPath)) {
    return { uploaded: [] };
  }
  return JSON.parse(fs.readFileSync(historyPath, "utf8"));
}

function saveHistory(history) {
  fs.mkdirSync(path.dirname(historyPath), { recursive: true });
  fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
}

function pickNextEpisode(history) {
  const uploadedIds = new Set((history.uploaded ?? []).map((item) => item.id));
  const files = fs
    .readdirSync(episodesDir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  for (const file of files) {
    const fullPath = path.join(episodesDir, file);
    const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    if (!uploadedIds.has(data.id)) {
      return { filePath: fullPath, spec: data };
    }
  }
  return null;
}

export async function runDailyPipeline(options = {}) {
  const dryRun = options.dryRun ?? false;
  const privacy = options.privacy ?? process.env.YOUTUBE_PRIVACY ?? "public";
  const history = loadHistory();

  let target = null;
  if (options.episodePath) {
    const full = path.resolve(options.episodePath);
    target = {
      filePath: full,
      spec: JSON.parse(fs.readFileSync(full, "utf8")),
    };
  } else {
    target = pickNextEpisode(history);
  }

  if (!target) {
    console.log(
      "QUEUE_EMPTY: Semua episode di data/episodes sudah di-upload. Buat file episode JSON baru terlebih dahulu.",
    );
    return { status: "queue_empty" };
  }

  const secretPath = path.join(projectRoot, "secrets", "client_secret.json");
  const tokenPath = path.join(projectRoot, "secrets", "youtube-token.json");
  const hasYouTubeCreds = fs.existsSync(secretPath) && fs.existsSync(tokenPath);

  console.log(`Target episode hari ini: ${target.spec.id} ("${target.spec.title}")`);

  if (dryRun) {
    console.log(`Dry run OK. Episode file: ${target.filePath}`);
    console.log(
      `YouTube OAuth status: ${hasYouTubeCreds ? "READY" : "NEEDS_AUTH (client_secret.json / youtube-token.json belum ada)"}`,
    );
    return { status: "dry_run_ok", id: target.spec.id, hasYouTubeCreds };
  }

  if (!hasYouTubeCreds) {
    throw new Error(
      "YOUTUBE_AUTH_MISSING: secrets/client_secret.json atau secrets/youtube-token.json belum tersedia. Jalankan `npm run youtube:auth` lebih dulu.",
    );
  }

  if (!acquireLock()) {
    console.log("LOCKED: Pipeline sedang berjalan di proses lain.");
    return { status: "locked" };
  }

  try {
    const { propsOutPath, props } = await buildEpisodeProps(target.filePath);
    const expectedVideoPath = path.join(projectRoot, "out", `${props.id}.mp4`);

    let videoPath = expectedVideoPath;
    if (!fs.existsSync(expectedVideoPath) || options.forceRender) {
      const rendered = renderEpisode(propsOutPath, expectedVideoPath);
      videoPath = rendered.videoPath;
    } else {
      console.log(`Memakai video yang sudah ter-render: ${expectedVideoPath}`);
    }

    const uploadResult = await uploadShortToYouTube({
      videoPath,
      title: props.title,
      description: props.description,
      tags: props.tags,
      privacyStatus: privacy,
      projectRoot,
    });

    history.uploaded.push({
      id: props.id,
      title: props.title,
      videoId: uploadResult.videoId,
      videoUrl: uploadResult.videoUrl,
      privacyStatus: uploadResult.privacyStatus,
      uploadedAt: new Date().toISOString(),
    });
    saveHistory(history);

    return { status: "uploaded", ...uploadResult, id: props.id };
  } finally {
    releaseLock();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const dryRun = process.argv.includes("--dry-run");
  const forceRender = process.argv.includes("--force-render");
  const episodeArg = process.argv.find((a) => a.startsWith("--episode="))?.split("=")[1];
  const privacyArg = process.argv.find((a) => a.startsWith("--privacy="))?.split("=")[1];

  await runDailyPipeline({
    dryRun,
    forceRender,
    episodePath: episodeArg,
    privacy: privacyArg,
  });
}
