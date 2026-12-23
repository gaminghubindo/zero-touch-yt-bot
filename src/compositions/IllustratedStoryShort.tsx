import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SUBTITLE_FONT_FAMILY } from "../ps1/subtitleFont";
import type {
  EpisodeProps,
  ParticlePreset,
  SceneBlock,
  WordHighlight,
  WordTiming,
} from "../types/episode";

const CROSSFADE_FRAMES = 10;

const HIGHLIGHT_COLORS: Record<WordHighlight, string> = {
  none: "#FFFFFF",
  yellow: "#FDE047",
  red: "#F87171",
  cyan: "#7DD3FC",
  green: "#86EFAC",
};

const RAIN_DROPS = Array.from({ length: 52 }, (_, i) => ({
  id: i,
  xPct: ((i * 37.3) % 112) - 6,
  phase: ((i * 19.7) % 100) / 100,
  speed: 1.55 + ((i * 13) % 10) * 0.14,
  len: 46 + ((i * 23) % 52),
  opacity: 0.22 + ((i * 17) % 10) * 0.032,
}));

const SNOW_FLAKES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  xPct: ((i * 43.1) % 100),
  phase: ((i * 29.3) % 100) / 100,
  speed: 0.18 + ((i * 11) % 10) * 0.025,
  size: 5 + ((i * 7) % 9),
  opacity: 0.35 + ((i * 13) % 10) * 0.045,
}));

const MOTES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  xPct: ((i * 53.7) % 96) + 2,
  phase: ((i * 31.1) % 100) / 100,
  speed: 0.11 + ((i * 9) % 8) * 0.022,
  size: 4 + ((i * 5) % 8),
}));

const AtmosphericOverlay: React.FC<{
  readonly preset?: ParticlePreset;
  readonly lighting: SceneBlock["lighting"];
}> = ({ preset = "none", lighting }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (preset === "rain") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {RAIN_DROPS.map((d) => {
          const cycle = (d.phase + t * d.speed) % 1;
          const top = -10 + cycle * 120;
          const left = d.xPct - cycle * 10;
          return (
            <div
              key={d.id}
              style={{
                position: "absolute",
                left: `${left}%`,
                top: `${top}%`,
                width: 2.5,
                height: d.len,
                borderRadius: 2,
                backgroundColor: "#bfdbfe",
                opacity: d.opacity,
                transform: "rotate(12deg)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (preset === "snow") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {SNOW_FLAKES.map((s) => {
          const cycle = (s.phase + t * s.speed) % 1;
          const top = -5 + cycle * 110;
          const drift = Math.sin(t * 1.6 + s.id) * 3.5;
          return (
            <div
              key={s.id}
              style={{
                position: "absolute",
                left: `${s.xPct + drift}%`,
                top: `${top}%`,
                width: s.size,
                height: s.size,
                borderRadius: 999,
                backgroundColor: "#f8fafc",
                opacity: s.opacity,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  if (preset === "dust" || preset === "sparkles" || preset === "embers") {
    const color =
      preset === "embers"
        ? "#fb923c"
        : preset === "sparkles" || lighting === "amber"
          ? "#fde68a"
          : "#fef3c7";
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {MOTES.map((m) => {
          const cycle = (m.phase + t * m.speed) % 1;
          const top = 104 - cycle * 108;
          const sway = Math.sin(t * 1.2 + m.id) * 2.8;
          const twinkle = 0.25 + (Math.sin(t * 3 + m.id) * 0.5 + 0.5) * 0.45;
          return (
            <div
              key={m.id}
              style={{
                position: "absolute",
                left: `${m.xPct + sway}%`,
                top: `${top}%`,
                width: m.size,
                height: m.size,
                borderRadius: 999,
                backgroundColor: color,
                opacity: twinkle,
                boxShadow: `0 0 ${m.size * 2}px ${color}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  return null;
};

const ScenePlate: React.FC<{
  readonly scene: SceneBlock;
  readonly opacity: number;
}> = ({ scene, opacity }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const startFrame = Math.round((scene.startMs / 1000) * fps);
  const endFrame = Math.max(startFrame + 1, Math.round((scene.endMs / 1000) * fps));
  const durFrames = endFrame - startFrame;
  const localFrame = Math.max(0, frame - startFrame);
  const progress = Math.min(1, localFrame / durFrames);

  const motion = scene.camera.motion ?? "dolly_in";
  const panDir = (scene.camera.panX ?? 1) >= 0 ? 1 : -1;

  let scale = interpolate(progress, [0, 1], [1.04, 1.15]);
  let tx = 0;
  let ty = 0;

  if (motion === "dolly_out") {
    scale = interpolate(progress, [0, 1], [1.18, 1.04]);
  } else if (motion === "orbit") {
    scale = 1.14;
    tx = interpolate(progress, [0, 1], [-32 * panDir, 32 * panDir]);
  } else if (motion === "crash_zoom") {
    const punch = interpolate(localFrame, [0, Math.round(fps * 0.42)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const eased = 1 - Math.pow(1 - punch, 3);
    scale = 1.03 + eased * 0.16 + progress * 0.04;
  } else {
    scale = interpolate(progress, [0, 1], [1.04, 1.16]);
    ty = interpolate(progress, [0, 1], [8, -10]);
  }

  const shakeAmt = (scene.camera.shake ?? 0) * 180;
  const shakeDecay =
    motion === "crash_zoom"
      ? interpolate(localFrame, [0, Math.round(fps * 0.65)], [1, 0.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  if (shakeAmt > 0) {
    tx += Math.sin(frame * 2.4) * shakeAmt * shakeDecay;
    ty += Math.cos(frame * 3.1) * shakeAmt * shakeDecay;
  }

  const tintColor =
    scene.lighting === "sad_blue"
      ? "rgba(15, 23, 42, 0.22)"
      : scene.lighting === "neon_red"
        ? "rgba(127, 29, 29, 0.18)"
        : scene.lighting === "amber"
          ? "rgba(180, 83, 9, 0.10)"
          : scene.lighting === "night"
            ? "rgba(7, 12, 30, 0.20)"
            : "rgba(0, 0, 0, 0)";

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden", backgroundColor: "#05070e" }}>
      {scene.imageSrc ? (
        <Img
          src={staticFile(scene.imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          }}
        />
      ) : null}
      <AbsoluteFill style={{ backgroundColor: tintColor }} />
      <AtmosphericOverlay preset={scene.particles} lighting={scene.lighting} />
    </AbsoluteFill>
  );
};

const PhraseCaptions: React.FC<{
  readonly words: readonly WordTiming[];
  readonly speaker?: string;
  readonly speakerColor?: string;
}> = ({ words, speaker, speakerColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  let activeIdx = words.findIndex(
    (w) => currentMs >= w.startMs && currentMs <= w.endMs,
  );
  if (activeIdx === -1) {
    // Hold slightly on the last spoken word during short breath gaps
    activeIdx = words.findIndex(
      (w, idx) =>
        currentMs >= w.startMs &&
        currentMs <= w.endMs + 260 &&
        (idx === words.length - 1 || currentMs < words[idx + 1].startMs),
    );
  }
  if (activeIdx === -1) return null;

  const chunkSize = 4;
  const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  const activeWord = words[activeIdx];
  const wordStartFrame = (activeWord.startMs / 1000) * fps;
  const pop = interpolate(frame, [wordStartFrame, wordStartFrame + 3], [0.96, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 240,
        paddingLeft: 56,
        paddingRight: 56,
      }}
    >
      {speaker ? (
        <div
          style={{
            marginBottom: 18,
            padding: "8px 26px",
            borderRadius: 999,
            backgroundColor: "rgba(9, 12, 20, 0.78)",
            border: `2.5px solid ${speakerColor ?? "#fde047"}`,
            color: speakerColor ?? "#fde047",
            fontFamily: SUBTITLE_FONT_FAMILY,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
          }}
        >
          {speaker}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "10px 18px",
          maxWidth: 960,
          textAlign: "center",
        }}
      >
        {chunk.map((w, idx) => {
          const isCurrent = chunkStart + idx === activeIdx;
          const color = isCurrent
            ? HIGHLIGHT_COLORS[w.highlight ?? "yellow"] === "#FFFFFF"
              ? "#FDE047"
              : HIGHLIGHT_COLORS[w.highlight ?? "yellow"]
            : "#F8FAFC";
          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: SUBTITLE_FONT_FAMILY,
                fontWeight: 900,
                fontSize: isCurrent ? 74 : 64,
                lineHeight: 1.12,
                color,
                transform: isCurrent ? `scale(${pop})` : "scale(1)",
                opacity: isCurrent ? 1 : 0.88,
                paintOrder: "stroke fill",
                WebkitTextStroke: "10px rgba(5, 7, 14, 0.96)",
                textShadow: "0 8px 24px rgba(0, 0, 0, 0.85)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const IllustratedStoryShort: React.FC<EpisodeProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activeIndex = Math.max(
    0,
    props.scenes.findIndex((s) => currentMs >= s.startMs && currentMs < s.endMs) ===
      -1
      ? props.scenes.length - 1
      : props.scenes.findIndex((s) => currentMs >= s.startMs && currentMs < s.endMs),
  );
  const activeScene = props.scenes[activeIndex];
  const prevScene = activeIndex > 0 ? props.scenes[activeIndex - 1] : null;

  const framesIntoScene = activeScene
    ? frame - Math.round((activeScene.startMs / 1000) * fps)
    : CROSSFADE_FRAMES;
  const crossfadeAlpha =
    prevScene && framesIntoScene >= 0 && framesIntoScene < CROSSFADE_FRAMES
      ? interpolate(framesIntoScene, [0, CROSSFADE_FRAMES], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  let flashOpacity = 0;
  if (activeScene?.flashAtStart) {
    const msInto = currentMs - activeScene.startMs;
    flashOpacity = interpolate(msInto, [0, 210], [0.52, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const totalFrames = Math.max(2, Math.round((props.durationInMs / 1000) * fps));
  const fadeOutStart = Math.max(0, totalFrames - Math.round(fps * 1.4));
  const fadeOutEnd = Math.max(fadeOutStart + 1, totalFrames);
  const bgmFadeIn = interpolate(frame, [0, Math.round(fps * 0.9)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgmFadeOut = interpolate(frame, [fadeOutStart, fadeOutEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const effectiveBgmVolume =
    (props.bgmVolume ?? 0.058) * Math.min(bgmFadeIn, bgmFadeOut);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070e" }}>
      {prevScene && crossfadeAlpha < 1 ? (
        <ScenePlate scene={prevScene} opacity={1} />
      ) : null}
      {activeScene ? (
        <ScenePlate scene={activeScene} opacity={crossfadeAlpha} />
      ) : null}

      {/* SVG Scrims & Cinematic Vignette (safe under @remotion/no-background-image) */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="topScrim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05070e" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#05070e" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="botScrim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05070e" stopOpacity="0" />
              <stop offset="55%" stopColor="#05070e" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#05070e" stopOpacity="0.88" />
            </linearGradient>
            <radialGradient id="vignette" cx="50%" cy="46%" r="65%">
              <stop offset="55%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.48" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="1080" height="320" fill="url(#topScrim)" />
          <rect x="0" y="1180" width="1080" height="740" fill="url(#botScrim)" />
          <rect x="0" y="0" width="1080" height="1920" fill="url(#vignette)" />
        </svg>
      </AbsoluteFill>

      {flashOpacity > 0 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#ffffff",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {props.seriesBadge ? (
        <div
          style={{
            position: "absolute",
            top: 90,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(9, 12, 20, 0.72)",
            border: "2px solid rgba(253, 224, 71, 0.65)",
            fontFamily: SUBTITLE_FONT_FAMILY,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: "0.08em",
            color: "#FDE047",
            whiteSpace: "nowrap",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
        >
          {props.seriesBadge}
        </div>
      ) : null}

      {activeScene?.hudBadge ? (
        <div
          style={{
            position: "absolute",
            top: props.seriesBadge ? 178 : 96,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "8px 24px",
            borderRadius: 12,
            backgroundColor: "rgba(9, 12, 20, 0.72)",
            borderLeft: `5px solid ${activeScene.hudBadge.accentColor ?? "#FDE047"}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 20,
              fontWeight: 700,
              color: "#cbd5e1",
              letterSpacing: "0.08em",
            }}
          >
            {activeScene.hudBadge.label}
          </span>
          <span
            style={{
              fontFamily: SUBTITLE_FONT_FAMILY,
              fontSize: 32,
              fontWeight: 900,
              color: activeScene.hudBadge.accentColor ?? "#FDE047",
            }}
          >
            {activeScene.hudBadge.value}
          </span>
        </div>
      ) : null}

      <PhraseCaptions
        words={props.words}
        speaker={activeScene?.speaker}
        speakerColor={activeScene?.speakerColor}
      />

      {props.audioTracks?.map((track, idx) => {
        const fromFrame = Math.max(0, Math.round((track.atMs / 1000) * fps));
        const durFrames = Math.max(
          1,
          Math.ceil((track.durationMs / 1000) * fps) + 4,
        );
        return (
          <Sequence
            key={`${track.src}-${idx}`}
            from={fromFrame}
            durationInFrames={durFrames}
            layout="none"
          >
            <Audio
              src={staticFile(track.src)}
              volume={track.volume ?? props.voiceVolume ?? 1}
            />
          </Sequence>
        );
      })}

      {props.bgmSrc ? (
        <Audio
          src={staticFile(props.bgmSrc)}
          loop
          volume={effectiveBgmVolume}
        />
      ) : null}

      {props.sfxCues.map((cue, idx) => {
        const fromFrame = Math.max(0, Math.round((cue.atMs / 1000) * fps));
        return (
          <Sequence
            key={`${cue.file}-${cue.atMs}-${idx}`}
            from={fromFrame}
            durationInFrames={Math.round(fps * 1.5)}
            layout="none"
          >
            <Audio src={staticFile(cue.file)} volume={cue.volume ?? 0.35} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
