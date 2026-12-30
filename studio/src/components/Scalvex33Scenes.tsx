import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "./CameraRig";
import { SceneMotionWrapper, VoSyncedReveal } from "./MotionPrimitives";
import { ScalvexOrb } from "./ScalvexPrimitives";

const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const FLUID_EASE = Easing.bezier(0.25, 0.1, 0.25, 1);
const SNAPPY_SPRING = { damping: 20, stiffness: 210, mass: 0.78 };

const msProgress = (
  absMs: number,
  startMs: number,
  endMs: number,
  easing: (t: number) => number = EXPO_OUT
): number => {
  if (endMs <= startMs) return absMs >= startMs ? 1 : 0;
  return interpolate(absMs, [startMs, endMs], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

type PolyPoint = readonly [number, number];

function interpolatePolyline(
  pts: readonly PolyPoint[],
  p: number
): { x: number; y: number } {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (p <= 0) return { x: pts[0][0], y: pts[0][1] };
  if (p >= 1) return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dx, dy);
    segLens.push(len);
    totalLen += len;
  }
  const target = p * totalLen;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    const nextAcc = acc + segLens[i];
    if (target <= nextAcc || i === segLens.length - 1) {
      const localT = segLens[i] > 0 ? (target - acc) / segLens[i] : 1;
      return {
        x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * localT,
        y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * localT,
      };
    }
    acc = nextAcc;
  }
  return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
}

function buildPartialPolylinePath(
  pts: readonly PolyPoint[],
  p: number
): string {
  if (pts.length === 0 || p <= 0) return "";
  if (p >= 1) {
    return pts
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt[0]} ${pt[1]}`)
      .join(" ");
  }

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(len);
    totalLen += len;
  }

  const target = p * totalLen;
  let acc = 0;
  const cmds: string[] = [`M ${pts[0][0]} ${pts[0][1]}`];

  for (let i = 0; i < segLens.length; i++) {
    const nextAcc = acc + segLens[i];
    if (target >= nextAcc) {
      cmds.push(`L ${pts[i + 1][0]} ${pts[i + 1][1]}`);
    } else {
      const localT = segLens[i] > 0 ? (target - acc) / segLens[i] : 0;
      const hx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * localT;
      const hy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * localT;
      cmds.push(`L ${hx.toFixed(1)} ${hy.toFixed(1)}`);
      break;
    }
    acc = nextAcc;
  }
  return cmds.join(" ");
}

const FULL_CANVAS: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: 1080,
  height: 1920,
  overflow: "hidden",
};

const AMBIENT_GRID: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(96,165,250,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  pointerEvents: "none",
};

const V3_LIGHT_BACKDROP: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(218deg, #FFFFFF 0%, #D9E8FF 34%, #5A94FA 72%, #1D55EB 100%)",
  pointerEvents: "none",
};

const V3_SUN_FLARE: React.CSSProperties = {
  position: "absolute",
  right: -160,
  top: -160,
  width: 880,
  height: 880,
  borderRadius: "50%",
  background:
    "radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.48) 42%, rgba(255,255,255,0) 74%)",
  pointerEvents: "none",
};

const V3_FLOOR_HORIZON: React.CSSProperties = {
  position: "absolute",
  top: "66%",
  left: 0,
  right: 0,
  bottom: 0,
  background:
    "linear-gradient(180deg, rgba(164,196,255,0.74) 0%, rgba(218,233,255,0.94) 40%, #EFF5FF 100%)",
  borderTop: "2px solid rgba(255,255,255,0.92)",
  boxShadow: "inset 0 28px 64px rgba(29,85,235,0.18)",
  pointerEvents: "none",
};

const V3_DARK_BACKDROP: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(ellipse 98% 70% at 50% 6%, #1850DB 0%, #091E5A 46%, #020510 88%)",
  pointerEvents: "none",
};

const V3_COBALT_HALO: React.CSSProperties = {
  position: "absolute",
  left: "50%",
  top: -200,
  width: 1020,
  height: 640,
  transform: "translateX(-50%)",
  borderRadius: "50%",
  background:
    "radial-gradient(circle, rgba(59,130,246,0.58) 0%, rgba(30,107,255,0.24) 55%, rgba(0,0,0,0) 80%)",
  pointerEvents: "none",
};

const V3_DANGER_BACKDROP: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(ellipse 92% 58% at 50% 14%, #5E0F19 0%, #20060B 48%, #060408 100%)",
  pointerEvents: "none",
};

const STAGE_WRAP: React.CSSProperties = {
  position: "absolute",
  top: 385,
  bottom: 210,
  left: 68,
  right: 68,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
};

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(25,74,194,0.88) 0%, rgba(10,28,84,0.94) 100%)",
  border: "1.5px solid rgba(147,197,253,0.48)",
  borderTop: "2px solid rgba(219,234,254,0.75)",
  borderRadius: 28,
  boxShadow:
    "0 32px 72px rgba(2,6,23,0.62), 0 0 44px rgba(37,99,235,0.28)",
};

const GLASS_COBALT_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255,255,255,0.90) 0%, rgba(206,227,255,0.84) 52%, rgba(92,150,250,0.80) 100%)",
  border: "2px solid rgba(255,255,255,0.92)",
  borderRadius: 28,
  boxShadow:
    "0 30px 70px rgba(21,76,224,0.24), inset 0 2px 0 rgba(255,255,255,0.98)",
};

const GLASS_WHITE_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255,255,255,0.96) 0%, rgba(226,238,255,0.92) 100%)",
  border: "2px solid rgba(255,255,255,0.98)",
  borderRadius: 28,
  boxShadow: "0 28px 64px rgba(21,76,224,0.20)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(94,18,28,0.90) 0%, rgba(26,6,11,0.96) 100%)",
  border: "1.5px solid rgba(248,113,113,0.56)",
  borderTop: "2px solid rgba(254,202,202,0.54)",
  borderRadius: 28,
  boxShadow:
    "0 30px 72px rgba(0,0,0,0.70), 0 0 42px rgba(239,68,68,0.24)",
};

const SHIMMER_PILL_STYLE: React.CSSProperties = {
  width: "100%",
  borderRadius: 28,
  background:
    "linear-gradient(112deg, #FFFFFF 0%, #DFEBFF 38%, #5D8FF7 78%, #1D4DD8 100%)",
  border: "2px solid rgba(255,255,255,0.92)",
  boxShadow:
    "0 22px 48px rgba(11,40,120,0.40), inset 0 2px 4px rgba(255,255,255,0.96)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 36px",
  color: "#0A1C54",
  textAlign: "center",
  position: "relative",
  overflow: "hidden",
};

const SHIMMER_PILL_DANGER_STYLE: React.CSSProperties = {
  width: "100%",
  borderRadius: 28,
  background:
    "linear-gradient(112deg, #FFF5F5 0%, #FECACA 38%, #F87171 78%, #B91C1C 100%)",
  border: "2px solid rgba(254,226,226,0.92)",
  boxShadow:
    "0 22px 48px rgba(127,29,29,0.50), inset 0 2px 4px rgba(255,255,255,0.96)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 36px",
  color: "#450A0A",
  textAlign: "center",
  position: "relative",
  overflow: "hidden",
};

// Exact 23-candle Buy The News Whipsaw dataset ($3,590 -> $3,535) from Storyboard V3 S4
type WhipsawCandle = {
  x: number;
  wT: number;
  wB: number;
  bT: number;
  bH: number;
  up: boolean;
  vx: number;
  vy: number;
  vh: number;
};

const S4_WHIPSAW_23_CANDLES: readonly WhipsawCandle[] = [
  // Phase 1: Quiet base (0-1)
  { x: 36, wT: 306, wB: 354, bT: 318, bH: 22, up: true, vx: 29, vy: 520, vh: 24 },
  { x: 68, wT: 312, wB: 350, bT: 322, bH: 14, up: false, vx: 61, vy: 526, vh: 18 },
  // Phase 2: Explosive 3-candle news spike (2-4)
  { x: 100, wT: 226, wB: 330, bT: 238, bH: 82, up: true, vx: 93, vy: 492, vh: 52 },
  { x: 132, wT: 124, wB: 246, bT: 138, bH: 100, up: true, vx: 125, vy: 476, vh: 68 },
  { x: 164, wT: 84, wB: 156, bT: 102, bH: 40, up: true, vx: 157, vy: 502, vh: 42 },
  // Phase 3: Extreme upper-wick rejection pinbar at $3,590 (5)
  { x: 196, wT: 34, wB: 184, bT: 138, bH: 30, up: false, vx: 189, vy: 472, vh: 72 },
  // Phase 4: Violent reversal + counter bounce to $3,568 (6-10)
  { x: 228, wT: 152, wB: 268, bT: 162, bH: 92, up: false, vx: 221, vy: 482, vh: 62 },
  { x: 260, wT: 240, wB: 322, bT: 250, bH: 58, up: false, vx: 253, vy: 498, vh: 46 },
  { x: 292, wT: 254, wB: 318, bT: 264, bH: 42, up: true, vx: 285, vy: 510, vh: 34 },
  { x: 324, wT: 208, wB: 274, bT: 218, bH: 44, up: true, vx: 317, vy: 506, vh: 38 },
  { x: 356, wT: 200, wB: 244, bT: 214, bH: 12, up: false, vx: 349, vy: 524, vh: 20 },
  // Phase 5: Second institutional dump wave & breakdown to $3,535 (11-22)
  { x: 388, wT: 222, wB: 342, bT: 230, bH: 98, up: false, vx: 381, vy: 486, vh: 58 },
  { x: 420, wT: 312, wB: 384, bT: 322, bH: 48, up: false, vx: 413, vy: 502, vh: 42 },
  { x: 452, wT: 346, wB: 394, bT: 356, bH: 22, up: true, vx: 445, vy: 518, vh: 26 },
  { x: 484, wT: 318, wB: 372, bT: 328, bH: 28, up: true, vx: 477, vy: 514, vh: 30 },
  { x: 516, wT: 328, wB: 404, bT: 336, bH: 54, up: false, vx: 509, vy: 496, vh: 48 },
  { x: 548, wT: 380, wB: 440, bT: 388, bH: 40, up: false, vx: 541, vy: 508, vh: 36 },
  { x: 580, wT: 406, wB: 458, bT: 416, bH: 28, up: false, vx: 573, vy: 512, vh: 32 },
  { x: 612, wT: 414, wB: 454, bT: 424, bH: 16, up: true, vx: 605, vy: 524, vh: 20 },
  { x: 644, wT: 418, wB: 466, bT: 426, bH: 28, up: false, vx: 637, vy: 514, vh: 30 },
  { x: 676, wT: 436, wB: 474, bT: 444, bH: 18, up: false, vx: 669, vy: 524, vh: 20 },
  { x: 708, wT: 442, wB: 478, bT: 450, bH: 14, up: false, vx: 701, vy: 528, vh: 16 },
  { x: 740, wT: 440, wB: 474, bT: 450, bH: 12, up: true, vx: 733, vy: 530, vh: 14 },
];

// ============================================================================
// SCENE 1 (0ms - 9167ms, Dark): MONUMENTAL -17% DOME + ANNUAL DROP CURVE
// ============================================================================
export const Scene1AnnualDome: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 after initial hook settle; locked to "17 persen" (5880ms)
  const kpiProg = msProgress(absMs, 1200, 5880, EXPO_OUT);
  const curveProg = msProgress(absMs, 1400, 6200, FLUID_EASE);
  const badge2013Prog = msProgress(absMs, 6820, 7600, EXPO_OUT);
  const closePillProg = msProgress(absMs, 5880, 6680, EXPO_OUT);
  const sheenLeft = interpolate(absMs, [6900, 8600], [-30, 125], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const dropPts: readonly PolyPoint[] = [
    [28, 84],
    [96, 48],
    [166, 112],
    [236, 86],
    [316, 172],
    [390, 144],
    [474, 222],
    [548, 192],
    [628, 268],
    [696, 244],
    [760, 276],
  ];

  const partialLineD = buildPartialPolylinePath(dropPts, curveProg);
  const head = interpolatePolyline(dropPts, curveProg);
  const partialAreaD =
    curveProg > 0.01
      ? `${partialLineD} L ${head.x.toFixed(1)} 330 L 28 330 Z`
      : "";

  const pctVal = Math.round(17 * kpiProg);
  const peakPulse = 1 + Math.sin(frame / 5) * 0.08 * msProgress(absMs, 2000, 3200);
  const endPulse = 1 + Math.sin(frame / 4) * 0.12 * closePillProg;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      immediateStart
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_DARK_BACKDROP} />
        <div style={V3_COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        {/* Monumental Cobalt Dome Horizon (Ref 1.mp4 00:08) */}
        <div
          style={{
            position: "absolute",
            left: -180,
            right: -180,
            top: "60%",
            height: 960,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 50% 15%, #2563EB 0%, #0F3AC2 45%, #051238 100%)",
            borderTop: "2px solid rgba(191,219,254,0.65)",
            boxShadow: "0 -20px 80px rgba(37,99,235,0.45)",
            pointerEvents: "none",
          }}
        />

        <CameraRig
          drift={0}
          continuousPush={0.012}
          keyframes={[
            { ms: 0, zoom: 1.028, y: 6, curve: "expoOut" },
            { ms: 4400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7600, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Top KPI & 2013 Comparison Badge */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.12em",
                  }}
                >
                  KINERJA XAU/USD 2026
                </div>
                <div
                  style={{
                    fontSize: 112,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    lineHeight: 0.92,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -{pctVal}%
                </div>
              </div>

              <div
                style={{
                  background: "#EF4444",
                  color: "#FFFFFF",
                  padding: "14px 24px",
                  borderRadius: 16,
                  fontSize: 20,
                  fontWeight: 900,
                  boxShadow: "0 14px 32px rgba(239,68,68,0.42)",
                  opacity: 0.25 + 0.75 * badge2013Prog,
                  transform: `scale(${0.86 + 0.14 * badge2013Prog})`,
                }}
              >
                TERBERAT SEJAK 2013
              </div>
            </div>

            {/* Annual Drop Chart Card ($5,595 -> $3,550) */}
            <div style={{ ...GLASS_DARK, padding: "24px 24px 18px" }}>
              <svg
                viewBox="0 0 880 380"
                width="100%"
                style={{ display: "block", overflow: "visible" }}
              >
                <defs>
                  <linearGradient id="s1Drop33" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <g stroke="rgba(147,197,253,0.16)" strokeWidth={1.5}>
                  <line x1={20} y1={64} x2={770} y2={64} />
                  <line x1={20} y1={170} x2={770} y2={170} />
                  <line x1={20} y1={276} x2={770} y2={276} />
                </g>
                <g fill="#93C5FD" fontSize={18} fontWeight={800}>
                  <text x={784} y={70}>
                    $5,595
                  </text>
                  <text x={784} y={176}>
                    $4,500
                  </text>
                  <text x={784} y={282}>
                    $3,550
                  </text>
                </g>

                {partialAreaD && (
                  <path d={partialAreaD} fill="url(#s1Drop33)" />
                )}
                {partialLineD && (
                  <path
                    d={partialLineD}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {curveProg > 0.12 && (
                  <circle
                    cx={96}
                    cy={48}
                    r={10 * peakPulse}
                    fill="#60A5FA"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                )}
                {curveProg > 0.02 && (
                  <g
                    transform={`translate(${head.x}, ${head.y}) scale(${curveProg > 0.95 ? endPulse : 1})`}
                  >
                    <circle r={18} fill="rgba(239,68,68,0.28)" />
                    <circle
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  </g>
                )}

                <g
                  opacity={closePillProg}
                  transform={`translate(0, ${(1 - closePillProg) * 14})`}
                >
                  <rect
                    x={498}
                    y={302}
                    width={268}
                    height={44}
                    rx={12}
                    fill="#B91C1C"
                  />
                  <text
                    x={632}
                    y={330}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                  >
                    TUTUP TAHUN: $3,550
                  </text>
                </g>
              </svg>
            </div>

            {/* Metallic Shimmer Question Bar */}
            <VoSyncedReveal
              triggerMs={6820}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={26}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_STYLE, height: 98 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenLeft}%`,
                    width: "32%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.62), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 25, fontWeight: 900 }}>
                  2013 (-28%) vs 2026 (-17%) • KENAPA BELI BERITA RUGI?
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (8700ms - 19533ms, Light + Floor): SPLIT REALITY CARDS (BERITA VS MODAL)
// ============================================================================
export const Scene2SplitRealityCards: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 8700 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 after transition completes (~9167ms)
  const failTagProg = msProgress(absMs, 10280, 11200, EXPO_OUT);
  const contrastPillProg = msProgress(absMs, 13160, 14020, EXPO_OUT);
  const macroNumsProg = msProgress(absMs, 14680, 18260, EXPO_OUT);

  const dxyVal = (106.7 * macroNumsProg).toFixed(1);
  const bondVal = (5.0 * macroNumsProg).toFixed(1);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="up"
      floatAmplitude={3}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_LIGHT_BACKDROP} />
        <div style={V3_SUN_FLARE} />
        <div style={V3_FLOOR_HORIZON} />

        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 5200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 9600, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            {/* Top Card: Headline Trap ("rugi besar / geopolitik" 8720..13920ms) */}
            <VoSyncedReveal
              triggerMs={9200}
              sceneStartMs={sceneStartMs}
              focusEndMs={14020}
              direction="up"
              distance={24}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_WHITE_LIGHT,
                  padding: "30px 32px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#64748B",
                      letterSpacing: "0.1em",
                    }}
                  >
                    ASUMSI TRADER MANUAL
                  </span>
                  <span
                    style={{
                      background: "#FEE2E2",
                      color: "#DC2626",
                      padding: "8px 18px",
                      borderRadius: 12,
                      fontSize: 17,
                      fontWeight: 900,
                      opacity: failTagProg,
                      transform: `scale(${0.86 + 0.14 * failTagProg})`,
                    }}
                  >
                    RELI GAGAL BERTAHAN
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 1.2,
                  }}
                >
                  Konflik Global = Emas Pasti Terbang?
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#475569",
                  }}
                >
                  Faktanya di akhir 2026, beli saat berita geopolitik muncul
                  justru sering berbalik rugi besar.
                </div>
              </div>
            </VoSyncedReveal>

            {/* Sleek Downward Contrast Pill */}
            <div
              style={{
                background: "linear-gradient(112deg,#2563EB,#1E40AF)",
                color: "#FFFFFF",
                padding: "16px 36px",
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 900,
                boxShadow: "0 16px 36px rgba(30,64,175,0.28)",
                opacity: contrastPillProg,
                transform: `translateY(${(1 - contrastPillProg) * 18}px) scale(${0.92 + 0.08 * contrastPillProg})`,
              }}
            >
              REALITA ARUS DANA BESAR ▼
            </div>

            {/* Bottom Card: Real Macro Reality (DXY 106.7 & BOND >5.0%) */}
            <VoSyncedReveal
              triggerMs={14020}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={26}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_COBALT_LIGHT,
                  padding: "32px 32px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#1E40AF",
                    letterSpacing: "0.1em",
                  }}
                >
                  TUJUAN SAFE-HAVEN INSTITUSI
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(255,255,255,0.94)",
                      borderRadius: 20,
                      padding: "22px 20px",
                      boxShadow: "0 12px 26px rgba(29,85,235,0.10)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#1D55EB",
                      }}
                    >
                      MATA UANG UTAMA
                    </div>
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 900,
                        color: "#0B1A42",
                        marginTop: 4,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      DXY {dxyVal}
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 600,
                        color: "#334155",
                        marginTop: 4,
                      }}
                    >
                      Modal memburu Dolar AS
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(255,255,255,0.94)",
                      borderRadius: 20,
                      padding: "22px 20px",
                      boxShadow: "0 12px 26px rgba(29,85,235,0.10)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#1D55EB",
                      }}
                    >
                      IMBAL HASIL PASTI
                    </div>
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 900,
                        color: "#0B1A42",
                        marginTop: 4,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      BOND &gt;{bondVal}%
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 600,
                        color: "#334155",
                        marginTop: 4,
                      }}
                    >
                      Obligasi AS berbunga tinggi
                    </div>
                  </div>
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 3 (19067ms - 27000ms, Dark): 3 PURE METALLIC SHIMMER PILLS (Ref 1.mp4 00:06)
// ============================================================================
export const Scene3MetallicShimmerFlow: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 19067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const sheen1 = interpolate(absMs, [21200, 23600], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheen2 = interpolate(absMs, [24200, 26000], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheen3 = interpolate(absMs, [25700, 26800], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={3}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_DARK_BACKDROP} />
        <div style={V3_COBALT_HALO} />
        <div style={AMBIENT_GRID} />

        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.028, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6600, zoom: 1.03, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 34 }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#60A5FA",
                  letterSpacing: "0.12em",
                }}
              >
                PETA LIKUIDITAS AKHIR 2026
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 6,
                }}
              >
                Ke Mana Arus Uang Institusi?
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={21000}
              sceneStartMs={sceneStartMs}
              focusEndMs={24000}
              direction="left"
              distance={44}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_STYLE, height: 152 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen1}%`,
                    width: "34%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 34, fontWeight: 900 }}>
                  1. Dolar Amerika • DXY 106.7 ▲
                </span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={24160}
              sceneStartMs={sceneStartMs}
              focusEndMs={25680}
              direction="right"
              distance={44}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_STYLE, height: 152 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen2}%`,
                    width: "34%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 34, fontWeight: 900 }}>
                  2. Obligasi AS • Imbal Hasil &gt; 5% ▲
                </span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={25680}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={34}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_DANGER_STYLE, height: 152 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen3}%`,
                    width: "34%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 34, fontWeight: 900 }}>
                  3. Emas Kehabisan Aliran Beli ▼
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (26567ms - 29467ms, Light + Floor): 23-CANDLE WHIPSAW ($3,590 -> $3,535)
// ============================================================================
export const Scene4Whipsaw23Candles: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26567 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER transition completes (~26980ms)
  // Speed-modulated waves:
  // 1) Quiet base (0..1): 26980..27160ms
  // 2) Explosive 3-candle news spike (2..4): 27160..27720ms
  // 3) Rejection pinbar at $3,590 (5): 27720..28120ms ("cepat patah")
  // 4) Fierce drop + counter bounce (6..10): 28120..28620ms
  // 5) Breakdown wave to $3,535 (11..22): 28620..29160ms ("dan berbalik")
  const pBase = msProgress(absMs, 26980, 27160, FLUID_EASE);
  const pSpike = msProgress(absMs, 27160, 27720, EXPO_OUT);
  const pReject = msProgress(absMs, 27720, 28120, EXPO_OUT);
  const pBounce = msProgress(absMs, 28120, 28620, FLUID_EASE);
  const pDump = msProgress(absMs, 28620, 29160, EXPO_OUT);

  const waveProg =
    (pBase * 2 + pSpike * 3 + pReject * 1 + pBounce * 5 + pDump * 12) / 23;

  const buyTagProg = msProgress(absMs, 27160, 27580, EXPO_OUT);
  const rejectTagProg = msProgress(absMs, 28060, 28480, EXPO_OUT);
  const bottomPillProg = msProgress(absMs, 28620, 29060, EXPO_OUT);
  const wickPulse = 1 + Math.sin(frame / 3.5) * 0.14 * rejectTagProg;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="right"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_LIGHT_BACKDROP} />
        <div style={V3_SUN_FLARE} />
        <div style={V3_FLOOR_HORIZON} />

        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 4, curve: "expoOut" },
            { ms: 1550, zoom: 1.038, y: -4, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top Header */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#1E40AF",
                    letterSpacing: "0.08em",
                  }}
                >
                  ANATOMI WHIPSAW BERITA • M15
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: "#0B1A42",
                  }}
                >
                  Lonjakan Berita Patah ke $3,535
                </div>
              </div>
              <div
                style={{
                  background: "#FFFFFF",
                  border: "2px solid #93C5FD",
                  color: "#DC2626",
                  padding: "10px 20px",
                  borderRadius: 14,
                  fontSize: 18,
                  fontWeight: 900,
                  opacity: 0.35 + 0.65 * rejectTagProg,
                  transform: `scale(${0.92 + 0.08 * rejectTagProg})`,
                }}
              >
                WICK $3,590
              </div>
            </div>

            {/* Bright Light Cobalt Glass 23-Candle Terminal */}
            <div style={{ ...GLASS_WHITE_LIGHT, padding: "22px 22px 16px" }}>
              <svg
                viewBox="0 0 880 560"
                width="100%"
                style={{ display: "block", overflow: "visible" }}
              >
                <g stroke="#DBEAFE" strokeWidth={1.6}>
                  <line x1={20} y1={68} x2={770} y2={68} />
                  <line x1={20} y1={164} x2={770} y2={164} />
                  <line x1={20} y1={260} x2={770} y2={260} />
                  <line x1={20} y1={356} x2={770} y2={356} />
                  <line x1={20} y1={444} x2={770} y2={444} />
                </g>
                <g fill="#1E40AF" fontSize={18} fontWeight={800}>
                  <text x={784} y={74}>
                    $3,600
                  </text>
                  <text x={784} y={170}>
                    $3,580
                  </text>
                  <text x={784} y={266}>
                    $3,560
                  </text>
                  <text x={784} y={362}>
                    $3,545
                  </text>
                  <text x={784} y={450}>
                    $3,535
                  </text>
                </g>

                {S4_WHIPSAW_23_CANDLES.map((c, idx) => {
                  const thr = idx / S4_WHIPSAW_23_CANDLES.length;
                  const lp = interpolate(waveProg, [thr, thr + 0.055], [0, 1], {
                    easing: EXPO_OUT,
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (lp <= 0.01) return null;

                  const strokeCol =
                    idx === 0 ? "#3B82F6" : c.up ? "#2563EB" : "#EF4444";
                  const bodyCol =
                    idx === 0 ? "#3B82F6" : c.up ? "#2563EB" : "#EF4444";
                  const midY = c.bT + c.bH / 2;

                  return (
                    <React.Fragment key={idx}>
                      <g
                        transform={`translate(${c.x}, ${midY}) scale(1, ${lp}) translate(${-c.x}, ${-midY})`}
                      >
                        <line
                          x1={c.x}
                          y1={c.wT}
                          x2={c.x}
                          y2={c.wB}
                          stroke={strokeCol}
                          strokeWidth={3}
                          strokeLinecap="round"
                        />
                        <rect
                          x={c.x - 11}
                          y={c.bT}
                          width={22}
                          height={c.bH}
                          rx={c.bH <= 14 ? 2 : 3}
                          fill={bodyCol}
                        />
                      </g>
                      <rect
                        x={c.vx}
                        y={544 - c.vh * lp}
                        width={14}
                        height={c.vh * lp}
                        rx={2}
                        fill={c.up ? "#2563EB" : "#EF4444"}
                        opacity={0.65}
                      />
                    </React.Fragment>
                  );
                })}

                {/* Callout 1: KLIK BUY BERITA (non-overlapping top-left) */}
                {buyTagProg > 0.02 && (
                  <g
                    opacity={buyTagProg}
                    transform={`translate(0, ${(1 - buyTagProg) * 10})`}
                  >
                    <rect
                      x={20}
                      y={24}
                      width={174}
                      height={40}
                      rx={10}
                      fill="#1D55EB"
                    />
                    <text
                      x={107}
                      y={50}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={17}
                      fontWeight={900}
                    >
                      KLIK BUY BERITA
                    </text>
                    <line
                      x1={115}
                      y1={64}
                      x2={132}
                      y2={120}
                      stroke="#1D55EB"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  </g>
                )}

                {/* Callout 2: PATAH $3,590 (WHIPSAW) + glowing rejection dot */}
                {rejectTagProg > 0.02 && (
                  <g opacity={rejectTagProg}>
                    <g transform={`translate(196, 36) scale(${wickPulse})`}>
                      <circle r={14} fill="rgba(220,38,38,0.26)" />
                      <circle
                        r={6.5}
                        fill="#FFFFFF"
                        stroke="#DC2626"
                        strokeWidth={3}
                      />
                    </g>
                    <line
                      x1={208}
                      y1={36}
                      x2={256}
                      y2={36}
                      stroke="#DC2626"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                    <rect
                      x={256}
                      y={16}
                      width={292}
                      height={42}
                      rx={10}
                      fill="#DC2626"
                    />
                    <text
                      x={402}
                      y={43}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={18}
                      fontWeight={900}
                    >
                      PATAH $3,590 (WHIPSAW)
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Bottom Shimmer Pill */}
            <div
              style={{
                ...SHIMMER_PILL_STYLE,
                height: 90,
                opacity: bottomPillProg,
                transform: `translateY(${(1 - bottomPillProg) * 18}px) scale(${0.94 + 0.06 * bottomPillProg})`,
              }}
            >
              <span style={{ fontSize: 23, fontWeight: 900 }}>
                BUYER BERITA TERJEBAK DARI $3,590 → $3,535
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 5 (29000ms - 32000ms, Danger): ALIGNED MARGIN-CALL DRAWDOWN (-38.4%)
// ============================================================================
export const Scene5DrawdownAlert: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 29000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 after transition completes (~29467ms)
  const lossProg = msProgress(absMs, 29480, 31200, EXPO_OUT);
  const noSlProg = msProgress(absMs, 30240, 30880, EXPO_OUT);
  const marginBarProg = msProgress(absMs, 29520, 31250, FLUID_EASE);

  const layer1Prog = msProgress(absMs, 29460, 29920, EXPO_OUT);
  const layer2Prog = msProgress(absMs, 29680, 30160, EXPO_OUT);
  const layer3Prog = msProgress(absMs, 29940, 30420, EXPO_OUT);

  const lossPct = (38.4 * lossProg).toFixed(1);
  const l1Usd = Math.round(1500 * layer1Prog).toLocaleString("en-US");
  const l2Usd = Math.round(1650 * layer2Prog).toLocaleString("en-US");
  const l3Usd = Math.round(1190 * layer3Prog).toLocaleString("en-US");

  const layers = [
    {
      title: "LAYER 1 • BUY BERITA",
      sub: "Entry $3,585 • 0.30 Lot",
      val: `-$${l1Usd}`,
      ms: 29240,
    },
    {
      title: "LAYER 2 • TAMBAH BUY",
      sub: "Entry $3,568 • 0.50 Lot",
      val: `-$${l2Usd}`,
      ms: 29560,
    },
    {
      title: "LAYER 3 • HARAPAN BALIK",
      sub: "Entry $3,552 • 0.70 Lot",
      val: `-$${l3Usd}`,
      ms: 29940,
    },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_DANGER_BACKDROP} />
        <div style={AMBIENT_GRID} />

        <CameraRig
          drift={0}
          continuousPush={0.016}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 4, curve: "expoOut" },
            { ms: 1600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 2600, zoom: 1.032, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DANGER,
                padding: "30px 30px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              {/* Header: Loss -38.4% + SL: TIDAK ADA */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid rgba(252,165,165,0.22)",
                  paddingBottom: 18,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      letterSpacing: "0.1em",
                    }}
                  >
                    AKUN MANUAL • AVERAGING BUY
                  </div>
                  <div
                    style={{
                      fontSize: 48,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 2,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    Loss: <span style={{ color: "#EF4444" }}>-{lossPct}%</span>
                  </div>
                </div>
                <div
                  style={{
                    background: "#B91C1C",
                    border: "2px solid #FCA5A5",
                    color: "#FFFFFF",
                    padding: "12px 20px",
                    borderRadius: 14,
                    fontSize: 19,
                    fontWeight: 900,
                    opacity: 0.25 + 0.75 * noSlProg,
                    transform: `scale(${0.88 + 0.12 * noSlProg})`,
                  }}
                >
                  SL: TIDAK ADA
                </div>
              </div>

              {/* 3 Aligned Layer Cards */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {layers.map((item) => (
                  <VoSyncedReveal
                    key={item.title}
                    triggerMs={item.ms}
                    sceneStartMs={sceneStartMs}
                    direction="up"
                    distance={18}
                    floatAmplitude={0}
                    style={{ width: "100%" }}
                  >
                    <div
                      style={{
                        background: "rgba(127,29,29,0.44)",
                        border: "1.5px solid rgba(248,113,113,0.45)",
                        borderRadius: 18,
                        padding: "20px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 800,
                            color: "#FCA5A5",
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: 24,
                            fontWeight: 900,
                            color: "#FFFFFF",
                          }}
                        >
                          {item.sub}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 30,
                          fontWeight: 900,
                          color: "#EF4444",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {item.val}
                      </div>
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>

              {/* Margin Level Progress Bar */}
              <div
                style={{
                  background: "rgba(20,6,10,0.82)",
                  border: "1.5px solid rgba(252,165,165,0.34)",
                  borderRadius: 18,
                  padding: "18px 22px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 18,
                    fontWeight: 800,
                    marginBottom: 10,
                  }}
                >
                  <span style={{ color: "#FEE2E2" }}>
                    MARGIN LEVEL TERTEKAN
                  </span>
                  <span style={{ color: "#EF4444" }}>BAHAYA MARGIN CALL</span>
                </div>
                <div
                  style={{
                    height: 22,
                    background: "#2A0A0E",
                    borderRadius: 11,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${80 * marginBarProg}%`,
                      height: "100%",
                      background: "linear-gradient(90deg,#F87171,#DC2626)",
                    }}
                  />
                </div>
              </div>

              {/* Bottom Danger Shimmer Pill */}
              <VoSyncedReveal
                triggerMs={30240}
                sceneStartMs={sceneStartMs}
                direction="up"
                distance={18}
                floatAmplitude={0}
                style={{ width: "100%" }}
              >
                <div style={{ ...SHIMMER_PILL_DANGER_STYLE, height: 88 }}>
                  <span style={{ fontSize: 24, fontWeight: 900 }}>
                    TANPA BATAS RUGI = RAWAN MC
                  </span>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 6 (31533ms - 36833ms, Light + Floor): FROSTED 2.5D ANALYTICS WINDOW
// ============================================================================
export const Scene6FrostedAnalytics: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 31533 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 after transition completes (~32000ms)
  const curveProg = msProgress(absMs, 32050, 35300, EXPO_OUT);
  const badgeProg = msProgress(absMs, 32200, 33200, EXPO_OUT);
  const tiltBreath = Math.sin(frame / 26) * 1.1;

  // Smooth cubic Bezier path sampled into polyline for exact 0->1 draw
  const curvePts: readonly PolyPoint[] = [
    [28, 140],
    [120, 138],
    [220, 134],
    [320, 126],
    [420, 114],
    [520, 96],
    [620, 74],
    [700, 54],
    [780, 34],
  ];
  const curveD = buildPartialPolylinePath(curvePts, curveProg);
  const curveHead = interpolatePolyline(curvePts, curveProg);

  const rows = [
    {
      label: "1. Chart + Sentimen Pasar Live",
      tag: "REAL-TIME",
      ms: 32720,
    },
    {
      label: "2. Eksekusi BUY & SELL Dua Arah",
      tag: "ADAPTIF",
      ms: 33580,
    },
    {
      label: "3. Bebas Panik & Balas Dendam",
      tag: "ZERO EMOSI",
      ms: 34620,
    },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="left"
      floatAmplitude={3}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_LIGHT_BACKDROP} />
        <div style={V3_SUN_FLARE} />
        <div style={V3_FLOOR_HORIZON} />

        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.026, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_COBALT_LIGHT,
                padding: "34px 32px",
                transform: `perspective(1150px) rotateY(${-8 + tiltBreath}deg) rotateX(2deg)`,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {/* Window Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#1E40AF",
                      letterSpacing: "0.1em",
                    }}
                  >
                    SISTEM ANALISA XAU/USD
                  </div>
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 900,
                      color: "#0B1A42",
                    }}
                  >
                    Euforia Berita vs EA Scalvex
                  </div>
                </div>
                <div
                  style={{
                    background: "#1D55EB",
                    color: "#FFFFFF",
                    padding: "10px 20px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 900,
                    opacity: 0.35 + 0.65 * badgeProg,
                    transform: `scale(${0.92 + 0.08 * badgeProg})`,
                  }}
                >
                  DATA LIVE
                </div>
              </div>

              {/* Smooth Glowing White Telemetry Curve (Ref 2.mp4 00:14) */}
              <div
                style={{
                  background: "rgba(255,255,255,0.36)",
                  border: "1.5px solid rgba(255,255,255,0.75)",
                  borderRadius: 20,
                  padding: "16px 20px",
                }}
              >
                <svg
                  viewBox="0 0 820 180"
                  width="100%"
                  style={{ display: "block", overflow: "visible" }}
                >
                  <line
                    x1={20}
                    y1={145}
                    x2={800}
                    y2={145}
                    stroke="rgba(255,255,255,0.65)"
                    strokeWidth={2}
                  />
                  {curveD && (
                    <path
                      d={curveD}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {curveProg > 0.02 && (
                    <circle
                      cx={curveHead.x}
                      cy={curveHead.y}
                      r={11}
                      fill="#1E40AF"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                  )}
                  <text
                    x={615}
                    y={96}
                    fill="#0B1A42"
                    fontSize={22}
                    fontWeight={900}
                    opacity={msProgress(absMs, 33600, 34600, EXPO_OUT)}
                  >
                    ADAPTIF 2 ARAH
                  </text>
                </svg>
              </div>

              {/* Clean 3-Row Matrix */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {rows.map((row) => (
                  <VoSyncedReveal
                    key={row.label}
                    triggerMs={row.ms}
                    sceneStartMs={sceneStartMs}
                    direction="up"
                    distance={20}
                    floatAmplitude={0}
                    style={{ width: "100%" }}
                  >
                    <div
                      style={{
                        background: "rgba(255,255,255,0.92)",
                        borderRadius: 16,
                        padding: "20px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 23,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        {row.label}
                      </span>
                      <span
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#1D55EB",
                        }}
                      >
                        {row.tag}
                      </span>
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 7 (36367ms - 53033ms, Light + Floor): ONLY SCALVEX ORB + 3.0s CONSOLE
// ============================================================================
export const Scene7OrbConsoleLight: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36367 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const xauBadgeProg = msProgress(absMs, 38040, 39200, EXPO_OUT);
  const sentimentProg = msProgress(absMs, 39560, 41700, FLUID_EASE);
  const timerProg = msProgress(absMs, 42800, 46320, EXPO_OUT);

  const lookShiftX = interpolate(
    absMs,
    [38040, 39560, 42800, 45940],
    [0, 3, -2, 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const lookShiftY = interpolate(absMs, [42220, 43600, 46680], [0, 4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sheen1 = interpolate(absMs, [49000, 50600], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheen2 = interpolate(absMs, [50200, 52200], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const execTiles = [
    { code: "BUY", sub: "Naik", ms: 42800 },
    { code: "SELL", sub: "Turun", ms: 43600 },
    { code: "SL", sub: "Batas Rugi", ms: 44260 },
    { code: "TP", sub: "Profit", ms: 45040 },
  ];

  const secsDisplay = (3.0 * timerProg).toFixed(1);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="up"
      floatAmplitude={3}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_LIGHT_BACKDROP} />
        <div style={V3_SUN_FLARE} />
        <div style={V3_FLOOR_HORIZON} />

        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 6200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 9600, zoom: 1.032, y: -3, curve: "expoOut" },
            { ms: 14500, zoom: 1.01, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* ONLY ScalvexOrb in the entire episode */}
            <div
              style={{
                marginBottom: -28,
                zIndex: 2,
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
              }}
            >
              <ScalvexOrb
                size={235}
                expression="confident"
                withCard={true}
                lookOffsetX={lookShiftX}
                lookOffsetY={lookShiftY}
              />
            </div>

            {/* Cobalt-Light Execution Console */}
            <div
              style={{
                ...GLASS_COBALT_LIGHT,
                padding: "26px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                position: "relative",
                zIndex: 6,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#1E40AF",
                      letterSpacing: "0.08em",
                      opacity: 0.4 + 0.6 * xauBadgeProg,
                    }}
                  >
                    EKSEKUSI OTOMATIS • XAU/USD
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#0B1A42",
                    }}
                  >
                    Analisa Data → Eksekusi
                  </div>
                </div>
                <div
                  style={{
                    background: "linear-gradient(135deg,#2563EB,#1E40AF)",
                    color: "#FFFFFF",
                    borderRadius: 16,
                    padding: "10px 22px",
                    fontSize: 30,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                    boxShadow: "0 12px 26px rgba(30,64,175,0.28)",
                  }}
                >
                  {secsDisplay}s
                </div>
              </div>

              {/* Sentiment & Speed Telemetry Bar */}
              <div
                style={{
                  height: 10,
                  background: "rgba(30,64,175,0.14)",
                  borderRadius: 99,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(sentimentProg * 0.45 + timerProg * 0.55) * 100}%`,
                    height: "100%",
                    background:
                      "linear-gradient(90deg, #60A5FA 0%, #2563EB 55%, #1E40AF 100%)",
                    borderRadius: 99,
                  }}
                />
              </div>

              {/* BUY / SELL / SL / TP Tiles */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4,1fr)",
                  gap: 12,
                }}
              >
                {execTiles.map((tile) => {
                  const p = msProgress(absMs, tile.ms, tile.ms + 360, EXPO_OUT);
                  const active = p > 0.35;
                  return (
                    <div
                      key={tile.code}
                      style={{
                        background: active
                          ? "rgba(255,255,255,0.96)"
                          : "rgba(255,255,255,0.52)",
                        border: active
                          ? "2px solid #2563EB"
                          : "1.5px solid rgba(255,255,255,0.7)",
                        borderRadius: 18,
                        padding: "18px 8px",
                        textAlign: "center",
                        opacity: 0.35 + 0.65 * p,
                        transform: `scale(${0.9 + 0.1 * p})`,
                        boxShadow: active
                          ? "0 12px 24px rgba(37,99,235,0.18)"
                          : "none",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 27,
                          fontWeight: 900,
                          color: "#1E40AF",
                        }}
                      >
                        {tile.code}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: "#2563EB",
                        }}
                      >
                        {tile.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pill 1: Sistem Anti-MC (48960ms) */}
            <VoSyncedReveal
              triggerMs={48960}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={22}
              style={{ width: "100%", zIndex: 5 }}
            >
              <div style={{ ...SHIMMER_PILL_STYLE, height: 92 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen1}%`,
                    width: "34%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 27, fontWeight: 900 }}>
                  Sistem Anti-MC &amp; Teruji Backtest
                </span>
              </div>
            </VoSyncedReveal>

            {/* Pill 2: Rp 0 Biaya Member & Bagi Hasil (49740ms) */}
            <VoSyncedReveal
              triggerMs={49740}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={22}
              style={{ width: "100%", zIndex: 5 }}
            >
              <div style={{ ...SHIMMER_PILL_STYLE, height: 92 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen2}%`,
                    width: "34%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent)",
                    transform: "skewX(-22deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 27, fontWeight: 900 }}>
                  Rp 0 Biaya Member &amp; Bagi Hasil
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (52567ms - 56867ms, Dark): ELECTRIC SAPPHIRE EMBLEM CTA
// ============================================================================
export const Scene8SapphireEmblemCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 52567 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const badgeProg = msProgress(absMs, 52620, 53300, EXPO_OUT);
  const titleProg = msProgress(absMs, 52860, 53620, EXPO_OUT);
  const subProg = msProgress(absMs, 53620, 54350, EXPO_OUT);

  const p1 = msProgress(absMs, 53900, 54450, EXPO_OUT);
  const p2 = msProgress(absMs, 54250, 54800, EXPO_OUT);
  const p3 = msProgress(absMs, 54600, 55160, EXPO_OUT);
  const urlProg = msProgress(absMs, 55000, 55680, EXPO_OUT);

  const sheenLeft = interpolate(absMs, [54800, 56400], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const pillars = [
    { val: "3 DETIK", sub: "Eksekusi AI", color: "#FFFFFF", p: p1 },
    { val: "24 / 7", sub: "Adaptif 2 Arah", color: "#60A5FA", p: p2 },
    { val: "RP 0", sub: "Member & Bagi Hasil", color: "#FFFFFF", p: p3 },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={V3_DARK_BACKDROP} />
        <div
          style={{
            ...V3_COBALT_HALO,
            top: 140,
            height: 960,
            width: 1080,
          }}
        />
        <div style={AMBIENT_GRID} />

        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 28, textAlign: "center" }}>
            <div
              style={{
                background: "rgba(59,130,246,0.28)",
                border: "1.5px solid #93C5FD",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "12px 30px",
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.14em",
                opacity: badgeProg,
                transform: `scale(${0.9 + 0.1 * badgeProg})`,
              }}
            >
              ROBOT TRADING GOLD XAU/USD
            </div>

            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
                opacity: titleProg,
                transform: `translateY(${(1 - titleProg) * 20}px) scale(${0.92 + 0.08 * titleProg})`,
              }}
            >
              EA SCALVEX
            </div>

            <div
              style={{
                fontSize: 34,
                fontWeight: 700,
                color: "#BFDBFE",
                opacity: subProg,
                transform: `translateY(${(1 - subProg) * 16}px)`,
              }}
            >
              Robot Trading Canggih Anti-MC
            </div>

            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 16,
                marginTop: 8,
              }}
            >
              {pillars.map((pil) => (
                <div
                  key={pil.val}
                  style={{
                    ...GLASS_DARK,
                    padding: "26px 14px",
                    borderRadius: 22,
                    opacity: pil.p,
                    transform: `translateY(${(1 - pil.p) * 20}px) scale(${0.92 + 0.08 * pil.p})`,
                  }}
                >
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 900,
                      color: pil.color,
                    }}
                  >
                    {pil.val}
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#93C5FD",
                      marginTop: 4,
                    }}
                  >
                    {pil.sub}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                ...SHIMMER_PILL_STYLE,
                height: 114,
                marginTop: 8,
                opacity: urlProg,
                transform: `translateY(${(1 - urlProg) * 22}px) scale(${0.93 + 0.07 * urlProg})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: `${sheenLeft}%`,
                  width: "34%",
                  height: "100%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), transparent)",
                  transform: "skewX(-22deg)",
                  pointerEvents: "none",
                }}
              />
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  letterSpacing: "0.06em",
                }}
              >
                www.ea925.com
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
