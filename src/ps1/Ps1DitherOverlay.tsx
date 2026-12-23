import React from "react";
import { AbsoluteFill } from "remotion";

export const Ps1DitherOverlay: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          mixBlendMode: "overlay",
          opacity: 0.72,
        }}
      >
        <defs>
          <pattern
            id="ps1-dither-grid"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect x="0" y="0" width="3" height="3" fill="rgba(255,255,255,0.08)" />
            <rect x="6" y="0" width="3" height="3" fill="rgba(0,0,0,0.12)" />
            <rect x="3" y="3" width="3" height="3" fill="rgba(0,0,0,0.09)" />
            <rect x="9" y="3" width="3" height="3" fill="rgba(255,255,255,0.07)" />
            <rect x="0" y="6" width="3" height="3" fill="rgba(0,0,0,0.11)" />
            <rect x="6" y="6" width="3" height="3" fill="rgba(255,255,255,0.06)" />
            <rect x="3" y="9" width="3" height="3" fill="rgba(255,255,255,0.05)" />
            <rect x="9" y="9" width="3" height="3" fill="rgba(0,0,0,0.12)" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#ps1-dither-grid)" />
      </svg>

      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 260px 45px rgba(0, 0, 0, 0.58)",
        }}
      />
    </AbsoluteFill>
  );
};
