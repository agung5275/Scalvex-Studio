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
import { ScalvexOrb, ScalvexShimmerPill } from "./ScalvexPrimitives";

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
// SCENE 1 (0ms - 7450ms): CLUTTERED 5-INDICATOR OHLC + RSI/MACD (Dark)
// ============================================================================
type S1Candle = {
  x: number;
  wTop: number;
  wBot: number;
  bTop: number;
  bH: number;
  up: boolean;
  macdH: number;
  macdUp: boolean;
};

const S1_CANDLES: S1Candle[] = [
  { x: 34, wTop: 260, wBot: 328, bTop: 272, bH: 38, up: true, macdH: 22, macdUp: true },
  { x: 72, wTop: 220, wBot: 282, bTop: 232, bH: 36, up: true, macdH: 44, macdUp: true },
  { x: 110, wTop: 205, wBot: 262, bTop: 218, bH: 26, up: false, macdH: 32, macdUp: true },
  { x: 148, wTop: 154, wBot: 232, bTop: 168, bH: 48, up: true, macdH: 54, macdUp: true },
  { x: 186, wTop: 128, wBot: 195, bTop: 140, bH: 36, up: true, macdH: 18, macdUp: false },
  { x: 224, wTop: 138, wBot: 215, bTop: 150, bH: 46, up: false, macdH: 38, macdUp: false },
  { x: 262, wTop: 182, wBot: 245, bTop: 194, bH: 28, up: true, macdH: 26, macdUp: false },
  { x: 300, wTop: 150, wBot: 218, bTop: 162, bH: 36, up: true, macdH: 20, macdUp: true },
  { x: 338, wTop: 168, wBot: 262, bTop: 180, bH: 62, up: false, macdH: 48, macdUp: false },
  { x: 376, wTop: 228, wBot: 308, bTop: 242, bH: 48, up: false, macdH: 56, macdUp: false },
  { x: 414, wTop: 255, wBot: 318, bTop: 268, bH: 26, up: true, macdH: 32, macdUp: false },
  { x: 452, wTop: 192, wBot: 275, bTop: 206, bH: 54, up: true, macdH: 36, macdUp: true },
  { x: 490, wTop: 176, wBot: 238, bTop: 190, bH: 30, up: false, macdH: 16, macdUp: true },
  { x: 528, wTop: 210, wBot: 302, bTop: 222, bH: 60, up: false, macdH: 44, macdUp: false },
  { x: 566, wTop: 274, wBot: 345, bTop: 286, bH: 40, up: false, macdH: 52, macdUp: false },
  { x: 604, wTop: 262, wBot: 330, bTop: 276, bH: 32, up: true, macdH: 26, macdUp: true },
  { x: 642, wTop: 224, wBot: 294, bTop: 236, bH: 40, up: true, macdH: 40, macdUp: true },
  { x: 680, wTop: 240, wBot: 332, bTop: 252, bH: 64, up: false, macdH: 48, macdUp: false },
  { x: 718, wTop: 305, wBot: 378, bTop: 318, bH: 44, up: false, macdH: 60, macdUp: false },
  { x: 756, wTop: 342, wBot: 404, bTop: 354, bH: 32, up: false, macdH: 54, macdUp: false },
];

const S1_PILLS = [
  { label: "EMA 9", bg: "rgba(59,130,246,0.22)", border: "#60A5FA", color: "#DBEAFE", triggerMs: 1480 },
  { label: "SMA 21", bg: "rgba(245,158,11,0.22)", border: "#FBBF24", color: "#FEF3C7", triggerMs: 1840 },
  { label: "EMA 50", bg: "rgba(168,85,247,0.24)", border: "#C084FC", color: "#F3E8FF", triggerMs: 2200 },
  { label: "RSI 14", bg: "rgba(34,211,238,0.20)", border: "#22D3EE", color: "#CFFAFE", triggerMs: 2560 },
  { label: "MACD", bg: "rgba(239,68,68,0.24)", border: "#F87171", color: "#FEE2E2", triggerMs: 2920 },
];

const S1_SIGNAL_TAGS = [
  { x: 148, y: 84, text: "BELI?", bg: "#1E6BFF", triggerMs: 1950 },
  { x: 292, y: 96, text: "JUAL?", bg: "#EF4444", triggerMs: 2450 },
  { x: 414, y: 128, text: "BELI?", bg: "#1E6BFF", triggerMs: 2950 },
  { x: 634, y: 170, text: "JUAL?", bg: "#EF4444", triggerMs: 3450 },
];

export const Scene1ClutteredChart: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles draw strictly from 0 across 320..3660ms
  const candleProg = msProgress(absMs, 320, 3660, FLUID_EASE);
  // Clutter MAs & RSI/MACD sweep in 1480..4400ms
  const maProg = msProgress(absMs, 1480, 4100, EXPO_OUT);
  const subPaneProg = msProgress(absMs, 2200, 4400, FLUID_EASE);

  // "chart hampir tidak kelihatan" (3660..5260ms): candles dim beneath clutter & overload haze
  const clutterDimProg = msProgress(absMs, 3660, 5260, FLUID_EASE);
  const candleOpacity = interpolate(clutterDimProg, [0, 1], [1, 0.28]);
  const conflictBadgeProg = msProgress(absMs, 3660, 4180, EXPO_OUT);

  // "tetap saja minus" (6260..7180ms): result flips to -$540
  const minusFlipProg = msProgress(absMs, 6260, 7180, EXPO_OUT);
  const minusAmount = Math.round(540 * minusFlipProg);
  const priceTagProg = msProgress(absMs, 3400, 3900, EXPO_OUT);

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
            { ms: 3660, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6260, zoom: 1.018, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Top 5 Indicator Chips snapping in 1480..2920ms */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              {S1_PILLS.map((pill) => {
                const p = msProgress(absMs, pill.triggerMs, pill.triggerMs + 340, EXPO_OUT);
                return (
                  <span
                    key={pill.label}
                    style={{
                      flex: 1,
                      textAlign: "center",
                      background: pill.bg,
                      border: `1.5px solid ${pill.border}`,
                      color: pill.color,
                      padding: "10px 8px",
                      borderRadius: 14,
                      fontSize: 16,
                      fontWeight: 800,
                      transform: `translateY(${(1 - p) * -14}px) scale(${0.86 + 0.14 * p})`,
                      opacity: p,
                    }}
                  >
                    {pill.label}
                  </span>
                );
              })}
            </div>

            {/* Full-Width Cluttered OHLC Terminal + Sub-Pane */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "24px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 800, color: "#93C5FD" }}>
                  XAU/USD • M15 • 5 INDIKATOR BENTROK
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "6px 14px",
                    borderRadius: 10,
                    opacity: 0.25 + 0.75 * conflictBadgeProg,
                    transform: `scale(${0.88 + 0.12 * conflictBadgeProg})`,
                  }}
                >
                  KONFLIK SINYAL
                </span>
              </div>

              <svg
                width={880}
                height={680}
                viewBox="0 0 880 680"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <clipPath id="s25MaClip">
                    <rect x={20} y={0} width={758 * maProg} height={430} />
                  </clipPath>
                  <clipPath id="s25RsiClip">
                    <rect x={20} y={460} width={758 * subPaneProg} height={220} />
                  </clipPath>
                </defs>

                {/* Main Chart Grid & Y-Axis Ticks at x=790 */}
                <line x1={20} y1={60} x2={778} y2={60} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={66} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,648
                </text>
                <line x1={20} y1={165} x2={778} y2={165} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={171} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,636
                </text>
                <line x1={20} y1={270} x2={778} y2={270} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={276} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,624
                </text>
                <line x1={20} y1={375} x2={778} y2={375} stroke="rgba(147,197,253,0.14)" />
                <text x={790} y={381} fill="#FCA5A5" fontSize={17} fontWeight={800}>
                  3,612
                </text>

                {/* 20 Tight OHLC Candles x=34..756 dimming on clutterDimProg */}
                <g opacity={candleOpacity}>
                  {S1_CANDLES.map((c, idx) => {
                    const threshold = idx / S1_CANDLES.length;
                    const localP = interpolate(
                      candleProg,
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
                          strokeWidth={2.6}
                          strokeLinecap="round"
                        />
                        <rect
                          x={c.x - 10}
                          y={c.bTop}
                          width={20}
                          height={c.bH}
                          rx={3}
                          fill={color}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Subtle clutter veil dimming chart visibility */}
                {clutterDimProg > 0.02 && (
                  <rect
                    x={20}
                    y={32}
                    width={758}
                    height={392}
                    rx={12}
                    fill={`rgba(6, 16, 48, ${(0.36 * clutterDimProg).toFixed(2)})`}
                  />
                )}

                {/* 3 Tangling Moving Average Curves */}
                <g clipPath="url(#s25MaClip)">
                  <path
                    d="M 24 295 C 95 215, 165 130, 235 190 C 305 245, 365 290, 445 225 C 520 170, 585 320, 650 250 C 705 200, 735 350, 766 372"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth={4.5}
                    opacity={0.96}
                  />
                  <path
                    d="M 24 265 C 110 255, 185 160, 260 185 C 340 212, 410 260, 495 245 C 565 232, 625 290, 690 278 C 725 272, 748 332, 766 346"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth={4.5}
                    opacity={0.94}
                  />
                  <path
                    d="M 24 220 C 120 200, 210 210, 300 202 C 390 194, 470 232, 560 262 C 635 288, 705 302, 766 322"
                    fill="none"
                    stroke="#C084FC"
                    strokeWidth={4.5}
                    opacity={0.92}
                  />
                </g>

                {/* Conflicting BELI? / JUAL? Signal Tags */}
                {S1_SIGNAL_TAGS.map((tag, i) => {
                  const p = msProgress(absMs, tag.triggerMs, tag.triggerMs + 320, EXPO_OUT);
                  if (p <= 0.01) return null;
                  const cx = tag.x + 48;
                  const cy = tag.y + 17;
                  return (
                    <g
                      key={i}
                      opacity={p}
                      transform={`translate(${cx}, ${cy}) scale(${0.7 + 0.3 * p}) translate(${-cx}, ${-cy})`}
                    >
                      <rect
                        x={tag.x}
                        y={tag.y}
                        width={96}
                        height={34}
                        rx={8}
                        fill={tag.bg}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                      />
                      <text
                        x={cx}
                        y={tag.y + 23}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={16}
                        fontWeight={900}
                      >
                        {tag.text}
                      </text>
                    </g>
                  );
                })}

                {/* Current Price Tag */}
                {priceTagProg > 0.02 && (
                  <g opacity={priceTagProg}>
                    <rect x={780} y={362} width={88} height={28} rx={6} fill="#EF4444" />
                    <text
                      x={824}
                      y={382}
                      textAnchor="middle"
                      fill="#FFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      3,610.5
                    </text>
                  </g>
                )}

                {/* Sub-pane Divider */}
                <line
                  x1={20}
                  y1={432}
                  x2={868}
                  y2={432}
                  stroke="rgba(147,197,253,0.35)"
                  strokeWidth={2}
                />
                <text x={24} y={460} fill="#22D3EE" fontSize={15} fontWeight={800}>
                  RSI(14) {(48.2 * subPaneProg).toFixed(1)}
                </text>
                <text x={160} y={460} fill="#F87171" fontSize={15} fontWeight={800}>
                  MACD -{(2.41 * subPaneProg).toFixed(2)} • OVERLOAD
                </text>

                {/* RSI Oscillating Line + MACD Histogram Sub-Pane */}
                <rect
                  x={20}
                  y={472}
                  width={758}
                  height={190}
                  rx={12}
                  fill="rgba(4,12,34,0.65)"
                  stroke="rgba(96,165,250,0.22)"
                />
                <line
                  x1={20}
                  y1={518}
                  x2={778}
                  y2={518}
                  stroke="rgba(147,197,253,0.16)"
                  strokeDasharray="5 5"
                />
                <text x={790} y={524} fill="#93C5FD" fontSize={15} fontWeight={700}>
                  70
                </text>
                <line
                  x1={20}
                  y1={614}
                  x2={778}
                  y2={614}
                  stroke="rgba(147,197,253,0.16)"
                  strokeDasharray="5 5"
                />
                <text x={790} y={620} fill="#93C5FD" fontSize={15} fontWeight={700}>
                  30
                </text>

                {/* MACD Histogram Bars growing from baseline 588 */}
                {S1_CANDLES.map((c, idx) => {
                  const threshold = idx / S1_CANDLES.length;
                  const barP = interpolate(
                    subPaneProg,
                    [threshold, threshold + 0.12],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  if (barP <= 0.01) return null;
                  const h = c.macdH * barP;
                  const barY = c.macdUp ? 588 - h : 588;
                  return (
                    <rect
                      key={idx}
                      x={c.x - 4}
                      y={barY}
                      width={14}
                      height={h}
                      fill={c.macdUp ? "#3B82F6" : "#EF4444"}
                      opacity={c.macdUp ? 0.72 : 0.78}
                    />
                  );
                })}

                {/* Tangled RSI Line */}
                <g clipPath="url(#s25RsiClip)">
                  <path
                    d="M 30 572 L 72 528 L 110 554 L 148 504 L 186 536 L 224 584 L 262 558 L 300 542 L 338 606 L 376 626 L 414 588 L 452 532 L 490 562 L 528 614 L 566 632 L 604 582 L 642 544 L 680 608 L 718 634 L 756 624"
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth={3.5}
                  />
                </g>
              </svg>

              {/* Final Result Flip Bar on "tetap saja minus" (6260..7180ms) */}
              <div
                style={{
                  background: `rgba(239, 68, 68, ${(0.12 + 0.14 * minusFlipProg).toFixed(2)})`,
                  border: `1.5px solid rgba(239, 68, 68, ${(0.35 + 0.45 * minusFlipProg).toFixed(2)})`,
                  borderRadius: 16,
                  padding: "14px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow:
                    minusFlipProg > 0.2
                      ? `0 0 ${Math.round(24 * minusFlipProg)}px rgba(239, 68, 68, 0.35)`
                      : "none",
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 800, color: "#FECACA" }}>
                  CHART PENUH INDIKATOR • EKSEKUSI RAGU
                </span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#EF4444",
                    fontVariantNumeric: "tabular-nums",
                    transform: `scale(${0.92 + 0.1 * minusFlipProg})`,
                  }}
                >
                  HASIL: -${minusAmount}
                </span>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (7450ms - 17330ms): 3-STAGE EXECUTION FUNNEL (Light + Floor Horizon)
// ============================================================================
export const Scene2ExecutionFunnel: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7433 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Funnel connectors draw top-to-bottom
  const chev1Prog = msProgress(absMs, 9500, 10140, EXPO_OUT);
  const chev2Prog = msProgress(absMs, 10700, 11260, EXPO_OUT);

  // Stage 3 loss counter strictly from 0 across 11400..14400ms
  const lossProg = msProgress(absMs, 11400, 14400, FLUID_EASE);
  const lossAmount = Math.round(540 * lossProg);

  // Active pulse when VO concludes "indikator yang kurang canggih atau kurang banyak" (14880..17220ms)
  const insightGlow = msProgress(absMs, 14880, 17220, FLUID_EASE);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 4200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8500, zoom: 1.018, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 14 }}>
            {/* Stage 1: Analisa 5 Indikator ✓ (8020ms) */}
            <VoSyncedReveal
              triggerMs={8020}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="down"
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  width: "100%",
                  padding: "28px 34px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderLeft: "8px solid #1E6BFF",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#1E6BFF",
                      letterSpacing: "0.06em",
                    }}
                  >
                    TAHAP 01 • PERSIAPAN
                  </span>
                  <span style={{ fontSize: 30, fontWeight: 900, color: "#0B1A42" }}>
                    Analisa 5 Indikator
                  </span>
                  <span style={{ fontSize: 17, fontWeight: 600, color: "#475569" }}>
                    Layar penuh garis, setup terlihat valid
                  </span>
                </div>
                <div
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 20,
                    background: "linear-gradient(145deg, #3B82F6, #0F3AC2)",
                    color: "#FFFFFF",
                    fontSize: 38,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 12px 24px rgba(30, 107, 255, 0.32)",
                  }}
                >
                  ✓
                </div>
              </div>
            </VoSyncedReveal>

            {/* Funnel Connector 1 -> 2 */}
            <svg
              width={64}
              height={34}
              viewBox="0 0 64 34"
              style={{
                opacity: chev1Prog,
                transform: `translateY(${(1 - chev1Prog) * -8}px)`,
              }}
            >
              <path
                d="M 10 6 L 32 26 L 54 6"
                fill="none"
                stroke="#0F3AC2"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Stage 2: Tangan Gemetar & Ragu ✕ (10140ms) */}
            <VoSyncedReveal
              triggerMs={10140}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="down"
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  width: "88%",
                  padding: "28px 34px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderLeft: "8px solid #F59E0B",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#D97706",
                      letterSpacing: "0.06em",
                    }}
                  >
                    TAHAP 02 • EKSEKUSI MANUSIA
                  </span>
                  <span style={{ fontSize: 29, fontWeight: 900, color: "#0B1A42" }}>
                    Tangan Gemetar &amp; Ragu
                  </span>
                  <span style={{ fontSize: 17, fontWeight: 600, color: "#475569" }}>
                    Takut salah pencet, telat masuk, panik
                  </span>
                </div>
                <div
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 20,
                    background: "linear-gradient(145deg, #F87171, #DC2626)",
                    color: "#FFFFFF",
                    fontSize: 36,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 12px 24px rgba(220, 38, 38, 0.32)",
                  }}
                >
                  ✕
                </div>
              </div>
            </VoSyncedReveal>

            {/* Funnel Connector 2 -> 3 */}
            <svg
              width={64}
              height={34}
              viewBox="0 0 64 34"
              style={{
                opacity: chev2Prog,
                transform: `translateY(${(1 - chev2Prog) * -8}px)`,
              }}
            >
              <path
                d="M 10 6 L 32 26 L 54 6"
                fill="none"
                stroke="#DC2626"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Stage 3: Saldo Tetap Minus -$540 (11160ms) */}
            <VoSyncedReveal
              triggerMs={11160}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="scale"
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <div
                style={{
                  width: "76%",
                  background: "linear-gradient(155deg, #3B0910 0%, #150408 100%)",
                  border: "2px solid #EF4444",
                  borderRadius: 30,
                  padding: "30px 34px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 26px 56px rgba(15, 23, 42, 0.36)",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      letterSpacing: "0.06em",
                    }}
                  >
                    TAHAP 03 • HASIL AKHIR
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    Saldo Tetap Minus
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 600, color: "#FECACA" }}>
                    Indikator bagus kalah oleh mental
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#EF4444",
                    background: "rgba(239, 68, 68, 0.16)",
                    border: "1.5px solid #EF4444",
                    padding: "10px 18px",
                    borderRadius: 16,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -${lossAmount}
                </div>
              </div>
            </VoSyncedReveal>

            {/* Anchored Insight Bar (14880ms -> 17220ms) */}
            <VoSyncedReveal
              triggerMs={14880}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "#0B1A42",
                  color: "#FFFFFF",
                  borderRadius: 22,
                  padding: "22px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 8,
                  border: `1.5px solid rgba(96, 165, 250, ${(0.25 + 0.55 * insightGlow).toFixed(2)})`,
                  boxShadow: `0 20px 44px rgba(15, 58, 194, ${(0.24 + 0.18 * insightGlow).toFixed(2)})`,
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#BFDBFE" }}>
                  BUKAN INDIKATORNYA KURANG
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                  EKSEKUSINYA GAGAL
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
// SCENE 3 (17330ms - 26340ms): HESITATION TIMELINE + EQUITY DROP (Danger)
// ============================================================================
const S3_EQUITY_POINTS: Array<[number, number]> = [
  [28, 64],
  [185, 72],
  [320, 112],
  [455, 154],
  [590, 238],
  [756, 322],
];

export const Scene3PanicTimelineEquity: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled 1:1 curve progress across the 4 delay milestones starting from 0:
  // 18240..21600ms (00s Sinyal Muncul) -> 0.00..0.38
  // 21880..23050ms (45s Ragu Entry) -> 0.38..0.58 (crosses SL zone!)
  // 23100..24650ms (60s Geser SL) -> 0.58..0.78
  // 24680..26050ms (MC Saldo Habis on "melanggar Stop Loss karena panik") -> 0.78..1.00
  const p1 = msProgress(absMs, 18240, 21600, EXPO_OUT);
  const p2 = msProgress(absMs, 21880, 23050, FLUID_EASE);
  const p3 = msProgress(absMs, 23100, 24650, FLUID_EASE);
  const p4 = msProgress(absMs, 24680, 26050, EXPO_OUT);
  const curveProg = p1 * 0.38 + p2 * 0.2 + p3 * 0.2 + p4 * 0.22;

  const head = samplePolyline(S3_EQUITY_POINTS, curveProg);
  const lossDollar = Math.round(1860 * curveProg);
  const lossPct = Math.round(93 * curveProg);

  const mcPop = msProgress(absMs, 25040, 25600, EXPO_OUT);
  const livePulse = 1 + Math.sin(frame / 4) * 0.14;

  // Subtle camera shake when SL is violated & MC hits (25040..25600ms)
  const shakeEnv = interpolate(absMs, [25040, 25180, 25600], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.1) * 8 * shakeEnv;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 4400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7700, zoom: 1.03, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 18,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            {/* Hesitation Delay Timeline Strip */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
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
                  LINIMASA KETERLAMBATAN EKSEKUSI
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "6px 14px",
                    borderRadius: 10,
                  }}
                >
                  EMOSI AKTIF
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 12,
                }}
              >
                {/* 00s Sinyal Muncul */}
                <VoSyncedReveal
                  triggerMs={18240}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      background: "rgba(59, 130, 246, 0.16)",
                      border: "1.5px solid #60A5FA",
                      borderRadius: 18,
                      padding: "16px 12px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#60A5FA" }}>
                      00s
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      Sinyal Muncul
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#BFDBFE",
                        marginTop: 2,
                      }}
                    >
                      Setup ideal
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* 45s Ragu Entry (21880ms) */}
                <VoSyncedReveal
                  triggerMs={21880}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      background: "rgba(245, 158, 11, 0.16)",
                      border: "1.5px solid #FBBF24",
                      borderRadius: 18,
                      padding: "16px 12px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#FBBF24" }}>
                      45s
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      Ragu Entry
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#FDE68A",
                        marginTop: 2,
                      }}
                    >
                      Harga lari
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* 60s Geser SL (23100ms) */}
                <VoSyncedReveal
                  triggerMs={23100}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.22)",
                      border: "1.5px solid #F87171",
                      borderRadius: 18,
                      padding: "16px 12px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#F87171" }}>
                      60s
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      Geser SL
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#FECACA",
                        marginTop: 2,
                      }}
                    >
                      Panik tahan
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* MC Saldo Habis (25040ms) */}
                <VoSyncedReveal
                  triggerMs={25040}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      background: "#DC2626",
                      border: "1.5px solid #FECACA",
                      borderRadius: 18,
                      padding: "16px 12px",
                      textAlign: "center",
                      boxShadow: "0 0 28px rgba(239, 68, 68, 0.45)",
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                      MC
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      Saldo Habis
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#FEE2E2",
                        marginTop: 2,
                      }}
                    >
                      Margin Call
                    </div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            {/* Falling Equity Curve Panel */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 28px",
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
                  KURVA EKUITAS AKUN
                </span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#EF4444",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -${lossDollar.toLocaleString("en-US")} (-{lossPct}%)
                </span>
              </div>

              <svg
                width={880}
                height={360}
                viewBox="0 0 880 360"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="lossGrad25" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(239, 68, 68, 0.42)" />
                    <stop offset="100%" stopColor="rgba(239, 68, 68, 0.02)" />
                  </linearGradient>
                  <clipPath id="s25LossClip">
                    <rect x={0} y={0} width={Math.max(28, head.x + 2)} height={360} />
                  </clipPath>
                </defs>

                <line x1={20} y1={55} x2={778} y2={55} stroke="rgba(254,202,202,0.12)" />
                <text x={790} y={61} fill="#FECACA" fontSize={16} fontWeight={700}>
                  $2,000
                </text>
                <line x1={20} y1={150} x2={778} y2={150} stroke="rgba(254,202,202,0.12)" />
                <text x={790} y={156} fill="#FECACA" fontSize={16} fontWeight={700}>
                  $1,200
                </text>
                <line x1={20} y1={245} x2={778} y2={245} stroke="rgba(254,202,202,0.12)" />
                <text x={790} y={251} fill="#FECACA" fontSize={16} fontWeight={700}>
                  $500
                </text>
                <line
                  x1={20}
                  y1={325}
                  x2={778}
                  y2={325}
                  stroke="rgba(239,68,68,0.45)"
                  strokeDasharray="6 5"
                />
                <text x={790} y={331} fill="#EF4444" fontSize={16} fontWeight={900}>
                  MC
                </text>

                {/* Original Stop Loss Line breached */}
                <line
                  x1={20}
                  y1={138}
                  x2={778}
                  y2={138}
                  stroke="#FBBF24"
                  strokeWidth={2.5}
                  strokeDasharray="8 6"
                />
                <text x={30} y={128} fill="#FBBF24" fontSize={15} fontWeight={800}>
                  BATAS STOP LOSS AWAL (DILANGGAR)
                </text>

                <g clipPath="url(#s25LossClip)">
                  <path
                    d="M 28 64 L 185 72 L 320 112 L 455 154 L 590 238 L 756 322 L 756 340 L 28 340 Z"
                    fill="url(#lossGrad25)"
                  />
                  <path
                    d="M 28 64 L 185 72 L 320 112 L 455 154 L 590 238 L 756 322"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {curveProg > 0.36 && (
                  <circle
                    cx={320}
                    cy={112}
                    r={9}
                    fill="#FBBF24"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                )}
                {curveProg > 0.56 && (
                  <circle
                    cx={455}
                    cy={154}
                    r={10}
                    fill="#EF4444"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                )}

                {curveProg > 0.02 && (
                  <g transform={`translate(${head.x}, ${head.y})`}>
                    <circle r={18 * livePulse} fill="rgba(239, 68, 68, 0.30)" />
                    <circle
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  </g>
                )}

                {mcPop > 0.04 && (
                  <g
                    opacity={mcPop}
                    transform={`translate(709, 292) scale(${0.82 + 0.18 * mcPop}) translate(-709, -292)`}
                  >
                    <rect x={650} y={276} width={118} height={32} rx={8} fill="#DC2626" />
                    <text
                      x={709}
                      y={298}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      MARGIN CALL
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (26340ms - 32080ms): EMOSI VS SISTEM 3s SPLIT TERMINAL (Dark)
// ============================================================================
const S4_LEFT_PTS: Array<[number, number]> = [
  [24, 44],
  [96, 68],
  [160, 52],
  [228, 118],
  [292, 104],
  [356, 158],
];

const S4_RIGHT_PTS: Array<[number, number]> = [
  [24, 152],
  [96, 126],
  [160, 112],
  [228, 82],
  [292, 64],
  [356, 32],
];

export const Scene4EmosiVsSistemSplit: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Curves & result counters strictly from 0 after transition
  const leftProg = msProgress(absMs, 26900, 29400, FLUID_EASE);
  const rightProg = msProgress(absMs, 28220, 31100, FLUID_EASE);
  const deltaProg = msProgress(absMs, 30080, 31700, EXPO_OUT);

  const leftHead = samplePolyline(S4_LEFT_PTS, leftProg);
  const rightHead = samplePolyline(S4_RIGHT_PTS, rightProg);

  const leftAmt = Math.round(480 * leftProg);
  const rightAmt = Math.round(390 * rightProg);
  const deltaAmt = Math.round(870 * deltaProg);

  const leftBullets = [
    { text: "✕ Ragu saat sinyal muncul", ms: 27140 },
    { text: "✕ Geser & langgar Stop Loss", ms: 27960 },
    { text: "✕ Balas dendam saat rugi", ms: 28840 },
  ];

  const rightBullets = [
    { text: "✓ Eksekusi 3 detik tanpa ragu", ms: 28840 },
    { text: "✓ Stop Loss & TP otomatis", ms: 29640 },
    { text: "✓ Nol campur tangan emosi", ms: 30660 },
  ];

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5200, zoom: 1.018, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                alignItems: "stretch",
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Left Terminal: Red Panic */}
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "28px 24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 18,
                }}
              >
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      background: "#DC2626",
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 900,
                      padding: "6px 14px",
                      borderRadius: 99,
                    }}
                  >
                    MANUAL • EMOSI
                  </span>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 14,
                      lineHeight: 1.2,
                    }}
                  >
                    5 INDIKATOR + PANIK
                  </div>
                </div>

                <svg
                  width={380}
                  height={190}
                  viewBox="0 0 380 190"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <clipPath id="s25SplitLeft">
                      <rect x={0} y={0} width={Math.max(24, leftHead.x + 2)} height={190} />
                    </clipPath>
                  </defs>
                  <rect
                    x={0}
                    y={0}
                    width={380}
                    height={190}
                    rx={18}
                    fill="rgba(0,0,0,0.35)"
                    stroke="rgba(239,68,68,0.35)"
                  />
                  <g clipPath="url(#s25SplitLeft)">
                    <path
                      d="M 24 44 L 96 68 L 160 52 L 228 118 L 292 104 L 356 158"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  {leftProg > 0.56 && <circle cx={228} cy={118} r={7} fill="#FBBF24" />}
                  {leftProg > 0.02 && (
                    <circle
                      cx={leftHead.x}
                      cy={leftHead.y}
                      r={9}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  )}
                </svg>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#FECACA",
                  }}
                >
                  {leftBullets.map((b) => {
                    const p = msProgress(absMs, b.ms, b.ms + 320, EXPO_OUT);
                    return (
                      <div
                        key={b.text}
                        style={{
                          opacity: p,
                          transform: `translateX(${(1 - p) * -14}px)`,
                        }}
                      >
                        {b.text}
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    background: "rgba(239, 68, 68, 0.22)",
                    border: "1.5px solid #EF4444",
                    borderRadius: 18,
                    padding: 16,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#FECACA" }}>
                    HASIL SESI
                  </div>
                  <div
                    style={{
                      fontSize: 40,
                      fontWeight: 900,
                      color: "#EF4444",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -${leftAmt}
                  </div>
                </div>
              </div>

              {/* Right Terminal: Blue 3s Discipline */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "28px 24px",
                  borderColor: "#60A5FA",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 18,
                }}
              >
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 900,
                      padding: "6px 14px",
                      borderRadius: 99,
                    }}
                  >
                    EA SCALVEX • 3 DETIK
                  </span>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 14,
                      lineHeight: 1.2,
                    }}
                  >
                    ATURAN DATA + EKSEKUSI 3s
                  </div>
                </div>

                <svg
                  width={380}
                  height={190}
                  viewBox="0 0 380 190"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <clipPath id="s25SplitRight">
                      <rect x={0} y={0} width={Math.max(24, rightHead.x + 2)} height={190} />
                    </clipPath>
                  </defs>
                  <rect
                    x={0}
                    y={0}
                    width={380}
                    height={190}
                    rx={18}
                    fill="rgba(4,12,34,0.55)"
                    stroke="rgba(96,165,250,0.4)"
                  />
                  <g clipPath="url(#s25SplitRight)">
                    <path
                      d="M 24 152 L 96 126 L 160 112 L 228 82 L 292 64 L 356 32"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                  {rightProg > 0.36 && <circle cx={160} cy={112} r={7} fill="#60A5FA" />}
                  {rightProg > 0.02 && (
                    <circle
                      cx={rightHead.x}
                      cy={rightHead.y}
                      r={9}
                      fill="#60A5FA"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  )}
                </svg>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#DBEAFE",
                  }}
                >
                  {rightBullets.map((b) => {
                    const p = msProgress(absMs, b.ms, b.ms + 320, EXPO_OUT);
                    return (
                      <div
                        key={b.text}
                        style={{
                          opacity: p,
                          transform: `translateX(${(1 - p) * 14}px)`,
                        }}
                      >
                        {b.text}
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    background: "rgba(30, 107, 255, 0.28)",
                    border: "1.5px solid #60A5FA",
                    borderRadius: 18,
                    padding: 16,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#BFDBFE" }}>
                    HASIL SESI
                  </div>
                  <div
                    style={{
                      fontSize: 40,
                      fontWeight: 900,
                      color: "#60A5FA",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    +${rightAmt}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Contrast Summary Strip */}
            <VoSyncedReveal
              triggerMs={30080}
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
                  TANPA EMOSI • DISIPLIN PENUH
                </span>
                <span
                  style={{
                    fontSize: 23,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  SELISIH KONTRAS +${deltaAmt}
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
// SCENE 5 (32080ms - 38660ms): BACKTEST PROOF CARD (Light + Tilted Backplate)
// ============================================================================
export const Scene5BacktestProofCard: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 32067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Counters & bars count smoothly strictly from 0 starting on "EA Scalvex" (32550ms after 14-frame overlap) -> "uji data historis yang terukur" (36720..38580ms)
  const countProg = msProgress(absMs, 32550, 38100, FLUID_EASE);
  const equityProg = msProgress(absMs, 35220, 38300, EXPO_OUT);

  const emotionVal = Math.round(0 * countProg);
  const disciplineVal = Math.round(100 * countProg);
  const winRateVal = (74.8 * countProg).toFixed(1);
  const maxDdVal = (4.2 * countProg).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6200, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${interpolate(entrySpring, [0, 1], [-10, -4])}deg) scale(${0.94 + 0.06 * entrySpring})`,
                position: "relative",
                opacity: entrySpring,
              }}
            >
              {/* Depth Stack Backplate */}
              <div
                style={{
                  position: "absolute",
                  inset: "18px -16px -18px 16px",
                  borderRadius: 32,
                  background:
                    "linear-gradient(155deg, rgba(30, 107, 255, 0.28), rgba(15, 58, 194, 0.45))",
                  border: "1.5px solid rgba(255, 255, 255, 0.65)",
                }}
              />

              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: 32,
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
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
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#1E6BFF" }}>
                      EA SCALVEX • BACKTEST XAU/USD
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#0B1A42" }}>
                      Parameter Disiplin Terukur
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#0F3AC2",
                      color: "#FFFFFF",
                      fontSize: 16,
                      fontWeight: 900,
                      padding: "8px 18px",
                      borderRadius: 12,
                    }}
                  >
                    VERIFIED
                  </span>
                </div>

                {/* 2x2 Metrics Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(15, 58, 194, 0.08)",
                      border: "1.5px solid rgba(30, 107, 255, 0.24)",
                      borderRadius: 22,
                      padding: "22px 24px",
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#475569" }}>
                      INTERVENSI EMOSI
                    </div>
                    <div
                      style={{
                        fontSize: 46,
                        fontWeight: 900,
                        color: "#0F3AC2",
                        lineHeight: 1.1,
                        margin: "6px 0",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {emotionVal}% EMOSI
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#1E6BFF" }}>
                      Eksekusi murni algoritma
                    </div>
                  </div>

                  <div
                    style={{
                      background: "linear-gradient(145deg, #1E6BFF, #0F3AC2)",
                      borderRadius: 22,
                      padding: "22px 24px",
                      color: "#FFFFFF",
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#DBEAFE" }}>
                      KEPATUHAN ATURAN
                    </div>
                    <div
                      style={{
                        fontSize: 40,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        lineHeight: 1.15,
                        margin: "6px 0",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {disciplineVal}% DISIPLIN
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#BFDBFE" }}>
                      Tanpa ragu atau panik
                    </div>
                  </div>

                  <div
                    style={{
                      background: "rgba(15, 58, 194, 0.08)",
                      border: "1.5px solid rgba(30, 107, 255, 0.24)",
                      borderRadius: 22,
                      padding: "22px 24px",
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#475569" }}>
                      AKURASI HISTORIS
                    </div>
                    <div
                      style={{
                        fontSize: 38,
                        fontWeight: 900,
                        color: "#0B1A42",
                        lineHeight: 1.15,
                        margin: "6px 0",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      WIN RATE {winRateVal}%
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 99,
                        background: "#CBD5E1",
                        overflow: "hidden",
                        marginTop: 6,
                      }}
                    >
                      <div
                        style={{
                          width: `${74.8 * countProg}%`,
                          height: "100%",
                          background: "#1E6BFF",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      background: "rgba(15, 58, 194, 0.08)",
                      border: "1.5px solid rgba(30, 107, 255, 0.24)",
                      borderRadius: 22,
                      padding: "22px 24px",
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#475569" }}>
                      BATAS RISIKO
                    </div>
                    <div
                      style={{
                        fontSize: 38,
                        fontWeight: 900,
                        color: "#0B1A42",
                        lineHeight: 1.15,
                        margin: "6px 0",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      MAX DD {maxDdVal}%
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 99,
                        background: "#CBD5E1",
                        overflow: "hidden",
                        marginTop: 6,
                      }}
                    >
                      <div
                        style={{
                          width: `${14 * countProg}%`,
                          height: "100%",
                          background: "#0F3AC2",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Backtest Equity Strip */}
                <VoSyncedReveal
                  triggerMs={36720}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  style={{ width: "100%" }}
                >
                  <div
                    style={{
                      background: "#0B1A42",
                      borderRadius: 20,
                      padding: "18px 24px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: 17, fontWeight: 700, color: "#BFDBFE" }}>
                      DATA HISTORIS XAU/USD
                    </span>
                    <svg width={320} height={44} viewBox="0 0 320 44">
                      <defs>
                        <clipPath id="s25BacktestCurve">
                          <rect x={0} y={0} width={320 * equityProg} height={44} />
                        </clipPath>
                      </defs>
                      <g clipPath="url(#s25BacktestCurve)">
                        <path
                          d="M 8 36 L 60 32 L 112 24 L 164 26 L 216 14 L 268 12 L 312 4"
                          fill="none"
                          stroke="#60A5FA"
                          strokeWidth={4}
                          strokeLinecap="round"
                        />
                      </g>
                    </svg>
                    <span style={{ fontSize: 18, fontWeight: 900, color: "#60A5FA" }}>
                      TERUJI
                    </span>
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

// ============================================================================
// SCENE 6 (38660ms - 45100ms): 3.0s RADIAL AI ENGINE HUB (Dark)
// ============================================================================
export const Scene6ThreeSecRadialHub: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 38633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Center timer counts strictly from 0.0s -> 3.0s across 39100ms ("setup") -> 44620ms ("tiga detik")
  const timerProg = msProgress(absMs, 39100, 44620, FLUID_EASE);
  const timerSec = (3.0 * timerProg).toFixed(1);

  const ringRot = interpolate(absMs, [38633, 45100], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  // Circuit wires draw out strictly as each node pops on VO words
  const wBuy = msProgress(absMs, 40840, 41200, EXPO_OUT);
  const wSell = msProgress(absMs, 41580, 41940, EXPO_OUT);
  const wSl = msProgress(absMs, 42240, 42600, EXPO_OUT);
  const wTp = msProgress(absMs, 43060, 43420, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, y: 6, curve: "expoOut" },
            { ms: 3000, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5800, zoom: 1.025, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                position: "relative",
                width: 920,
                height: 640,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <svg
                width={920}
                height={640}
                viewBox="0 0 920 640"
                style={{ position: "absolute", inset: 0 }}
              >
                {/* Rotating Radar Rings */}
                <g transform={`rotate(${ringRot} 460 320)`}>
                  <circle
                    cx={460}
                    cy={320}
                    r={185}
                    fill="none"
                    stroke="rgba(96,165,250,0.24)"
                    strokeWidth={2}
                    strokeDasharray="8 8"
                  />
                  <circle
                    cx={460}
                    cy={320}
                    r={260}
                    fill="none"
                    stroke="rgba(59,130,246,0.16)"
                    strokeWidth={1.5}
                  />
                </g>

                {/* Circuit Wires to 4 Corner Chips */}
                <path
                  d="M 460 320 L 290 190 L 180 120"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={3.5}
                  strokeDasharray="360"
                  strokeDashoffset={360 * (1 - wBuy)}
                />
                <path
                  d="M 460 320 L 630 190 L 740 120"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={3.5}
                  strokeDasharray="360"
                  strokeDashoffset={360 * (1 - wSell)}
                />
                <path
                  d="M 460 320 L 290 450 L 180 520"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={3.5}
                  strokeDasharray="360"
                  strokeDashoffset={360 * (1 - wSl)}
                />
                <path
                  d="M 460 320 L 630 450 L 740 520"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={3.5}
                  strokeDasharray="360"
                  strokeDashoffset={360 * (1 - wTp)}
                />
                {wBuy > 0.5 && <circle cx={290} cy={190} r={6} fill="#93C5FD" />}
                {wSell > 0.5 && <circle cx={630} cy={190} r={6} fill="#93C5FD" />}
                {wSl > 0.5 && <circle cx={290} cy={450} r={6} fill="#93C5FD" />}
                {wTp > 0.5 && <circle cx={630} cy={450} r={6} fill="#93C5FD" />}
              </svg>

              {/* Center 3.0s Core */}
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #2563EB 0%, #092166 72%)",
                  border: "4px solid #93C5FD",
                  boxShadow: "0 0 60px rgba(59, 130, 246, 0.65)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 4,
                }}
              >
                <div
                  style={{
                    fontSize: 60,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {timerSec}s
                </div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#DBEAFE",
                    letterSpacing: "0.1em",
                    marginTop: 4,
                  }}
                >
                  AI ENGINE
                </div>
              </div>

              {/* AKSI 01: AUTO BUY (41040ms) */}
              <VoSyncedReveal
                triggerMs={41040}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
                durationMs={340}
                style={{ position: "absolute", top: 24, left: 14, width: 300 }}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "24px 26px",
                    borderColor: "#60A5FA",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    AKSI 01
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    AUTO BUY
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#BFDBFE" }}>
                    Eksekusi setup naik
                  </div>
                </div>
              </VoSyncedReveal>

              {/* AKSI 02: AUTO SELL (41780ms) */}
              <VoSyncedReveal
                triggerMs={41780}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
                durationMs={340}
                style={{ position: "absolute", top: 24, right: 14, width: 300 }}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "24px 26px",
                    borderColor: "#60A5FA",
                    textAlign: "right",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    AKSI 02
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    AUTO SELL
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#BFDBFE" }}>
                    Eksekusi setup turun
                  </div>
                </div>
              </VoSyncedReveal>

              {/* AKSI 03: STOP LOSS (42440ms) */}
              <VoSyncedReveal
                triggerMs={42440}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
                durationMs={340}
                style={{ position: "absolute", bottom: 24, left: 14, width: 300 }}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "24px 26px",
                    borderColor: "#60A5FA",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    AKSI 03
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    STOP LOSS
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#BFDBFE" }}>
                    Pengaman per posisi
                  </div>
                </div>
              </VoSyncedReveal>

              {/* AKSI 04: TAKE PROFIT (43260ms) */}
              <VoSyncedReveal
                triggerMs={43260}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
                durationMs={340}
                style={{ position: "absolute", bottom: 24, right: 14, width: 300 }}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "24px 26px",
                    borderColor: "#60A5FA",
                    textAlign: "right",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    AKSI 04
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    TAKE PROFIT
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#BFDBFE" }}>
                    Kunci target otomatis
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Bottom Summary Bar synced to "dalam tiga detik" (44160ms) */}
            <VoSyncedReveal
              triggerMs={44160}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "22px 32px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#BFDBFE" }}>
                  SETUP TERBACA REAL-TIME
                </span>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#60A5FA" }}>
                  4 AKSI PENUH &lt; 3 DETIK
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
// SCENE 7 (45100ms - 50240ms): ORB + ANTI-MC MONITOR + RP 0 FEE (Light + Floor)
// ============================================================================
export const Scene7OrbAntiMcMonitor: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 45100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const badgeHighlight = msProgress(absMs, 45660, 46600, EXPO_OUT);
  const waveProg = msProgress(absMs, 45560, 48400, FLUID_EASE);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.02, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Orb + Angled Glass Monitor Cluster */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div
                style={{
                  flexShrink: 0,
                  marginTop: 28,
                  opacity: orbSpring,
                  transform: `scale(${0.86 + 0.14 * orbSpring})`,
                }}
              >
                <ScalvexOrb size={212} expression="confident" withCard={false} />
              </div>

              {/* Angled Glass Monitor */}
              <div
                style={{
                  flex: 1,
                  transform: `perspective(900px) rotateY(-10deg) scale(${0.94 + 0.06 * orbSpring})`,
                  opacity: orbSpring,
                }}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: 26,
                    border: "2px solid #FFFFFF",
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
                    <span style={{ fontSize: 17, fontWeight: 900, color: "#0F3AC2" }}>
                      XAU/USD • LIVE AI
                    </span>
                    <span
                      style={{
                        background: "#1E6BFF",
                        color: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: 900,
                        padding: "6px 14px",
                        borderRadius: 99,
                        boxShadow: `0 0 ${Math.round(22 * badgeHighlight)}px rgba(30, 107, 255, 0.55)`,
                        transform: `scale(${0.94 + 0.06 * badgeHighlight})`,
                      }}
                    >
                      DISIPLIN 100% ANTI-MC
                    </span>
                  </div>

                  <svg
                    width={460}
                    height={250}
                    viewBox="0 0 460 250"
                    style={{ width: "100%", height: "auto" }}
                  >
                    <defs>
                      <linearGradient id="cleanWave25" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(30, 107, 255, 0.30)" />
                        <stop offset="100%" stopColor="rgba(30, 107, 255, 0.02)" />
                      </linearGradient>
                      <clipPath id="s25WaveClip">
                        <rect x={0} y={0} width={16 + 432 * waveProg} height={250} />
                      </clipPath>
                    </defs>

                    <line
                      x1={12}
                      y1={195}
                      x2={448}
                      y2={195}
                      stroke="#3B82F6"
                      strokeWidth={2}
                      strokeDasharray="6 5"
                    />
                    <text x={16} y={185} fill="#0F3AC2" fontSize={14} fontWeight={800}>
                      SL AMAN TERKUNCI
                    </text>

                    <g clipPath="url(#s25WaveClip)">
                      <path
                        d="M 16 172 C 85 152, 130 92, 195 112 C 250 128, 305 56, 365 44 C 400 36, 428 28, 444 22 L 444 235 L 16 235 Z"
                        fill="url(#cleanWave25)"
                      />
                      <path
                        d="M 16 172 C 85 152, 130 92, 195 112 C 250 128, 305 56, 365 44 C 400 36, 428 28, 444 22"
                        fill="none"
                        stroke="#1E6BFF"
                        strokeWidth={6}
                        strokeLinecap="round"
                      />
                    </g>

                    {waveProg > 0.42 && (
                      <circle
                        cx={195}
                        cy={112}
                        r={9}
                        fill="#0F3AC2"
                        stroke="#FFFFFF"
                        strokeWidth={2.5}
                      />
                    )}
                    {waveProg > 0.94 && (
                      <circle
                        cx={444}
                        cy={22}
                        r={9}
                        fill="#1E6BFF"
                        stroke="#FFFFFF"
                        strokeWidth={2.5}
                      />
                    )}
                  </svg>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#0B1A42",
                    }}
                  >
                    <span>✓ BUY &amp; TP OTOMATIS</span>
                    <span style={{ color: "#1E6BFF" }}>3.0 DETIK</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Docked Summary Pill (47620..49980ms "tanpa biaya member dan tanpa bagi hasil") */}
            <VoSyncedReveal
              triggerMs={47620}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "#0B1A42",
                  border: "2px solid rgba(255, 255, 255, 0.75)",
                  borderRadius: 26,
                  padding: "26px 34px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 24px 52px rgba(15, 58, 194, 0.34)",
                }}
              >
                <span style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                  SISTEM ANTI-MC
                </span>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#60A5FA" }}>
                  RP 0 BIAYA MEMBER &amp; BAGI HASIL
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
// SCENE 8 (50240ms - 54060ms): CTA STACKED FROSTED PILLS (Light + Floor)
// ============================================================================
export const Scene8CtaFrostedPills: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 50233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const topPillProg = msProgress(absMs, 50480, 51020, EXPO_OUT);
  const heroPillProg = msProgress(absMs, 50760, 51460, EXPO_OUT);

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
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top Tag Pill */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.88)",
                border: "1.5px solid #FFFFFF",
                borderRadius: 99,
                padding: "12px 30px",
                fontSize: 20,
                fontWeight: 800,
                color: "#0F3AC2",
                boxShadow: "0 12px 30px rgba(15, 58, 194, 0.16)",
                opacity: topPillProg,
                transform: `translateY(${(1 - topPillProg) * 18}px)`,
              }}
            >
              EA 925 • KHUSUS XAU/USD
            </div>

            {/* Hero Shimmer Pill Emblem */}
            <ScalvexShimmerPill
              label="EA SCALVEX"
              enterProgress={heroPillProg}
              width={860}
              height={128}
            />

            {/* Subtitle Frosted Pill ("Robot Trading Canggih Anti-MC") */}
            <VoSyncedReveal
              triggerMs={51500}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  width: 840,
                  borderRadius: 999,
                  padding: "26px 40px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 28, fontWeight: 900, color: "#0B1A42" }}>
                  ROBOT TRADING CANGGIH ANTI-MC
                </div>
              </div>
            </VoSyncedReveal>

            {/* Bottom Domain Pill */}
            <VoSyncedReveal
              triggerMs={52600}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <div
                style={{
                  width: 720,
                  background:
                    "linear-gradient(112deg, #FFFFFF 0%, #DBEAFE 50%, #60A5FA 100%)",
                  border: "2px solid #FFFFFF",
                  borderRadius: 999,
                  padding: "20px 34px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 18px 42px rgba(15, 58, 194, 0.24)",
                }}
              >
                <span style={{ fontSize: 21, fontWeight: 800, color: "#0B1A42" }}>
                  EKSEKUSI 3 DETIK • RP 0 BIAYA
                </span>
                <span
                  style={{
                    background: "#0F3AC2",
                    color: "#FFFFFF",
                    padding: "8px 22px",
                    borderRadius: 99,
                    fontSize: 21,
                    fontWeight: 900,
                  }}
                >
                  www.ea925.com
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
