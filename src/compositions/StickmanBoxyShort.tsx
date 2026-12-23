import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SUBTITLE_FONT_FAMILY } from "../ps1/subtitleFont";
import type {
  BlockyCharacterSpec,
  EpisodeProps,
  LightingPreset,
  ParticlePreset,
  SceneBlock,
  WordHighlight,
  WordTiming,
} from "../types/episode";

const INK = "#1e1916";
const CROSSFADE_FRAMES = 7;

const HIGHLIGHT_COLORS: Record<WordHighlight, string> = {
  none: "#FFFFFF",
  yellow: "#FDE047",
  red: "#F87171",
  cyan: "#7DD3FC",
  green: "#86EFAC",
};

const SKY_PALETTES: Record<
  LightingPreset,
  { top: string; bot: string; tint: string; isDark: boolean; lampOn: boolean }
> = {
  day: { top: "#60a5fa", bot: "#fef3c7", tint: "rgba(255,250,235,0)", isDark: false, lampOn: false },
  dusk: { top: "#5b21b6", bot: "#fb923c", tint: "rgba(180,83,9,0.08)", isDark: true, lampOn: true },
  night: { top: "#0f172a", bot: "#1e3a5f", tint: "rgba(15,23,42,0.18)", isDark: true, lampOn: true },
  amber: { top: "#451a03", bot: "#d97706", tint: "rgba(180,83,9,0.12)", isDark: true, lampOn: true },
  neon_red: { top: "#7f1d1d", bot: "#f97316", tint: "rgba(185,28,28,0.12)", isDark: false, lampOn: true },
  sad_blue: { top: "#172554", bot: "#475569", tint: "rgba(15,23,42,0.2)", isDark: true, lampOn: true },
};

const DUST_SEEDS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: ((i * 53) % 980) + 50,
  phase: ((i * 29) % 100) / 100,
  speed: 0.08 + ((i * 11) % 8) * 0.015,
  r: 3 + (i % 5) * 1.4,
}));

const CartBakso: React.FC<{ readonly x: number; readonly y: number; readonly t: number }> = ({
  x,
  y,
  t,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Ground shadow */}
    <ellipse cx={0} cy={14} rx={170} ry={22} fill="rgba(0,0,0,0.28)" />
    {/* Rear small wheel & front big spoked wheel */}
    <circle cx={118} cy={-16} r={26} fill="#3f3f46" stroke={INK} strokeWidth={5} />
    <circle cx={118} cy={-16} r={9} fill="#a1a1aa" />
    <circle cx={-82} cy={-44} r={54} fill="none" stroke={INK} strokeWidth={10} />
    <circle cx={-82} cy={-44} r={46} fill="none" stroke="#92400e" strokeWidth={5} />
    {[0, 45, 90, 135].map((ang) => (
      <line
        key={ang}
        x1={-82}
        y1={-44}
        x2={-82 + Math.cos((ang * Math.PI) / 180) * 46}
        y2={-44 + Math.sin((ang * Math.PI) / 180) * 46}
        stroke={INK}
        strokeWidth={3.5}
      />
    ))}
    {[0, 45, 90, 135].map((ang) => (
      <line
        key={`b-${ang}`}
        x1={-82}
        y1={-44}
        x2={-82 - Math.cos((ang * Math.PI) / 180) * 46}
        y2={-44 - Math.sin((ang * Math.PI) / 180) * 46}
        stroke={INK}
        strokeWidth={3.5}
      />
    ))}
    <circle cx={-82} cy={-44} r={10} fill="#eab308" stroke={INK} strokeWidth={4} />

    {/* Wooden boxy cart body */}
    <rect x={-140} y={-205} width={285} height={158} rx={10} fill="#a16207" stroke={INK} strokeWidth={6} />
    <line x1={-140} y1={-152} x2={145} y2={-152} stroke={INK} strokeWidth={4} opacity={0.55} />
    <line x1={-140} y1={-100} x2={145} y2={-100} stroke={INK} strokeWidth={4} opacity={0.55} />
    {/* Cart roof overhang */}
    <rect x={-156} y={-350} width={316} height={24} rx={8} fill="#78350f" stroke={INK} strokeWidth={6} />
    <rect x={-136} y={-330} width={16} height={128} fill="#78350f" stroke={INK} strokeWidth={5} />
    <rect x={126} y={-330} width={16} height={128} fill="#78350f" stroke={INK} strokeWidth={5} />
    {/* Striped awning */}
    {[-145, -105, -65, -25, 15, 55, 95].map((ax, idx) => (
      <rect
        key={ax}
        x={ax}
        y={-328}
        width={42}
        height={24}
        rx={4}
        fill={idx % 2 === 0 ? "#dc2626" : "#fef9c3"}
        stroke={INK}
        strokeWidth={3}
      />
    ))}
    {/* Glass display cabinet with meatballs */}
    <rect x={8} y={-292} width={114} height={87} rx={6} fill="rgba(224,242,254,0.72)" stroke={INK} strokeWidth={5} />
    <line x1={8} y1={-248} x2={122} y2={-248} stroke={INK} strokeWidth={3.5} />
    {[28, 52, 76, 98].map((bx, i) => (
      <circle key={bx} cx={bx} cy={-258 - (i % 2) * 3} r={10} fill="#d97706" stroke={INK} strokeWidth={2.5} />
    ))}
    {[34, 62, 92].map((bx) => (
      <circle key={`l-${bx}`} cx={bx} cy={-216} r={11} fill="#b45309" stroke={INK} strokeWidth={2.5} />
    ))}
    {/* Aluminum soup pot + steaming curls */}
    <rect x={-114} y={-246} width={96} height={42} rx={6} fill="#cbd5e1" stroke={INK} strokeWidth={5} />
    <ellipse cx={-66} cy={-246} rx={48} ry={9} fill="#f1f5f9" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((si) => {
      const sy = -265 - ((t * 48 + si * 28) % 85);
      const sx = -84 + si * 18 + Math.sin(t * 3 + si * 2) * 8;
      const op = 1 - ((t * 48 + si * 28) % 85) / 85;
      return (
        <circle key={si} cx={sx} cy={sy} r={9 + (1 - op) * 10} fill="#f8fafc" opacity={op * 0.65} />
      );
    })}
    {/* Push handle */}
    <path d="M 145 -180 L 188 -195" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </g>
);

const CozyBackground: React.FC<{
  readonly lighting: LightingPreset;
  readonly t: number;
}> = ({ lighting, t }) => {
  const pal = SKY_PALETTES[lighting];
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <linearGradient id={`sky-${lighting}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="100%" stopColor={pal.bot} />
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={1080} height={1160} fill={`url(#sky-${lighting})`} />

      {/* Sun / Moon + Clouds / Stars */}
      {pal.isDark ? (
        <>
          <circle cx={850} cy={310} r={54} fill="#fef9c3" opacity={0.9} />
          {[
            [180, 260],
            [360, 190],
            [520, 310],
            [680, 220],
            [930, 420],
            [120, 430],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={4 + (Math.sin(t * 2.5 + i) * 0.5 + 0.5) * 3}
              fill="#f8fafc"
              opacity={0.75}
            />
          ))}
        </>
      ) : (
        <>
          <circle cx={850} cy={300} r={66} fill="#fef08a" opacity={0.92} />
          {[0, 1, 2].map((i) => {
            const cx = ((i * 440 + t * (16 + i * 4)) % 1320) - 120;
            const cy = 260 + (i % 2) * 90;
            return (
              <g key={i} transform={`translate(${cx}, ${cy})`} opacity={0.86}>
                <rect x={-90} y={-20} width={180} height={54} rx={27} fill="#ffffff" />
                <circle cx={-30} cy={-26} r={34} fill="#ffffff" />
                <circle cx={26} cy={-32} r={42} fill="#ffffff" />
              </g>
            );
          })}
        </>
      )}

      {/* Distant rounded hills */}
      <ellipse cx={220} cy={1040} rx={420} ry={170} fill={pal.isDark ? "#1e293b" : "#4ade80"} />
      <ellipse cx={860} cy={1040} rx={440} ry={190} fill={pal.isDark ? "#0f172a" : "#22c55e"} />

      {/* Puffy swaying boxy trees */}
      {[
        [120, 960, 0.95],
        [430, 980, 0.8],
        [960, 960, 1.05],
      ].map(([tx, ty, sc], i) => (
        <g
          key={i}
          transform={`translate(${tx}, ${ty}) scale(${sc}) rotate(${Math.sin(t * 1.4 + i) * 1.6})`}
        >
          <rect x={-22} y={-110} width={44} height={150} rx={8} fill="#78350f" stroke={INK} strokeWidth={5} />
          <rect x={-98} y={-240} width={196} height={140} rx={42} fill={pal.isDark ? "#14532d" : "#16a34a"} stroke={INK} strokeWidth={5} />
          <rect x={-64} y={-305} width={128} height={95} rx={36} fill={pal.isDark ? "#166534" : "#22c55e"} stroke={INK} strokeWidth={5} />
        </g>
      ))}

      {/* Cozy Boxy Indonesian Houses */}
      <g transform="translate(20, 740)">
        <rect x={0} y={90} width={310} height={270} rx={12} fill="#fed7aa" stroke={INK} strokeWidth={6} />
        <polygon points="-24,96 155,-18 334,96" fill="#c2410c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={54} y={165} width={86} height={195} rx={8} fill="#7c2d12" stroke={INK} strokeWidth={5} />
        <rect x={182} y={165} width={84} height={84} rx={8} fill={pal.lampOn ? "#fde047" : "#bae6fd"} stroke={INK} strokeWidth={5} />
      </g>

      <g transform="translate(740, 720)">
        <rect x={0} y={100} width={330} height={280} rx={12} fill="#bbf7d0" stroke={INK} strokeWidth={6} />
        <polygon points="-22,106 165,-12 352,106" fill="#9a3412" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={52} y={175} width={92} height={92} rx={8} fill={pal.lampOn ? "#fde047" : "#bae6fd"} stroke={INK} strokeWidth={5} />
        <rect x={190} y={180} width={90} height={200} rx={8} fill="#451a03" stroke={INK} strokeWidth={5} />
      </g>

      {/* Low wooden picket fence */}
      {Array.from({ length: 18 }, (_, i) => (
        <rect
          key={i}
          x={i * 64 - 10}
          y={1045}
          width={24}
          height={98}
          rx={6}
          fill="#d97706"
          stroke={INK}
          strokeWidth={4}
        />
      ))}
      <rect x={-10} y={1075} width={1100} height={16} fill="#b45309" stroke={INK} strokeWidth={4} />

      {/* Streetlamp */}
      <g transform="translate(175, 560)">
        <rect x={-12} y={0} width={24} height={600} fill="#334155" stroke={INK} strokeWidth={5} />
        <path d="M 0 28 Q 90 -8 135 45" fill="none" stroke="#334155" strokeWidth={18} strokeLinecap="round" />
        <ellipse cx={135} cy={52} rx={36} ry={16} fill="#1e293b" stroke={INK} strokeWidth={4} />
        <circle cx={135} cy={62} r={16} fill={pal.lampOn ? "#fef08a" : "#e2e8f0"} />
        {pal.lampOn ? (
          <circle cx={135} cy={140} r={290} fill="url(#lampGlow)" />
        ) : null}
      </g>

      {/* Sidewalk & Asphalt road */}
      <rect x={0} y={1135} width={1080} height={165} fill={pal.isDark ? "#475569" : "#d6d3d1"} stroke={INK} strokeWidth={4} />
      {[0, 120, 240, 360, 480, 600, 720, 840, 960].map((cx) => (
        <line key={cx} x1={cx} y1={1135} x2={cx - 40} y2={1300} stroke={INK} strokeWidth={2.5} opacity={0.28} />
      ))}
      <rect x={0} y={1292} width={1080} height={26} fill={pal.isDark ? "#334155" : "#a8a29e"} stroke={INK} strokeWidth={4} />
      <rect x={0} y={1318} width={1080} height={602} fill={pal.isDark ? "#1e293b" : "#475569"} />
      {[80, 360, 640, 920].map((dx) => (
        <rect key={dx} x={dx} y={1500} width={150} height={18} rx={6} fill="#e2e8f0" opacity={0.45} />
      ))}
    </svg>
  );
};

const StickmanFace: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly skin: string;
  readonly expression: BlockyCharacterSpec["expression"];
  readonly isTalking: boolean;
  readonly isBlinking: boolean;
  readonly t: number;
  readonly hasMustache?: boolean;
  readonly hasShades?: boolean;
  readonly shadowed?: boolean;
}> = ({
  cx,
  cy,
  r,
  skin,
  expression,
  isTalking,
  isBlinking,
  t,
  hasMustache,
  hasShades,
  shadowed,
}) => {
  const isAngry = expression === "angry";
  const isSad = expression === "sad" || expression === "cry";
  const isShock = expression === "shock" || expression === "panic";
  const isHappy = expression === "smile" || expression === "wide_grin";
  const isSmug = expression === "smug";

  const mouthOpen = isTalking ? Math.abs(Math.sin(t * 22)) * 14 + 4 : 0;
  const eyeY = cy - r * 0.08;
  const eyeOffX = r * 0.34;

  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={skin} stroke={INK} strokeWidth={6} />
      {shadowed ? (
        <path
          d={`M ${cx - r * 0.96} ${cy - r * 0.06} A ${r} ${r} 0 0 1 ${cx + r * 0.96} ${cy - r * 0.06} L ${cx + r * 0.9} ${cy + r * 0.16} L ${cx - r * 0.9} ${cy + r * 0.16} Z`}
          fill="rgba(15,23,42,0.72)"
        />
      ) : null}

      {/* Rosy cheeks when happy/sad */}
      {isHappy || isSad ? (
        <>
          <ellipse cx={cx - r * 0.56} cy={cy + r * 0.18} rx={r * 0.14} ry={r * 0.08} fill="#fda4af" opacity={0.58} />
          <ellipse cx={cx + r * 0.56} cy={cy + r * 0.18} rx={r * 0.14} ry={r * 0.08} fill="#fda4af" opacity={0.58} />
        </>
      ) : null}

      {/* Eyebrows */}
      {isAngry ? (
        <>
          <line x1={cx - r * 0.52} y1={cy - r * 0.42} x2={cx - r * 0.16} y2={cy - r * 0.24} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={cx + r * 0.52} y1={cy - r * 0.42} x2={cx + r * 0.16} y2={cy - r * 0.24} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </>
      ) : isSad ? (
        <>
          <line x1={cx - r * 0.52} y1={cy - r * 0.26} x2={cx - r * 0.16} y2={cy - r * 0.42} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <line x1={cx + r * 0.52} y1={cy - r * 0.26} x2={cx + r * 0.16} y2={cy - r * 0.42} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : isSmug ? (
        <>
          <line x1={cx - r * 0.5} y1={cy - r * 0.44} x2={cx - r * 0.14} y2={cy - r * 0.36} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <line x1={cx + r * 0.14} y1={cy - r * 0.32} x2={cx + r * 0.5} y2={cy - r * 0.3} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1={cx - r * 0.48} y1={cy - r * 0.36} x2={cx - r * 0.16} y2={cy - r * 0.38} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <line x1={cx + r * 0.16} y1={cy - r * 0.38} x2={cx + r * 0.48} y2={cy - r * 0.36} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      {isBlinking ? (
        <>
          <line x1={cx - eyeOffX - 11} y1={eyeY} x2={cx - eyeOffX + 11} y2={eyeY} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <line x1={cx + eyeOffX - 11} y1={eyeY} x2={cx + eyeOffX + 11} y2={eyeY} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={cx - eyeOffX} cy={eyeY} r={isShock ? r * 0.18 : r * 0.15} fill="#ffffff" stroke={INK} strokeWidth={4.5} />
          <circle cx={cx + eyeOffX} cy={eyeY} r={isShock ? r * 0.18 : r * 0.15} fill="#ffffff" stroke={INK} strokeWidth={4.5} />
          <circle cx={cx - eyeOffX} cy={eyeY + (isSad ? 2 : 0)} r={isShock ? r * 0.065 : r * 0.085} fill={shadowed ? "#fef08a" : INK} />
          <circle cx={cx + eyeOffX} cy={eyeY + (isSad ? 2 : 0)} r={isShock ? r * 0.065 : r * 0.085} fill={shadowed ? "#fef08a" : INK} />
          <circle cx={cx - eyeOffX - 3} cy={eyeY - 4} r={r * 0.032} fill="#ffffff" />
          <circle cx={cx + eyeOffX - 3} cy={eyeY - 4} r={r * 0.032} fill="#ffffff" />
        </>
      )}

      {/* Sunglasses pushed down slightly when angry so brows/eyes glare over top */}
      {hasShades ? (
        <g transform={`translate(0, ${isAngry ? 18 : 4})`}>
          <rect x={cx - r * 0.62} y={eyeY - r * 0.12} width={r * 0.5} height={r * 0.28} rx={4} fill="#09090b" stroke={INK} strokeWidth={3} />
          <rect x={cx + r * 0.12} y={eyeY - r * 0.12} width={r * 0.5} height={r * 0.28} rx={4} fill="#09090b" stroke={INK} strokeWidth={3} />
          <line x1={cx - r * 0.12} y1={eyeY} x2={cx + r * 0.12} y2={eyeY} stroke="#facc15" strokeWidth={4} />
        </g>
      ) : null}

      {/* Tears */}
      {expression === "cry" || expression === "sad" ? (
        <>
          <ellipse cx={cx - eyeOffX - 2} cy={eyeY + r * 0.2 + ((t * 58) % 34)} rx={5} ry={9} fill="#38bdf8" />
          <ellipse cx={cx + eyeOffX + 2} cy={eyeY + r * 0.2 + (((t + 0.35) * 58) % 34)} rx={5} ry={9} fill="#38bdf8" />
        </>
      ) : null}

      {/* Mustache (Mbah Joni) positioned neatly above mouth */}
      {hasMustache ? (
        <path
          d={`M ${cx} ${cy + r * 0.25} Q ${cx - r * 0.24} ${cy + (isSad ? r * 0.36 : r * 0.16)} ${cx - r * 0.44} ${cy + (isSad ? r * 0.44 : r * 0.28)} M ${cx} ${cy + r * 0.25} Q ${cx + r * 0.24} ${cy + (isSad ? r * 0.36 : r * 0.16)} ${cx + r * 0.44} ${cy + (isSad ? r * 0.44 : r * 0.28)}`}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={13}
          strokeLinecap="round"
        />
      ) : null}

      {/* Mouth */}
      {isTalking || isShock ? (
        <ellipse
          cx={cx}
          cy={cy + r * 0.56}
          rx={isShock ? r * 0.2 : r * 0.18}
          ry={isShock ? r * 0.22 : Math.max(8, mouthOpen)}
          fill="#7f1d1d"
          stroke={INK}
          strokeWidth={4.5}
        />
      ) : isHappy ? (
        <path
          d={`M ${cx - r * 0.28} ${cy + r * 0.44} Q ${cx} ${cy + r * 0.72} ${cx + r * 0.28} ${cy + r * 0.44}`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : isAngry ? (
        <path
          d={`M ${cx - r * 0.26} ${cy + r * 0.58} Q ${cx} ${cy + r * 0.38} ${cx + r * 0.26} ${cy + r * 0.58}`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : isSad ? (
        <path
          d={`M ${cx - r * 0.22} ${cy + r * 0.58} Q ${cx} ${cy + r * 0.42} ${cx + r * 0.22} ${cy + r * 0.58}`}
          fill="none"
          stroke={INK}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      ) : isSmug ? (
        <path
          d={`M ${cx - r * 0.18} ${cy + r * 0.5} Q ${cx + r * 0.12} ${cy + r * 0.56} ${cx + r * 0.32} ${cy + r * 0.38}`}
          fill="none"
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ) : (
        <line x1={cx - r * 0.18} y1={cy + r * 0.5} x2={cx + r * 0.18} y2={cy + r * 0.5} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      )}

      {/* Pulsing anger mark */}
      {isAngry ? (
        <g
          transform={`translate(${cx + r * 0.65}, ${cy - r * 0.65}) scale(${1 + Math.sin(t * 15) * 0.16})`}
        >
          <path d="M -12 -6 L -4 -4 L -6 -12 M 12 -6 L 4 -4 L 6 -12 M -12 6 L -4 4 L -6 12 M 12 6 L 4 4 L 6 12" stroke="#ef4444" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const StickmanActor: React.FC<{
  readonly spec: BlockyCharacterSpec;
  readonly isTalking: boolean;
  readonly t: number;
  readonly seed: number;
}> = ({ spec, isTalking, t, seed }) => {
  const px = 540 + spec.x * 290;
  const py = 1280 + spec.z * 75;
  const sc = spec.scale ?? 1;
  const action = spec.action ?? "idle";
  const isBlinking = (Math.floor(t * 30) + seed * 17) % 88 > 83;

  const bob =
    action === "jump"
      ? -Math.abs(Math.sin(t * 8)) * 34
      : action === "rage_shake" || action === "scream_rage"
        ? Math.sin(t * 36) * 5
        : Math.sin(t * 3.2 + seed) * 4;
  const shakeX =
    action === "rage_shake" || action === "scream_rage" || action === "panic_shake"
      ? Math.sin(t * 42) * 7
      : 0;
  const lean = spec.variant === "elderly" ? 6 : action === "kneel" || spec.expression === "sad" ? 8 : 0;

  // Cat variant (Ciki!)
  if (spec.variant === "cat") {
    const isSad = spec.expression === "sad" || spec.expression === "cry";
    const tailAngle = Math.sin(t * (isSad ? 2 : 7)) * 22;
    return (
      <g transform={`translate(${px + shakeX}, ${py + bob}) scale(${sc})`}>
        <ellipse cx={0} cy={12} rx={44} ry={11} fill="rgba(0,0,0,0.28)" />
        {/* Swishing stick tail */}
        <path
          d={`M 34 -26 Q 74 -48 ${68 + tailAngle * 0.4} ${-92 + (isSad ? 38 : 0)}`}
          fill="none"
          stroke={spec.shirtColor}
          strokeWidth={13}
          strokeLinecap="round"
        />
        <path
          d={`M 34 -26 Q 74 -48 ${68 + tailAngle * 0.4} ${-92 + (isSad ? 38 : 0)}`}
          fill="none"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        {/* Body */}
        <ellipse cx={0} cy={-26} rx={40} ry={34} fill={spec.shirtColor} stroke={INK} strokeWidth={5} />
        <line x1={-16} y1={-4} x2={-16} y2={12} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={16} y1={-4} x2={16} y2={12} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {/* Round Head + Ears */}
        <g transform={`translate(0, ${isSad ? -66 : -74})`}>
          <polygon points="-32,-18 -20,-54 -2,-26" fill={spec.shirtColor} stroke={INK} strokeWidth={5} transform={isSad ? "rotate(-28 -18 -28)" : undefined} />
          <polygon points="32,-18 20,-54 2,-26" fill={spec.shirtColor} stroke={INK} strokeWidth={5} transform={isSad ? "rotate(28 18 -28)" : undefined} />
          <circle cx={0} cy={0} r={34} fill={spec.shirtColor} stroke={INK} strokeWidth={5} />
          <circle cx={-12} cy={-4} r={6.5} fill={INK} />
          <circle cx={12} cy={-4} r={6.5} fill={INK} />
          <circle cx={-14} cy={-6} r={2.2} fill="#fff" />
          <circle cx={10} cy={-6} r={2.2} fill="#fff" />
          <polygon points="-5,5 5,5 0,11" fill="#ec4899" />
          <path d={isSad ? "M -8 18 Q 0 12 8 18" : "M -9 14 Q 0 21 9 14"} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        </g>
      </g>
    );
  }

  // Humanoid round-head stickman archetypes
  const isKid = spec.variant === "toddler";
  const isGrandpa = spec.variant === "elderly";
  const isBully = Boolean(spec.glasses);
  const isStranger = spec.id === "stranger";

  const isKneeling = action === "kneel";
  const headR = isKid ? 66 : isBully ? 78 : isGrandpa ? 72 : 68;
  const bodyW = isKid ? 84 : isBully ? 168 : isStranger ? 104 : 112;
  const bodyH = isKid ? 108 : isBully ? 176 : isStranger ? 245 : 148;
  const legH = isKneeling ? 44 : isKid ? 90 : isGrandpa ? 115 : isStranger ? 160 : 128;
  const torsoBot = -legH;
  const torsoTop = torsoBot - bodyH;
  const headY = torsoTop - headR * 0.85;

  const armSwingL =
    isKneeling
      ? -44 + Math.sin(t * 10) * 10
      : action === "wave" || action === "jump" || action === "scream_rage"
        ? -48 + Math.sin(t * 10) * 16
        : action === "rage_shake"
          ? -24 + Math.sin(t * 18) * 12
          : 36;
  const armSwingR =
    isKneeling
      ? -44 - Math.sin(t * 10) * 10
      : action === "point" || action === "scream_rage"
        ? -52 + Math.sin(t * 8) * 12
        : action === "jump"
          ? -48 - Math.sin(t * 10) * 16
          : 36;

  return (
    <g transform={`translate(${px + shakeX}, ${py + bob}) scale(${sc})`}>
      {/* Contact shadow */}
      <ellipse cx={0} cy={14} rx={bodyW * (isKneeling ? 0.68 : 0.56)} ry={16} fill="rgba(0,0,0,0.28)" />

      <g transform={`rotate(${isKneeling ? 8 : lean} 0 0)`}>
        {/* Stick Legs (folded knees when kneeling!) */}
        {isKneeling ? (
          <>
            <path
              d={`M ${-bodyW * 0.2} ${torsoBot} L ${-bodyW * 0.26} 4 L ${-bodyW * 0.54} 8`}
              fill="none"
              stroke={INK}
              strokeWidth={13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M ${bodyW * 0.2} ${torsoBot} L ${bodyW * 0.26} 4 L ${bodyW * 0.54} 8`}
              fill="none"
              stroke={INK}
              strokeWidth={13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <line x1={-bodyW * 0.22} y1={torsoBot} x2={-bodyW * 0.28} y2={6} stroke={INK} strokeWidth={13} strokeLinecap="round" />
            <line x1={bodyW * 0.22} y1={torsoBot} x2={bodyW * 0.28} y2={6} stroke={INK} strokeWidth={13} strokeLinecap="round" />
            <ellipse cx={-bodyW * 0.28 - 6} cy={10} rx={18} ry={9} fill="#18181b" />
            <ellipse cx={bodyW * 0.28 + 6} cy={10} rx={18} ry={9} fill="#18181b" />
          </>
        )}

        {/* Kid boxy yellow backpack behind shoulders */}
        {isKid ? (
          <rect
            x={-bodyW * 0.66}
            y={torsoTop + 14}
            width={bodyW * 1.32}
            height={bodyH * 0.78}
            rx={18}
            fill={spec.hatColor ?? "#facc15"}
            stroke={INK}
            strokeWidth={5}
          />
        ) : null}

        {/* Stick Arms */}
        <line
          x1={-bodyW * 0.48}
          y1={torsoTop + 28}
          x2={-bodyW * 0.48 - 76}
          y2={torsoTop + 28 + armSwingL}
          stroke={INK}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <line
          x1={bodyW * 0.48}
          y1={torsoTop + 28}
          x2={bodyW * 0.48 + 76}
          y2={torsoTop + 28 + armSwingR}
          stroke={INK}
          strokeWidth={12}
          strokeLinecap="round"
        />
        {/* Bully waving white contract */}
        {isBully && (action === "scream_rage" || action === "rage_shake") ? (
          <rect
            x={bodyW * 0.48 + 62}
            y={torsoTop - 44}
            width={58}
            height={74}
            rx={5}
            fill="#f8fafc"
            stroke={INK}
            strokeWidth={4}
            transform={`rotate(${Math.sin(t * 14) * 12} ${bodyW * 0.48 + 90} ${torsoTop})`}
          />
        ) : null}
        {/* Stranger golden briefcase attached cleanly to right stick hand */}
        {isStranger ? (
          <g transform={`translate(${bodyW * 0.48 + 72}, ${torsoTop + 28 + armSwingR + 22})`}>
            <rect x={-12} y={-24} width={24} height={12} rx={4} fill="none" stroke={INK} strokeWidth={4} />
            <rect x={-29} y={-14} width={58} height={42} rx={7} fill="#facc15" stroke={INK} strokeWidth={5} />
            <line x1={-29} y1={4} x2={29} y2={4} stroke="#ca8a04" strokeWidth={4} />
            <rect x={-7} y={-1} width={14} height={10} rx={2} fill="#fef9c3" stroke={INK} strokeWidth={2.5} />
          </g>
        ) : null}

        {/* Torso */}
        <rect
          x={-bodyW / 2}
          y={torsoTop}
          width={bodyW}
          height={bodyH}
          rx={isStranger ? 20 : 28}
          fill={spec.shirtColor}
          stroke={INK}
          strokeWidth={6}
        />

        {/* Bully brown leather jacket collar, zipper & belt */}
        {isBully ? (
          <g>
            <polygon points={`-36,${torsoTop} 0,${torsoTop + 44} 36,${torsoTop}`} fill="#1e293b" stroke={INK} strokeWidth={4} />
            <line x1={0} y1={torsoTop + 42} x2={0} y2={torsoBot} stroke="#facc15" strokeWidth={4.5} />
            <rect x={-bodyW / 2} y={torsoBot - 30} width={bodyW} height={22} rx={4} fill="#0f766e" stroke={INK} strokeWidth={4} />
            <rect x={-14} y={torsoBot - 32} width={28} height={26} rx={4} fill="#18181b" stroke={INK} strokeWidth={3.5} />
          </g>
        ) : null}

        {/* Stranger trench coat lapels & gold buttons */}
        {isStranger ? (
          <g>
            <polygon points={`-32,${torsoTop} 0,${torsoTop + 56} 32,${torsoTop}`} fill="#18181b" stroke={INK} strokeWidth={4} />
            <line x1={0} y1={torsoTop + 56} x2={0} y2={torsoBot} stroke={INK} strokeWidth={4.5} />
            {[86, 128, 170].map((dy) => (
              <circle key={dy} cx={-16} cy={torsoTop + dy} r={6} fill="#facc15" stroke={INK} strokeWidth={2.5} />
            ))}
            <rect x={-bodyW / 2} y={torsoTop + 146} width={bodyW} height={18} rx={4} fill="#7f1d1d" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}

        {/* Grandpa green apron */}
        {isGrandpa ? (
          <g>
            <rect
              x={-bodyW * 0.4}
              y={torsoTop + 26}
              width={bodyW * 0.8}
              height={bodyH - 18}
              rx={12}
              fill={spec.pantsColor}
              stroke={INK}
              strokeWidth={4.5}
            />
            <rect x={-22} y={torsoTop + 76} width={44} height={32} rx={6} fill="#15803d" stroke={INK} strokeWidth={3} />
          </g>
        ) : null}

        {/* Grandpa fluffy white side hair tufts BEHIND head */}
        {isGrandpa ? (
          <>
            <circle cx={-headR * 0.94} cy={headY - headR * 0.14} r={22} fill="#f1f5f9" stroke={INK} strokeWidth={4.5} />
            <circle cx={headR * 0.94} cy={headY - headR * 0.14} r={22} fill="#f1f5f9" stroke={INK} strokeWidth={4.5} />
          </>
        ) : null}

        {/* Round expressive stickman head */}
        <StickmanFace
          cx={0}
          cy={headY}
          r={headR}
          skin={spec.skinColor ?? (isBully ? "#f0b98d" : isGrandpa ? "#f5d0b5" : "#fde1c3")}
          expression={spec.expression}
          isTalking={isTalking}
          isBlinking={isBlinking}
          t={t}
          hasMustache={isGrandpa}
          hasShades={isBully}
          shadowed={isStranger}
        />

        {/* Hair / Hats */}
        {isKid ? (
          <path
            d={`M ${-headR * 0.72} ${headY - headR * 0.56} L ${-headR * 0.45} ${headY - headR * 1.18} L ${-headR * 0.08} ${headY - headR * 0.88} L ${headR * 0.25} ${headY - headR * 1.24} L ${headR * 0.58} ${headY - headR * 0.78} L ${headR * 0.8} ${headY - headR * 0.52} Z`}
            fill="#1e1b18"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        ) : isBully ? (
          <path
            d={`M ${-headR * 0.82} ${headY - headR * 0.44} Q ${-headR * 0.2} ${headY - headR * 1.38} ${headR * 0.92} ${headY - headR * 0.78} L ${headR * 0.78} ${headY - headR * 0.42} Z`}
            fill="#18181b"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ) : isStranger ? (
          <g transform={`translate(0, ${headY - headR * 0.58})`}>
            <ellipse cx={0} cy={0} rx={headR * 1.32} ry={18} fill={spec.hatColor ?? "#991b1b"} stroke={INK} strokeWidth={5} />
            <path d={`M ${-headR * 0.68} 0 L ${-headR * 0.54} -58 L ${headR * 0.54} -58 L ${headR * 0.68} 0 Z`} fill={spec.hatColor ?? "#991b1b"} stroke={INK} strokeWidth={5} />
            <rect x={-headR * 0.6} y={-18} width={headR * 1.2} height={14} fill="#facc15" />
          </g>
        ) : null}
      </g>
    </g>
  );
};

const ParticlesLayer: React.FC<{ readonly preset?: ParticlePreset; readonly t: number }> = ({
  preset = "none",
  t,
}) => {
  if (preset === "none") return null;
  const color = preset === "embers" ? "#fb923c" : preset === "sparkles" ? "#fde047" : "#fef3c7";
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {DUST_SEEDS.map((d) => {
        const cy = 1750 - ((d.phase + t * d.speed) % 1) * 1650;
        const cx = d.x + Math.sin(t * 1.4 + d.id) * 28;
        const op = 0.25 + (Math.sin(t * 3 + d.id) * 0.5 + 0.5) * 0.45;
        return <circle key={d.id} cx={cx} cy={cy} r={d.r} fill={color} opacity={op} />;
      })}
    </svg>
  );
};

const SpeakerSubtitles: React.FC<{
  readonly words: readonly WordTiming[];
  readonly speaker?: string;
  readonly speakerColor?: string;
}> = ({ words, speaker, speakerColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  let activeIdx = words.findIndex((w) => currentMs >= w.startMs && currentMs <= w.endMs);
  if (activeIdx === -1) {
    activeIdx = words.findIndex(
      (w, idx) =>
        currentMs >= w.startMs &&
        currentMs <= w.endMs + 240 &&
        (idx === words.length - 1 || currentMs < words[idx + 1].startMs),
    );
  }
  if (activeIdx === -1) return null;

  const chunkSize = 4;
  const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);
  const activeWord = words[activeIdx];
  const pop = interpolate(frame, [(activeWord.startMs / 1000) * fps, (activeWord.startMs / 1000) * fps + 3], [0.95, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 250,
        paddingLeft: 56,
        paddingRight: 56,
      }}
    >
      {speaker ? (
        <div
          style={{
            marginBottom: 16,
            padding: "8px 26px",
            borderRadius: 14,
            backgroundColor: speakerColor ?? "#fde047",
            border: `4px solid ${INK}`,
            color: INK,
            fontFamily: SUBTITLE_FONT_FAMILY,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: "0.06em",
            boxShadow: `0 6px 0 ${INK}`,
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
          gap: "10px 16px",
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
            : "#FFFFFF";
          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: SUBTITLE_FONT_FAMILY,
                fontWeight: 900,
                fontSize: isCurrent ? 76 : 66,
                lineHeight: 1.1,
                color,
                transform: isCurrent ? `scale(${pop})` : "scale(1)",
                paintOrder: "stroke fill",
                WebkitTextStroke: `12px ${INK}`,
                textShadow: `0 7px 0 ${INK}`,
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

function matchesSpeaker(spec: BlockyCharacterSpec, speaker?: string): boolean {
  if (!speaker) return false;
  const s = speaker.toLowerCase();
  if (s.includes("mbah") || s.includes("joni")) return spec.id === "mbah";
  if (s.includes("dargo")) return spec.id === "dargo";
  if (s.includes("bimo")) return spec.id === "bimo";
  if (s.includes("stranger") || s.includes("asing") || s.includes("pria") || s.includes("pemilik")) {
    return spec.id === "stranger";
  }
  return false;
}

const SceneFrame: React.FC<{
  readonly scene: SceneBlock;
  readonly opacity: number;
  readonly isTalking: boolean;
}> = ({ scene, opacity, isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const startFrame = Math.round((scene.startMs / 1000) * fps);
  const endFrame = Math.max(startFrame + 1, Math.round((scene.endMs / 1000) * fps));
  const localFrame = Math.max(0, frame - startFrame);
  const progress = Math.min(1, localFrame / (endFrame - startFrame));

  const motion = scene.camera.motion ?? "dolly_in";
  let scale = interpolate(progress, [0, 1], [1.04, 1.12]);
  let tx = -(scene.camera.targetX ?? 0) * 140;
  let ty = (scene.camera.targetY ?? 0) * 120;

  if (motion === "dolly_out") {
    scale = interpolate(progress, [0, 1], [1.16, 1.04]);
  } else if (motion === "crash_zoom") {
    const p = interpolate(localFrame, [0, 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    scale = 1.06 + (1 - Math.pow(1 - p, 3)) * 0.14;
  } else if (motion === "orbit") {
    scale = 1.14;
    tx += interpolate(progress, [0, 1], [-18, 18]);
  }

  if (scene.camera.shake) {
    tx += Math.sin(frame * 2.5) * scene.camera.shake * 200;
    ty += Math.cos(frame * 3.1) * scene.camera.shake * 200;
  }
  const maxPanX = Math.max(0, (scale - 1) * 510);
  const maxPanY = Math.max(0, (scale - 1) * 860);
  tx = Math.max(-maxPanX, Math.min(maxPanX, tx));
  ty = Math.max(-maxPanY, Math.min(maxPanY, ty));

  const pal = SKY_PALETTES[scene.lighting];

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      <div
        style={{
          width: 1080,
          height: 1920,
          position: "relative",
          transformOrigin: "50% 58%",
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        }}
      >
        <CozyBackground lighting={scene.lighting} t={t} />
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <CartBakso x={580} y={1210} t={t} />
          {scene.characters.map((ch, idx) => (
            <StickmanActor
              key={`${ch.id}-${idx}`}
              spec={ch}
              isTalking={isTalking && matchesSpeaker(ch, scene.speaker)}
              t={t}
              seed={idx + 1}
            />
          ))}
          {scene.props.map((p) => {
            if (p.type !== "coin") return null;
            const bx = 540 + p.x * 290;
            const by = 1280 + p.z * 75;
            const bs = p.scale ?? 1;
            const rot = (p.rotY ?? -0.18) * 57;
            return (
              <g key={p.id} transform={`translate(${bx}, ${by}) scale(${bs}) rotate(${rot})`}>
                <rect x={-52} y={-24} width={104} height={48} rx={6} fill="#a7f3d0" stroke={INK} strokeWidth={4.5} />
                <rect x={-42} y={-16} width={84} height={32} rx={3} fill="#6ee7b7" opacity={0.75} />
                <text
                  x={0}
                  y={9}
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontWeight={900}
                  fontSize={24}
                  fill="#064e3b"
                >
                  {p.label ?? "2000"}
                </text>
              </g>
            );
          })}
        </svg>
        <AbsoluteFill style={{ backgroundColor: pal.tint, pointerEvents: "none" }} />
        <ParticlesLayer preset={scene.particles} t={t} />
      </div>
    </AbsoluteFill>
  );
};

export const StickmanBoxyShort: React.FC<EpisodeProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const foundIdx = props.scenes.findIndex((s) => currentMs >= s.startMs && currentMs < s.endMs);
  const activeIndex = foundIdx === -1 ? Math.max(0, props.scenes.length - 1) : foundIdx;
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

  const isTalking = props.words.some((w) => currentMs >= w.startMs && currentMs <= w.endMs);

  let flashOpacity = 0;
  if (activeScene?.flashAtStart) {
    flashOpacity = interpolate(currentMs - activeScene.startMs, [0, 180], [0.48, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const totalFrames = Math.max(2, Math.round((props.durationInMs / 1000) * fps));
  const fadeOutStart = Math.max(0, totalFrames - Math.round(fps * 1.2));
  const bgmVol =
    (props.bgmVolume ?? 0.052) *
    Math.min(
      interpolate(frame, [0, Math.round(fps * 0.8)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
      interpolate(frame, [fadeOutStart, Math.max(fadeOutStart + 1, totalFrames)], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      {prevScene && crossfadeAlpha < 1 ? (
        <SceneFrame scene={prevScene} opacity={1} isTalking={false} />
      ) : null}
      {activeScene ? (
        <SceneFrame scene={activeScene} opacity={crossfadeAlpha} isTalking={isTalking} />
      ) : null}

      {flashOpacity > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flashOpacity, pointerEvents: "none" }} />
      ) : null}

      {props.seriesBadge ? (
        <div
          style={{
            position: "absolute",
            top: 86,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "10px 28px",
            borderRadius: 999,
            backgroundColor: "#fef9c3",
            border: `4px solid ${INK}`,
            boxShadow: `0 6px 0 ${INK}`,
            fontFamily: SUBTITLE_FONT_FAMILY,
            fontSize: 26,
            fontWeight: 900,
            color: INK,
            whiteSpace: "nowrap",
          }}
        >
          {props.seriesBadge}
        </div>
      ) : null}

      {activeScene?.hudBadge ? (
        <div
          style={{
            position: "absolute",
            top: props.seriesBadge ? 174 : 90,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "8px 24px",
            borderRadius: 14,
            backgroundColor: "#18181b",
            border: `4px solid ${activeScene.hudBadge.accentColor ?? "#FDE047"}`,
            boxShadow: `0 6px 0 ${INK}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <span style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: "#e4e4e7" }}>
            {activeScene.hudBadge.label}
          </span>
          <span style={{ fontFamily: SUBTITLE_FONT_FAMILY, fontSize: 32, fontWeight: 900, color: activeScene.hudBadge.accentColor ?? "#FDE047" }}>
            {activeScene.hudBadge.value}
          </span>
        </div>
      ) : null}

      <SpeakerSubtitles
        words={props.words}
        speaker={activeScene?.speaker}
        speakerColor={activeScene?.speakerColor}
      />

      {props.audioTracks?.map((track, idx) => (
        <Sequence
          key={`${track.src}-${idx}`}
          from={Math.max(0, Math.round((track.atMs / 1000) * fps))}
          durationInFrames={Math.max(1, Math.ceil((track.durationMs / 1000) * fps) + 4)}
          layout="none"
        >
          <Audio src={staticFile(track.src)} volume={track.volume ?? props.voiceVolume ?? 1} />
        </Sequence>
      ))}

      {props.bgmSrc ? <Audio src={staticFile(props.bgmSrc)} loop volume={bgmVol} /> : null}

      {props.sfxCues.map((cue, idx) => (
        <Sequence
          key={`${cue.file}-${cue.atMs}-${idx}`}
          from={Math.max(0, Math.round((cue.atMs / 1000) * fps))}
          durationInFrames={Math.round(fps * 1.5)}
          layout="none"
        >
          <Audio src={staticFile(cue.file)} volume={cue.volume ?? 0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
