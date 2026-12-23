import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { PerspectiveCamera } from "three";
import type { CameraConfig, CameraPreset } from "../types/episode";

type Props = {
  readonly cameraConfig: CameraConfig;
  readonly sceneStartMs: number;
};

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  wide: { pos: [0, 2.55, 6.8], target: [0, 1.35, -0.7], fov: 54 },
  medium: { pos: [0.25, 1.95, 4.7], target: [0, 1.35, -0.4], fov: 50 },
  low_angle: { pos: [0.2, 0.72, 3.05], target: [0, 1.7, 0], fov: 48 },
  close_face: { pos: [0.1, 1.88, 3.05], target: [0, 1.72, 0], fov: 44 },
  close_prop: { pos: [0.95, 1.45, 2.8], target: [0.45, 0.8, -0.3], fov: 46 },
  overhead: { pos: [0, 5.5, 4.2], target: [0, 0.8, -0.4], fov: 54 },
};

export const CameraRig: React.FC<Props> = ({ cameraConfig, sceneStartMs }) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - Math.round((sceneStartMs / 1000) * fps));
  const t = localFrame / fps;

  const base = CAMERA_PRESETS[cameraConfig.preset];
  const motion = cameraConfig.motion ?? "drift";
  const txBase = cameraConfig.targetX ?? base.target[0];
  const tyBase = cameraConfig.targetY ?? base.target[1];
  const tzBase = cameraConfig.targetZ ?? base.target[2];

  const isTightPreset =
    cameraConfig.preset === "close_face" || cameraConfig.preset === "close_prop";
  const maxDollyIn = isTightPreset ? -0.62 : -1.15;

  let offsetX = (cameraConfig.panX ?? 0.2) * Math.sin(t * 0.9);
  let offsetY = 0;
  let offsetZ = (cameraConfig.zoomOffset ?? (isTightPreset ? -0.18 : -0.25)) * Math.min(1, t / 3.5);

  if (motion === "dolly_in") {
    const progress = interpolate(t, [0, 3.2], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    offsetX = (cameraConfig.panX ?? 0.08) * progress;
    offsetY = -0.1 * progress;
    offsetZ = (maxDollyIn + (cameraConfig.zoomOffset ?? 0)) * progress;
  } else if (motion === "dolly_out") {
    const progress = interpolate(t, [0, 3.2], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    offsetX = (cameraConfig.panX ?? -0.1) * progress;
    offsetY = 0.35 * progress;
    offsetZ = (1.35 + (cameraConfig.zoomOffset ?? 0)) * progress;
  } else if (motion === "orbit") {
    const dir = (cameraConfig.panX ?? 1) >= 0 ? 1 : -1;
    const angle = dir * Math.min(0.65, t * 0.22);
    const dx = base.pos[0] - txBase;
    const dz = base.pos[2] - tzBase;
    const rotX = dx * Math.cos(angle) - dz * Math.sin(angle);
    const rotZ = dx * Math.sin(angle) + dz * Math.cos(angle);
    offsetX = txBase + rotX - base.pos[0];
    offsetZ = tzBase + rotZ - base.pos[2] + (cameraConfig.zoomOffset ?? -0.2);
  } else if (motion === "crash_zoom") {
    const punch = interpolate(t, [0, 0.32], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const eased = 1 - Math.pow(1 - punch, 3);
    offsetX = (cameraConfig.panX ?? 0) * eased;
    offsetZ = ((isTightPreset ? -0.68 : -1.28) + (cameraConfig.zoomOffset ?? 0)) * eased;
  }

  const shakeAmt =
    motion === "crash_zoom" && t > 0.28 && t < 0.7
      ? (cameraConfig.shake ?? 0.04) + 0.03
      : cameraConfig.shake ?? 0;
  const shakeX = shakeAmt > 0 ? Math.sin(frame * 2.3) * shakeAmt : 0;
  const shakeY = shakeAmt > 0 ? Math.cos(frame * 3.1) * shakeAmt : 0;

  const tyOffset = tyBase - base.target[1];
  const px = base.pos[0] + offsetX + shakeX;
  const py = Math.max(0.4, base.pos[1] + tyOffset + offsetY + shakeY);
  const pz = base.pos[2] + offsetZ;

  const tx = txBase + shakeX * 0.5;
  const ty = tyBase + shakeY * 0.5;
  const tz = tzBase;

  useLayoutEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    if (camera instanceof PerspectiveCamera && camera.fov !== base.fov) {
      camera.fov = base.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, px, py, pz, tx, ty, tz, base.fov]);

  return null;
};
