import React from "react";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "../components/CameraRig";
import { WordCaptions } from "../components/WordCaptions";
import { BlockyCharacter } from "../ps1/BlockyCharacter";
import { Environments } from "../ps1/Environments";
import { Particles3D } from "../ps1/Particles3D";
import { PropItem } from "../ps1/Props3D";
import { Ps1DitherOverlay } from "../ps1/Ps1DitherOverlay";
import type { EpisodeProps } from "../types/episode";

export const ConceptCShort: React.FC<EpisodeProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activeScene =
    props.scenes.find((s) => currentMs >= s.startMs && currentMs < s.endMs) ??
    props.scenes[props.scenes.length - 1];

  let flashOpacity = 0;
  if (activeScene?.flashAtStart) {
    const msIntoScene = currentMs - activeScene.startMs;
    flashOpacity = interpolate(msIntoScene, [0, 180], [0.65, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const totalFrames = Math.max(2, Math.round((props.durationInMs / 1000) * fps));
  const fadeOutStart = Math.max(0, totalFrames - Math.round(fps * 1.1));
  const fadeOutEnd = Math.max(fadeOutStart + 1, totalFrames);
  const bgmFadeIn = interpolate(frame, [0, Math.round(fps * 0.7)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgmFadeOut = interpolate(frame, [fadeOutStart, fadeOutEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const effectiveBgmVolume =
    (props.bgmVolume ?? 0.075) * Math.min(bgmFadeIn, bgmFadeOut);

  return (
    <AbsoluteFill style={{ backgroundColor: "#090f24" }}>
      {activeScene ? (
        <ThreeCanvas
          width={width}
          height={height}
          dpr={0.55}
          gl={{ antialias: false, powerPreference: "high-performance" }}
          style={{ imageRendering: "pixelated" }}
        >
          <CameraRig
            cameraConfig={activeScene.camera}
            sceneStartMs={activeScene.startMs}
          />
          <Environments
            environment={activeScene.environment}
            lighting={activeScene.lighting}
          />
          <Particles3D preset={activeScene.particles} />
          {activeScene.characters.map((char) => (
            <BlockyCharacter
              key={`${activeScene.id}-${char.id}`}
              spec={char}
              sceneStartMs={activeScene.startMs}
            />
          ))}
          {activeScene.props.map((prop) => (
            <PropItem key={`${activeScene.id}-${prop.id}`} spec={prop} />
          ))}
        </ThreeCanvas>
      ) : null}

      <Ps1DitherOverlay />

      {flashOpacity > 0 ? (
        <AbsoluteFill
          style={{
            backgroundColor:
              activeScene?.lighting === "neon_red" ? "#ef4444" : "#ffffff",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {activeScene?.hudBadge ? (
        <div
          style={{
            position: "absolute",
            top: 90,
            left: "50%",
            translate: "-50% 0px",
            backgroundColor: "rgba(9, 9, 11, 0.88)",
            border: `4px solid ${activeScene.hudBadge.accentColor ?? "#FFE600"}`,
            boxShadow: "0 7px 0 #000000",
            padding: "12px 28px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 24,
              fontWeight: 800,
              color: "#e4e4e7",
              letterSpacing: "0.08em",
            }}
          >
            {activeScene.hudBadge.label}
          </span>
          <span
            style={{
              fontFamily: "monospace",
              fontSize: 42,
              fontWeight: 900,
              color: activeScene.hudBadge.accentColor ?? "#FFE600",
              marginTop: 2,
            }}
          >
            {activeScene.hudBadge.value}
          </span>
        </div>
      ) : null}

      <WordCaptions words={props.words} />

      {props.audioSrc ? (
        <Audio src={staticFile(props.audioSrc)} volume={props.voiceVolume ?? 1} />
      ) : null}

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
            <Audio src={staticFile(cue.file)} volume={cue.volume ?? 0.48} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
