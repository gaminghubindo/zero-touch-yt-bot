import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SUBTITLE_FONT_FAMILY } from "../ps1/subtitleFont";
import type { PixelIconType, WordHighlight, WordTiming } from "../types/episode";

const fontFamily = SUBTITLE_FONT_FAMILY;

type Props = {
  readonly words: readonly WordTiming[];
};

const HIGHLIGHT_COLORS: Record<WordHighlight, string> = {
  none: "#FFFFFF",
  yellow: "#FFE600",
  red: "#FF453A",
  cyan: "#38BDF8",
  green: "#4ADE80",
};

const PixelIconBadge: React.FC<{ readonly icon: PixelIconType }> = ({ icon }) => {
  if (icon === "none") return null;

  const renderGlyph = () => {
    switch (icon) {
      case "coin":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="3" y="1" width="6" height="10" fill="#facc15" />
            <rect x="2" y="2" width="8" height="8" fill="#facc15" />
            <rect x="5" y="3" width="2" height="6" fill="#ca8a04" />
          </svg>
        );
      case "eye":
        return (
          <svg width="48" height="48" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="2" y="4" width="8" height="4" fill="#ffffff" />
            <rect x="1" y="5" width="10" height="2" fill="#ffffff" />
            <rect x="5" y="4" width="2" height="4" fill="#38bdf8" />
            <rect x="5" y="5" width="2" height="2" fill="#09090b" />
          </svg>
        );
      case "clock":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="3" y="1" width="6" height="10" fill="#60a5fa" />
            <rect x="2" y="2" width="8" height="8" fill="#1e3a8a" />
            <rect x="5" y="3" width="1" height="4" fill="#ffffff" />
            <rect x="5" y="6" width="3" height="1" fill="#fde047" />
          </svg>
        );
      case "heart":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="2" y="3" width="3" height="3" fill="#ef4444" />
            <rect x="7" y="3" width="3" height="3" fill="#ef4444" />
            <rect x="1" y="4" width="10" height="3" fill="#ef4444" />
            <rect x="3" y="7" width="6" height="2" fill="#ef4444" />
            <rect x="5" y="9" width="2" height="1" fill="#ef4444" />
          </svg>
        );
      case "skull":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="3" y="2" width="6" height="6" fill="#f8fafc" />
            <rect x="2" y="3" width="8" height="4" fill="#f8fafc" />
            <rect x="3" y="4" width="2" height="2" fill="#09090b" />
            <rect x="7" y="4" width="2" height="2" fill="#09090b" />
            <rect x="4" y="8" width="4" height="2" fill="#e2e8f0" />
          </svg>
        );
      case "door":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="3" y="1" width="6" height="10" fill="#b45309" />
            <rect x="4" y="2" width="4" height="8" fill="#d97706" />
            <rect x="7" y="6" width="1" height="1" fill="#fde047" />
          </svg>
        );
      case "fire":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="5" y="1" width="2" height="3" fill="#fde047" />
            <rect x="3" y="4" width="6" height="5" fill="#f97316" />
            <rect x="2" y="6" width="8" height="4" fill="#ef4444" />
            <rect x="4" y="6" width="4" height="4" fill="#fde047" />
          </svg>
        );
      case "alert":
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="5" y="2" width="2" height="5" fill="#fef08a" />
            <rect x="5" y="8" width="2" height="2" fill="#fef08a" />
          </svg>
        );
      case "question":
      default:
        return (
          <svg width="44" height="44" viewBox="0 0 12 12" shapeRendering="crispEdges">
            <rect x="3" y="2" width="6" height="2" fill="#ffffff" />
            <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
            <rect x="5" y="6" width="2" height="2" fill="#ffffff" />
            <rect x="5" y="9" width="2" height="2" fill="#fde047" />
          </svg>
        );
    }
  };

  return (
    <div
      style={{
        width: 64,
        height: 64,
        backgroundColor: "#18181b",
        border: "4px solid #000000",
        boxShadow: "0 7px 0 #000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 14,
      }}
    >
      {renderGlyph()}
    </div>
  );
};

export const WordCaptions: React.FC<Props> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activeWord = words.find(
    (w) => currentMs >= w.startMs && currentMs <= w.endMs,
  );

  if (!activeWord) {
    return null;
  }

  const wordStartFrame = (activeWord.startMs / 1000) * fps;
  const popScale = interpolate(frame, [wordStartFrame, wordStartFrame + 3], [0.82, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const color = HIGHLIGHT_COLORS[activeWord.highlight ?? "none"];
  const rotate = `${activeWord.tiltDeg ?? 0}deg`;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 280,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          scale: `${popScale}`,
          rotate,
          paddingLeft: 48,
          paddingRight: 48,
          textAlign: "center",
        }}
      >
        {activeWord.icon && activeWord.icon !== "none" ? (
          <PixelIconBadge icon={activeWord.icon} />
        ) : null}

        <div
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 94,
            lineHeight: 1.05,
            letterSpacing: "0.01em",
            color,
            paintOrder: "stroke fill",
            WebkitTextStroke: "17px #000000",
            textShadow: "0 10px 0 #000000",
            maxWidth: 940,
            wordBreak: "break-word",
          }}
        >
          {activeWord.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
