import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function renderEpisode(propsPath, outVideoPath) {
  const absProps = path.resolve(PROJECT_ROOT, propsPath);
  const props = JSON.parse(fs.readFileSync(absProps, "utf8"));
  const finalOut = path.resolve(
    PROJECT_ROOT,
    outVideoPath ?? path.join("out", `${props.id}.mp4`),
  );
  fs.mkdirSync(path.dirname(finalOut), { recursive: true });

  const remotionCli = path.join(
    PROJECT_ROOT,
    "node_modules",
    "@remotion",
    "cli",
    "remotion-cli.js",
  );

  const relOut = path.relative(PROJECT_ROOT, finalOut);
  const relProps = path.relative(PROJECT_ROOT, absProps);

  const compId = props.composition ?? "ConceptCShort";
  const args = [remotionCli, "render", compId, relOut, `--props=${relProps}`];

  console.log(`Rendering ${props.id} (${compId}) -> ${finalOut}`);
  const result = spawnSync(process.execPath, args, {
    cwd: PROJECT_ROOT,
    stdio: "inherit",
    shell: false,
  });

  if (result.status !== 0) {
    throw new Error(`Remotion render failed with exit code ${result.status}`);
  }

  return { videoPath: finalOut, props };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const propsArg = process.argv[2] ?? "data/rendered/ep01-kedip-utang-props.json";
  const outArg = process.argv[3];
  renderEpisode(propsArg, outArg);
}
