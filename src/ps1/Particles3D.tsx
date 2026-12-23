import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { ParticlePreset } from "../types/episode";

type Props = {
  readonly preset?: ParticlePreset;
};

const PARTICLE_SEEDS = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  x: ((i * 73) % 100) / 10 - 5,
  z: ((i * 41) % 70) / 10 - 3.5,
  phase: ((i * 29) % 100) / 100,
  speed: 0.7 + ((i * 19) % 10) * 0.08,
}));

export const Particles3D: React.FC<Props> = ({ preset = "none" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (preset === "none") return null;

  const t = frame / fps;

  return (
    <group>
      {PARTICLE_SEEDS.map((p) => {
        if (preset === "rain") {
          const cycle = (p.phase + t * p.speed * 1.9) % 1;
          const y = 5.5 - cycle * 6.0;
          return (
            <mesh key={p.id} position={[p.x, y, p.z]}>
              <boxGeometry args={[0.025, 0.36, 0.025]} />
              <meshBasicMaterial color="#93c5fd" transparent opacity={0.55} />
            </mesh>
          );
        }

        if (preset === "snow") {
          const cycle = (p.phase + t * p.speed * 0.32) % 1;
          const y = 5.5 - cycle * 5.8;
          const driftX = Math.sin(t * 1.8 + p.id) * 0.38;
          const driftZ = Math.cos(t * 1.4 + p.id * 0.7) * 0.25;
          return (
            <mesh
              key={p.id}
              position={[p.x + driftX, y, p.z + driftZ]}
              rotation={[t * 1.5, t * 1.1 + p.id, 0]}
            >
              <boxGeometry args={[0.075, 0.075, 0.075]} />
              <meshBasicMaterial color="#f8fafc" transparent opacity={0.85} />
            </mesh>
          );
        }

        if (preset === "sparkles" || preset === "embers") {
          const cycle = (p.phase + t * p.speed * 0.55) % 1;
          const y = 0.2 + cycle * 4.5;
          const wobble = Math.sin(t * 4 + p.id) * 0.14;
          const color =
            preset === "sparkles"
              ? "#fde047"
              : p.id % 2 === 0
                ? "#ef4444"
                : "#fb923c";
          return (
            <mesh
              key={p.id}
              position={[p.x + wobble, y, p.z]}
              rotation={[t * 2 + p.id, t * 1.5, 0]}
            >
              <boxGeometry args={[0.08, 0.08, 0.08]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={1.2}
              />
            </mesh>
          );
        }

        // Dust motes
        const y = 0.6 + ((p.phase + t * 0.08) % 1) * 3.2;
        const dx = Math.sin(t * 0.9 + p.id) * 0.25;
        return (
          <mesh key={p.id} position={[p.x + dx, y, p.z]}>
            <boxGeometry args={[0.04, 0.04, 0.04]} />
            <meshBasicMaterial color="#fef3c7" transparent opacity={0.4} />
          </mesh>
        );
      })}
    </group>
  );
};
