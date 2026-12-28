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
import { ScalvexOrb } from "./ScalvexPrimitives";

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
  height: 1100,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 16,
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
  pointerEvents: "none",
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

type OhlcBar = {
  x: number;
  wTop: number;
  wBot: number;
  bTop: number;
  bH: number;
  up: boolean;
};

// ============================================================================
// SCENE 1 (0ms - 9233ms): FOMO PEAK TRAP OHLC (Danger)
// ============================================================================
const S1_PEAK_CANDLES: OhlcBar[] = [
  // 1..11 Massive Blue Rally
  { x: 34, wTop: 448, wBot: 498, bTop: 458, bH: 28, up: true },
  { x: 72, wTop: 414, wBot: 468, bTop: 424, bH: 34, up: true },
  { x: 110, wTop: 372, wBot: 432, bTop: 382, bH: 42, up: true },
  { x: 148, wTop: 378, wBot: 412, bTop: 386, bH: 16, up: false },
  { x: 186, wTop: 322, wBot: 404, bTop: 334, bH: 56, up: true },
  { x: 224, wTop: 268, wBot: 342, bTop: 280, bH: 54, up: true },
  { x: 262, wTop: 228, wBot: 290, bTop: 242, bH: 38, up: true },
  { x: 300, wTop: 234, wBot: 274, bTop: 244, bH: 18, up: false },
  { x: 338, wTop: 168, wBot: 262, bTop: 180, bH: 70, up: true },
  { x: 376, wTop: 118, wBot: 192, bTop: 130, bH: 50, up: true },
  { x: 414, wTop: 76, wBot: 142, bTop: 96, bH: 34, up: true },
  // 12..20 Hard Drop After FOMO Entry
  { x: 452, wTop: 88, wBot: 188, bTop: 104, bH: 68, up: false },
  { x: 490, wTop: 162, wBot: 266, bTop: 172, bH: 78, up: false },
  { x: 528, wTop: 234, wBot: 288, bTop: 244, bH: 22, up: true },
  { x: 566, wTop: 242, wBot: 336, bTop: 252, bH: 68, up: false },
  { x: 604, wTop: 312, wBot: 394, bTop: 320, bH: 58, up: false },
  { x: 642, wTop: 364, wBot: 418, bTop: 378, bH: 28, up: false },
  { x: 680, wTop: 382, wBot: 424, bTop: 392, bH: 16, up: true },
  { x: 718, wTop: 388, wBot: 466, bTop: 398, bH: 52, up: false },
  { x: 756, wTop: 436, wBot: 504, bTop: 446, bH: 40, up: false },
];

export const Scene1FomoPeakOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Rally candles 0..10 draw from 0ms -> 4320ms; drop candles 11..19 draw on "sedetik kemudian berbalik turun"
  const rallyProg = msProgress(absMs, 100, 4280, EXPO_OUT);
  const peakCalloutProg = msProgress(absMs, 4320, 4900, EXPO_OUT);
  const dropProg = msProgress(absMs, 6920, 8680, EXPO_OUT);

  // Coupled floating P/L, drawdown pips & live price drop
  const lossDollar = Math.round(740 * dropProg);
  const drawdownPips = (38.4 * dropProg).toFixed(1);
  const livePrice =
    absMs < 6920
      ? (2626.4 + 41.6 * rallyProg).toFixed(1)
      : (2668.0 - 41.6 * dropProg).toFixed(1);
  const livePriceY =
    absMs < 6920
      ? interpolate(rallyProg, [0, 1], [468, 92], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EXPO_OUT,
        })
      : interpolate(dropProg, [0, 1], [92, 470], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EXPO_OUT,
        });

  // Camera shake right on "berbalik turun" (7940ms)
  const shakeEnv = interpolate(absMs, [7840, 8040, 8720], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const shakeX = Math.sin(frame * 2.5) * 6 * shakeEnv;
  const fomoPulse = 1 + Math.sin(frame / 4) * 0.045 * peakCalloutProg;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      immediateStart={true}
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 4320, zoom: 1.03, y: -6, curve: "expoOut" },
            { ms: 7940, zoom: 1.0, y: 4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            {/* Top Alert Strip */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr",
                gap: 14,
              }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "20px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#FCA5A5",
                      letterSpacing: "0.06em",
                    }}
                  >
                    XAU/USD • M15 IMPULSE
                  </div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
                    ENTRY TELAT @ PUCUK
                  </div>
                </div>
                <div
                  style={{
                    background: "#EF4444",
                    color: "#FFFFFF",
                    padding: "7px 14px",
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 900,
                    transform: `scale(${fomoPulse})`,
                    boxShadow: "0 8px 20px rgba(239, 68, 68, 0.36)",
                  }}
                >
                  FOMO
                </div>
              </div>

              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "20px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#FECACA",
                      letterSpacing: "0.06em",
                    }}
                  >
                    FLOATING P/L
                  </div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: "#EF4444",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -${lossDollar}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#FCA5A5",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {livePrice}
                </div>
              </div>
            </div>

            {/* Full-Width 20-Candle FOMO Peak Trap Chart */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "24px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 800, color: "#FECACA" }}>
                  RALLY TERBANG → KLIK BUY → LANGSUNG ANJLOK
                </span>
                <span style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
                  NO STOP LOSS
                </span>
              </div>

              <svg
                width={880}
                height={540}
                viewBox="0 0 880 540"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Price Grid Lines & Y-Axis Ticks at x=790 */}
                <line x1={16} y1={80} x2={778} y2={80} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={86} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,668
                </text>
                <line x1={16} y1={205} x2={778} y2={205} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={211} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,654
                </text>
                <line x1={16} y1={330} x2={778} y2={330} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={336} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,640
                </text>
                <line x1={16} y1={455} x2={778} y2={455} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={461} fill="#EF4444" fontSize={17} fontWeight={800}>
                  2,626
                </text>

                {/* Supply Peak Zone */}
                <rect
                  x={16}
                  y={74}
                  width={762 * Math.max(0.25, peakCalloutProg)}
                  height={52}
                  fill="rgba(239,68,68,0.14)"
                />
                <line
                  x1={16}
                  y1={104}
                  x2={16 + 762 * peakCalloutProg}
                  y2={104}
                  stroke="#F87171"
                  strokeWidth={2.2}
                  strokeDasharray="7 5"
                />

                {/* 20 Tight Candles spanning full plot width x=34..756 */}
                {S1_PEAK_CANDLES.map((c, idx) => {
                  const isRally = idx <= 10;
                  const localP = isRally
                    ? interpolate(
                        rallyProg,
                        [idx / 11, idx / 11 + 0.14],
                        [0, 1],
                        {
                          easing: EXPO_OUT,
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        }
                      )
                    : interpolate(
                        dropProg,
                        [(idx - 11) / 9, (idx - 11) / 9 + 0.16],
                        [0, 1],
                        {
                          easing: EXPO_OUT,
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        }
                      );
                  if (localP <= 0.01) return null;
                  const color = c.up ? "#3B82F6" : "#EF4444";
                  const midY = c.bTop + c.bH / 2;
                  return (
                    <g
                      key={idx}
                      transform={`translate(${c.x}, ${midY}) scale(1, ${localP}) translate(${-c.x}, ${-midY})`}
                    >
                      <line
                        x1={c.x}
                        y1={c.wTop}
                        x2={c.x}
                        y2={c.wBot}
                        stroke={color}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                      />
                      <rect
                        x={c.x - 11}
                        y={c.bTop}
                        width={22}
                        height={c.bH}
                        rx={3}
                        fill={color}
                      />
                    </g>
                  );
                })}

                {/* Peak FOMO Entry Callout synced to "klik BUY" (4320ms) */}
                {peakCalloutProg > 0.01 && (
                  <g
                    opacity={peakCalloutProg}
                    transform={`translate(414, 104) scale(${0.65 + 0.35 * peakCalloutProg}) translate(-414, -104)`}
                  >
                    <circle
                      cx={414}
                      cy={104}
                      r={12}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect
                      x={292}
                      y={24}
                      width={244}
                      height={44}
                      rx={12}
                      fill="#DC2626"
                      stroke="#FECACA"
                      strokeWidth={1.5}
                    />
                    <text
                      x={414}
                      y={52}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={18}
                      fontWeight={900}
                    >
                      KLIK BUY @ PUCUK
                    </text>
                    <line
                      x1={414}
                      y1={68}
                      x2={414}
                      y2={92}
                      stroke="#FECACA"
                      strokeWidth={2.5}
                    />
                  </g>
                )}

                {/* Live Price Pill */}
                <g transform={`translate(780, ${livePriceY})`}>
                  <rect
                    x={0}
                    y={0}
                    width={92}
                    height={30}
                    rx={7}
                    fill={absMs < 6920 ? "#1E6BFF" : "#EF4444"}
                  />
                  <text
                    x={46}
                    y={21}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={16}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {livePrice}
                  </text>
                </g>
              </svg>
            </div>

            {/* Bottom Risk Strip synced to "berbalik turun" (7940ms) */}
            <VoSyncedReveal
              triggerMs={6920}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              distance={20}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "22px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5" }}>
                    AKIBAT REAKSI TERLAMBAT
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    Masuk Saat Tenaga Beli Habis
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#FECACA" }}>
                    DROPDOWN
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#EF4444",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -{drawdownPips} PIPS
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
// SCENE 2 (8767ms - 13500ms): LAG REACTION CURVE SVG (Light + Floor)
// ============================================================================
export const Scene2TraderLagCurve: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 8767 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // All elements animate from 0 AFTER 14-frame transition (8767 + 480 = 9247ms)
  const riseProg = msProgress(absMs, 9250, 10820, EXPO_OUT);
  const dropProg = msProgress(absMs, 10820, 12650, EXPO_OUT);

  const raguSec = Math.round(42 * riseProg);
  const node0P = msProgress(absMs, 9280, 9680, EXPO_OUT);
  const node18P = msProgress(absMs, 9820, 10320, EXPO_OUT);
  const node42P = msProgress(absMs, 10520, 11060, EXPO_OUT);
  const node48P = msProgress(absMs, 11780, 12420, EXPO_OUT);

  const peakPulse = 1 + Math.sin(frame / 4) * 0.06 * node42P;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="right"
    >
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 1800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4200, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "28px",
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
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#1E6BFF",
                      letterSpacing: "0.06em",
                    }}
                  >
                    ANATOMI KEPUTUSAN MANUAL
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#0B1A42" }}>
                    Timeline Keterlambatan Trader
                  </div>
                </div>
                <div
                  style={{
                    background: "#0B1A42",
                    color: "#FFFFFF",
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {raguSec}s RAGU
                </div>
              </div>

              <svg
                width={860}
                height={440}
                viewBox="0 0 860 440"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="s27LagFill" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(30,107,255,0.18)" />
                    <stop offset="68%" stopColor="rgba(30,107,255,0.26)" />
                    <stop offset="100%" stopColor="rgba(239,68,68,0.26)" />
                  </linearGradient>
                  <clipPath id="s27RiseClip">
                    <rect x={0} y={0} width={575 * riseProg} height={440} />
                  </clipPath>
                  <clipPath id="s27DropClip">
                    <rect x={575} y={0} width={285 * dropProg} height={440} />
                  </clipPath>
                </defs>

                {/* Horizontal Guides */}
                <line
                  x1={40}
                  y1={90}
                  x2={820}
                  y2={90}
                  stroke="rgba(15,58,194,0.12)"
                  strokeDasharray="5 5"
                />
                <line
                  x1={40}
                  y1={215}
                  x2={820}
                  y2={215}
                  stroke="rgba(15,58,194,0.12)"
                  strokeDasharray="5 5"
                />
                <line
                  x1={40}
                  y1={340}
                  x2={820}
                  y2={340}
                  stroke="rgba(15,58,194,0.12)"
                  strokeDasharray="5 5"
                />

                {/* Shaded Latency Zone */}
                <rect
                  x={85}
                  y={55}
                  width={490 * riseProg}
                  height={315}
                  rx={16}
                  fill="rgba(15,58,194,0.06)"
                />
                <text
                  x={330}
                  y={398}
                  textAnchor="middle"
                  fill="#1E6BFF"
                  fontSize={16}
                  fontWeight={800}
                  opacity={riseProg}
                >
                  ZONA RAGU &amp; MENUNGGU KONFIRMASI MATA
                </text>

                {/* Blue S-Curve Rise (0s -> 18s -> 42s) */}
                <g clipPath="url(#s27RiseClip)">
                  <path
                    d="M 60 345 C 145 335, 220 270, 310 218 C 405 162, 485 88, 575 88 L 575 365 L 60 365 Z"
                    fill="url(#s27LagFill)"
                  />
                  <path
                    d="M 60 345 C 145 335, 220 270, 310 218 C 405 162, 485 88, 575 88"
                    fill="none"
                    stroke="#1E6BFF"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                  />
                </g>

                {/* Red Sharp Correction Drop (42s -> 48s) */}
                <g clipPath="url(#s27DropClip)">
                  <path
                    d="M 575 88 C 655 88, 725 225, 795 332 L 795 365 L 575 365 Z"
                    fill="url(#s27LagFill)"
                  />
                  <path
                    d="M 575 88 C 655 88, 725 225, 795 332"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                  />
                </g>

                {/* Node 1: 0s Awal Tren */}
                {node0P > 0.01 && (
                  <g
                    opacity={node0P}
                    transform={`translate(85, 340) scale(${0.6 + 0.4 * node0P}) translate(-85, -340)`}
                  >
                    <circle
                      cx={85}
                      cy={340}
                      r={13}
                      fill="#0F3AC2"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                    <rect x={26} y={266} width={142} height={54} rx={12} fill="#0B1A42" />
                    <text x={97} y={289} textAnchor="middle" fill="#60A5FA" fontSize={14} fontWeight={800}>
                      0s • BASE
                    </text>
                    <text x={97} y={309} textAnchor="middle" fill="#FFFFFF" fontSize={16} fontWeight={900}>
                      Awal Tren
                    </text>
                  </g>
                )}

                {/* Node 2: 18s Ragu */}
                {node18P > 0.01 && (
                  <g
                    opacity={node18P}
                    transform={`translate(310, 218) scale(${0.6 + 0.4 * node18P}) translate(-310, -218)`}
                  >
                    <circle
                      cx={310}
                      cy={218}
                      r={13}
                      fill="#3B82F6"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                    <rect x={232} y={140} width={156} height={56} rx={12} fill="#1E40AF" />
                    <text x={310} y={163} textAnchor="middle" fill="#BFDBFE" fontSize={14} fontWeight={800}>
                      18s • MIKIR
                    </text>
                    <text x={310} y={185} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                      Ragu Masuk
                    </text>
                  </g>
                )}

                {/* Node 3: 42s Entry Pucuk synced to 10520ms */}
                {node42P > 0.01 && (
                  <g
                    opacity={node42P}
                    transform={`translate(575, 88) scale(${(0.6 + 0.4 * node42P) * peakPulse}) translate(-575, -88)`}
                  >
                    <circle
                      cx={575}
                      cy={88}
                      r={15}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                    <rect x={478} y={14} width={194} height={56} rx={12} fill="#DC2626" />
                    <text x={575} y={37} textAnchor="middle" fill="#FECACA" fontSize={14} fontWeight={800}>
                      42s • TERLAMBAT
                    </text>
                    <text x={575} y={59} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                      Entry Pucuk
                    </text>
                  </g>
                )}

                {/* Node 4: 48s Koreksi Tajam */}
                {node48P > 0.01 && (
                  <g
                    opacity={node48P}
                    transform={`translate(795, 332) scale(${0.6 + 0.4 * node48P}) translate(-795, -332)`}
                  >
                    <circle
                      cx={795}
                      cy={332}
                      r={13}
                      fill="#991B1B"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                    <rect x={668} y={242} width={180} height={56} rx={12} fill="#7F1D1D" />
                    <text x={758} y={265} textAnchor="middle" fill="#FCA5A5" fontSize={14} fontWeight={800}>
                      48s • MINUS
                    </text>
                    <text x={758} y={287} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                      Koreksi Tajam
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* 4-Step Connected Summary Row */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 12,
              }}
            >
              <VoSyncedReveal triggerMs={9280} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: "18px 14px",
                    textAlign: "center",
                    borderRadius: 20,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#1E6BFF" }}>0s</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0B1A42", marginTop: 4 }}>
                    Awal Tren
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={9820} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: "18px 14px",
                    textAlign: "center",
                    borderRadius: 20,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#1E6BFF" }}>18s</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0B1A42", marginTop: 4 }}>
                    Ragu
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={10520} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "18px 14px",
                    textAlign: "center",
                    borderRadius: 20,
                    boxShadow: "0 16px 32px rgba(220,38,38,0.28)",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#FECACA" }}>42s</div>
                  <div style={{ fontSize: 17, fontWeight: 900, marginTop: 4 }}>
                    Entry Pucuk
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={11780} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    background: "#0B1A42",
                    color: "#FFFFFF",
                    padding: "18px 14px",
                    textAlign: "center",
                    borderRadius: 20,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#FCA5A5" }}>48s</div>
                  <div style={{ fontSize: 17, fontWeight: 800, marginTop: 4 }}>
                    Koreksi Tajam
                  </div>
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
// SCENE 3 (13033ms - 19367ms): BUYER EXHAUSTION ORDERFLOW (Dark)
// ============================================================================
const S3_BUYER_BARS = [
  { label: "AWAL", target: 82, startMs: 14060, endMs: 14850, top: "#60A5FA", bot: "#1E40AF", text: "#60A5FA" },
  { label: "TENGAH", target: 64, startMs: 14750, endMs: 15550, top: "#3B82F6", bot: "#1E3A8A", text: "#93C5FD" },
  { label: "RAGU", target: 38, startMs: 15450, endMs: 16250, top: "#F87171", bot: "#991B1B", text: "#FCA5A5" },
  { label: "PUCUK", target: 18, startMs: 16150, endMs: 17050, top: "#EF4444", bot: "#B91C1C", text: "#EF4444" },
];

export const Scene3BuyerExhaustionOrderflow: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 13033 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Animations start strictly from 0 after 14-frame transition (13033 + 480 = 13513ms)
  const panelSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: SNAPPY_SPRING,
  });
  const decaySummaryProg = msProgress(absMs, 16200, 17400, EXPO_OUT);
  const sellWallGlow = 0.65 + 0.35 * Math.sin(frame / 4);

  const askTopFill = msProgress(absMs, 14540, 15900, EXPO_OUT);
  const askWallFill = msProgress(absMs, 15580, 17200, EXPO_OUT);
  const manualBuyFill = msProgress(absMs, 16440, 18000, EXPO_OUT);
  const bidBotFill = msProgress(absMs, 17280, 18400, EXPO_OUT);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="zoom"
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5400, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                gap: 20,
                transform: `scale(${0.95 + 0.05 * panelSpring})`,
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
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    XAU/USD • ORDERFLOW MOMENTUM
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                    Tenaga Beli Melemah di Puncak
                  </div>
                </div>
                <span
                  style={{
                    background: "rgba(239,68,68,0.22)",
                    border: "1.5px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  EXHAUSTION
                </span>
              </div>

              {/* 2-Column Exhaustion Meter + Orderbook Resistance */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 18,
                }}
              >
                {/* Left: Buyer Momentum Decay 82% -> 18% */}
                <div
                  style={{
                    background: "rgba(7,19,54,0.72)",
                    border: "1.5px solid rgba(147,197,253,0.28)",
                    borderRadius: 24,
                    padding: 22,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 14,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#93C5FD" }}>
                    KEKUATAN BUYER
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                      height: 230,
                      gap: 14,
                      paddingTop: 12,
                    }}
                  >
                    {S3_BUYER_BARS.map((b, i) => {
                      const p = msProgress(absMs, b.startMs, b.endMs, EXPO_OUT);
                      const val = Math.round(b.target * p);
                      const heightPct = b.target * p;
                      const isLast = i === S3_BUYER_BARS.length - 1;
                      return (
                        <div
                          key={b.label}
                          style={{
                            flex: 1,
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span
                            style={{
                              fontSize: isLast ? 19 : 17,
                              fontWeight: 900,
                              color: b.text,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {val}%
                          </span>
                          <div
                            style={{
                              width: "100%",
                              height: `${Math.max(2, heightPct)}%`,
                              borderRadius: 12,
                              background: `linear-gradient(180deg, ${b.top}, ${b.bot})`,
                              boxShadow: isLast
                                ? "0 0 18px rgba(239,68,68,0.6)"
                                : undefined,
                            }}
                          />
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: isLast ? 900 : 700,
                              color: b.text,
                            }}
                          >
                            {b.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#FFFFFF",
                      textAlign: "center",
                      background: "rgba(239,68,68,0.16)",
                      padding: 10,
                      borderRadius: 12,
                      opacity: Math.max(0.2, decaySummaryProg),
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    82% →{" "}
                    <span style={{ color: "#EF4444" }}>
                      {Math.round(82 - 64 * decaySummaryProg)}% HABIS
                    </span>
                  </div>
                </div>

                {/* Right: Orderbook Resistance ASK 3,665 */}
                <div
                  style={{
                    background: "rgba(7,19,54,0.72)",
                    border: "1.5px solid rgba(147,197,253,0.28)",
                    borderRadius: 24,
                    padding: 22,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5" }}>
                    ORDERBOOK • ASK 3,665
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        background: "rgba(239,68,68,0.14)",
                        borderRadius: 10,
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FECACA",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${65 * askTopFill}%`,
                          background: "rgba(239,68,68,0.22)",
                        }}
                      />
                      <span style={{ position: "relative", zIndex: 1 }}>ASK 3,666</span>
                      <span
                        style={{
                          position: "relative",
                          zIndex: 1,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {Math.round(4820 * askTopFill).toLocaleString("en-US")} LOT
                      </span>
                    </div>

                    <div
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        background: "rgba(239,68,68,0.22)",
                        border: `1.5px solid rgba(239,68,68,${(0.55 + 0.45 * sellWallGlow).toFixed(2)})`,
                        borderRadius: 10,
                        padding: "12px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 16,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${94 * askWallFill}%`,
                          background: "rgba(239,68,68,0.34)",
                        }}
                      />
                      <span style={{ position: "relative", zIndex: 1 }}>ASK 3,665 SELL</span>
                      <span
                        style={{
                          position: "relative",
                          zIndex: 1,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {Math.round(7450 * askWallFill).toLocaleString("en-US")} LOT
                      </span>
                    </div>

                    <div
                      style={{
                        height: 2,
                        background: "rgba(255,255,255,0.25)",
                        margin: "4px 0",
                      }}
                    />

                    <div
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        background: "rgba(59,130,246,0.16)",
                        borderRadius: 10,
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${52 * manualBuyFill}%`,
                          background: "rgba(59,130,246,0.22)",
                        }}
                      />
                      <span style={{ position: "relative", zIndex: 1 }}>MANUAL BUY</span>
                      <span style={{ position: "relative", zIndex: 1 }}>TERLAMBAT</span>
                    </div>

                    <div
                      style={{
                        position: "relative",
                        overflow: "hidden",
                        background: "rgba(59,130,246,0.08)",
                        borderRadius: 10,
                        padding: "10px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#94A3B8",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${28 * bidBotFill}%`,
                          background: "rgba(59,130,246,0.16)",
                        }}
                      />
                      <span style={{ position: "relative", zIndex: 1 }}>BID 3,662</span>
                      <span
                        style={{
                          position: "relative",
                          zIndex: 1,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {Math.round(610 * bidBotFill)} LOT
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#CBD5E1",
                      textAlign: "center",
                    }}
                  >
                    Trader masuk tepat ke tembok seller
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Telemetry Strip synced to "sebelum membuka posisi." */}
            <VoSyncedReveal
              triggerMs={17680}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              distance={20}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "22px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 800, color: "#93C5FD" }}>
                  SAAT MATA MERASA AMAN
                </span>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#EF4444" }}>
                  MOMENTUM SUDAH BERAKHIR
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
// SCENE 4 (18900ms - 27233ms): SPLIT COMPARISON CURVE CARD (Light + Floor)
// ============================================================================
export const Scene4AiVsManualSplit: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 18900 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Curve drawing starts from 0 strictly AFTER 14-frame transition (18900 + 480 = 19380ms)
  const aiCurveProg = msProgress(absMs, 19400, 22400, EXPO_OUT);
  const aiNodeProg = msProgress(absMs, 20380, 21000, EXPO_OUT);
  const aiTpProg = msProgress(absMs, 21200, 22960, EXPO_OUT);
  const aiPipsVal = Math.round(42 * aiTpProg);

  const manualRiseProg = msProgress(absMs, 20000, 22900, EXPO_OUT);
  const manualPeakNodeProg = msProgress(absMs, 23320, 23960, EXPO_OUT);
  const manualDropProg = msProgress(absMs, 23620, 26600, EXPO_OUT);
  const manualPipsVal = Math.round(21 * manualDropProg);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="left"
    >
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5600, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                alignItems: "stretch",
              }}
            >
              {/* Left: Entry Awal AI (+42 PIPS) */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                  border: "2px solid #3B82F6",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "inline-block",
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "6px 14px",
                      borderRadius: 99,
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    AI • 3 DETIK
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#0B1A42",
                      marginTop: 10,
                    }}
                  >
                    Entry Awal AI
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1E40AF" }}>
                    Eksekusi Tepat @ Base
                  </div>
                </div>

                <svg
                  width={380}
                  height={300}
                  viewBox="0 0 380 300"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <clipPath id="s27AiCurveClip">
                      <rect x={0} y={0} width={380 * aiCurveProg} height={300} />
                    </clipPath>
                  </defs>

                  <rect
                    x={14}
                    y={224}
                    width={352}
                    height={54}
                    rx={10}
                    fill="rgba(30,107,255,0.12)"
                  />
                  <text
                    x={190}
                    y={257}
                    textAnchor="middle"
                    fill="#1E40AF"
                    fontSize={14}
                    fontWeight={800}
                  >
                    ZONA BASE TERDETEKSI
                  </text>

                  <g clipPath="url(#s27AiCurveClip)">
                    <path
                      d="M 20 245 C 85 242, 130 220, 185 148 C 235 84, 285 52, 356 44"
                      fill="none"
                      stroke="#1E6BFF"
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  </g>

                  {aiNodeProg > 0.01 && (
                    <g
                      opacity={aiNodeProg}
                      transform={`translate(96, 232) scale(${0.6 + 0.4 * aiNodeProg}) translate(-96, -232)`}
                    >
                      <circle
                        cx={96}
                        cy={232}
                        r={11}
                        fill="#0F3AC2"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                      <rect x={28} y={148} width={136} height={40} rx={10} fill="#0B1A42" />
                      <text
                        x={96}
                        y={173}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={14}
                        fontWeight={900}
                      >
                        BUY @ BASE
                      </text>
                      <line
                        x1={96}
                        y1={188}
                        x2={96}
                        y2={220}
                        stroke="#0B1A42"
                        strokeWidth={2.5}
                      />
                    </g>
                  )}

                  {aiTpProg > 0.05 && (
                    <g opacity={aiTpProg}>
                      <circle
                        cx={332}
                        cy={48}
                        r={10 * aiTpProg}
                        fill="#10B981"
                        stroke="#FFFFFF"
                        strokeWidth={2.5}
                      />
                      <text
                        x={292}
                        y={26}
                        textAnchor="middle"
                        fill="#047857"
                        fontSize={16}
                        fontWeight={900}
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        TP +{aiPipsVal} PIPS
                      </text>
                    </g>
                  )}
                </svg>

                <div
                  style={{
                    background: "#EFF6FF",
                    border: "1.5px solid #93C5FD",
                    borderRadius: 14,
                    padding: 14,
                    textAlign: "center",
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#0F3AC2",
                  }}
                >
                  IKUT NAIK SEJAK AWAL
                </div>
              </div>

              {/* Right: Entry Telat Manual (-21 PIPS) */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                  border: "2px solid #EF4444",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "inline-block",
                      background: "#DC2626",
                      color: "#FFFFFF",
                      padding: "6px 14px",
                      borderRadius: 99,
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    MANUAL • TELAT
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#0B1A42",
                      marginTop: 10,
                    }}
                  >
                    Entry Telat Manual
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#DC2626" }}>
                    Masuk Tepat @ Resistance
                  </div>
                </div>

                <svg
                  width={380}
                  height={300}
                  viewBox="0 0 380 300"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <clipPath id="s27ManualRiseClip">
                      <rect x={0} y={0} width={200 * manualRiseProg} height={300} />
                    </clipPath>
                    <clipPath id="s27ManualDropClip">
                      <rect x={200} y={0} width={180 * manualDropProg} height={300} />
                    </clipPath>
                  </defs>

                  <rect
                    x={14}
                    y={34}
                    width={352}
                    height={54}
                    rx={10}
                    fill="rgba(239,68,68,0.12)"
                  />
                  <text
                    x={190}
                    y={66}
                    textAnchor="middle"
                    fill="#B91C1C"
                    fontSize={14}
                    fontWeight={800}
                  >
                    ZONA RESISTANCE
                  </text>

                  <g clipPath="url(#s27ManualRiseClip)">
                    <path
                      d="M 20 245 C 85 240, 140 120, 200 72"
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth={5}
                      strokeDasharray="6 5"
                    />
                  </g>

                  <g clipPath="url(#s27ManualDropClip)">
                    <path
                      d="M 200 72 C 255 72, 300 182, 356 254"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={6.5}
                      strokeLinecap="round"
                    />
                  </g>

                  {manualPeakNodeProg > 0.01 && (
                    <g
                      opacity={manualPeakNodeProg}
                      transform={`translate(200, 72) scale(${0.65 + 0.35 * manualPeakNodeProg}) translate(-200, -72)`}
                    >
                      <circle
                        cx={200}
                        cy={72}
                        r={12}
                        fill="#EF4444"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                      <rect x={122} y={102} width={156} height={38} rx={9} fill="#DC2626" />
                      <text
                        x={200}
                        y={126}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={14}
                        fontWeight={900}
                      >
                        BUY @ PUCUK
                      </text>
                    </g>
                  )}

                  {manualDropProg > 0.05 && (
                    <text
                      x={316}
                      y={280}
                      textAnchor="middle"
                      fill="#DC2626"
                      fontSize={16}
                      fontWeight={900}
                      opacity={manualDropProg}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      -{manualPipsVal} PIPS
                    </text>
                  )}
                </svg>

                <div
                  style={{
                    background: "#FEF2F2",
                    border: "1.5px solid #FCA5A5",
                    borderRadius: 14,
                    padding: 14,
                    textAlign: "center",
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#DC2626",
                  }}
                >
                  LANGSUNG KENA KOREKSI
                </div>
              </div>
            </div>

            {/* Comparison Footer synced to "momentum terbaik sudah lewat dan pasar siap koreksi tajam" */}
            <VoSyncedReveal
              triggerMs={23320}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              distance={22}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "#0B1A42",
                  color: "#FFFFFF",
                  borderRadius: 24,
                  padding: "22px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 20px 44px rgba(15,58,194,0.28)",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#93C5FD" }}>
                  KEUNGGULAN WAKTU:
                </span>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                  MASUK DI AWAL, BUKAN DI UJUNG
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
// SCENE 5 (26800ms - 39900ms): AI EARLY ENTRY OHLC (Dark)
// ============================================================================
const S5_EARLY_CANDLES: OhlcBar[] = [
  { x: 34, wTop: 436, wBot: 478, bTop: 446, bH: 20, up: false },
  { x: 72, wTop: 428, wBot: 472, bTop: 440, bH: 22, up: true },
  { x: 110, wTop: 388, wBot: 450, bTop: 398, bH: 40, up: true },
  { x: 148, wTop: 342, wBot: 408, bTop: 352, bH: 46, up: true },
  { x: 186, wTop: 312, wBot: 366, bTop: 324, bH: 32, up: true },
  { x: 224, wTop: 318, wBot: 354, bTop: 326, bH: 18, up: false },
  { x: 262, wTop: 274, wBot: 348, bTop: 286, bH: 50, up: true },
  { x: 300, wTop: 234, wBot: 298, bTop: 246, bH: 42, up: true },
  { x: 338, wTop: 238, wBot: 276, bTop: 248, bH: 18, up: false },
  { x: 376, wTop: 194, wBot: 268, bTop: 206, bH: 50, up: true },
  { x: 414, wTop: 162, wBot: 220, bTop: 174, bH: 34, up: true },
  { x: 452, wTop: 168, wBot: 206, bTop: 176, bH: 18, up: false },
  { x: 490, wTop: 132, wBot: 198, bTop: 142, bH: 44, up: true },
  { x: 528, wTop: 106, wBot: 156, bTop: 116, bH: 28, up: true },
  { x: 566, wTop: 88, wBot: 130, bTop: 98, bH: 22, up: true },
  { x: 604, wTop: 74, wBot: 114, bTop: 84, bH: 20, up: true },
  { x: 642, wTop: 82, wBot: 128, bTop: 90, bH: 26, up: false },
  { x: 680, wTop: 106, wBot: 152, bTop: 116, bH: 24, up: false },
  { x: 718, wTop: 102, wBot: 144, bTop: 114, bH: 18, up: true },
  { x: 756, wTop: 94, wBot: 136, bTop: 104, bH: 18, up: true },
];

export const Scene5AiEarlyBaseOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // All elements start from 0 strictly after transition (26800 + 450 = 27250ms)
  const chartProg = msProgress(absMs, 27260, 38600, EXPO_OUT);
  const entryBadgeProg = msProgress(absMs, 28380, 29050, EXPO_OUT);
  const scalvexBadgeProg = msProgress(absMs, 32340, 33100, EXPO_OUT);
  const xau247Prog = msProgress(absMs, 35560, 36400, EXPO_OUT);
  const tpHitProg = msProgress(absMs, 36900, 38200, EXPO_OUT);

  const tpPips = (37.5 * tpHitProg).toFixed(1);
  const livePrice = (2626.5 + 37.5 * chartProg).toFixed(1);
  const livePriceY = interpolate(chartProg, [0, 1], [440, 72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EXPO_OUT,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="zoom"
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 5540, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 10500, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: "26px",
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
                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    EA SCALVEX • XAU/USD REAL-TIME AI
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    Deteksi Dini @ Base → Kunci TP
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span
                    style={{
                      background: "rgba(96, 165, 250, 0.20)",
                      border: "1.5px solid #60A5FA",
                      color: "#DBEAFE",
                      padding: "8px 14px",
                      borderRadius: 12,
                      fontSize: 15,
                      fontWeight: 900,
                      opacity: Math.max(0.25, xau247Prog),
                      transform: `scale(${0.86 + 0.14 * xau247Prog})`,
                    }}
                  >
                    XAU/USD 24/7
                  </span>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "8px 16px",
                      borderRadius: 12,
                      fontSize: 16,
                      fontWeight: 900,
                      transform: `scale(${0.86 + 0.14 * scalvexBadgeProg})`,
                    }}
                  >
                    3.0 DETIK
                  </span>
                </div>
              </div>

              <svg
                width={880}
                height={540}
                viewBox="0 0 880 540"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Price Lines & Y-Axis Ticks at x=790 */}
                <line
                  x1={16}
                  y1={86}
                  x2={778}
                  y2={86}
                  stroke="rgba(16,185,129,0.45)"
                  strokeWidth={2}
                  strokeDasharray="7 5"
                />
                <text x={790} y={92} fill="#6EE7B7" fontSize={17} fontWeight={800}>
                  2,664
                </text>
                <line x1={16} y1={205} x2={778} y2={205} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={211} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,652
                </text>
                <line x1={16} y1={325} x2={778} y2={325} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={331} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,640
                </text>
                <line
                  x1={16}
                  y1={435}
                  x2={778}
                  y2={435}
                  stroke="rgba(96,165,250,0.50)"
                  strokeWidth={2}
                  strokeDasharray="7 5"
                />
                <text x={790} y={441} fill="#60A5FA" fontSize={17} fontWeight={800}>
                  2,626
                </text>

                {/* Base Demand Zone */}
                <rect
                  x={16}
                  y={425}
                  width={762 * Math.max(0.15, entryBadgeProg)}
                  height={60}
                  fill="rgba(59,130,246,0.14)"
                />

                {/* 20 Tight OHLC Candles spanning x=34..756 */}
                {S5_EARLY_CANDLES.map((c, idx) => {
                  const threshold = idx / S5_EARLY_CANDLES.length;
                  const localP = interpolate(
                    chartProg,
                    [threshold, threshold + 0.08],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  if (localP <= 0.01) return null;
                  const color = c.up ? "#3B82F6" : "#EF4444";
                  const midY = c.bTop + c.bH / 2;
                  return (
                    <g
                      key={idx}
                      transform={`translate(${c.x}, ${midY}) scale(1, ${localP}) translate(${-c.x}, ${-midY})`}
                    >
                      <line
                        x1={c.x}
                        y1={c.wTop}
                        x2={c.x}
                        y2={c.wBot}
                        stroke={color}
                        strokeWidth={2.8}
                        strokeLinecap="round"
                      />
                      <rect
                        x={c.x - 11}
                        y={c.bTop}
                        width={22}
                        height={c.bH}
                        rx={3}
                        fill={color}
                      />
                    </g>
                  );
                })}

                {/* Entry Marker @ Base synced to 28380ms ("awal pergerakan") */}
                {entryBadgeProg > 0.01 && (
                  <g
                    opacity={entryBadgeProg}
                    transform={`translate(110, 435) scale(${0.65 + 0.35 * entryBadgeProg}) translate(-110, -435)`}
                  >
                    <circle
                      cx={110}
                      cy={435}
                      r={11}
                      fill="#3B82F6"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect x={34} y={486} width={236} height={40} rx={10} fill="#1E6BFF" />
                    <text
                      x={152}
                      y={512}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      ENTRY BUY AI @ BASE
                    </text>
                  </g>
                )}

                {/* TP Hit Marker */}
                {tpHitProg > 0.01 && (
                  <g
                    opacity={tpHitProg}
                    transform={`translate(604, 86) scale(${0.65 + 0.35 * tpHitProg}) translate(-604, -86)`}
                  >
                    <circle
                      cx={604}
                      cy={86}
                      r={11}
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect x={496} y={24} width={216} height={40} rx={10} fill="#059669" />
                    <text
                      x={604}
                      y={50}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={17}
                      fontWeight={900}
                    >
                      TP TERKUNCI ✓
                    </text>
                  </g>
                )}

                {/* Live Price Pill */}
                <g transform={`translate(780, ${livePriceY})`}>
                  <rect
                    x={0}
                    y={0}
                    width={92}
                    height={30}
                    rx={7}
                    fill={tpHitProg > 0.5 ? "#059669" : "#1E6BFF"}
                  />
                  <text
                    x={46}
                    y={21}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={16}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {livePrice}
                  </text>
                </g>
              </svg>
            </div>

            {/* Bottom 3-Card Spec Row synced to BUY @ BASE / EA Scalvex / XAU/USD 24/7 + TP */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
              }}
            >
              <VoSyncedReveal triggerMs={28380} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "18px 20px",
                    borderRadius: 20,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#93C5FD" }}>
                    BUY @ BASE
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                    2,626.5
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={32340} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "18px 20px",
                    borderRadius: 20,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#93C5FD" }}>
                    AUTO SL
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#60A5FA" }}>
                    2,619.0
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={35560} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "18px 20px",
                    borderRadius: 20,
                    textAlign: "center",
                    borderColor: "rgba(16,185,129,0.55)",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#6EE7B7" }}>
                    TP TERKUNCI
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    +{tpPips} PIPS
                  </div>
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
// SCENE 6 (39433ms - 45267ms): 3-SESSION WATCHDOG + LIVE EXECUTION BEATS (Dark)
// ============================================================================
const S6_SESSIONS = [
  {
    id: "asia",
    time: "07:00 – 15:00 WIB",
    name: "SESI ASIA",
    desc: "Baca Range & Breakout Awal",
    path: "M 8 46 L 44 38 L 78 44 L 116 26 L 154 32 L 194 18 L 232 22",
    dotX: 194,
    dotY: 18,
    active: false,
  },
  {
    id: "london",
    time: "14:00 – 22:00 WIB",
    name: "SESI LONDON",
    desc: "Deteksi Volatilitas & Sentimen",
    path: "M 8 54 L 46 48 L 82 22 L 122 36 L 160 14 L 198 28 L 232 10",
    dotX: 160,
    dotY: 14,
    active: true,
  },
  {
    id: "ny",
    time: "19:00 – 04:00 WIB",
    name: "SESI NEW YORK",
    desc: "Eksekusi Cepat Saat Rilis Data",
    path: "M 8 28 L 48 48 L 86 38 L 124 58 L 162 20 L 200 14 L 232 24",
    dotX: 200,
    dotY: 14,
    active: false,
  },
];

export const Scene6WatchdogThreeSessions: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 39433 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // All sparklines & execution beats start from 0 strictly after 14-frame transition (39433 + 480 = 39913ms)
  const sparkProg = msProgress(absMs, 39920, 41600, EXPO_OUT);
  const buyBeatP = msProgress(absMs, 40960, 41420, EXPO_OUT);
  const sellBeatP = msProgress(absMs, 41920, 42360, EXPO_OUT);
  const slBeatP = msProgress(absMs, 42460, 42960, EXPO_OUT);
  const tpBeatP = msProgress(absMs, 43240, 43800, EXPO_OUT);
  const threeSecP = msProgress(absMs, 44760, 45180, EXPO_OUT);
  const execClockSec = (3.0 * threeSecP).toFixed(1);

  const execBeats = [
    { label: "BUY", sub: "EKSEKUSI", p: buyBeatP, bg: "#1E6BFF", border: "#60A5FA" },
    { label: "SELL", sub: "REVERSAL", p: sellBeatP, bg: "#DC2626", border: "#F87171" },
    { label: "STOP LOSS", sub: "ANTI-MC", p: slBeatP, bg: "#0F3AC2", border: "#93C5FD" },
    { label: "TAKE PROFIT", sub: "TERKUNCI", p: tpBeatP, bg: "#059669", border: "#6EE7B7" },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="right"
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5000, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 15 }}>
            {/* Header Matrix Card */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "22px 28px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  XAU/USD • WATCHDOG ENGINE
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                  Siaga Penuh 3 Sesi Dunia
                </div>
              </div>
              <div
                style={{
                  background: "#1E6BFF",
                  color: "#FFFFFF",
                  padding: "10px 20px",
                  borderRadius: 14,
                  fontSize: 19,
                  fontWeight: 900,
                  boxShadow: "0 0 28px rgba(30,107,255,0.55)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {threeSecP > 0.05 ? `${execClockSec} DETIK` : "0ms RAGU"}
              </div>
            </div>

            {/* 3 Session Cards */}
            {S6_SESSIONS.map((s, idx) => {
              const rowReveal = msProgress(
                absMs,
                39920 + idx * 240,
                40460 + idx * 240,
                EXPO_OUT
              );
              const pulseR = 6 + Math.sin(frame / 4 + idx) * 1.5;
              return (
                <div
                  key={s.id}
                  style={{
                    ...GLASS_DARK,
                    padding: "20px 26px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 18,
                    borderColor: s.active
                      ? "rgba(96,165,250,0.65)"
                      : "rgba(147,197,253,0.36)",
                    opacity: Math.max(0.12, rowReveal),
                    transform: `translateY(${(1 - rowReveal) * 16}px)`,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                      {s.time}
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                      {s.name}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#BFDBFE" }}>
                      {s.desc}
                    </div>
                  </div>
                  <svg width={240} height={72} viewBox="0 0 240 72">
                    <defs>
                      <clipPath id={`s27Spark-${s.id}`}>
                        <rect x={0} y={0} width={240 * sparkProg} height={72} />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#s27Spark-${s.id})`}>
                      <path
                        d={s.path}
                        fill="none"
                        stroke={s.active ? "#3B82F6" : "#60A5FA"}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                      <circle cx={s.dotX} cy={s.dotY} r={pulseR} fill="#FFFFFF" />
                    </g>
                  </svg>
                  <div
                    style={{
                      background: s.active ? "#1E6BFF" : "rgba(30,107,255,0.24)",
                      border: s.active ? "none" : "1.5px solid #60A5FA",
                      color: "#FFFFFF",
                      padding: "10px 18px",
                      borderRadius: 14,
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    0ms RAGU
                  </div>
                </div>
              );
            })}

            {/* Live Execution Beats Popping on BUY (40960), SELL (41920), Stop Loss (42460), Take Profit (43240) */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 12,
              }}
            >
              {execBeats.map((b) => (
                <div
                  key={b.label}
                  style={{
                    background:
                      b.p > 0.1
                        ? b.bg
                        : "rgba(10, 24, 66, 0.72)",
                    border: `1.5px solid ${b.p > 0.1 ? b.border : "rgba(147,197,253,0.22)"}`,
                    borderRadius: 18,
                    padding: "14px 10px",
                    textAlign: "center",
                    transform: `scale(${0.86 + 0.14 * b.p})`,
                    opacity: 0.35 + 0.65 * b.p,
                    boxShadow:
                      b.p > 0.5 ? `0 12px 26px ${b.bg}66` : undefined,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#DBEAFE" }}>
                    {b.sub}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: "#FFFFFF", marginTop: 2 }}>
                    {b.label}
                  </div>
                </div>
              ))}
            </div>

            {/* 24/7 Continuity Footer synced to "3 detik" (44760ms) */}
            <VoSyncedReveal
              triggerMs={44760}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              distance={18}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "18px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 800, color: "#93C5FD" }}>
                  EKSEKUSI LENGKAP 3 DETIK
                </span>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>
                  TIDAK PERNAH TERTINGGAL MOMENTUM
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
// SCENE 7 (44800ms - 50233ms): ORB + EKSEKUSI 3 DETIK MONITOR + 3 PILLS (Light + Floor)
// ============================================================================
export const Scene7OrbThreeSecSetup: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // All internal progress animates strictly from 0 after 14-frame transition (44800 + 480 = 45280ms)
  const orbSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: SNAPPY_SPRING,
  });
  const monitorProg = msProgress(absMs, 45280, 46100, EXPO_OUT);
  const setupTimer = (3.0 * monitorProg).toFixed(1);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="zoom"
    >
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "0.84fr 1.16fr",
                gap: 18,
                alignItems: "center",
              }}
            >
              {/* Left: ScalvexOrb size={212} confident, zero chest mini-card */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  opacity: Math.max(0.15, orbSpring),
                  transform: `scale(${0.86 + 0.14 * orbSpring})`,
                }}
              >
                <ScalvexOrb
                  size={212}
                  expression="confident"
                  withTie={true}
                  withCard={false}
                />
              </div>

              {/* Right: Floating EKSEKUSI 3 DETIK Monitor */}
              <div
                style={{
                  transform: `perspective(900px) rotateY(-10deg) scale(${0.92 + 0.08 * monitorProg})`,
                  opacity: Math.max(0.15, monitorProg),
                }}
              >
                <div
                  style={{
                    background:
                      "linear-gradient(155deg, #0E3494 0%, #051136 100%)",
                    border: "2px solid rgba(255,255,255,0.88)",
                    borderRadius: 28,
                    padding: 26,
                    boxShadow: "0 30px 60px rgba(15,58,194,0.34)",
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
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      SETUP TERDETEKSI
                    </span>
                    <span
                      style={{
                        background: "#1E6BFF",
                        color: "#FFFFFF",
                        padding: "5px 12px",
                        borderRadius: 99,
                        fontSize: 14,
                        fontWeight: 900,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {setupTimer}s
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 1.15,
                    }}
                  >
                    EKSEKUSI 3 DETIK
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        background: "rgba(59,130,246,0.22)",
                        border: "1px solid rgba(147,197,253,0.4)",
                        borderRadius: 12,
                        padding: 12,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD" }}>
                        ARAH
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#FFFFFF" }}>
                        BUY / SELL
                      </div>
                    </div>
                    <div
                      style={{
                        background: "rgba(59,130,246,0.22)",
                        border: "1px solid rgba(147,197,253,0.4)",
                        borderRadius: 12,
                        padding: 12,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD" }}>
                        PENGAMAN
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#FFFFFF" }}>
                        SL &amp; TP
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "rgba(16,185,129,0.20)",
                      border: "1px solid rgba(110,231,183,0.5)",
                      borderRadius: 12,
                      padding: "10px 14px",
                      textAlign: "center",
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#6EE7B7",
                    }}
                  >
                    OTOMATIS TANPA RAGU ✓
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Pills: ANTI-MC (46140ms), RP 0 BIAYA MEMBER (47200ms), RP 0 BAGI HASIL (48440ms) */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "0.78fr 1.18fr 1.04fr",
                gap: 12,
              }}
            >
              <VoSyncedReveal triggerMs={46140} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    background: "#0B1A42",
                    border: "1.5px solid rgba(255,255,255,0.75)",
                    borderRadius: 20,
                    padding: "22px 14px",
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    boxShadow: "0 18px 36px rgba(15,58,194,0.28)",
                  }}
                >
                  ANTI-MC
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={47200} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    background: "#0B1A42",
                    border: "1.5px solid rgba(96,165,250,0.85)",
                    borderRadius: 20,
                    padding: "22px 14px",
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#60A5FA",
                    boxShadow: "0 18px 36px rgba(15,58,194,0.28)",
                  }}
                >
                  RP 0 BIAYA MEMBER
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={48440} sceneStartMs={sceneStartMs} floatAmplitude={0}>
                <div
                  style={{
                    background: "#0B1A42",
                    border: "1.5px solid rgba(255,255,255,0.75)",
                    borderRadius: 20,
                    padding: "22px 14px",
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    boxShadow: "0 18px 36px rgba(15,58,194,0.28)",
                  }}
                >
                  RP 0 BAGI HASIL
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
// SCENE 8 (49767ms - 53934ms): FLOATING HORIZON CTA BANNER (Light + Floor)
// ============================================================================
export const Scene8FloatingHorizonCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 49767 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const bannerSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: SNAPPY_SPRING,
  });
  const sheenLeft = interpolate(absMs, [50230, 53500], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="up"
    >
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 6, curve: "expoOut" },
            { ms: 2200, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                width: "100%",
                background:
                  "linear-gradient(150deg, #0E3494 0%, #051136 100%)",
                border: "2.5px solid rgba(255,255,255,0.92)",
                borderRadius: 36,
                padding: "44px 38px",
                boxShadow: "0 40px 80px rgba(15,58,194,0.38)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                textAlign: "center",
                transform: `scale(${0.92 + 0.08 * bannerSpring})`,
              }}
            >
              {/* Moving Specular Sheen */}
              <div
                style={{
                  position: "absolute",
                  top: "-20%",
                  bottom: "-20%",
                  left: `${sheenLeft}%`,
                  width: "30%",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.18) 50%, transparent 100%)",
                  transform: "skewX(-20deg)",
                  pointerEvents: "none",
                }}
              />

              <div style={{ display: "flex", gap: 12, position: "relative", zIndex: 2 }}>
                <span
                  style={{
                    background: "rgba(96,165,250,0.22)",
                    border: "1px solid rgba(147,197,253,0.45)",
                    color: "#DBEAFE",
                    padding: "8px 20px",
                    borderRadius: 99,
                    fontSize: 17,
                    fontWeight: 800,
                  }}
                >
                  XAU/USD AI
                </span>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "8px 20px",
                    borderRadius: 99,
                    fontSize: 17,
                    fontWeight: 800,
                  }}
                >
                  EKSEKUSI 3 DETIK
                </span>
                <span
                  style={{
                    background: "rgba(96,165,250,0.22)",
                    border: "1px solid rgba(147,197,253,0.45)",
                    color: "#DBEAFE",
                    padding: "8px 20px",
                    borderRadius: 99,
                    fontSize: 17,
                    fontWeight: 800,
                  }}
                >
                  24/7 NON-STOP
                </span>
              </div>

              <VoSyncedReveal
                triggerMs={50240}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
              >
                <div
                  style={{
                    fontSize: 74,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.05,
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  EA SCALVEX
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={51000}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    color: "#BFDBFE",
                    letterSpacing: "0.04em",
                    position: "relative",
                    zIndex: 2,
                  }}
                >
                  ROBOT TRADING CANGGIH ANTI-MC
                </div>
              </VoSyncedReveal>

              <div
                style={{
                  width: "100%",
                  height: 2,
                  background: "rgba(147,197,253,0.26)",
                  position: "relative",
                  zIndex: 2,
                }}
              />

              <VoSyncedReveal
                triggerMs={52560}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ width: "100%", position: "relative", zIndex: 2 }}
              >
                <div
                  style={{
                    width: "100%",
                    background:
                      "linear-gradient(112deg, #FFFFFF 0%, #DBEAFE 55%, #93C5FD 100%)",
                    color: "#0B1A42",
                    borderRadius: 20,
                    padding: "18px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 20, fontWeight: 800 }}>
                    TANPA BIAYA MEMBER &amp; BAGI HASIL
                  </span>
                  <span style={{ fontSize: 26, fontWeight: 900, color: "#0F3AC2" }}>
                    www.ea925.com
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
