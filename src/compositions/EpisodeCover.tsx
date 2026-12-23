import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { BlockyCharacter } from "../ps1/BlockyCharacter";
import { Environments } from "../ps1/Environments";
import { PropItem } from "../ps1/Props3D";
import { Ps1DitherOverlay } from "../ps1/Ps1DitherOverlay";
import { SUBTITLE_FONT_FAMILY } from "../ps1/subtitleFont";

const fontFamily = SUBTITLE_FONT_FAMILY;

export type CoverProps = {
  readonly line1: string;
  readonly line2: string;
  readonly line3: string;
  readonly shirtColor: string;
};

export const EpisodeCover: React.FC<CoverProps> = ({
  line1,
  line2,
  line3,
  shirtColor,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#17040a" }}>
      <ThreeCanvas
        width={width}
        height={height}
        dpr={0.36}
        gl={{ antialias: false }}
        style={{ imageRendering: "pixelated" }}
      >
        <CameraRig
          cameraConfig={{
            preset: "close_face",
            targetY: 1.75,
            zoomOffset: 0.15,
            panX: 0,
          }}
          sceneStartMs={0}
        />
        <Environments environment="bedroom" lighting="amber" />
        <BlockyCharacter
          spec={{
            id: "cover-char",
            x: 0,
            z: 0,
            rotY: 0.12,
            shirtColor,
            pantsColor: "#1e293b",
            glasses: true,
            expression: "wide_grin",
            action: "idle",
          }}
          sceneStartMs={0}
        />
        <PropItem
          spec={{
            id: "cover-coin-l",
            type: "coin",
            x: -0.9,
            y: 1.4,
            z: 0.5,
            rotY: 0.3,
          }}
        />
        <PropItem
          spec={{
            id: "cover-coin-r",
            type: "coin",
            x: 0.9,
            y: 1.5,
            z: 0.4,
            rotY: -0.4,
          }}
        />
      </ThreeCanvas>

      <Ps1DitherOverlay />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "39%",
          background:
            "linear-gradient(180deg, rgba(24,14,8,0.92) 0%, rgba(24,14,8,0.78) 78%, rgba(24,14,8,0) 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 44,
          paddingRight: 44,
          textAlign: "center",
          fontFamily,
          fontWeight: 900,
        }}
      >
        <div
          style={{
            fontSize: 78,
            lineHeight: 1.05,
            color: "#FFFFFF",
            WebkitTextStroke: "10px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 8px 0 #000000",
          }}
        >
          {line1}
        </div>
        <div
          style={{
            fontSize: 82,
            lineHeight: 1.05,
            color: "#FFE600",
            WebkitTextStroke: "10px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 8px 0 #000000",
            marginTop: 8,
          }}
        >
          {line2}
        </div>
        <div
          style={{
            fontSize: 94,
            lineHeight: 1.05,
            color: "#FF3B30",
            WebkitTextStroke: "12px #000000",
            paintOrder: "stroke fill",
            textShadow: "0 9px 0 #000000",
            marginTop: 8,
          }}
        >
          {line3}
        </div>
      </div>
    </AbsoluteFill>
  );
};
