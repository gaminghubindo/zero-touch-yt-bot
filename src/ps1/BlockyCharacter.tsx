import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type * as THREE from "three";
import type { BlockyCharacterSpec, CharacterVariant } from "../types/episode";
import { getFaceTexture, getSignTexture } from "./textures";

type Props = {
  readonly spec: BlockyCharacterSpec;
  readonly sceneStartMs: number;
};

type EmotionOverlayProps = {
  readonly spec: BlockyCharacterSpec;
  readonly t: number;
  readonly overheadTex: THREE.CanvasTexture | null;
  readonly tearY?: number;
  readonly overheadY?: number;
  readonly ragePos?: [number, number, number];
};

const EmotionOverlays: React.FC<EmotionOverlayProps> = ({
  spec,
  t,
  overheadTex,
  tearY = -0.15,
  overheadY = 0.72,
  ragePos = [0.36, 0.36, 0.25],
}) => (
  <>
    {spec.expression === "angry" ? (
      <group
        position={ragePos}
        scale={[
          1 + Math.sin(t * 14) * 0.15,
          1 + Math.sin(t * 14) * 0.15,
          1,
        ]}
      >
        <mesh>
          <boxGeometry args={[0.18, 0.05, 0.05]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#dc2626"
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.05, 0.18, 0.05]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#dc2626"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>
    ) : null}

    {spec.expression === "cry" ? (
      <>
        <mesh position={[-0.17, tearY - ((t * 1.4) % 0.4), 0.34]}>
          <boxGeometry args={[0.07, 0.12, 0.06]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh position={[0.17, tearY - (((t + 0.25) * 1.4) % 0.4), 0.34]}>
          <boxGeometry args={[0.07, 0.12, 0.06]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.6}
          />
        </mesh>
      </>
    ) : null}

    {overheadTex ? (
      <mesh position={[0, overheadY + Math.sin(t * 4) * 0.04, 0.08]}>
        <boxGeometry args={[1.3, 0.42, 0.06]} />
        <meshBasicMaterial map={overheadTex} />
      </mesh>
    ) : null}
  </>
);

type AnimalProps = {
  readonly spec: BlockyCharacterSpec;
  readonly variant: "dog" | "cat";
  readonly t: number;
  readonly localFrame: number;
  readonly faceTexture: THREE.CanvasTexture;
  readonly overheadTex: THREE.CanvasTexture | null;
};

const QuadrupedAnimal: React.FC<AnimalProps> = ({
  spec,
  variant,
  t,
  localFrame,
  faceTexture,
  overheadTex,
}) => {
  const action = spec.action ?? "idle";
  const scale = spec.scale ?? 1;
  const furColor =
    spec.shirtColor || (variant === "dog" ? "#d97706" : "#f97316");
  const bellyColor = spec.pantsColor || "#fef3c7";
  const isSad =
    spec.expression === "sad" ||
    spec.expression === "cry" ||
    action === "cry_heaving" ||
    action === "heartbreak";
  const isAngry =
    spec.expression === "angry" ||
    action === "rage_shake" ||
    action === "scream_rage";

  let legSwing = 0;
  let bodyBob = Math.sin(t * 3) * 0.018;
  let bodyPitchX = 0;
  let headPitchX = isSad ? 0.28 : 0;
  const headYawY =
    action === "sneak" ? Math.sin(t * 3.2) * 0.22 : Math.sin(t * 1.7) * 0.08;
  let extraShakeX = 0;
  let sitDropY = 0;
  let frontRearUp = 0;
  let tailSpeed = isSad ? 1.5 : 8;
  let tailAmp = isSad ? 0.12 : 0.45;

  if (action === "walk") {
    legSwing = Math.sin(t * 10) * 0.55;
    bodyBob = Math.abs(Math.sin(t * 10)) * 0.06;
    tailSpeed = 10;
  } else if (action === "pet_sit") {
    bodyPitchX = -0.28;
    sitDropY = -0.08;
    headPitchX = isSad ? 0.22 : -0.05;
    tailSpeed = isSad ? 2 : 7;
  } else if (action === "sneak") {
    sitDropY = -0.14;
    legSwing = Math.sin(t * 5) * 0.35;
    headPitchX = 0.15;
    tailAmp = 0.15;
  } else if (action === "cry_heaving" || action === "heartbreak") {
    sitDropY = -0.16;
    bodyPitchX = 0.14;
    headPitchX = 0.38 + Math.sin(t * 7) * 0.08;
    extraShakeX = Math.sin(localFrame * 1.4) * 0.025;
    bodyBob = Math.abs(Math.sin(t * 7)) * 0.03;
    tailAmp = 0.06;
  } else if (action === "reach_out") {
    bodyPitchX = -0.45;
    frontRearUp = -0.9;
    headPitchX = -0.15;
    tailSpeed = 12;
  } else if (action === "jump") {
    bodyBob = Math.abs(Math.sin(t * 7.5)) * 0.52;
    bodyPitchX = -0.25;
    tailSpeed = 14;
  } else if (action === "panic_shake" || action === "rage_shake" || action === "scream_rage") {
    extraShakeX = Math.sin(localFrame * 2.5) * 0.045;
    bodyBob = Math.abs(Math.sin(localFrame * 1.5)) * 0.05;
    headPitchX = -0.15;
    tailSpeed = 16;
  }

  const tailWag = Math.sin(t * tailSpeed) * tailAmp;
  const earDroopZ = isSad ? 0.42 : isAngry ? -0.25 : 0;
  const torsoW = variant === "dog" ? 0.52 : 0.42;
  const torsoH = variant === "dog" ? 0.42 : 0.34;
  const torsoL = variant === "dog" ? 0.88 : 0.78;
  const legH = variant === "dog" ? 0.42 : 0.36;

  return (
    <group>
      <mesh
        position={[spec.x, (spec.y ?? 0) + 0.025, spec.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[scale, scale, scale]}
      >
        <circleGeometry args={[0.56, 12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>

      <group
        position={[spec.x + extraShakeX, (spec.y ?? 0) + bodyBob + sitDropY, spec.z]}
        rotation={[bodyPitchX, spec.rotY ?? 0, 0]}
        scale={[scale, scale, scale]}
      >
        {/* Torso & chest */}
        <mesh position={[0, legH + torsoH * 0.45, 0]}>
          <boxGeometry args={[torsoW, torsoH, torsoL]} />
          <meshStandardMaterial color={furColor} roughness={0.9} />
        </mesh>
        <mesh position={[0, legH + torsoH * 0.32, torsoL * 0.44]}>
          <boxGeometry args={[torsoW * 0.78, torsoH * 0.62, 0.12]} />
          <meshStandardMaterial color={bellyColor} roughness={0.92} />
        </mesh>
        {/* Collar */}
        <mesh position={[0, legH + torsoH * 0.62, torsoL * 0.38]}>
          <boxGeometry args={[torsoW + 0.04, 0.1, 0.14]} />
          <meshStandardMaterial
            color={spec.hatColor ?? (variant === "dog" ? "#dc2626" : "#ec4899")}
            roughness={0.6}
          />
        </mesh>

        {/* Four legs */}
        <mesh position={[-torsoW * 0.32, legH * 0.5, torsoL * 0.32]} rotation={[frontRearUp + legSwing, 0, 0]}>
          <boxGeometry args={[0.14, legH, 0.14]} />
          <meshStandardMaterial color={furColor} roughness={0.9} />
        </mesh>
        <mesh position={[torsoW * 0.32, legH * 0.5, torsoL * 0.32]} rotation={[frontRearUp - legSwing, 0, 0]}>
          <boxGeometry args={[0.14, legH, 0.14]} />
          <meshStandardMaterial color={furColor} roughness={0.9} />
        </mesh>
        <mesh position={[-torsoW * 0.32, legH * 0.5, -torsoL * 0.32]} rotation={[-legSwing, 0, 0]}>
          <boxGeometry args={[0.15, legH, 0.16]} />
          <meshStandardMaterial color={furColor} roughness={0.9} />
        </mesh>
        <mesh position={[torsoW * 0.32, legH * 0.5, -torsoL * 0.32]} rotation={[legSwing, 0, 0]}>
          <boxGeometry args={[0.15, legH, 0.16]} />
          <meshStandardMaterial color={furColor} roughness={0.9} />
        </mesh>

        {/* Tail */}
        <group
          position={[0, legH + torsoH * 0.72, -torsoL * 0.48]}
          rotation={[variant === "dog" ? -0.75 : -0.45, tailWag, tailWag * 0.5]}
        >
          <mesh position={[0, 0.22, -0.05]}>
            <boxGeometry
              args={[
                variant === "dog" ? 0.13 : 0.09,
                variant === "dog" ? 0.42 : 0.56,
                variant === "dog" ? 0.13 : 0.09,
              ]}
            />
            <meshStandardMaterial color={bellyColor} roughness={0.9} />
          </mesh>
        </group>

        {/* Head */}
        <group
          position={[0, legH + torsoH + 0.14, torsoL * 0.44]}
          rotation={[headPitchX, headYawY, 0]}
        >
          <mesh>
            <boxGeometry args={[0.5, 0.46, 0.48]} />
            <meshStandardMaterial color={furColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.245]}>
            <planeGeometry args={[0.48, 0.44]} />
            <meshStandardMaterial map={faceTexture} roughness={0.85} />
          </mesh>
          {/* Snout */}
          <mesh position={[0, -0.08, variant === "dog" ? 0.3 : 0.26]}>
            <boxGeometry
              args={[
                variant === "dog" ? 0.22 : 0.18,
                0.15,
                variant === "dog" ? 0.18 : 0.09,
              ]}
            />
            <meshStandardMaterial color={bellyColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.04, variant === "dog" ? 0.39 : 0.31]}>
            <boxGeometry args={[0.08, 0.06, 0.05]} />
            <meshStandardMaterial color="#18181b" roughness={0.5} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.17, 0.29, 0]} rotation={[0, 0, earDroopZ + 0.14]}>
            <boxGeometry
              args={[0.13, variant === "cat" ? 0.2 : 0.17, 0.12]}
            />
            <meshStandardMaterial color={furColor} roughness={0.9} />
          </mesh>
          <mesh position={[0.17, 0.29, 0]} rotation={[0, 0, -earDroopZ - 0.14]}>
            <boxGeometry
              args={[0.13, variant === "cat" ? 0.2 : 0.17, 0.12]}
            />
            <meshStandardMaterial color={furColor} roughness={0.9} />
          </mesh>

          <EmotionOverlays
            spec={spec}
            t={t}
            overheadTex={overheadTex}
            tearY={-0.06}
            overheadY={0.62}
            ragePos={[0.3, 0.3, 0.2]}
          />
        </group>
      </group>
    </group>
  );
};

type BirdProps = {
  readonly spec: BlockyCharacterSpec;
  readonly t: number;
  readonly localFrame: number;
  readonly faceTexture: THREE.CanvasTexture;
  readonly overheadTex: THREE.CanvasTexture | null;
};

const BirdCharacter: React.FC<BirdProps> = ({
  spec,
  t,
  localFrame,
  faceTexture,
  overheadTex,
}) => {
  const action = spec.action ?? "idle";
  const scale = spec.scale ?? 1;
  const featherColor = spec.shirtColor || "#38bdf8";
  const bellyColor = spec.pantsColor || "#e0f2fe";
  const isFlapping =
    action === "jump" ||
    action === "panic_shake" ||
    action === "rage_shake" ||
    action === "scream_rage" ||
    action === "reach_out";

  const wingFlap = isFlapping ? Math.sin(t * 22) * 0.95 : Math.sin(t * 3) * 0.08;
  const hopY =
    action === "jump" || action === "walk"
      ? Math.abs(Math.sin(t * 9)) * 0.34
      : Math.sin(t * 3.2) * 0.03;
  const shakeX = isFlapping ? Math.sin(localFrame * 2.1) * 0.04 : 0;

  return (
    <group>
      <mesh
        position={[spec.x, (spec.y ?? 0) + 0.025, spec.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[scale, scale, scale]}
      >
        <circleGeometry args={[0.36, 12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.38} />
      </mesh>
      <group
        position={[spec.x + shakeX, (spec.y ?? 0) + hopY, spec.z]}
        rotation={[0, spec.rotY ?? 0, 0]}
        scale={[scale, scale, scale]}
      >
        {/* Thin orange legs */}
        <mesh position={[-0.1, 0.14, 0]}>
          <boxGeometry args={[0.06, 0.28, 0.06]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.8} />
        </mesh>
        <mesh position={[0.1, 0.14, 0]}>
          <boxGeometry args={[0.06, 0.28, 0.06]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.8} />
        </mesh>
        {/* Body & chest */}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.44, 0.42, 0.48]} />
          <meshStandardMaterial color={featherColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.4, 0.2]}>
          <boxGeometry args={[0.32, 0.28, 0.12]} />
          <meshStandardMaterial color={bellyColor} roughness={0.9} />
        </mesh>
        {/* Tail feathers */}
        <mesh position={[0, 0.42, -0.34]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.24, 0.12, 0.32]} />
          <meshStandardMaterial color={featherColor} roughness={0.85} />
        </mesh>
        {/* Flapping Wings */}
        <mesh position={[-0.28, 0.46, 0]} rotation={[0, 0, wingFlap + 0.2]}>
          <boxGeometry args={[0.14, 0.32, 0.36]} />
          <meshStandardMaterial color={featherColor} roughness={0.85} />
        </mesh>
        <mesh position={[0.28, 0.46, 0]} rotation={[0, 0, -wingFlap - 0.2]}>
          <boxGeometry args={[0.14, 0.32, 0.36]} />
          <meshStandardMaterial color={featherColor} roughness={0.85} />
        </mesh>
        {/* Head + Beak */}
        <group position={[0, 0.78, 0.08]}>
          <mesh>
            <boxGeometry args={[0.38, 0.36, 0.38]} />
            <meshStandardMaterial color={featherColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.195]}>
            <planeGeometry args={[0.36, 0.34]} />
            <meshStandardMaterial map={faceTexture} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.04, 0.27]}>
            <boxGeometry args={[0.14, 0.1, 0.18]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.7} />
          </mesh>
          <EmotionOverlays
            spec={spec}
            t={t}
            overheadTex={overheadTex}
            tearY={-0.06}
            overheadY={0.54}
            ragePos={[0.24, 0.24, 0.18]}
          />
        </group>
      </group>
    </group>
  );
};

export const BlockyCharacter: React.FC<Props> = ({ spec, sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - Math.round((sceneStartMs / 1000) * fps));
  const t = localFrame / fps;

  const variant: CharacterVariant = spec.variant ?? "adult";
  const defaultSkin =
    variant === "elderly"
      ? "#eac0a2"
      : variant === "toddler"
        ? "#f9d2b5"
        : "#f2c199";
  const defaultHair = variant === "elderly" ? "#e2e8f0" : "#1f1916";
  const skinColor = spec.skinColor ?? defaultSkin;
  const hairColor = spec.hairColor ?? defaultHair;
  const action = spec.action ?? "idle";
  const scale = spec.scale ?? 1;

  const isBlinking =
    action === "blink_fast"
      ? localFrame % 12 >= 8 && localFrame % 12 <= 10
      : localFrame % 85 >= 81;

  const faceTexture = useMemo(
    () =>
      getFaceTexture(skinColor, hairColor, spec.expression, isBlinking, variant),
    [skinColor, hairColor, spec.expression, isBlinking, variant],
  );

  const overheadTex = useMemo(
    () =>
      spec.overheadText
        ? getSignTexture(
            spec.overheadText,
            "#09090b",
            spec.overheadColor ?? "#ef4444",
          )
        : null,
    [spec.overheadText, spec.overheadColor],
  );

  if (variant === "dog" || variant === "cat") {
    return (
      <QuadrupedAnimal
        spec={spec}
        variant={variant}
        t={t}
        localFrame={localFrame}
        faceTexture={faceTexture}
        overheadTex={overheadTex}
      />
    );
  }

  if (variant === "bird") {
    return (
      <BirdCharacter
        spec={spec}
        t={t}
        localFrame={localFrame}
        faceTexture={faceTexture}
        overheadTex={overheadTex}
      />
    );
  }

  // Humanoid proportions by age variant
  const bodyHeightMult =
    variant === "toddler" ? 0.62 : variant === "teen" ? 0.9 : variant === "elderly" ? 0.94 : 1;
  const headScale = variant === "toddler" ? 1.28 : variant === "teen" ? 1.06 : 1;
  const hunchOffset = variant === "elderly" ? 0.16 : 0;

  let leftArmX = Math.sin(t * 2.6) * 0.08;
  let rightArmX = -Math.sin(t * 2.6) * 0.08;
  let leftArmZ = -0.08;
  let rightArmZ = 0.08;
  let legSwing = 0;
  let bodyBob = Math.sin(t * 2.6) * 0.025;
  let torsoLeanX = hunchOffset;
  let torsoTwistY = 0;
  let headTiltZ = 0;
  let headTiltX = 0;
  let headYawY = 0;
  let extraShakeX = 0;
  let kneelOffset = 0;

  // Expressive emotional baseline even when action is idle
  if (action === "idle") {
    if (spec.expression === "sad" || spec.expression === "cry") {
      torsoLeanX += 0.14;
      headTiltX = 0.2 + Math.sin(t * 2.2) * 0.04;
      headTiltZ = Math.sin(t * 1.5) * 0.06;
      leftArmX = 0.12;
      rightArmX = 0.12;
      bodyBob = Math.sin(t * 1.8) * 0.018;
    } else if (spec.expression === "angry") {
      torsoLeanX += 0.08;
      headTiltX = -0.1;
      leftArmX = -0.28;
      rightArmX = -0.28;
    } else if (spec.expression === "panic" || spec.expression === "shock") {
      headYawY = Math.sin(t * 5.2) * 0.16;
      bodyBob = Math.abs(Math.sin(t * 6)) * 0.03;
    }
  } else if (action === "walk") {
    leftArmX = Math.sin(t * 8.5) * 0.64;
    rightArmX = -Math.sin(t * 8.5) * 0.64;
    legSwing = Math.sin(t * 8.5) * 0.68;
    torsoTwistY = Math.sin(t * 8.5) * 0.12;
    bodyBob = Math.abs(Math.sin(t * 8.5)) * 0.085;
  } else if (action === "sneak") {
    kneelOffset = -0.22;
    torsoLeanX += 0.34;
    legSwing = Math.sin(t * 4.5) * 0.42;
    leftArmX = -0.5 + Math.sin(t * 4.5) * 0.35;
    rightArmX = -0.5 - Math.sin(t * 4.5) * 0.35;
    headYawY = Math.sin(t * 2.6) * 0.24;
    bodyBob = Math.abs(Math.sin(t * 4.5)) * 0.04;
  } else if (action === "cry_heaving") {
    kneelOffset = -0.34;
    torsoLeanX += 0.38;
    bodyBob = Math.abs(Math.sin(t * 8)) * 0.085;
    extraShakeX = Math.sin(localFrame * 1.6) * 0.024;
    leftArmX = -2.0 + Math.sin(t * 8) * 0.18;
    rightArmX = -2.0 - Math.sin(t * 8) * 0.18;
    leftArmZ = 0.38;
    rightArmZ = -0.38;
    headTiltX = 0.22 + Math.sin(t * 8) * 0.08;
    headTiltZ = Math.sin(t * 4.2) * 0.12;
  } else if (action === "heartbreak") {
    kneelOffset = -0.44;
    torsoLeanX += 0.26;
    headTiltX = 0.4;
    headTiltZ = Math.sin(t * 1.8) * 0.06;
    leftArmX = -0.95;
    rightArmX = -0.95;
    leftArmZ = 0.42;
    rightArmZ = -0.42;
    extraShakeX = Math.sin(localFrame * 0.9) * 0.014;
  } else if (action === "scream_rage") {
    extraShakeX = Math.sin(localFrame * 3.0) * 0.055;
    torsoLeanX -= 0.22;
    headTiltX = -0.34;
    headTiltZ = Math.sin(localFrame * 2.0) * 0.09;
    leftArmX = -2.45 + Math.sin(localFrame * 1.7) * 0.28;
    rightArmX = -2.45 - Math.sin(localFrame * 1.7) * 0.28;
    leftArmZ = -0.45;
    rightArmZ = 0.45;
    bodyBob = Math.abs(Math.sin(localFrame * 1.3)) * 0.06;
  } else if (action === "reach_out") {
    torsoLeanX += 0.28;
    bodyBob = Math.sin(t * 5) * 0.05;
    rightArmX = -1.65 + Math.sin(t * 6) * 0.18;
    leftArmX = -1.35 - Math.sin(t * 6) * 0.14;
    headTiltX = -0.06;
    headTiltZ = -0.08;
  } else if (action === "panic_shake") {
    extraShakeX = Math.sin(localFrame * 2.2) * 0.06;
    leftArmX = -2.15 + Math.sin(localFrame * 1.4) * 0.3;
    rightArmX = -2.15 - Math.sin(localFrame * 1.4) * 0.3;
    leftArmZ = -0.34;
    rightArmZ = 0.34;
    bodyBob = Math.abs(Math.sin(localFrame * 1.2)) * 0.075;
    headTiltZ = Math.sin(localFrame * 1.6) * 0.12;
  } else if (action === "rage_shake") {
    extraShakeX = Math.sin(localFrame * 2.8) * 0.05;
    torsoLeanX += 0.12;
    leftArmX = -1.15 + Math.sin(localFrame * 1.8) * 0.24;
    rightArmX = -1.15 - Math.sin(localFrame * 1.8) * 0.24;
    headTiltX = -0.12;
    bodyBob = Math.abs(Math.sin(localFrame * 1.4)) * 0.055;
  } else if (action === "blink_fast") {
    headTiltX = isBlinking ? 0.11 : 0;
    bodyBob = isBlinking ? -0.025 : 0.025;
    leftArmX = 0.25 + Math.sin(t * 6) * 0.14;
    rightArmX = -0.25 - Math.sin(t * 6) * 0.14;
  } else if (action === "jump") {
    bodyBob = Math.abs(Math.sin(t * 7)) * 0.62;
    leftArmX = -2.35;
    rightArmX = -2.35;
    leftArmZ = -0.25;
    rightArmZ = 0.25;
  } else if (action === "kneel") {
    kneelOffset = -0.4;
    torsoLeanX += 0.18;
    headTiltX = 0.3;
    leftArmX = -0.55;
    rightArmX = -0.55;
  } else if (action === "wave") {
    leftArmX = -2.45 + Math.sin(t * 9) * 0.38;
    leftArmZ = -0.28;
    headTiltZ = -0.1;
  } else if (action === "point") {
    rightArmX = -1.55;
    torsoTwistY = 0.18;
    headTiltZ = -0.07;
  }

  const baseY = (spec.y ?? 0) + (bodyBob + kneelOffset) * bodyHeightMult;

  return (
    <group>
      {/* Grounded contact shadow */}
      <mesh
        position={[spec.x, (spec.y ?? 0) + 0.025, spec.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[scale * bodyHeightMult, scale * bodyHeightMult, 1]}
      >
        <circleGeometry args={[0.52, 12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} />
      </mesh>

      <group
        position={[spec.x + extraShakeX, baseY, spec.z]}
        rotation={[0, spec.rotY ?? 0, 0]}
        scale={[scale, scale, scale]}
      >
        {/* Legs */}
        <group scale={[1, bodyHeightMult, 1]}>
          <group position={[-0.17, 0.72, 0]} rotation={[legSwing, 0, 0]}>
            <mesh position={[0, -0.36, 0]}>
              <boxGeometry args={[0.28, 0.72, 0.3]} />
              <meshStandardMaterial color={spec.pantsColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.68, 0.04]}>
              <boxGeometry args={[0.31, 0.14, 0.38]} />
              <meshStandardMaterial color="#18181b" roughness={0.95} />
            </mesh>
          </group>

          <group position={[0.17, 0.72, 0]} rotation={[-legSwing, 0, 0]}>
            <mesh position={[0, -0.36, 0]}>
              <boxGeometry args={[0.28, 0.72, 0.3]} />
              <meshStandardMaterial color={spec.pantsColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.68, 0.04]}>
              <boxGeometry args={[0.31, 0.14, 0.38]} />
              <meshStandardMaterial color="#18181b" roughness={0.95} />
            </mesh>
          </group>
        </group>

        {/* Upper body pivot at hips so leaning/crying/rage bends the whole torso */}
        <group
          position={[0, 0.74 * bodyHeightMult, 0]}
          rotation={[torsoLeanX, torsoTwistY, 0]}
        >
          <group scale={[variant === "toddler" ? 0.94 : 1, bodyHeightMult, 1]}>
            {/* Torso + Collar + Belt detail */}
            <mesh position={[0, 0.41, 0]}>
              <boxGeometry args={[0.64, 0.84, 0.34]} />
              <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <boxGeometry args={[0.42, 0.1, 0.38]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.66, 0.08, 0.36]} />
              <meshStandardMaterial color="#18181b" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.04, 0.185]}>
              <boxGeometry args={[0.14, 0.09, 0.03]} />
              <meshStandardMaterial color="#facc15" metalness={0.6} roughness={0.3} />
            </mesh>

            {/* Left Arm */}
            <group position={[-0.46, 0.78, 0]} rotation={[leftArmX, 0, leftArmZ]}>
              <mesh position={[0, -0.35, 0]}>
                <boxGeometry args={[0.24, 0.76, 0.26]} />
                <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.74, 0]}>
                <boxGeometry args={[0.23, 0.18, 0.25]} />
                <meshStandardMaterial color={skinColor} roughness={0.9} />
              </mesh>
            </group>

            {/* Right Arm + optional elderly walking cane */}
            <group position={[0.46, 0.78, 0]} rotation={[rightArmX, 0, rightArmZ]}>
              <mesh position={[0, -0.35, 0]}>
                <boxGeometry args={[0.24, 0.76, 0.26]} />
                <meshStandardMaterial color={spec.shirtColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.74, 0]}>
                <boxGeometry args={[0.23, 0.18, 0.25]} />
                <meshStandardMaterial color={skinColor} roughness={0.9} />
              </mesh>
              {variant === "elderly" && rightArmX > -0.75 ? (
                <group position={[0.04, -0.76, 0.08]} rotation={[-rightArmX * 0.85, 0, 0]}>
                  <mesh position={[0, -0.35, 0]}>
                    <boxGeometry args={[0.07, 0.78, 0.07]} />
                    <meshStandardMaterial color="#78350f" roughness={0.9} />
                  </mesh>
                  <mesh position={[0, 0.04, 0.05]}>
                    <boxGeometry args={[0.09, 0.07, 0.18]} />
                    <meshStandardMaterial color="#451a03" roughness={0.85} />
                  </mesh>
                </group>
              ) : null}
            </group>
          </group>

          {/* Head */}
          <group
            position={[0, 1.14 * bodyHeightMult, 0]}
            rotation={[headTiltX, headYawY, headTiltZ]}
            scale={[headScale, headScale, headScale]}
          >
            <mesh>
              <boxGeometry args={[0.62, 0.62, 0.62]} />
              <meshStandardMaterial color={skinColor} roughness={0.88} />
            </mesh>

            <mesh position={[0, 0, 0.315]}>
              <planeGeometry args={[0.62, 0.62]} />
              <meshStandardMaterial map={faceTexture} roughness={0.85} />
            </mesh>

            {/* Layered 3D hair tuft + back cap */}
            <mesh position={[0, 0.28, -0.02]}>
              <boxGeometry args={[0.66, 0.14, 0.66]} />
              <meshStandardMaterial color={hairColor} roughness={0.95} />
            </mesh>
            <mesh position={[-0.08, 0.36, 0.14]}>
              <boxGeometry args={[0.36, 0.09, 0.28]} />
              <meshStandardMaterial color={hairColor} roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.05, -0.29]}>
              <boxGeometry args={[0.64, 0.54, 0.09]} />
              <meshStandardMaterial color={hairColor} roughness={0.95} />
            </mesh>

            {spec.glasses ? (
              <group position={[0, 0.04, 0.33]}>
                <mesh position={[-0.14, 0, 0]}>
                  <boxGeometry args={[0.22, 0.13, 0.03]} />
                  <meshStandardMaterial color="#09090b" metalness={0.5} roughness={0.2} />
                </mesh>
                <mesh position={[0.14, 0, 0]}>
                  <boxGeometry args={[0.22, 0.13, 0.03]} />
                  <meshStandardMaterial color="#09090b" metalness={0.5} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.02, 0]}>
                  <boxGeometry args={[0.56, 0.03, 0.035]} />
                  <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
                </mesh>
              </group>
            ) : null}

            {spec.hatColor ? (
              <group position={[0, 0.38, 0]}>
                <mesh>
                  <boxGeometry args={[0.68, 0.16, 0.68]} />
                  <meshStandardMaterial color={spec.hatColor} roughness={0.85} />
                </mesh>
                <mesh position={[0, -0.05, 0.22]}>
                  <boxGeometry args={[0.66, 0.05, 0.34]} />
                  <meshStandardMaterial color={spec.hatColor} roughness={0.85} />
                </mesh>
              </group>
            ) : null}

            <EmotionOverlays
              spec={spec}
              t={t}
              overheadTex={overheadTex}
            />
          </group>
        </group>
      </group>
    </group>
  );
};
