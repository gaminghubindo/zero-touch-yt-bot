import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";

const DEFAULT_PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const REDIRECT_PORT = 53682;
const REDIRECT_URI = `http://127.0.0.1:${REDIRECT_PORT}/oauth2callback`;
const SCOPES = ["https://www.googleapis.com/auth/youtube.upload"];

export function loadClientSecret(projectRoot = DEFAULT_PROJECT_ROOT) {
  const secretPath = path.join(projectRoot, "secrets", "client_secret.json");
  if (!fs.existsSync(secretPath)) {
    throw new Error(
      `File kredensial Google Cloud belum ditemukan di: ${secretPath}\n` +
        `Silakan ikuti panduan di YOUTUBE_SETUP_GUIDE.md untuk mengunduh client_secret.json.`,
    );
  }
  const raw = JSON.parse(fs.readFileSync(secretPath, "utf8"));
  const cfg = raw.installed ?? raw.web;
  if (!cfg?.client_id || !cfg?.client_secret) {
    throw new Error("Format client_secret.json tidak valid (butuh Desktop App / installed OAuth client).");
  }
  return cfg;
}

export async function authorizeYouTubeInteractive(projectRoot = DEFAULT_PROJECT_ROOT) {
  const cfg = loadClientSecret(projectRoot);
  const oauth2Client = new google.auth.OAuth2(
    cfg.client_id,
    cfg.client_secret,
    REDIRECT_URI,
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  console.log("\n=== LOGIN YOUTUBE (1x SAJA) ===");
  console.log("Browser akan dibuka otomatis. Jika tidak terbuka, salin & buka URL berikut:\n");
  console.log(authUrl);
  console.log("\nMenunggu callback OAuth di", REDIRECT_URI, "...\n");

  if (process.platform === "win32") {
    try {
      spawn("rundll32", ["url.dll,FileProtocolHandler", authUrl], {
        detached: true,
        stdio: "ignore",
      }).unref();
    } catch {
      // Fallback: user can copy URL printed above
    }
  }

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!req.url?.startsWith("/oauth2callback")) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const url = new URL(req.url, `http://127.0.0.1:${REDIRECT_PORT}`);
      const authCode = url.searchParams.get("code");
      const errParam = url.searchParams.get("error");
      if (errParam) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>Login dibatalkan: ${errParam}</h2>`);
        server.close();
        reject(new Error(`OAuth error: ${errParam}`));
        return;
      }
      if (!authCode) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end("Missing code parameter");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<h2>Login YouTube Berhasil!</h2><p>Anda boleh menutup tab ini dan kembali ke terminal/Antigravity.</p>",
      );
      server.close();
      resolve(authCode);
    });

    server.on("error", reject);
    server.listen(REDIRECT_PORT, "127.0.0.1");
  });

  const { tokens } = await oauth2Client.getToken(code);
  const tokenPath = path.join(projectRoot, "secrets", "youtube-token.json");
  fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2));
  console.log("Token tersimpan aman di:", tokenPath);
  return tokenPath;
}

if (
  process.argv[1] &&
  import.meta.url ===
    (await import("node:url")).pathToFileURL(path.resolve(process.argv[1])).href
) {
  await authorizeYouTubeInteractive();
}
