import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { google } from "googleapis";
import { loadClientSecret } from "./youtube-auth.mjs";

const DEFAULT_PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const REDIRECT_URI = "http://127.0.0.1:53682/oauth2callback";

export function getAuthenticatedYouTubeClient(projectRoot = DEFAULT_PROJECT_ROOT) {
  const cfg = loadClientSecret(projectRoot);
  const tokenPath = path.join(projectRoot, "secrets", "youtube-token.json");
  if (!fs.existsSync(tokenPath)) {
    throw new Error(
      `Token login YouTube belum ada di: ${tokenPath}\n` +
        `Jalankan "npm run youtube:auth" terlebih dahulu untuk login 1x ke akun YouTube Anda.`,
    );
  }

  const tokens = JSON.parse(fs.readFileSync(tokenPath, "utf8"));
  const oauth2Client = new google.auth.OAuth2(
    cfg.client_id,
    cfg.client_secret,
    REDIRECT_URI,
  );
  oauth2Client.setCredentials(tokens);

  // Persist refreshed tokens automatically when Google rotates access_token
  oauth2Client.on("tokens", (newTokens) => {
    const merged = { ...tokens, ...newTokens };
    fs.writeFileSync(tokenPath, JSON.stringify(merged, null, 2));
  });

  return google.youtube({ version: "v3", auth: oauth2Client });
}

export async function uploadShortToYouTube({
  videoPath,
  title,
  description,
  tags = ["Shorts", "CeritaAnimasi"],
  privacyStatus = process.env.YOUTUBE_PRIVACY ?? "public",
  projectRoot = DEFAULT_PROJECT_ROOT,
}) {
  const absVideo = path.resolve(projectRoot, videoPath);
  if (!fs.existsSync(absVideo)) {
    throw new Error(`File video tidak ditemukan: ${absVideo}`);
  }

  const youtube = getAuthenticatedYouTubeClient(projectRoot);
  const safeTitle = title.slice(0, 100);

  console.log(`Meng-upload ${path.basename(absVideo)} ke YouTube (${privacyStatus})...`);

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: safeTitle,
        description,
        tags: [...tags],
        categoryId: "24", // Entertainment
        defaultLanguage: "id",
        defaultAudioLanguage: "id",
      },
      status: {
        privacyStatus,
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      mimeType: "video/mp4",
      body: fs.createReadStream(absVideo),
    },
  });

  const videoId = response.data.id;
  const videoUrl = `https://youtube.com/shorts/${videoId}`;
  console.log(`Upload berhasil! Video ID: ${videoId}`);
  console.log(`URL: ${videoUrl}`);

  return { videoId, videoUrl, privacyStatus };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const propsPath = path.resolve(
    process.argv[2] ?? "data/rendered/ep01-kedip-utang-props.json",
  );
  const videoArg = process.argv[3];
  const privacyArg = process.argv.find((a) => a.startsWith("--privacy="))?.split("=")[1];

  const props = JSON.parse(fs.readFileSync(propsPath, "utf8"));
  const videoPath = path.resolve(videoArg ?? path.join("out", `${props.id}.mp4`));

  await uploadShortToYouTube({
    videoPath,
    title: props.title,
    description: props.description,
    tags: props.tags,
    privacyStatus: privacyArg ?? process.env.YOUTUBE_PRIVACY ?? "public",
  });
}
