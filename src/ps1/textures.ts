import * as THREE from "three";
import type { CharacterExpression } from "../types/episode";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createPixelCanvas(width: number, height = width): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context for PS1 texture.");
  }
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function finalizeTexture(
  key: string,
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getDitheredCheckerTexture(
  colorA: string,
  colorB: string,
  cells = 8,
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  const key = `checker:${colorA}:${colorB}:${cells}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 32;
  const step = Math.max(1, Math.floor(size / cells));
  const { canvas, ctx } = createPixelCanvas(size);

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const alt = (x / step + y / step) % 2 === 0;
      ctx.fillStyle = alt ? colorA : colorB;
      ctx.fillRect(x, y, step, step);
    }
  }
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let i = 0; i < size; i += 4) {
    ctx.fillRect((i * 7) % size, (i * 11) % size, 1, 1);
  }

  return finalizeTexture(key, canvas, repeatX, repeatY);
}

export function getWoodPlankTexture(
  baseHex = "#8c5a32",
  plankHex = "#724624",
  repeatX = 2,
  repeatY = 2,
): THREE.CanvasTexture {
  const key = `wood:${baseHex}:${plankHex}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 32;
  const { canvas, ctx } = createPixelCanvas(size);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = plankHex;
  for (let y = 0; y < size; y += 8) {
    ctx.fillRect(0, y, size, 1);
    const jointX = (y * 3) % size;
    ctx.fillRect(jointX, y, 1, 8);
  }
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(2, 3, 10, 1);
  ctx.fillRect(14, 11, 12, 1);
  ctx.fillRect(6, 19, 14, 1);

  return finalizeTexture(key, canvas, repeatX, repeatY);
}

export function getWallpaperTexture(
  baseHex = "#f5d0c5",
  stripeHex = "#e7b9ac",
  trimHex = "#5c371c",
): THREE.CanvasTexture {
  const key = `wallpaper:${baseHex}:${stripeHex}:${trimHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = createPixelCanvas(32, 32);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = stripeHex;
  for (let x = 0; x < 32; x += 4) {
    ctx.fillRect(x, 0, 2, 28);
  }
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 28, 32, 4);

  return finalizeTexture(key, canvas, 3, 1);
}

export function getNightCitySkylineTexture(
  buildingColor = "#131c36",
  windowColor = "#fde047",
): THREE.CanvasTexture {
  const key = `cityskyline:${buildingColor}:${windowColor}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = createPixelCanvas(64, 64);
  ctx.fillStyle = buildingColor;
  ctx.fillRect(0, 0, 64, 64);

  for (let y = 6; y < 60; y += 6) {
    for (let x = 5; x < 58; x += 8) {
      const lit = (x * 13 + y * 7) % 5 !== 0;
      ctx.fillStyle = lit ? windowColor : "#090f20";
      ctx.fillRect(x, y, 4, 3);
    }
  }
  return finalizeTexture(key, canvas, 1, 1);
}

export function getStripedTexture(
  colorA: string,
  colorB: string,
  repeatX = 3,
  repeatY = 1,
): THREE.CanvasTexture {
  const key = `stripe:${colorA}:${colorB}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 16;
  const { canvas, ctx } = createPixelCanvas(size);
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 8, size);
  ctx.fillStyle = colorB;
  ctx.fillRect(8, 0, 8, size);

  return finalizeTexture(key, canvas, repeatX, repeatY);
}

export function getSignTexture(
  text: string,
  bgColor: string,
  fgColor: string,
): THREE.CanvasTexture {
  const key = `sign:${text}:${bgColor}:${fgColor}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = createPixelCanvas(160, 48);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 160, 48);
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 154, 42);

  ctx.fillStyle = fgColor;
  const fontSize = text.length > 9 ? 18 : 22;
  ctx.font = `900 ${fontSize}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 80, 25);

  return finalizeTexture(key, canvas, 1, 1);
}

export function getFaceTexture(
  skinColor: string,
  hairColor: string,
  expression: CharacterExpression,
  isBlinking: boolean,
  variant: string = "adult",
): THREE.CanvasTexture {
  const key = `face:${skinColor}:${hairColor}:${expression}:${isBlinking ? "1" : "0"}:${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 16;
  const { canvas, ctx } = createPixelCanvas(size);

  ctx.fillStyle = skinColor;
  ctx.fillRect(0, 0, 16, 16);

  ctx.fillStyle = "rgba(0,0,0,0.1)";
  ctx.fillRect(0, 14, 16, 2);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(15, 0, 1, 16);

  if (variant === "cat" || variant === "dog") {
    // Animal face: big soulful eyes, snout patch, pink/dark nose, whiskers
    const snoutColor = variant === "cat" ? "#f8fafc" : "#fef3c7";
    ctx.fillStyle = snoutColor;
    ctx.fillRect(4, 9, 8, 6);

    if (isBlinking) {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(3, 7, 3, 1);
      ctx.fillRect(10, 7, 3, 1);
    } else if (expression === "sad" || expression === "cry") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 5, 3, 3);
      ctx.fillRect(10, 5, 3, 3);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(4, 6, 2, 2);
      ctx.fillRect(10, 6, 2, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(4, 6, 1, 1);
      ctx.fillRect(10, 6, 1, 1);
      if (expression === "cry") {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(3, 8, 2, 4);
        ctx.fillRect(11, 8, 2, 4);
      }
    } else {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(3, 5, 3, 3);
      ctx.fillRect(10, 5, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(4, 5, 1, 1);
      ctx.fillRect(11, 5, 1, 1);
    }

    // Nose & mouth
    ctx.fillStyle = variant === "cat" ? "#fb7185" : "#18181b";
    ctx.fillRect(7, 9, 2, 2);
    ctx.fillStyle = "#27272a";
    ctx.fillRect(6, 12, 4, 1);
    if (expression === "wide_grin" || expression === "smile") {
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(7, 13, 2, 2);
    }

    if (variant === "cat") {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(1, 10, 3, 1);
      ctx.fillRect(1, 12, 3, 1);
      ctx.fillRect(12, 10, 3, 1);
      ctx.fillRect(12, 12, 3, 1);
    }

    return finalizeTexture(key, canvas, 1, 1);
  }

  ctx.fillStyle = hairColor;
  ctx.fillRect(0, 0, 16, variant === "toddler" ? 2 : 3);
  ctx.fillRect(0, 2, 2, 2);
  ctx.fillRect(14, 2, 2, 2);

  // Elderly wrinkles & white brows
  if (variant === "elderly") {
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillRect(5, 3, 6, 1);
    ctx.fillRect(2, 10, 1, 2);
    ctx.fillRect(13, 10, 1, 2);
  }

  // Eyebrows
  ctx.fillStyle = variant === "elderly" ? "#e2e8f0" : hairColor;
  if (expression === "angry") {
    ctx.fillRect(2, 4, 2, 1);
    ctx.fillRect(4, 5, 2, 1);
    ctx.fillRect(12, 4, 2, 1);
    ctx.fillRect(10, 5, 2, 1);
  } else if (expression === "panic" || expression === "sad" || expression === "cry") {
    ctx.fillRect(3, 5, 2, 1);
    ctx.fillRect(4, 4, 2, 1);
    ctx.fillRect(11, 5, 2, 1);
    ctx.fillRect(10, 4, 2, 1);
  } else if (expression === "smug") {
    ctx.fillRect(3, 4, 3, 1);
    ctx.fillRect(10, 5, 3, 1);
  } else {
    ctx.fillRect(3, 5, 3, 1);
    ctx.fillRect(10, 5, 3, 1);
  }

  if (isBlinking) {
    ctx.fillStyle = "#18181b";
    ctx.fillRect(3, 8, 3, 1);
    ctx.fillRect(10, 8, 3, 1);
  } else if (variant === "toddler") {
    // Big sparkling toddler eyes + rosy cheeks
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(2, 6, 4, 4);
    ctx.fillRect(10, 6, 4, 4);
    ctx.fillStyle = "#111111";
    ctx.fillRect(3, 7, 3, 3);
    ctx.fillRect(10, 7, 3, 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3, 7, 1, 1);
    ctx.fillRect(10, 7, 1, 1);
    ctx.fillStyle = "#fda4af";
    ctx.fillRect(2, 10, 2, 1);
    ctx.fillRect(12, 10, 2, 1);
  } else if (expression === "shock" || expression === "panic") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(2, 6, 4, 3);
    ctx.fillRect(10, 6, 4, 3);
    ctx.fillStyle = "#111111";
    ctx.fillRect(3, 7, 2, 2);
    ctx.fillRect(11, 7, 2, 2);
  } else if (expression === "angry") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3, 7, 3, 2);
    ctx.fillRect(10, 7, 3, 2);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(4, 7, 2, 2);
    ctx.fillRect(10, 7, 2, 2);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3, 7, 3, 2);
    ctx.fillRect(10, 7, 3, 2);
    ctx.fillStyle = "#141418";
    ctx.fillRect(4, 7, 2, 2);
    ctx.fillRect(10, 7, 2, 2);
  }

  if (expression === "cry") {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(3, 9, 2, 5);
    ctx.fillRect(11, 9, 2, 5);
  } else if (expression === "panic") {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(13, 4, 2, 3);
    ctx.fillStyle = "#f87171";
    ctx.fillRect(2, 9, 2, 1);
    ctx.fillRect(12, 9, 2, 1);
  } else if (expression === "angry") {
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(2, 9, 2, 2);
    ctx.fillRect(12, 9, 2, 2);
  }

  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(7, 9, 2, 2);

  if (expression === "shock" || expression === "panic") {
    ctx.fillStyle = "#2b0909";
    ctx.fillRect(6, 11, 4, 3);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(7, 13, 2, 1);
  } else if (expression === "angry") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(5, 11, 6, 2);
    ctx.fillStyle = "#18181b";
    ctx.fillRect(5, 12, 6, 1);
    ctx.fillRect(7, 11, 1, 2);
    ctx.fillRect(9, 11, 1, 2);
  } else if (expression === "wide_grin" || expression === "smile") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(5, 11, 6, 2);
    ctx.fillStyle = "#1f1212";
    ctx.fillRect(5, 11, 6, 1);
  } else if (expression === "cry" || expression === "sad") {
    ctx.fillStyle = "#271414";
    ctx.fillRect(6, 12, 4, 1);
    ctx.fillRect(5, 13, 1, 1);
    ctx.fillRect(10, 13, 1, 1);
  } else if (expression === "smug") {
    ctx.fillStyle = "#271414";
    ctx.fillRect(6, 12, 4, 1);
    ctx.fillRect(10, 11, 1, 1);
  } else {
    ctx.fillStyle = "#271414";
    ctx.fillRect(6, 12, 4, 1);
  }

  return finalizeTexture(key, canvas, 1, 1);
}
