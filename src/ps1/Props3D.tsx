import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { ScenePropSpec } from "../types/episode";
import { getSignTexture, getWoodPlankTexture } from "./textures";

type Props = {
  readonly spec: ScenePropSpec;
};

export const PropItem: React.FC<Props> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const woodTex = useMemo(() => getWoodPlankTexture("#8b5a2b", "#5c3a1a", 2, 2), []);
  const signTex = useMemo(
    () =>
      spec.label
        ? getSignTexture(spec.label, spec.color ?? "#1d4ed8", "#ffffff")
        : null,
    [spec.label, spec.color],
  );

  if (spec.appearAtMs !== undefined && currentMs < spec.appearAtMs) {
    return null;
  }

  let vanishScale = 1;
  let vanishSpin = 0;
  let isVanishingBurst = false;
  if (spec.disappearAtMs !== undefined) {
    if (currentMs >= spec.disappearAtMs + 240) {
      return null;
    }
    if (currentMs >= spec.disappearAtMs) {
      isVanishingBurst = true;
      vanishScale = interpolate(
        currentMs,
        [spec.disappearAtMs, spec.disappearAtMs + 240],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
      vanishSpin = (currentMs - spec.disappearAtMs) * 0.03;
    }
  }

  let appearScale = 1;
  if (spec.appearAtMs !== undefined && currentMs < spec.appearAtMs + 180) {
    appearScale = interpolate(
      currentMs,
      [spec.appearAtMs, spec.appearAtMs + 180],
      [0.2, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  }

  const baseScale = (spec.scale ?? 1) * vanishScale * appearScale;
  const spinY = (spec.rotY ?? 0) + (spec.spin ? (frame / fps) * 2.4 : 0) + vanishSpin;
  const hoverY =
    spec.type === "coin" || spec.type === "hourglass"
      ? Math.sin((frame / fps) * 4) * 0.08
      : 0;

  return (
    <group
      position={[spec.x, spec.y + hoverY, spec.z]}
      rotation={[0, spinY, 0]}
      scale={[baseScale, baseScale, baseScale]}
    >
      {isVanishingBurst ? (
        <mesh>
          <boxGeometry args={[1.3, 1.3, 1.3]} />
          <meshBasicMaterial color="#fef08a" wireframe />
        </mesh>
      ) : null}

      {spec.type === "bed" && (
        <group>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.6, 0.35, 2.5]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.5, 0.15]}>
            <boxGeometry args={[1.48, 0.22, 2.15]} />
            <meshStandardMaterial color={spec.color ?? "#ef4444"} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.65, -0.82]}>
            <boxGeometry args={[1.05, 0.16, 0.48]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72, -1.2]}>
            <boxGeometry args={[1.6, 0.85, 0.14]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
        </group>
      )}

      {spec.type === "tv" && (
        <group>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[1.35, 0.64, 0.6]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <boxGeometry args={[1.15, 0.82, 0.55]} />
            <meshStandardMaterial color="#27272a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.07, 0.285]}>
            <planeGeometry args={[0.92, 0.62]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.85}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[-0.2, 1.64, 0]} rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.04, 0.45, 0.04]} />
            <meshStandardMaterial color="#a1a1aa" metalness={0.7} />
          </mesh>
          <mesh position={[0.2, 1.64, 0]} rotation={[0, 0, -0.4]}>
            <boxGeometry args={[0.04, 0.45, 0.04]} />
            <meshStandardMaterial color="#a1a1aa" metalness={0.7} />
          </mesh>
        </group>
      )}

      {spec.type === "desk" && (
        <group>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[1.7, 0.12, 0.85]} />
            <meshStandardMaterial map={woodTex} roughness={0.85} />
          </mesh>
          {[-0.75, 0.75].map((lx) =>
            [-0.35, 0.35].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.4, lz]}>
                <boxGeometry args={[0.12, 0.8, 0.12]} />
                <meshStandardMaterial map={woodTex} roughness={0.9} />
              </mesh>
            )),
          )}
        </group>
      )}

      {spec.type === "chair" && (
        <group>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.62, 0.1, 0.62]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.88, -0.26]}>
            <boxGeometry args={[0.62, 0.72, 0.1]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
          {[-0.24, 0.24].map((lx) =>
            [-0.24, 0.24].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.24, lz]}>
                <boxGeometry args={[0.08, 0.48, 0.08]} />
                <meshStandardMaterial map={woodTex} roughness={0.9} />
              </mesh>
            )),
          )}
        </group>
      )}

      {spec.type === "door" && (
        <group>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.18, 2.3, 0.16]} />
            <meshStandardMaterial color="#3f2716" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.12, 0.02]}>
            <boxGeometry args={[1.0, 2.15, 0.18]} />
            <meshStandardMaterial map={woodTex} roughness={0.85} />
          </mesh>
          <mesh position={[0.36, 1.05, 0.14]}>
            <boxGeometry args={[0.1, 0.1, 0.1]} />
            <meshStandardMaterial color="#facc15" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      )}

      {spec.type === "poster" && (
        <group>
          <mesh>
            <boxGeometry args={[0.95, 1.25, 0.04]} />
            <meshStandardMaterial color={spec.color ?? "#f43f5e"} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.15, 0.03]}>
            <boxGeometry args={[0.65, 0.55, 0.02]} />
            <meshStandardMaterial color="#fde047" roughness={0.7} />
          </mesh>
        </group>
      )}

      {spec.type === "sandal" && (
        <group>
          <mesh position={[-0.14, 0.04, 0]} rotation={[0, 0.15, 0]}>
            <boxGeometry args={[0.18, 0.06, 0.36]} />
            <meshStandardMaterial color="#06b6d4" roughness={0.8} />
          </mesh>
          <mesh position={[0.14, 0.04, 0.05]} rotation={[0, -0.2, 0]}>
            <boxGeometry args={[0.18, 0.06, 0.36]} />
            <meshStandardMaterial color="#06b6d4" roughness={0.8} />
          </mesh>
        </group>
      )}

      {spec.type === "coin" && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 10]} />
          <meshStandardMaterial
            color="#facc15"
            emissive="#ca8a04"
            emissiveIntensity={0.75}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
      )}

      {spec.type === "coin_pile" && (
        <group>
          {[
            [0, 0.05, 0],
            [-0.25, 0.05, 0.15],
            [0.24, 0.05, 0.12],
            [0.05, 0.14, -0.05],
            [-0.18, 0.14, 0.1],
            [0.14, 0.22, 0.05],
          ].map(([cx, cy, cz], idx) => (
            <mesh key={idx} position={[cx, cy, cz]}>
              <cylinderGeometry args={[0.22, 0.22, 0.07, 8]} />
              <meshStandardMaterial
                color="#facc15"
                emissive="#ca8a04"
                emissiveIntensity={0.55}
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === "timer_box" && (
        <group>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.1, 0.72, 0.4]} />
            <meshStandardMaterial color="#18181b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.55, 0.21]}>
            <planeGeometry args={[0.92, 0.48]} />
            <meshStandardMaterial
              color={spec.color ?? "#ef4444"}
              emissive={spec.color ?? "#dc2626"}
              emissiveIntensity={1.15}
            />
          </mesh>
        </group>
      )}

      {spec.type === "red_button" && (
        <group>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.75, 1.0, 0.75]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <cylinderGeometry args={[0.26, 0.28, 0.18, 8]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#dc2626"
              emissiveIntensity={0.95}
              roughness={0.35}
            />
          </mesh>
        </group>
      )}

      {spec.type === "jar" && (
        <group>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.62, 8]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.55}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.1, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.6} />
          </mesh>
        </group>
      )}

      {spec.type === "chest" && (
        <group>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.95, 0.56, 0.62]} />
            <meshStandardMaterial map={woodTex} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[0.98, 0.12, 0.65]} />
            <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      )}

      {spec.type === "lamp" && (
        <group>
          <mesh position={[0, 0.75, 0]}>
            <boxGeometry args={[0.12, 1.5, 0.12]} />
            <meshStandardMaterial color="#27272a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[0.22, 0.36, 0.38, 6]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#facc15"
              emissiveIntensity={1.0}
            />
          </mesh>
        </group>
      )}

      {spec.type === "briefcase" && (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.68, 0.44, 0.22]} />
            <meshStandardMaterial color="#292524" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.24, 0.08, 0.08]} />
            <meshStandardMaterial color="#facc15" metalness={0.7} />
          </mesh>
        </group>
      )}

      {spec.type === "traffic_light" && (
        <group>
          <mesh position={[0, 1.6, 0]}>
            <boxGeometry args={[0.16, 3.2, 0.16]} />
            <meshStandardMaterial color="#3f3f46" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.85, 0.1]}>
            <boxGeometry args={[0.56, 1.35, 0.42]} />
            <meshStandardMaterial color="#18181b" roughness={0.7} />
          </mesh>
          {/* Red light ON */}
          <mesh position={[0, 3.25, 0.32]}>
            <boxGeometry args={[0.28, 0.28, 0.06]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[0, 2.85, 0.32]}>
            <boxGeometry args={[0.28, 0.28, 0.06]} />
            <meshStandardMaterial color="#422006" />
          </mesh>
          <mesh position={[0, 2.45, 0.32]}>
            <boxGeometry args={[0.28, 0.28, 0.06]} />
            <meshStandardMaterial color="#052e16" />
          </mesh>
        </group>
      )}

      {spec.type === "street_lamp" && (
        <group>
          <mesh position={[0, 1.75, 0]}>
            <boxGeometry args={[0.14, 3.5, 0.14]} />
            <meshStandardMaterial color="#27272a" roughness={0.8} />
          </mesh>
          <mesh position={[0.3, 3.45, 0]}>
            <boxGeometry args={[0.7, 0.12, 0.14]} />
            <meshStandardMaterial color="#27272a" roughness={0.8} />
          </mesh>
          <mesh position={[0.55, 3.35, 0]}>
            <boxGeometry args={[0.28, 0.16, 0.24]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.4} />
          </mesh>
          {/* Warm street light pool cone */}
          <mesh position={[0.55, 1.65, 0]}>
            <coneGeometry args={[1.25, 3.3, 8]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.09} depthWrite={false} />
          </mesh>
        </group>
      )}

      {spec.type === "phone" && (
        <group>
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[0.42, 0.78, 0.08]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.4, 0.045]}>
            <planeGeometry args={[0.34, 0.62]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      )}

      {spec.type === "mirror" && (
        <group>
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[1.15, 2.1, 0.12]} />
            <meshStandardMaterial map={woodTex} roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.25, 0.07]}>
            <planeGeometry args={[0.92, 1.85]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#7dd3fc"
              emissiveIntensity={0.4}
              metalness={0.85}
              roughness={0.15}
            />
          </mesh>
        </group>
      )}

      {spec.type === "hourglass" && (
        <group>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.56, 0.1, 0.56]} />
            <meshStandardMaterial map={woodTex} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[0.56, 0.1, 0.56]} />
            <meshStandardMaterial map={woodTex} />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.24, 0.4, 6]} />
            <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <coneGeometry args={[0.24, 0.4, 6]} />
            <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {spec.type === "rug" && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 1.5]} />
          <meshStandardMaterial color={spec.color ?? "#be123c"} roughness={0.95} />
        </mesh>
      )}

      {spec.type === "bookshelf" && (
        <group>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.3, 2.3, 0.45]} />
            <meshStandardMaterial map={woodTex} roughness={0.9} />
          </mesh>
          {[0.55, 1.15, 1.75].map((sy, idx) => (
            <mesh key={idx} position={[0, sy, 0.18]}>
              <boxGeometry args={[1.1, 0.28, 0.18]} />
              <meshStandardMaterial
                color={idx === 0 ? "#ef4444" : idx === 1 ? "#3b82f6" : "#eab308"}
              />
            </mesh>
          ))}
        </group>
      )}

      {spec.type === "couch" && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[2.1, 0.45, 0.95]} />
            <meshStandardMaterial color={spec.color ?? "#334155"} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72, -0.36]}>
            <boxGeometry args={[2.1, 0.6, 0.24]} />
            <meshStandardMaterial color={spec.color ?? "#334155"} roughness={0.9} />
          </mesh>
        </group>
      )}

      {spec.type === "sign" && signTex && (
        <mesh>
          <boxGeometry args={[1.7, 0.64, 0.1]} />
          <meshStandardMaterial map={signTex} roughness={0.6} />
        </mesh>
      )}

      {spec.type === "bench" && (
        <group>
          {/* Wooden slats seat & backrest */}
          <mesh position={[0, 0.48, 0.05]}>
            <boxGeometry args={[1.85, 0.1, 0.62]} />
            <meshStandardMaterial map={woodTex} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.92, -0.24]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[1.85, 0.56, 0.1]} />
            <meshStandardMaterial map={woodTex} roughness={0.88} />
          </mesh>
          {/* Iron legs & armrests */}
          {[-0.78, 0.78].map((lx) => (
            <group key={lx} position={[lx, 0, 0]}>
              <mesh position={[0, 0.24, 0.05]}>
                <boxGeometry args={[0.1, 0.48, 0.58]} />
                <meshStandardMaterial color="#1e293b" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.66, 0.05]}>
                <boxGeometry args={[0.1, 0.08, 0.62]} />
                <meshStandardMaterial color="#1e293b" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {spec.type === "tree" && (
        <group rotation={[0, 0, Math.sin((frame / fps) * 1.4 + spec.x) * 0.025]}>
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.38, 2.0, 0.38]} />
            <meshStandardMaterial map={woodTex} roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.35, 0]}>
            <boxGeometry args={[1.75, 0.95, 1.75]} />
            <meshStandardMaterial color={spec.color ?? "#15803d"} roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.05, 0]}>
            <boxGeometry args={[1.25, 0.75, 1.25]} />
            <meshStandardMaterial color={spec.color ?? "#16a34a"} roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[0.72, 0.52, 0.72]} />
            <meshStandardMaterial color={spec.color ?? "#22c55e"} roughness={0.9} />
          </mesh>
        </group>
      )}

      {spec.type === "train" && (
        <group position={[0, Math.sin((frame / fps) * 28) * 0.015, 0]}>
          {/* Commuter railcar hull */}
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[7.4, 2.1, 2.1]} />
            <meshStandardMaterial color={spec.color ?? "#1e293b"} roughness={0.65} />
          </mesh>
          {/* Side accent stripe */}
          <mesh position={[0, 1.05, 1.07]}>
            <boxGeometry args={[7.42, 0.28, 0.04]} />
            <meshStandardMaterial color="#dc2626" roughness={0.6} />
          </mesh>
          {/* Undercarriage & steel wheels */}
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[7.0, 0.4, 1.85]} />
            <meshStandardMaterial color="#09090b" roughness={0.85} />
          </mesh>
          {/* Warm passenger cabin windows */}
          {[-2.4, -1.2, 0, 1.2, 2.4].map((wx) => (
            <mesh key={wx} position={[wx, 1.65, 1.07]}>
              <planeGeometry args={[0.82, 0.68]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#facc15"
                emissiveIntensity={0.95}
              />
            </mesh>
          ))}
          {/* Bright train front headlights */}
          <mesh position={[3.72, 1.3, 0.55]}>
            <boxGeometry args={[0.08, 0.34, 0.34]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fde047"
              emissiveIntensity={1.6}
            />
          </mesh>
          <mesh position={[3.72, 1.3, -0.55]}>
            <boxGeometry args={[0.08, 0.34, 0.34]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fde047"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      )}

      {spec.type === "airplane_wing" && (
        <group rotation={[0, 0, Math.sin((frame / fps) * 4) * 0.04]}>
          {/* Cabin fuselage wall strip with oval-like blocky windows */}
          <mesh position={[-1.4, 0.9, 0]}>
            <boxGeometry args={[1.4, 2.2, 3.6]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[-0.68, 1.15, 0.9]}>
            <boxGeometry args={[0.06, 0.42, 0.34]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[-0.68, 1.15, -0.1]}>
            <boxGeometry args={[0.06, 0.42, 0.34]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
          </mesh>
          {/* Swept jet wing */}
          <mesh position={[0.6, 0.55, 0]} rotation={[0, -0.22, -0.05]}>
            <boxGeometry args={[3.4, 0.16, 1.45]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Jet turbine pod */}
          <mesh position={[0.2, 0.22, 0.25]} rotation={[0, Math.PI / 2, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.34, 1.15, 8]} />
            <meshStandardMaterial color="#3b82f6" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Blinking wingtip beacon */}
          <mesh position={[2.22, 0.52, -0.35]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={frame % 16 < 8 ? 2.0 : 0.2}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
