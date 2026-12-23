import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { EnvironmentType, LightingPreset } from "../types/episode";
import {
  getDitheredCheckerTexture,
  getNightCitySkylineTexture,
  getSignTexture,
  getStripedTexture,
  getWallpaperTexture,
  getWoodPlankTexture,
} from "./textures";

type Props = {
  readonly environment: EnvironmentType;
  readonly lighting: LightingPreset;
};

const LIGHTING_COLORS: Record<
  LightingPreset,
  {
    sky: string;
    fog: string;
    ambient: string;
    ambientInt: number;
    keyColor: string;
    keyInt: number;
    rimColor: string;
    rimInt: number;
  }
> = {
  day: {
    sky: "#5ba4e5",
    fog: "#8fc6f5",
    ambient: "#dbeafe",
    ambientInt: 0.72,
    keyColor: "#fff7ed",
    keyInt: 1.25,
    rimColor: "#38bdf8",
    rimInt: 0.55,
  },
  dusk: {
    sky: "#6d3b7d",
    fog: "#b4537c",
    ambient: "#f3c4fb",
    ambientInt: 0.58,
    keyColor: "#fb923c",
    keyInt: 1.2,
    rimColor: "#f472b6",
    rimInt: 0.75,
  },
  night: {
    sky: "#070c1e",
    fog: "#131c3d",
    ambient: "#60a5fa",
    ambientInt: 0.65,
    keyColor: "#93c5fd",
    keyInt: 1.2,
    rimColor: "#38bdf8",
    rimInt: 1.1,
  },
  amber: {
    sky: "#1c1008",
    fog: "#2d1a0d",
    ambient: "#fcd34d",
    ambientInt: 0.52,
    keyColor: "#f59e0b",
    keyInt: 1.25,
    rimColor: "#fb923c",
    rimInt: 0.85,
  },
  neon_red: {
    sky: "#17040a",
    fog: "#2a0712",
    ambient: "#fda4af",
    ambientInt: 0.48,
    keyColor: "#ef4444",
    keyInt: 1.45,
    rimColor: "#f43f5e",
    rimInt: 1.2,
  },
  sad_blue: {
    sky: "#09152b",
    fog: "#0f2242",
    ambient: "#60a5fa",
    ambientInt: 0.68,
    keyColor: "#7dd3fc",
    keyInt: 1.25,
    rimColor: "#3b82f6",
    rimInt: 1.25,
  },
};

export const Environments: React.FC<Props> = ({ environment, lighting }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const light = LIGHTING_COLORS[lighting];
  const t = frame / fps;

  const checkerFloor = useMemo(
    () => getDitheredCheckerTexture("#3b4252", "#2e3440", 8, 6, 6),
    [],
  );
  const woodFloor = useMemo(() => getWoodPlankTexture("#7c4d2b", "#5c371c", 4, 4), []);
  const wallpaperTex = useMemo(
    () => getWallpaperTexture("#f5d0c5", "#eac0b4", "#5c371c"),
    [],
  );
  const officeWallTex = useMemo(
    () => getWallpaperTexture("#cbd5e1", "#94a3b8", "#334155"),
    [],
  );
  const grassFloor = useMemo(
    () => getDitheredCheckerTexture("#4d9b4d", "#3f8740", 8, 8, 8),
    [],
  );
  const voidFloor = useMemo(
    () => getDitheredCheckerTexture("#111827", "#1f2937", 8, 8, 8),
    [],
  );
  const skylineTex = useMemo(() => getNightCitySkylineTexture("#111827", "#fde047"), []);
  const awningTex = useMemo(() => getStripedTexture("#dc2626", "#f8fafc", 4, 1), []);
  const marketSignTex = useMemo(() => getSignTexture("PASAR", "#1d4ed8", "#ffffff"), []);
  const gratisSignTex = useMemo(() => getSignTexture("GRATIS", "#16a34a", "#ffffff"), []);
  const stationSignTex = useMemo(() => getSignTexture("STASIUN", "#0f172a", "#fde047"), []);

  const isDark =
    lighting === "night" || lighting === "neon_red" || lighting === "sad_blue";
  const isOutdoor =
    environment === "street" ||
    environment === "market" ||
    environment === "rooftop" ||
    environment === "station" ||
    environment === "village" ||
    environment === "forest";

  return (
    <>
      <color attach="background" args={[light.sky]} />
      <fog attach="fog" args={[light.fog, 16, 42]} />
      <hemisphereLight args={[light.ambient, "#18181b", light.ambientInt]} />
      <directionalLight position={[5, 9, 6]} color={light.keyColor} intensity={light.keyInt} />
      <pointLight
        position={[-3.2, 3.4, 2.2]}
        color={light.rimColor}
        intensity={light.rimInt}
        distance={15}
      />

      {isOutdoor && (
        <group>
          {isDark ? (
            <>
              {/* Glowing blocky full moon */}
              <mesh position={[-4.2, 6.2, -13.5]}>
                <boxGeometry args={[1.35, 1.35, 0.35]} />
                <meshBasicMaterial color="#fef9c3" />
              </mesh>
              {/* Twinkling night stars */}
              {[
                [-8, 7.8, -14],
                [-5.6, 5.2, -14.5],
                [-1.4, 7.5, -14],
                [1.8, 6.4, -14.2],
                [4.6, 8.1, -14],
                [7.4, 5.9, -14.5],
              ].map(([sx, sy, sz], idx) => {
                const s = 0.14 + (Math.sin(t * 2.8 + idx * 1.7) * 0.5 + 0.5) * 0.12;
                return (
                  <mesh key={idx} position={[sx, sy, sz]}>
                    <boxGeometry args={[s, s, s]} />
                    <meshBasicMaterial color="#e0f2fe" />
                  </mesh>
                );
              })}
            </>
          ) : (
            <>
              {/* Warm sun & drifting blocky clouds */}
              <mesh position={[4.6, 6.8, -14]}>
                <boxGeometry args={[1.45, 1.45, 0.4]} />
                <meshBasicMaterial color={lighting === "dusk" ? "#fb923c" : "#fef08a"} />
              </mesh>
              {[0, 1, 2, 3].map((idx) => {
                const cx = (((idx * 5.6 + t * (0.28 + idx * 0.05)) % 22) - 11);
                const cy = 5.4 + (idx % 2) * 1.1;
                return (
                  <group key={idx} position={[cx, cy, -12.5 - idx * 0.4]}>
                    <mesh>
                      <boxGeometry args={[2.3, 0.55, 0.6]} />
                      <meshBasicMaterial
                        color={lighting === "dusk" ? "#fbcfe8" : "#f8fafc"}
                      />
                    </mesh>
                    <mesh position={[0.35, 0.35, 0]}>
                      <boxGeometry args={[1.2, 0.42, 0.55]} />
                      <meshBasicMaterial
                        color={lighting === "dusk" ? "#fbcfe8" : "#f8fafc"}
                      />
                    </mesh>
                  </group>
                );
              })}
            </>
          )}
        </group>
      )}

      {environment === "bedroom" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[12, 12]} />
            <meshStandardMaterial map={woodFloor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.5, -3.5]}>
            <boxGeometry args={[12, 5, 0.3]} />
            <meshStandardMaterial map={wallpaperTex} roughness={0.9} />
          </mesh>
          <mesh position={[-4.5, 2.5, 0]}>
            <boxGeometry args={[0.3, 5, 12]} />
            <meshStandardMaterial map={wallpaperTex} roughness={0.9} />
          </mesh>
          <mesh position={[4.5, 2.5, 0]}>
            <boxGeometry args={[0.3, 5, 12]} />
            <meshStandardMaterial map={wallpaperTex} roughness={0.9} />
          </mesh>
          {/* Window with glowing moon/sky + volumetric light beam */}
          <mesh position={[-1.4, 2.6, -3.32]}>
            <boxGeometry args={[1.65, 1.45, 0.08]} />
            <meshStandardMaterial
              color={isDark ? "#0f172a" : "#7dd3fc"}
              emissive={isDark ? "#1e3a8a" : "#38bdf8"}
              emissiveIntensity={0.65}
            />
          </mesh>
          {isDark ? (
            <mesh position={[-1.75, 2.95, -3.26]}>
              <boxGeometry args={[0.28, 0.28, 0.05]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#fde047"
                emissiveIntensity={1.2}
              />
            </mesh>
          ) : null}
          {/* Window frame bars */}
          <mesh position={[-1.4, 2.6, -3.24]}>
            <boxGeometry args={[1.7, 0.08, 0.08]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-1.4, 2.6, -3.24]}>
            <boxGeometry args={[0.08, 1.5, 0.08]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          {/* Subtle volumetric light shaft from window */}
          <mesh position={[-1.0, 1.45, -1.5]} rotation={[0.45, 0, -0.15]}>
            <coneGeometry args={[1.55, 4.2, 4]} />
            <meshBasicMaterial
              color={isDark ? "#60a5fa" : "#fef08a"}
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {environment === "street" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -3]}>
            <planeGeometry args={[32, 14]} />
            <meshStandardMaterial map={grassFloor} roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.5]}>
            <planeGeometry args={[32, 3.2]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.95} />
          </mesh>
          {/* Curb border */}
          <mesh position={[0, 0.06, 2.05]}>
            <boxGeometry args={[32, 0.12, 0.18]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4.2]}>
            <planeGeometry args={[32, 4.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.95} />
          </mesh>
          {[-6, -2, 2, 6].map((rx) => (
            <mesh key={rx} rotation={[-Math.PI / 2, 0, 0]} position={[rx, 0.02, 4.2]}>
              <planeGeometry args={[1.8, 0.22]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          ))}
          {/* Distant pixel skyline silhouette */}
          {[-7, -3.5, 0, 3.8, 7.5].map((bx, idx) => (
            <mesh key={bx} position={[bx, 3.4 + (idx % 2) * 1.2, -9.5]}>
              <boxGeometry args={[2.9, 6.8 + (idx % 2) * 2.4, 2.2]} />
              <meshStandardMaterial map={skylineTex} roughness={0.9} />
            </mesh>
          ))}
          {/* Foreground blocky houses */}
          {[-4.2, 0.4, 5.0].map((hx, idx) => (
            <group key={hx} position={[hx, 0, -4.4]}>
              <mesh position={[0, 1.6, 0]}>
                <boxGeometry args={[3.4, 3.2, 2.8]} />
                <meshStandardMaterial
                  color={idx === 1 ? "#fbcfe8" : "#fed7aa"}
                  roughness={0.9}
                />
              </mesh>
              <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[2.65, 1.3, 4]} />
                <meshStandardMaterial color="#c2410c" roughness={0.9} />
              </mesh>
              <mesh position={[0, 1.8, 1.42]}>
                <planeGeometry args={[0.9, 0.8]} />
                <meshStandardMaterial
                  color={isDark ? "#fde047" : "#bae6fd"}
                  emissive={isDark ? "#facc15" : "#000000"}
                  emissiveIntensity={0.8}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {environment === "market" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[22, 22]} />
            <meshStandardMaterial map={checkerFloor} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.55, -2.0]}>
            <boxGeometry args={[4.4, 1.1, 1.1]} />
            <meshStandardMaterial map={woodFloor} roughness={0.85} />
          </mesh>
          <mesh position={[-2.0, 1.7, -2.3]}>
            <boxGeometry args={[0.2, 3.4, 0.2]} />
            <meshStandardMaterial map={woodFloor} />
          </mesh>
          <mesh position={[2.0, 1.7, -2.3]}>
            <boxGeometry args={[0.2, 3.4, 0.2]} />
            <meshStandardMaterial map={woodFloor} />
          </mesh>
          <mesh position={[0, 3.1, -1.7]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[4.8, 0.14, 2.2]} />
            <meshStandardMaterial map={awningTex} roughness={0.8} />
          </mesh>
          <mesh position={[-1.0, 2.55, -0.9]}>
            <boxGeometry args={[1.4, 0.52, 0.08]} />
            <meshStandardMaterial map={marketSignTex} />
          </mesh>
          <mesh position={[1.1, 2.55, -0.9]}>
            <boxGeometry args={[1.4, 0.52, 0.08]} />
            <meshStandardMaterial map={gratisSignTex} />
          </mesh>
          {/* Glowing string lanterns */}
          {[-1.6, -0.8, 0, 0.8, 1.6].map((lx, idx) => (
            <mesh key={lx} position={[lx, 2.15, -0.6]}>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#fde047" : "#fb7185"}
                emissive={idx % 2 === 0 ? "#facc15" : "#f43f5e"}
                emissiveIntensity={1.2}
              />
            </mesh>
          ))}
        </group>
      )}

      {environment === "void_room" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[24, 24]} />
            <meshStandardMaterial map={voidFloor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.0, -4.5]}>
            <boxGeometry args={[14, 6, 0.25]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.8, -4.32]}>
            <planeGeometry args={[4.8, 2.3]} />
            <meshStandardMaterial
              color={lighting === "sad_blue" ? "#1e3a8a" : "#7f1d1d"}
              emissive={lighting === "sad_blue" ? "#3b82f6" : "#dc2626"}
              emissiveIntensity={0.65 + Math.sin(t * 4) * 0.15}
            />
          </mesh>
          {/* Overhead volumetric spotlight cone */}
          <mesh position={[0, 2.2, 0.2]}>
            <coneGeometry args={[2.2, 4.8, 12]} />
            <meshBasicMaterial
              color={lighting === "sad_blue" ? "#60a5fa" : "#f87171"}
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {environment === "kitchen" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[12, 12]} />
            <meshStandardMaterial map={checkerFloor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.5, -3.4]}>
            <boxGeometry args={[12, 5, 0.3]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.55, -2.7]}>
            <boxGeometry args={[5.5, 1.1, 1.0]} />
            <meshStandardMaterial map={woodFloor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.9, -2.9]}>
            <boxGeometry args={[4.2, 1.1, 0.6]} />
            <meshStandardMaterial map={woodFloor} roughness={0.85} />
          </mesh>
          {/* Hanging warm pendant light */}
          <mesh position={[0, 3.6, -0.2]}>
            <boxGeometry args={[0.08, 1.0, 0.08]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
          <mesh position={[0, 3.05, -0.2]}>
            <coneGeometry args={[0.45, 0.35, 6]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.9} />
          </mesh>
        </group>
      )}

      {environment === "office" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[14, 14]} />
            <meshStandardMaterial map={checkerFloor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.6, -3.8]}>
            <boxGeometry args={[14, 5.2, 0.3]} />
            <meshStandardMaterial map={officeWallTex} roughness={0.88} />
          </mesh>
          <mesh position={[-4.8, 2.6, 0]}>
            <boxGeometry args={[0.3, 5.2, 14]} />
            <meshStandardMaterial map={officeWallTex} roughness={0.88} />
          </mesh>
          <mesh position={[4.8, 2.6, 0]}>
            <boxGeometry args={[0.3, 5.2, 14]} />
            <meshStandardMaterial map={officeWallTex} roughness={0.88} />
          </mesh>
          {/* Glass city view window */}
          <mesh position={[0, 2.8, -3.6]}>
            <planeGeometry args={[4.6, 2.2]} />
            <meshStandardMaterial map={skylineTex} emissive="#0f172a" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}

      {environment === "rooftop" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[16, 16]} />
            <meshStandardMaterial color="#475569" roughness={0.95} />
          </mesh>
          {/* Rooftop concrete ledge */}
          <mesh position={[0, 0.45, -3.5]}>
            <boxGeometry args={[12, 0.9, 0.4]} />
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
          {/* Distant skyline below */}
          {[-5, -2.5, 0, 2.5, 5].map((bx, idx) => (
            <mesh key={bx} position={[bx, -0.5 + (idx % 2) * 1.4, -8.0]}>
              <boxGeometry args={[2.2, 6.2, 1.8]} />
              <meshStandardMaterial map={skylineTex} />
            </mesh>
          ))}
        </group>
      )}

      {environment === "station" && (
        <group>
          {/* Concrete station platform */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]}>
            <planeGeometry args={[24, 6.2]} />
            <meshStandardMaterial map={checkerFloor} roughness={0.92} />
          </mesh>
          {/* Yellow tactile warning strip along platform edge */}
          <mesh position={[0, 0.02, -2.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[24, 0.28]} />
            <meshStandardMaterial color="#eab308" roughness={0.8} />
          </mesh>
          {/* Gravel track pit */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, -4.6]}>
            <planeGeometry args={[26, 4.8]} />
            <meshStandardMaterial color="#1f2937" roughness={0.98} />
          </mesh>
          {/* Steel rail tracks */}
          {[-3.4, -4.2].map((rz) => (
            <mesh key={rz} position={[0, -0.28, rz]}>
              <boxGeometry args={[24, 0.08, 0.09]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          {[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((tx) => (
            <mesh key={tx} position={[tx, -0.32, -3.8]}>
              <boxGeometry args={[0.25, 0.08, 1.3]} />
              <meshStandardMaterial map={woodFloor} roughness={0.95} />
            </mesh>
          ))}
          {/* Platform canopy pillars & roof */}
          {[-3.2, 3.2].map((px) => (
            <mesh key={px} position={[px, 1.75, 1.4]}>
              <boxGeometry args={[0.22, 3.5, 0.22]} />
              <meshStandardMaterial color="#334155" roughness={0.75} />
            </mesh>
          ))}
          <mesh position={[0, 3.55, 0.2]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[10.5, 0.16, 4.6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          {/* Hanging station sign + clock */}
          <mesh position={[-1.4, 2.85, -0.6]}>
            <boxGeometry args={[1.65, 0.56, 0.1]} />
            <meshStandardMaterial map={stationSignTex} />
          </mesh>
          <group position={[1.5, 2.85, -0.6]}>
            <mesh>
              <boxGeometry args={[0.72, 0.72, 0.14]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <planeGeometry args={[0.56, 0.56]} />
              <meshStandardMaterial color="#f8fafc" emissive="#fef9c3" emissiveIntensity={0.45} />
            </mesh>
          </group>
          {/* Brick station exit arch & distant town */}
          <mesh position={[-5.2, 1.9, -0.6]}>
            <boxGeometry args={[2.6, 3.8, 3.4]} />
            <meshStandardMaterial color="#7c2d12" roughness={0.9} />
          </mesh>
          {[-6, -2.2, 1.8, 5.8].map((bx, idx) => (
            <mesh key={bx} position={[bx, 2.6 + (idx % 2) * 1.1, -9.2]}>
              <boxGeometry args={[2.6, 5.2 + (idx % 2) * 2, 1.8]} />
              <meshStandardMaterial map={skylineTex} roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {environment === "village" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[28, 24]} />
            <meshStandardMaterial map={grassFloor} roughness={0.95} />
          </mesh>
          {/* Earth footpath */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.6]}>
            <planeGeometry args={[2.8, 16]} />
            <meshStandardMaterial color="#92400e" roughness={0.95} />
          </mesh>
          {/* Rolling hills behind */}
          {[-6.5, 0, 6.5].map((hx, idx) => (
            <mesh key={hx} position={[hx, 1.8 + (idx % 2) * 0.7, -10.5]}>
              <coneGeometry args={[5.5, 4.8 + (idx % 2) * 1.5, 6]} />
              <meshStandardMaterial color={isDark ? "#1e293b" : "#15803d"} roughness={0.95} />
            </mesh>
          ))}
          {/* Rustic wooden village houses */}
          {[-4.2, 4.2].map((vx) => (
            <group key={vx} position={[vx, 0, -3.4]}>
              <mesh position={[0, 1.3, 0]}>
                <boxGeometry args={[3.2, 2.6, 2.6]} />
                <meshStandardMaterial map={woodFloor} roughness={0.9} />
              </mesh>
              <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[2.6, 1.5, 4]} />
                <meshStandardMaterial color="#9a3412" roughness={0.9} />
              </mesh>
              <mesh position={[0, 1.45, 1.32]}>
                <planeGeometry args={[0.85, 0.75]} />
                <meshStandardMaterial
                  color="#fde047"
                  emissive="#f59e0b"
                  emissiveIntensity={isDark ? 1.1 : 0.35}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {environment === "forest" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[28, 28]} />
            <meshStandardMaterial map={grassFloor} roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.4]}>
            <planeGeometry args={[2.2, 16]} />
            <meshStandardMaterial color="#78350f" roughness={0.95} />
          </mesh>
          {/* Ring of tall swaying pine & canopy trees */}
          {[
            [-4.8, -2.5, 1.1],
            [-3.6, -5.2, 1.35],
            [-1.2, -6.4, 1.25],
            [1.6, -6.2, 1.4],
            [3.8, -5.0, 1.15],
            [4.9, -2.3, 1.2],
          ].map(([tx, tz, sc], idx) => (
            <group
              key={idx}
              position={[tx, 0, tz]}
              scale={[sc, sc, sc]}
              rotation={[0, 0, Math.sin(t * 1.3 + idx) * 0.028]}
            >
              <mesh position={[0, 1.2, 0]}>
                <boxGeometry args={[0.42, 2.4, 0.42]} />
                <meshStandardMaterial map={woodFloor} roughness={0.95} />
              </mesh>
              <mesh position={[0, 2.7, 0]}>
                <boxGeometry args={[1.9, 1.15, 1.9]} />
                <meshStandardMaterial color={isDark ? "#14532d" : "#15803d"} roughness={0.9} />
              </mesh>
              <mesh position={[0, 3.6, 0]}>
                <boxGeometry args={[1.35, 0.9, 1.35]} />
                <meshStandardMaterial color={isDark ? "#166534" : "#16a34a"} roughness={0.9} />
              </mesh>
              <mesh position={[0, 4.3, 0]}>
                <boxGeometry args={[0.8, 0.65, 0.8]} />
                <meshStandardMaterial color={isDark ? "#15803d" : "#22c55e"} roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </>
  );
};
