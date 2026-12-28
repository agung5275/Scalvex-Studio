import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";
import { CameraRig } from "./CameraRig";
import { SceneMotionWrapper, VoSyncedReveal } from "./MotionPrimitives";
import {
  OhlcCandle,
  ScalvexOrb,
  ScalvexShimmerPill,
} from "./ScalvexPrimitives";

const FULL_CANVAS: React.CSSProperties = {
  width: 1080,
  height: 1920,
  position: "relative",
};

const STAGE_WRAP: React.CSSProperties = {
  position: "absolute",
  top: 410,
  left: 64,
  width: 952,
  height: 1280,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 18,
};

const FLOOR_HORIZON: React.CSSProperties = {
  position: "absolute",
  top: "66%",
  left: 0,
  right: 0,
  bottom: 0,
  background:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.26) 0%, rgba(15, 58, 194, 0.32) 100%)",
  borderTop: "1.5px solid rgba(255, 255, 255, 0.68)",
  zIndex: 1,
};

const AMBIENT_GRID: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(96, 165, 250, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(96, 165, 250, 0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  zIndex: 1,
  pointerEvents: "none",
};

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(16, 46, 126, 0.82) 0%, rgba(7, 19, 54, 0.95) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.36)",
  borderTop: "2px solid rgba(219, 234, 254, 0.62)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.72)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.90) 0%, rgba(20, 6, 9, 0.97) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.48)",
  borderTop: "2px solid rgba(254, 202, 202, 0.44)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(0, 0, 0, 0.76)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(226, 238, 255, 0.92) 100%)",
  border: "1.5px solid rgba(255, 255, 255, 0.98)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(15, 58, 194, 0.24)",
};

const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const FLUID_EASE = Easing.bezier(...STYLE_THEME.easings.appleFluid);
const SNAPPY_SPRING = { damping: 16, stiffness: 155, mass: 0.9 };

function msProgress(
  absMs: number,
  startMs: number,
  endMs: number,
  easing = EXPO_OUT
): number {
  return interpolate(absMs, [startMs, endMs], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

function samplePolyline(
  pts: Array<[number, number]>,
  t: number
): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const [x1, y1] = pts[idx];
  const [x2, y2] = pts[idx + 1];
  return {
    x: x1 + (x2 - x1) * frac,
    y: y1 + (y2 - y1) * frac,
  };
}

// ============================================================================
// SCENE 1 (0ms - 8840ms): NEWS ALERT + SPARKLINE (Light + Floor Horizon)
// ============================================================================
const S1_SPARK_POINTS: Array<[number, number]> = [
  [24, 68],
  [96, 76],
  [168, 56], // slight bounce up in Blue before selloff
  [238, 102],
  [310, 114],
  [382, 152],
  [454, 134], // realistic intraday pullback
  [526, 218],
  [598, 254],
  [670, 296],
  [714, 286], // micro-consolidation before final push
  [758, 296],
];

export const Scene1MarketAlert: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled intraday drop phases starting strictly from 0:
  // Phase 1 (300-2200ms "Senin 28 Desember"): initial uptick/consolidation 0 -> 0.18
  // Phase 2 (2500-5050ms "Harga emas dunia langsung turun sekitar 1%"): dip with pullback 0.18 -> 0.72
  // Phase 3 (5150-6700ms "ke kisaran $3600"): final thrust to $3,604 0.72 -> 1.00
  const pInit = msProgress(absMs, 300, 2200, EXPO_OUT);
  const pDip = msProgress(absMs, 2500, 5050, FLUID_EASE);
  const pFloor = msProgress(absMs, 5150, 6700, EXPO_OUT);
  const sparkProg = pInit * 0.18 + pDip * 0.54 + pFloor * 0.28;

  // Coupled price & loss readouts (clean reading hold after 6700ms)
  const dropRatio = pDip * 0.75 + pFloor * 0.25;
  const currentPrice = Math.round(3642 - 38 * dropRatio);
  const pctBadgeProg = msProgress(absMs, 4140, 4700, EXPO_OUT); // pops on "1%" (4140ms)
  const pctStr = (1.0 * dropRatio).toFixed(1);
  const dollarDrop = (38.0 * dropRatio).toFixed(2);

  const head = samplePolyline(S1_SPARK_POINTS, sparkProg);
  const livePulse = 1 + Math.sin(frame / 4) * 0.14;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      immediateStart={true}
    >
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7260, zoom: 1.015, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Top Market Ticker Strip */}
            <div
              style={{
                width: "100%",
                background: "#0B1A42",
                borderRadius: 22,
                padding: "18px 28px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxShadow: "0 18px 40px rgba(15, 58, 194, 0.22)",
                transform: `translateY(${(1 - entrySpring) * 18}px)`,
                opacity: Math.max(0.2, entrySpring),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    background: "#EF4444",
                    boxShadow: "0 0 12px #EF4444",
                    transform: `scale(${livePulse})`,
                  }}
                />
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    letterSpacing: "0.04em",
                  }}
                >
                  28 DES 2026 • SENIN
                </span>
              </div>
              <span
                style={{
                  background: "rgba(59, 130, 246, 0.22)",
                  border: "1px solid rgba(147, 197, 253, 0.45)",
                  color: "#BFDBFE",
                  padding: "6px 16px",
                  borderRadius: 10,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                XAU/USD SPOT
              </span>
            </div>

            {/* Giant Price Readout + Intraday Sparkline */}
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "30px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#1E6BFF",
                      letterSpacing: "0.05em",
                    }}
                  >
                    PERGERAKAN HARIAN EMAS
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 14,
                      marginTop: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 38,
                        fontWeight: 700,
                        color: "#64748B",
                        textDecoration: "line-through",
                      }}
                    >
                      $3,642
                    </span>
                    <span
                      style={{
                        fontSize: 34,
                        fontWeight: 800,
                        color: "#1E6BFF",
                      }}
                    >
                      →
                    </span>
                    <span
                      style={{
                        fontSize: 66,
                        fontWeight: 900,
                        color: "#0B1A42",
                        letterSpacing: "-0.03em",
                        lineHeight: 1,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      ${currentPrice.toLocaleString("en-US")}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "12px 22px",
                    borderRadius: 18,
                    textAlign: "right",
                    boxShadow: "0 12px 28px rgba(220, 38, 38, 0.28)",
                    transform: `scale(${0.8 + 0.2 * pctBadgeProg})`,
                    opacity: pctBadgeProg,
                  }}
                >
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -{pctStr}%
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#FECACA",
                      marginTop: 3,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -${dollarDrop} / OZ
                  </div>
                </div>
              </div>

              {/* Intraday Dipping Sparkline (Blue up -> Red down, full width up to Y-axis ticks) */}
              <svg
                width={880}
                height={360}
                viewBox="0 0 880 360"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="s23SparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(239, 68, 68, 0.34)" />
                    <stop offset="100%" stopColor="rgba(239, 68, 68, 0.02)" />
                  </linearGradient>
                  <linearGradient id="s23BlueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(59, 130, 246, 0.26)" />
                    <stop offset="100%" stopColor="rgba(59, 130, 246, 0.02)" />
                  </linearGradient>
                  <clipPath id="s23SparkClip">
                    <rect x={0} y={0} width={head.x + 2} height={360} />
                  </clipPath>
                </defs>

                <line
                  x1={16}
                  y1={48}
                  x2={774}
                  y2={48}
                  stroke="rgba(15, 58, 194, 0.12)"
                  strokeWidth={1.5}
                />
                <text x={788} y={54} fill="#475569" fontSize={17} fontWeight={700}>
                  $3,645
                </text>
                <line
                  x1={16}
                  y1={142}
                  x2={774}
                  y2={142}
                  stroke="rgba(15, 58, 194, 0.12)"
                  strokeWidth={1.5}
                />
                <text x={788} y={148} fill="#475569" fontSize={17} fontWeight={700}>
                  $3,630
                </text>
                <line
                  x1={16}
                  y1={236}
                  x2={774}
                  y2={236}
                  stroke="rgba(15, 58, 194, 0.12)"
                  strokeWidth={1.5}
                />
                <text x={788} y={242} fill="#475569" fontSize={17} fontWeight={700}>
                  $3,615
                </text>
                <line
                  x1={16}
                  y1={326}
                  x2={774}
                  y2={326}
                  stroke="rgba(220, 38, 38, 0.28)"
                  strokeWidth={1.5}
                  strokeDasharray="6 5"
                />
                <text x={788} y={336} fill="#DC2626" fontSize={17} fontWeight={800}>
                  $3,600
                </text>

                {/* Early Blue Consolidation Segment */}
                <g clipPath="url(#s23SparkClip)">
                  <path
                    d="M 24 68 L 96 76 L 168 56 L 168 344 L 24 344 Z"
                    fill="url(#s23BlueFill)"
                  />
                  <path
                    d="M 24 68 L 96 76 L 168 56"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Main Red Selloff with Realistic Pullbacks */}
                  <path
                    d="M 168 56 L 238 102 L 310 114 L 382 152 L 454 134 L 526 218 L 598 254 L 670 296 L 714 286 L 758 296 L 758 344 L 168 344 Z"
                    fill="url(#s23SparkFill)"
                  />
                  <path
                    d="M 168 56 L 238 102 L 310 114 L 382 152 L 454 134 L 526 218 L 598 254 L 670 296 L 714 286 L 758 296"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {sparkProg > 0.02 && (
                  <circle
                    cx={24}
                    cy={68}
                    r={8}
                    fill="#3B82F6"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                )}

                {sparkProg > 0.02 && (
                  <g transform={`translate(${head.x}, ${head.y})`}>
                    <circle
                      r={16 * livePulse}
                      fill={
                        head.x <= 168
                          ? "rgba(59, 130, 246, 0.25)"
                          : "rgba(239, 68, 68, 0.28)"
                      }
                    />
                    <circle
                      r={10}
                      fill={head.x <= 168 ? "#3B82F6" : "#EF4444"}
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                  </g>
                )}

                {pFloor > 0.78 && (
                  <g opacity={interpolate(pFloor, [0.78, 1], [0, 1])}>
                    <rect
                      x={780}
                      y={274}
                      width={90}
                      height={30}
                      rx={7}
                      fill="#DC2626"
                    />
                    <text
                      x={825}
                      y={295}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      $3,604
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Warning Chip synced to "awal pekan terakhir tahun ini" (7260ms) */}
            <VoSyncedReveal
              triggerMs={7260}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background:
                    "linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)",
                  border: "2px solid #EF4444",
                  borderRadius: 22,
                  padding: "20px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 18px 36px rgba(15, 58, 194, 0.18)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      background: "#DC2626",
                      color: "#FFFFFF",
                      fontSize: 18,
                      fontWeight: 900,
                      padding: "6px 14px",
                      borderRadius: 10,
                    }}
                  >
                    ALERT
                  </div>
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#7F1D1D",
                    }}
                  >
                    LIKUIDITAS TIPIS PASCA NATAL
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#991B1B",
                  }}
                >
                  PEKAN AKHIR TAHUN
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
// SCENE 2 (8840ms - 16040ms): 20-CANDLE SELLOFF + LONDON CLOSED (Dark)
// ============================================================================
const S2_CANDLES: OhlcCandle[] = [
  { open: 3640.0, high: 3643.5, low: 3638.5, close: 3642.5 },
  { open: 3642.5, high: 3643.2, low: 3635.5, close: 3636.8 },
  { open: 3636.8, high: 3638.2, low: 3633.2, close: 3637.5 },
  { open: 3637.5, high: 3638.0, low: 3631.0, close: 3632.0 },
  { open: 3632.0, high: 3632.6, low: 3627.8, close: 3628.6 },
  { open: 3628.6, high: 3631.0, low: 3626.8, close: 3630.2 },
  { open: 3630.2, high: 3630.8, low: 3623.0, close: 3624.2 },
  { open: 3624.2, high: 3624.8, low: 3620.4, close: 3621.2 },
  { open: 3621.2, high: 3623.0, low: 3619.2, close: 3622.2 },
  { open: 3622.2, high: 3622.6, low: 3617.6, close: 3618.4 },
  // Breakdown Candle #10 through 3,618 support on "tertekan cepat" (12960ms)
  { open: 3618.4, high: 3619.0, low: 3609.2, close: 3610.5, isSpike: true },
  { open: 3610.5, high: 3613.8, low: 3609.5, close: 3612.8 },
  { open: 3612.8, high: 3613.4, low: 3606.8, close: 3607.6 },
  { open: 3607.6, high: 3608.2, low: 3604.6, close: 3605.4 },
  { open: 3605.4, high: 3607.8, low: 3604.8, close: 3607.0 },
  { open: 3607.0, high: 3607.5, low: 3603.4, close: 3604.2 },
  { open: 3604.2, high: 3604.8, low: 3602.0, close: 3602.8 },
  { open: 3602.8, high: 3605.2, low: 3602.2, close: 3604.6 },
  { open: 3604.6, high: 3605.0, low: 3602.4, close: 3603.2 },
  { open: 3603.2, high: 3604.5, low: 3601.8, close: 3604.2 },
];

const S2_VOL_HEIGHTS = [
  28, 32, 18, 26, 14, 16, 24, 18, 12, 16, 68, 22, 40, 20, 14, 32, 16, 14, 22, 18,
];

export const Scene2SelloffOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 8833 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Strictly from 0 after entrance (~9300ms):
  // Phase 1 (9300-12400ms "di tengah likuiditas tipis setelah Libur Natal"): candles 0..9 above 3,618
  // Phase 2 (12960-14100ms "tertekan cepat"): breakdown candle #10 through 3,618
  // Phase 3 (14100-15600ms "dan menjebak banyak posisi BUY manual?"): candles 11..19 to 3,604.2
  const pPre = msProgress(absMs, 9300, 12400, EXPO_OUT);
  const pBreak = msProgress(absMs, 12960, 14100, FLUID_EASE);
  const pFollow = msProgress(absMs, 14100, 15600, EXPO_OUT);
  const chartProg = pPre * 0.48 + pBreak * 0.24 + pFollow * 0.28;

  const breakTagProg = msProgress(absMs, 12960, 13480, EXPO_OUT);

  const plotLeft = 16;
  const plotRight = 778;
  const plotW = plotRight - plotLeft;
  const stepX = plotW / S2_CANDLES.length;
  const bodyW = Math.min(22, stepX * 0.58);

  const minP = 3600;
  const maxP = 3646;
  const toY = (p: number) => 410 - ((p - minP) / (maxP - minP)) * 360;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 8, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6600, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 26,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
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
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#93C5FD" }}>
                    XAU/USD • M15 LIQUIDITY DROP
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#FFFFFF" }}>
                    BREAKDOWN SUPPORT 3,618
                  </div>
                </div>
                <span
                  style={{
                    background: "rgba(239, 68, 68, 0.22)",
                    border: "1.5px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 800,
                  }}
                >
                  3,642 → 3,604
                </span>
              </div>

              <svg
                width={880}
                height={580}
                viewBox="0 0 880 580"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Price Y-Axis Gridlines */}
                {[
                  { p: 3645, label: "3,645", color: "#93C5FD", dash: false },
                  { p: 3632, label: "3,632", color: "#93C5FD", dash: false },
                  { p: 3618, label: "3,618", color: "#60A5FA", dash: true },
                  { p: 3604, label: "3,604", color: "#FCA5A5", dash: false },
                ].map((g) => {
                  const gy = toY(g.p);
                  return (
                    <React.Fragment key={g.label}>
                      <line
                        x1={plotLeft}
                        y1={gy}
                        x2={plotRight}
                        y2={gy}
                        stroke={
                          g.dash ? "#60A5FA" : "rgba(147, 197, 253, 0.14)"
                        }
                        strokeWidth={g.dash ? 2 : 1.2}
                        strokeDasharray={g.dash ? "7 5" : undefined}
                      />
                      <text
                        x={plotRight + 12}
                        y={gy + 6}
                        fill={g.color}
                        fontSize={17}
                        fontWeight={g.dash ? 800 : 700}
                      >
                        {g.label}
                      </text>
                    </React.Fragment>
                  );
                })}

                {/* Support Zone Band */}
                <rect
                  x={plotLeft}
                  y={toY(3618) - 11}
                  width={plotW}
                  height={22}
                  fill="rgba(96, 165, 250, 0.14)"
                />

                {/* 20 OHLC Candles + Coupled Dim Volume Bars */}
                {S2_CANDLES.map((c, idx) => {
                  const threshold = idx / S2_CANDLES.length;
                  const localP = interpolate(
                    chartProg,
                    [threshold, threshold + 0.075],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  if (localP <= 0.01) return null;

                  const cx = plotLeft + idx * stepX + stepX / 2;
                  const bullish = c.close >= c.open;
                  const color = bullish ? "#3B82F6" : "#EF4444";
                  const bTop = toY(Math.max(c.open, c.close));
                  const bBot = toY(Math.min(c.open, c.close));
                  const bH = Math.max(7, bBot - bTop);
                  const wTop = toY(c.high);
                  const wBot = toY(c.low);
                  const midY = (bTop + bBot) / 2;

                  const volH = S2_VOL_HEIGHTS[idx] * localP;
                  const volFill =
                    idx === 10
                      ? "rgba(239, 68, 68, 0.56)"
                      : idx === 12
                        ? "rgba(239, 68, 68, 0.42)"
                        : bullish
                          ? "rgba(59, 130, 246, 0.26)"
                          : "rgba(239, 68, 68, 0.28)";

                  return (
                    <React.Fragment key={idx}>
                      <g
                        transform={`translate(${cx}, ${midY}) scale(1, ${localP}) translate(${-cx}, ${-midY})`}
                      >
                        <line
                          x1={cx}
                          y1={wTop}
                          x2={cx}
                          y2={wBot}
                          stroke={bullish ? "#60A5FA" : "#EF4444"}
                          strokeWidth={2.8}
                          strokeLinecap="round"
                        />
                        <rect
                          x={cx - bodyW / 2}
                          y={bTop}
                          width={bodyW}
                          height={bH}
                          rx={3}
                          fill={color}
                        />
                      </g>
                      <rect
                        x={cx - 10}
                        y={560 - volH}
                        width={20}
                        height={volH}
                        rx={3}
                        fill={volFill}
                      />
                    </React.Fragment>
                  );
                })}

                {/* Breakdown Arrow + Pill synced to "tertekan cepat" (12960ms) */}
                {breakTagProg > 0.02 && (
                  <g
                    opacity={breakTagProg}
                    transform={`translate(0, ${(1 - breakTagProg) * -18})`}
                  >
                    <path
                      d="M 424 156 L 424 242 M 412 230 L 424 244 L 436 230"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x={334}
                      y={114}
                      width={196}
                      height={32}
                      rx={8}
                      fill="#DC2626"
                    />
                    <text
                      x={432}
                      y={136}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      TEMBUS 3,618 ↓
                    </text>
                  </g>
                )}

                {/* Current Price Tag */}
                {pFollow > 0.8 && (
                  <g opacity={interpolate(pFollow, [0.8, 1], [0, 1])}>
                    <rect
                      x={plotRight + 2}
                      y={toY(3604.2) - 14}
                      width={92}
                      height={28}
                      rx={6}
                      fill="#EF4444"
                    />
                    <text
                      x={plotRight + 48}
                      y={toY(3604.2) + 5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      3,604.2
                    </text>
                  </g>
                )}

                {/* Volume Divider & Dim Volume Strip */}
                <line
                  x1={plotLeft}
                  y1={450}
                  x2={plotRight}
                  y2={450}
                  stroke="rgba(147, 197, 253, 0.22)"
                  strokeWidth={1.5}
                />
                <text
                  x={24}
                  y={474}
                  fill="#64748B"
                  fontSize={14}
                  fontWeight={800}
                  letterSpacing="0.06em"
                >
                  LON: LONDON CLOSED • VOLUME TIPIS
                </text>
                <text
                  x={plotRight + 12}
                  y={544}
                  fill="#64748B"
                  fontSize={14}
                  fontWeight={700}
                >
                  VOL LOW
                </text>
              </svg>
            </div>

            <VoSyncedReveal
              triggerMs={13820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#93C5FD" }}>
                  BURSA LONDON TUTUP
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#FCA5A5" }}>
                  HARGA MUDAH TERDORONG TURUN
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
// SCENE 3 (16040ms - 21600ms): BUY ORDER TICKET NO-SL -$1,400 (Danger)
// ============================================================================
export const Scene3NoStopLossTicket: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 16033 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled progress strictly from 0 after entrance (~16500ms):
  // Phase 1 (16500-19400ms "bakal bergerak pelan"): slow drift 0 -> 0.25
  // Phase 2 (19580-21200ms "dan aman ditahan tanpa batas risiko"): surge 0.25 -> 1.00 (with reading hold 21200-21600ms)
  const pSlow = msProgress(absMs, 16500, 19400, FLUID_EASE);
  const pFast = msProgress(absMs, 19580, 21200, EXPO_OUT);
  const riskProg = pSlow * 0.25 + pFast * 0.75;

  const lossAmount = Math.round(1400 * riskProg);
  const marginPct = Math.round(76 * riskProg);

  // Stop Loss missing pulse triggers right on "tanpa batas risiko" (20460ms)
  const slPulseGate = msProgress(absMs, 20460, 20760, EXPO_OUT);
  const slPulseWave =
    slPulseGate > 0 ? 0.5 + 0.5 * Math.sin(((absMs - 20460) / 140) * Math.PI) : 0;
  const slScale = 1 + slPulseGate * slPulseWave * 0.028;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4400, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                ...GLASS_DANGER,
                padding: 32,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1.5px solid rgba(239, 68, 68, 0.28)",
                  paddingBottom: 18,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      letterSpacing: "0.06em",
                    }}
                  >
                    EXECUTION TICKET • MANUAL
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 2,
                    }}
                  >
                    NEW ORDER BUY @ 3,632
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(59, 130, 246, 0.24)",
                    border: "1.5px solid #3B82F6",
                    color: "#DBEAFE",
                    padding: "10px 20px",
                    borderRadius: 14,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  1.00 LOT
                </div>
              </div>

              {/* Stop Loss Missing Alert Field (pulses at 20460ms) */}
              <div
                style={{
                  background: `rgba(220, 38, 38, ${0.18 + slPulseGate * slPulseWave * 0.16})`,
                  border: "2px dashed #EF4444",
                  borderRadius: 20,
                  padding: "22px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${slScale})`,
                  boxShadow:
                    slPulseGate > 0
                      ? `0 0 ${Math.round(28 * slPulseWave)}px rgba(239, 68, 68, 0.55)`
                      : "none",
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#FECACA" }}>
                    PENGAMAN STOP LOSS
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 2,
                    }}
                  >
                    STOP LOSS: [TIDAK ADA]
                  </div>
                </div>
                <div
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "10px 18px",
                    borderRadius: 12,
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  UNPROTECTED
                </div>
              </div>

              {/* Floating Loss Readout */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "rgba(0, 0, 0, 0.42)",
                  border: "1.5px solid rgba(239, 68, 68, 0.38)",
                  borderRadius: 22,
                  padding: "26px 28px",
                }}
              >
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#FCA5A5" }}>
                    FLOATING P/L SAAT INI
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#94A3B8",
                      marginTop: 4,
                    }}
                  >
                    Harga turun ke 3,618 → 3,604
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 60,
                    fontWeight: 900,
                    color: "#EF4444",
                    letterSpacing: "-0.02em",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -${lossAmount.toLocaleString("en-US")}
                </div>
              </div>

              {/* Margin Danger Bar (0% -> 76%) */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 19, fontWeight: 800, color: "#FECACA" }}>
                    TEKANAN MARGIN TERPAKAI
                  </span>
                  <span
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: "#EF4444",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {marginPct}% BAHAYA
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 34,
                    background: "rgba(255, 255, 255, 0.08)",
                    borderRadius: 99,
                    padding: 4,
                    border: "1px solid rgba(239, 68, 68, 0.4)",
                  }}
                >
                  <div
                    style={{
                      width: `${marginPct}%`,
                      height: "100%",
                      borderRadius: 99,
                      background:
                        "linear-gradient(90deg, #F59E0B 0%, #EF4444 65%, #B91C1C 100%)",
                      boxShadow: "0 0 22px rgba(239, 68, 68, 0.65)",
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#94A3B8",
                  }}
                >
                  <span>AMAN 20%</span>
                  <span style={{ color: "#FCA5A5" }}>ZONA MARGIN CALL 80%+</span>
                </div>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (21600ms - 30240ms): DEPTH VOID SPLIT (Dark)
// ============================================================================
export const Scene4DepthVoidSplit: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Order book depth fills strictly from 0 on "saat volume sepi" (22480ms -> 23600ms)
  const depthProg = msProgress(absMs, 22480, 23600, EXPO_OUT);
  // Sell wave sweeps bid liquidity on "satu gelombang jual" (26840ms -> 28600ms)
  const sweepProg = msProgress(absMs, 26840, 28600, FLUID_EASE);
  const depthPct = Math.round(31 * depthProg);

  // USD + FOMC gauge sweeps strictly from 0 on "dolar AS menguat jelang rilis notulen FOMC" (23560ms -> 25800ms)
  const gaugeProg = msProgress(absMs, 23560, 25800, EXPO_OUT);
  const arcTotal = 440; // half-circle r=140 -> pi*140 ≈ 440
  const needleDeg = interpolate(gaugeProg, [0, 1], [-180, -35]);
  const needleRad = (needleDeg * Math.PI) / 180;
  const nx = 180 + Math.cos(needleRad) * 108;
  const ny = 165 + Math.sin(needleRad) * 108;

  const bidBar1 = (24 - 10 * sweepProg) * depthProg;
  const bidBar2 = (14 - 7 * sweepProg) * depthProg;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6200, zoom: 1.018, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1.08fr 0.92fr",
                gap: 18,
                alignItems: "stretch",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              {/* Left: Order Book Sepi (31% Depth) */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#60A5FA" }}>
                    ORDER BOOK SEPI
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 2,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {depthPct}% DEPTH
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FCA5A5",
                        width: 64,
                      }}
                    >
                      3,614
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 20,
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 6,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${28 * depthProg}%`,
                          height: "100%",
                          background: "#EF4444",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FCA5A5",
                        width: 64,
                      }}
                    >
                      3,610
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 20,
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 6,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${18 * depthProg}%`,
                          height: "100%",
                          background: "#EF4444",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      textAlign: "center",
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      border: "1px dashed rgba(239, 68, 68, 0.55)",
                      borderRadius: 8,
                      padding: 6,
                      opacity: depthProg,
                    }}
                  >
                    GAP LIKUIDITAS KOSONG
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#93C5FD",
                        width: 64,
                      }}
                    >
                      3,604
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 20,
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 6,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${bidBar1}%`,
                          height: "100%",
                          background: "#3B82F6",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#93C5FD",
                        width: 64,
                      }}
                    >
                      3,598
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 20,
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 6,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${bidBar2}%`,
                          height: "100%",
                          background: "#3B82F6",
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 16, fontWeight: 700, color: "#93C5FD" }}>
                  Pembeli tipis saat jual deras
                </div>
              </div>

              {/* Right: USD Menguat + FOMC Minutes Pressure Meter */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                  borderColor: "rgba(239, 68, 68, 0.45)",
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
                    TEKANAN EKSTERNAL
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 2,
                    }}
                  >
                    USD MENGUAT + FOMC
                  </div>
                </div>

                <svg
                  width={360}
                  height={230}
                  viewBox="0 0 360 230"
                  style={{ width: "100%", height: "auto" }}
                >
                  <path
                    d="M 40 165 A 140 140 0 0 1 320 165"
                    fill="none"
                    stroke="rgba(147, 197, 253, 0.18)"
                    strokeWidth={22}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 40 165 A 140 140 0 0 1 320 165"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeDasharray={arcTotal}
                    strokeDashoffset={arcTotal * (1 - gaugeProg * 0.82)}
                  />
                  <line
                    x1={180}
                    y1={165}
                    x2={nx}
                    y2={ny}
                    stroke="#FFFFFF"
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={180}
                    cy={165}
                    r={14}
                    fill="#60A5FA"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                  <text
                    x={180}
                    y={128}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={28}
                    fontWeight={900}
                    opacity={gaugeProg}
                  >
                    TINGGI
                  </text>
                  <text
                    x={180}
                    y={212}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={16}
                    fontWeight={800}
                  >
                    TEKANAN JUAL GOLD
                  </text>
                </svg>

                <VoSyncedReveal
                  triggerMs={25180}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.18)",
                      border: "1px solid rgba(239, 68, 68, 0.45)",
                      borderRadius: 14,
                      padding: "12px 16px",
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#FECACA",
                      textAlign: "center",
                    }}
                  >
                    PENANTIAN NOTULEN FOMC
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            {/* Bottom Slam synced to "satu gelombang jual" (26840ms) */}
            <VoSyncedReveal
              triggerMs={26840}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="scale"
              durationMs={340}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: "rgba(239, 68, 68, 0.55)",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#93C5FD" }}>
                  DAMPAK LIKUIDITAS TIPIS:
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#EF4444" }}>
                  1 GELOMBANG JUAL SAPU MODAL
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
// SCENE 5 (30240ms - 36240ms): TILTED 2.5D "ADAPTIF DUA ARAH" (Light + Floor)
// ============================================================================
export const Scene5AdaptiveTwoWay: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 30233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Curve draws strictly from 0 across VO:
  // Phase 1 (30700-32900ms "bagaimana caranya menangkap peluang"): initial crest 0 -> 0.25
  // Phase 2 (32900-34100ms "saat emas turun tajam"): plunge 0.25 -> 0.54 + SELL ✓ pops at 33040ms
  // Phase 3 (34280-35800ms "maupun memantul mendadak"): bounce 0.54 -> 1.00 + BUY ✓ pops at 34280ms
  const pCrest = msProgress(absMs, 30700, 32900, EXPO_OUT);
  const pDown = msProgress(absMs, 32900, 34100, FLUID_EASE);
  const pBounce = msProgress(absMs, 34280, 35800, EXPO_OUT);
  const swingProg = pCrest * 0.25 + pDown * 0.29 + pBounce * 0.46;

  const sellBadgeProg = msProgress(absMs, 33040, 33540, EXPO_OUT);
  const buyBadgeProg = msProgress(absMs, 34280, 34780, EXPO_OUT);

  const clipWidth = 30 + (850 - 30) * swingProg;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5200, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${-5 * entrySpring}deg) scale(${0.94 + 0.06 * entrySpring})`,
                position: "relative",
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "16px 16px -16px -16px",
                  borderRadius: 30,
                  background: "rgba(15, 58, 194, 0.22)",
                  border: "1.5px solid rgba(255, 255, 255, 0.55)",
                }}
              />
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: 30,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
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
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#1E6BFF",
                        letterSpacing: "0.04em",
                      }}
                    >
                      EA SCALVEX • SENTIMEN REAL-TIME
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#0B1A42" }}>
                      ADAPTIF DUA ARAH
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#0F3AC2",
                      color: "#FFFFFF",
                      padding: "10px 20px",
                      borderRadius: 14,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    2-WAY AI
                  </span>
                </div>

                {/* Curved Price Swing SVG Capturing Both SELL & BUY */}
                <svg
                  width={880}
                  height={390}
                  viewBox="0 0 880 390"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="s23SwingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(30, 107, 255, 0.28)" />
                      <stop offset="100%" stopColor="rgba(30, 107, 255, 0.02)" />
                    </linearGradient>
                    <clipPath id="s23SwingClip">
                      <rect x={0} y={0} width={clipWidth} height={390} />
                    </clipPath>
                  </defs>

                  <line
                    x1={20}
                    y1={70}
                    x2={860}
                    y2={70}
                    stroke="rgba(15, 58, 194, 0.10)"
                    strokeWidth={1.5}
                  />
                  <line
                    x1={20}
                    y1={190}
                    x2={860}
                    y2={190}
                    stroke="rgba(15, 58, 194, 0.10)"
                    strokeWidth={1.5}
                  />
                  <line
                    x1={20}
                    y1={310}
                    x2={860}
                    y2={310}
                    stroke="rgba(15, 58, 194, 0.10)"
                    strokeWidth={1.5}
                  />

                  <g clipPath="url(#s23SwingClip)">
                    <path
                      d="M 30 96 C 120 74, 175 88, 240 165 C 310 250, 360 322, 435 314 C 520 305, 595 160, 680 112 C 745 76, 805 64, 850 56 L 850 360 L 30 360 Z"
                      fill="url(#s23SwingGrad)"
                    />
                    <path
                      d="M 30 96 C 120 74, 175 88, 240 165 C 310 250, 360 322, 435 314 C 520 305, 595 160, 680 112 C 745 76, 805 64, 850 56"
                      fill="none"
                      stroke="#1E6BFF"
                      strokeWidth={6.5}
                      strokeLinecap="round"
                    />
                  </g>

                  {/* SELL ✓ on Drop (33040ms) */}
                  {sellBadgeProg > 0.01 && (
                    <g
                      opacity={sellBadgeProg}
                      transform={`translate(205, 128) scale(${0.75 + 0.25 * sellBadgeProg}) translate(-205, -128)`}
                    >
                      <circle
                        cx={205}
                        cy={128}
                        r={13}
                        fill="#EF4444"
                        stroke="#FFFFFF"
                        strokeWidth={3.5}
                      />
                      <rect
                        x={118}
                        y={34}
                        width={174}
                        height={52}
                        rx={14}
                        fill="#DC2626"
                      />
                      <text
                        x={205}
                        y={66}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={22}
                        fontWeight={900}
                      >
                        SELL ✓
                      </text>
                    </g>
                  )}

                  {/* BUY ✓ on Bounce (34280ms) */}
                  {buyBadgeProg > 0.01 && (
                    <g
                      opacity={buyBadgeProg}
                      transform={`translate(445, 312) scale(${0.75 + 0.25 * buyBadgeProg}) translate(-445, -312)`}
                    >
                      <circle
                        cx={445}
                        cy={312}
                        r={13}
                        fill="#0F3AC2"
                        stroke="#FFFFFF"
                        strokeWidth={3.5}
                      />
                      <rect
                        x={358}
                        y={216}
                        width={174}
                        height={52}
                        rx={14}
                        fill="#0F3AC2"
                      />
                      <text
                        x={445}
                        y={248}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={22}
                        fontWeight={900}
                      >
                        BUY ✓
                      </text>
                    </g>
                  )}

                  {pBounce > 0.85 && (
                    <circle
                      cx={850}
                      cy={56}
                      r={10}
                      fill="#1E6BFF"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                      opacity={interpolate(pBounce, [0.85, 1], [0, 1])}
                    />
                  )}
                </svg>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(220, 38, 38, 0.10)",
                      border: "1.5px solid rgba(220, 38, 38, 0.35)",
                      borderRadius: 16,
                      padding: "14px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      opacity: 0.35 + 0.65 * sellBadgeProg,
                      transform: `scale(${0.96 + 0.04 * sellBadgeProg})`,
                    }}
                  >
                    <span
                      style={{ fontSize: 18, fontWeight: 800, color: "#7F1D1D" }}
                    >
                      SAAT TURUN TAJAM
                    </span>
                    <span
                      style={{ fontSize: 19, fontWeight: 900, color: "#DC2626" }}
                    >
                      IKUT SELL
                    </span>
                  </div>

                  <div
                    style={{
                      background: "rgba(15, 58, 194, 0.10)",
                      border: "1.5px solid rgba(30, 107, 255, 0.35)",
                      borderRadius: 16,
                      padding: "14px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      opacity: 0.35 + 0.65 * buyBadgeProg,
                      transform: `scale(${0.96 + 0.04 * buyBadgeProg})`,
                    }}
                  >
                    <span
                      style={{ fontSize: 18, fontWeight: 800, color: "#0B1A42" }}
                    >
                      SAAT MANTUL CEPAT
                    </span>
                    <span
                      style={{ fontSize: 19, fontWeight: 900, color: "#0F3AC2" }}
                    >
                      IKUT BUY
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 6 (36240ms - 46820ms): SPEED RACE 250ms vs 3.0s + 4 BADGES (Dark)
// ============================================================================
export const Scene6SpeedRace: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Human reaction bar fills strictly from 0 across 36750ms -> 38400ms
  const humanProg = msProgress(absMs, 36750, 38400, EXPO_OUT);
  const humanMs = Math.round(250 * humanProg);

  // EA Scalvex 3.0s bar fills strictly from 0 across 38520ms -> 46420ms ("3")
  const aiProg = msProgress(absMs, 38520, 46420, FLUID_EASE);
  const aiSec = (3.0 * aiProg).toFixed(1);

  const badges = [
    {
      label: "BUY",
      sub: "Otomatis",
      triggerMs: 43320,
      labelColor: "#60A5FA",
      subColor: "#DBEAFE",
    },
    {
      label: "SELL",
      sub: "Otomatis",
      triggerMs: 44120,
      labelColor: "#60A5FA",
      subColor: "#DBEAFE",
    },
    {
      label: "SL",
      sub: "Anti-MC",
      triggerMs: 44760,
      labelColor: "#FFFFFF",
      subColor: "#93C5FD",
    },
    {
      label: "TP",
      sub: "Terkunci",
      triggerMs: 45540,
      labelColor: "#FFFFFF",
      subColor: "#93C5FD",
    },
  ];

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 4200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 9000, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Speed Race Card */}
            <div
              style={{
                ...GLASS_DARK,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 24,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 800, color: "#93C5FD" }}>
                  PERBANDINGAN KECEPATAN RESPON
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#60A5FA" }}>
                  XAU/USD LIVE
                </span>
              </div>

              {/* Bar 1: Human Reaction */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#FECACA" }}>
                    REAKSI MANUSIA
                  </span>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: "#EF4444",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {humanMs}ms + RAGU
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 44,
                    background: "rgba(255, 255, 255, 0.06)",
                    borderRadius: 14,
                    padding: 5,
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(0, 36 * humanProg)}%`,
                      height: "100%",
                      borderRadius: 10,
                      background: "linear-gradient(90deg, #991B1B, #EF4444)",
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 14,
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FFFFFF",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      opacity: humanProg > 0.05 ? 1 : 0,
                    }}
                  >
                    PANIK / TELAT KLIK
                  </div>
                </div>
              </div>

              {/* Bar 2: EA Scalvex */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                    EA SCALVEX AI
                  </span>
                  <span
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#60A5FA",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {aiSec} DETIK LENGKAP
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 52,
                    background: "rgba(59, 130, 246, 0.14)",
                    borderRadius: 16,
                    padding: 5,
                    border: "1.5px solid #60A5FA",
                    boxShadow: "0 0 28px rgba(59, 130, 246, 0.35)",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(0, 94 * aiProg)}%`,
                      height: "100%",
                      borderRadius: 11,
                      background:
                        "linear-gradient(90deg, #0F3AC2 0%, #3B82F6 60%, #93C5FD 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0 18px",
                      fontSize: 17,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      opacity: aiProg > 0.04 ? 1 : 0,
                    }}
                  >
                    <span>ANALISA + EKSEKUSI LENGKAP</span>
                    <span
                      style={{
                        color: "#0B1A42",
                        background: "#FFFFFF",
                        padding: "3px 12px",
                        borderRadius: 8,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {aiSec}s
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Micro Badges Row popping on exact words (43320, 44120, 44760, 45540) */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 14,
              }}
            >
              {badges.map((b) => (
                <VoSyncedReveal
                  key={b.label}
                  triggerMs={b.triggerMs}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                  durationMs={340}
                >
                  <div
                    style={{
                      ...GLASS_DARK,
                      padding: "22px 12px",
                      textAlign: "center",
                      borderRadius: 22,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: b.labelColor,
                      }}
                    >
                      {b.label}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: b.subColor,
                        marginTop: 4,
                      }}
                    >
                      {b.sub}
                    </div>
                  </div>
                </VoSyncedReveal>
              ))}
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 7 (46820ms - 51160ms): EXECUTIVE ORB + 2 METALLIC SHIMMER PILLS (Dark)
// ============================================================================
export const Scene7ExecOrbPills: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 46833 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Pill 1 reveals on "sistem Anti-MC" (47420ms)
  const pill1Prog = msProgress(absMs, 47420, 48150, EXPO_OUT);
  // Pill 2 reveals on "tanpa biaya member dan tanpa bagi hasil." (48460ms)
  const pill2Prog = msProgress(absMs, 48460, 49300, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                marginBottom: -38,
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
              }}
            >
              <ScalvexOrb size={220} expression="confident" withTie={true} />
            </div>

            <div style={{ zIndex: 5 }}>
              <ScalvexShimmerPill
                label="SISTEM ANTI-MC KHUSUS XAU/USD"
                enterProgress={pill1Prog}
                width={880}
                height={98}
              />
            </div>

            <div style={{ zIndex: 5 }}>
              <ScalvexShimmerPill
                label="RP 0 MEMBER & BAGI HASIL"
                enterProgress={pill2Prog}
                width={880}
                height={98}
              />
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (51160ms - 54740ms): CTA CONCENTRIC RADAR RING EMBLEM (Light + Floor)
// ============================================================================
export const Scene8RadarCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 51167 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const ringExpand = msProgress(absMs, 51160, 52200, EXPO_OUT);
  const sweepDeg = interpolate(absMs, [51160, 54740], [0, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 3000, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                position: "relative",
                width: 820,
                height: 820,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Concentric Radar SVG Rings */}
              <svg
                width={820}
                height={820}
                viewBox="0 0 820 820"
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${0.7 + 0.3 * ringExpand}) rotate(${sweepDeg}deg)`,
                  opacity: ringExpand,
                }}
              >
                <circle
                  cx={410}
                  cy={410}
                  r={388}
                  fill="none"
                  stroke="rgba(15, 58, 194, 0.22)"
                  strokeWidth={2}
                  strokeDasharray="10 10"
                />
                <circle
                  cx={410}
                  cy={410}
                  r={332}
                  fill="rgba(255, 255, 255, 0.28)"
                  stroke="#1E6BFF"
                  strokeWidth={3}
                />
                <circle
                  cx={410}
                  cy={410}
                  r={272}
                  fill="none"
                  stroke="rgba(30, 107, 255, 0.42)"
                  strokeWidth={2}
                  strokeDasharray="16 8"
                />
                <circle cx={410} cy={410} r={24} fill="#0F3AC2" opacity={0.15} />
                <line
                  x1={410}
                  y1={20}
                  x2={410}
                  y2={66}
                  stroke="#0F3AC2"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <line
                  x1={410}
                  y1={754}
                  x2={410}
                  y2={800}
                  stroke="#0F3AC2"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <line
                  x1={20}
                  y1={410}
                  x2={66}
                  y2={410}
                  stroke="#0F3AC2"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <line
                  x1={754}
                  y1={410}
                  x2={800}
                  y2={410}
                  stroke="#0F3AC2"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              </svg>

              {/* Core Circular Emblem */}
              <div
                style={{
                  width: 500,
                  height: 500,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle at 35% 25%, #1E6BFF 0%, #0B256B 58%, #040D2A 100%)",
                  border: "3px solid rgba(255, 255, 255, 0.92)",
                  boxShadow: "0 32px 72px rgba(15, 58, 194, 0.42)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  textAlign: "center",
                  padding: 36,
                  zIndex: 4,
                  opacity: ctaSpring,
                  transform: `scale(${0.86 + 0.14 * ctaSpring})`,
                }}
              >
                <span
                  style={{
                    background: "rgba(96, 165, 250, 0.22)",
                    border: "1px solid rgba(191, 219, 254, 0.5)",
                    color: "#DBEAFE",
                    padding: "7px 20px",
                    borderRadius: 99,
                    fontSize: 16,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                  }}
                >
                  EA 925 SYSTEM
                </span>

                <div
                  style={{
                    fontSize: 60,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    lineHeight: 1.05,
                    letterSpacing: "-0.02em",
                  }}
                >
                  EA SCALVEX
                </div>

                <VoSyncedReveal
                  triggerMs={52600}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{ fontSize: 22, fontWeight: 700, color: "#BFDBFE" }}
                  >
                    Robot Trading Canggih Anti-MC
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={53320}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      background: "#FFFFFF",
                      color: "#0B1A42",
                      padding: "10px 28px",
                      borderRadius: 99,
                      fontSize: 22,
                      fontWeight: 900,
                      marginTop: 6,
                    }}
                  >
                    www.ea925.com
                  </div>
                </VoSyncedReveal>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
