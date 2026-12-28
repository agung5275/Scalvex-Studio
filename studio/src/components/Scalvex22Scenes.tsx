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

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(16, 46, 126, 0.80) 0%, rgba(7, 19, 54, 0.94) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.36)",
  borderTop: "2px solid rgba(219, 234, 254, 0.60)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.70)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.88) 0%, rgba(20, 6, 9, 0.96) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.48)",
  borderTop: "2px solid rgba(254, 202, 202, 0.42)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(0, 0, 0, 0.74)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(226, 238, 255, 0.91) 100%)",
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

// Pro Full-Width OHLC Renderer (Blue bullish, Red bearish, Y-axis labels, zero right dead-space)
const ProOhlcSvg: React.FC<{
  candles: OhlcCandle[];
  progress: number;
  width?: number;
  height?: number;
  yLabels: [string, string, string, string];
  liveTag?: { price: string; yFrac: number; bg: string };
  highlightBand?: {
    yTopFrac: number;
    heightFrac: number;
    fill: string;
    linePriceFrac?: number;
    lineColor?: string;
    label?: string;
  };
  emaPathD?: string;
  markers?: Array<{
    candleIdx: number;
    text: string;
    above: boolean;
    bg: string;
    color: string;
    pinColor: string;
    show: boolean;
  }>;
}> = ({
  candles,
  progress,
  width = 880,
  height = 460,
  yLabels,
  liveTag,
  highlightBand,
  emaPathD,
  markers = [],
}) => {
  const plotLeft = 16;
  const plotRight = 778;
  const plotW = plotRight - plotLeft;
  const minP = Math.min(...candles.map((c) => c.low)) - 2.5;
  const maxP = Math.max(...candles.map((c) => c.high)) + 2.5;
  const range = Math.max(1, maxP - minP);
  const toY = (p: number) => height - 34 - ((p - minP) / range) * (height - 84);
  const stepX = plotW / Math.max(1, candles.length);
  const bodyW = Math.min(22, stepX * 0.56);

  const gridYs = [54, height * 0.37, height * 0.62, height - 48];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: "100%", height: "auto" }}
    >
      {gridYs.map((gy, idx) => (
        <React.Fragment key={idx}>
          <line
            x1={plotLeft}
            y1={gy}
            x2={plotRight}
            y2={gy}
            stroke="rgba(147,197,253,0.12)"
            strokeWidth={1.2}
          />
          <text
            x={plotRight + 12}
            y={gy + 6}
            fill="#93C5FD"
            fontSize={17}
            fontWeight={700}
          >
            {yLabels[idx]}
          </text>
        </React.Fragment>
      ))}

      {highlightBand && (
        <>
          <rect
            x={plotLeft}
            y={height * highlightBand.yTopFrac}
            width={plotW}
            height={height * highlightBand.heightFrac}
            fill={highlightBand.fill}
          />
          {highlightBand.linePriceFrac !== undefined && (
            <line
              x1={plotLeft}
              y1={height * highlightBand.linePriceFrac}
              x2={plotRight}
              y2={height * highlightBand.linePriceFrac}
              stroke={highlightBand.lineColor ?? "#60A5FA"}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
          )}
          {highlightBand.label && (
            <text
              x={plotRight - 10}
              y={height * highlightBand.yTopFrac - 8}
              textAnchor="end"
              fill="#93C5FD"
              fontSize={15}
              fontWeight={800}
            >
              {highlightBand.label}
            </text>
          )}
        </>
      )}

      {emaPathD && (
        <path
          d={emaPathD}
          fill="none"
          stroke="rgba(96,165,250,0.48)"
          strokeWidth={4}
          strokeDasharray={1200}
          strokeDashoffset={1200 * (1 - progress)}
        />
      )}

      {candles.map((c, idx) => {
        const threshold = idx / candles.length;
        const localP = interpolate(progress, [threshold, threshold + 0.08], [0, 1], {
          easing: EXPO_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (localP <= 0.01) return null;

        const cx = plotLeft + idx * stepX + stepX / 2;
        const bullish = c.close >= c.open;
        const fill = bullish ? "#3B82F6" : "#EF4444";
        const wick = bullish ? "#60A5FA" : "#EF4444";
        const bTop = toY(Math.max(c.open, c.close));
        const bBot = toY(Math.min(c.open, c.close));
        const bH = Math.max(7, bBot - bTop);
        const wTop = toY(c.high);
        const wBot = toY(c.low);
        const midY = (bTop + bBot) / 2;

        return (
          <g
            key={idx}
            transform={`translate(${cx}, ${midY}) scale(1, ${localP}) translate(${-cx}, ${-midY})`}
          >
            <line
              x1={cx}
              y1={wTop}
              x2={cx}
              y2={wBot}
              stroke={wick}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <rect
              x={cx - bodyW / 2}
              y={bTop}
              width={bodyW}
              height={bH}
              rx={3}
              fill={fill}
            />
          </g>
        );
      })}

      {markers.map((m, idx) => {
        if (!m.show) return null;
        const c = candles[m.candleIdx];
        const cx = plotLeft + m.candleIdx * stepX + stepX / 2;
        const cy = m.above ? toY(c.high) - 8 : toY(c.low) + 8;
        const textY = m.above ? cy - 22 : cy + 32;
        return (
          <g key={idx}>
            <circle
              cx={cx}
              cy={cy}
              r={9}
              fill={m.pinColor}
              stroke="#FFFFFF"
              strokeWidth={2.5}
            />
            <rect
              x={cx - 54}
              y={textY - 22}
              width={108}
              height={28}
              rx={8}
              fill={m.bg}
            />
            <text
              x={cx}
              y={textY - 3}
              textAnchor="middle"
              fill={m.color}
              fontSize={15}
              fontWeight={900}
            >
              {m.text}
            </text>
          </g>
        );
      })}

      {liveTag && progress > 0.9 && (
        <>
          <rect
            x={plotRight + 4}
            y={height * liveTag.yFrac - 14}
            width={92}
            height={28}
            rx={6}
            fill={liveTag.bg}
          />
          <text
            x={plotRight + 50}
            y={height * liveTag.yFrac + 5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={15}
            fontWeight={800}
          >
            {liveTag.price}
          </text>
        </>
      )}
    </svg>
  );
};

// ============================================================================
// SCENE 1 (0ms - 11540ms): FALSE BREAKOUT & NYANGKUT SAAT BERBALIK (Danger)
// ============================================================================
const SCENE1_CANDLES: OhlcCandle[] = [
  { open: 2630.0, high: 2632.5, low: 2628.8, close: 2632.0 },
  { open: 2632.0, high: 2633.2, low: 2630.5, close: 2631.0 },
  { open: 2631.0, high: 2636.2, low: 2630.6, close: 2635.5 },
  { open: 2635.5, high: 2637.4, low: 2634.8, close: 2636.8 },
  { open: 2636.8, high: 2641.5, low: 2636.2, close: 2640.8 },
  { open: 2640.8, high: 2641.8, low: 2638.5, close: 2639.2 },
  { open: 2639.2, high: 2645.2, low: 2638.8, close: 2644.4 },
  { open: 2644.4, high: 2651.8, low: 2643.8, close: 2650.5 },
  { open: 2650.5, high: 2654.2, low: 2646.0, close: 2647.2 },
  // Sharp breakdown starting right on "market tiba-tiba berbalik" (5460ms)
  { open: 2647.2, high: 2648.0, low: 2640.5, close: 2641.5 },
  { open: 2641.5, high: 2644.0, low: 2640.8, close: 2643.2 },
  { open: 2643.2, high: 2643.6, low: 2634.2, close: 2635.0 },
  { open: 2635.0, high: 2636.4, low: 2631.2, close: 2632.2 },
  { open: 2632.2, high: 2634.0, low: 2630.6, close: 2633.0 },
  { open: 2633.0, high: 2633.4, low: 2624.8, close: 2625.8 },
  { open: 2625.8, high: 2626.8, low: 2621.0, close: 2621.8 },
  { open: 2621.8, high: 2623.8, low: 2620.4, close: 2622.6 },
  { open: 2622.6, high: 2623.0, low: 2617.8, close: 2618.4 },
  { open: 2618.4, high: 2619.4, low: 2616.5, close: 2617.2 },
  { open: 2617.2, high: 2618.0, low: 2615.4, close: 2616.4 },
];

export const Scene1ReversalTrap: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Phase 1 (400-3400ms): Climb up to resistance 0 -> 0.45 (candles 0..9)
  // Phase 2 (5460-6720ms "arah market tiba-tiba berbalik"): Drop 0.45 -> 0.80 (candles 9..16)
  // Phase 3 (9140-11200ms "hancur ketika harga Gold berbalik tajam"): Final bleed 0.80 -> 1.0 (candles 16..20)
  const pClimb = msProgress(absMs, 400, 3400, EXPO_OUT);
  const pDrop = msProgress(absMs, 5460, 6720, FLUID_EASE);
  const pTail = msProgress(absMs, 9140, 11100, EXPO_OUT);
  const chartProg = pClimb * 0.45 + pDrop * 0.35 + pTail * 0.2;

  const floatLoss = Math.round((pDrop * 0.72 + pTail * 0.28) * 1120);
  const marginPct = Math.round(100 - (pDrop * 0.42 + pTail * 0.16) * 100);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 10, curve: "expoOut" },
            { ms: 3800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 9000, zoom: 1.03, y: -6, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            {/* Top Floating Alert Cards */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 14,
                opacity: entrySpring,
                transform: `translateY(${(1 - entrySpring) * 28}px)`,
              }}
            >
              <VoSyncedReveal
                triggerMs={4060}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="left"
              >
                <div
                  style={{
                    background: "rgba(239,68,68,0.16)",
                    border: "1.5px solid rgba(239,68,68,0.55)",
                    borderRadius: 20,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#FCA5A5" }}>
                      STATUS BOT LAMA
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                      TERKUNCI BUY
                    </div>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#EF4444" }}>
                    4x
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={5460}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="right"
              >
                <div
                  style={{
                    background: "rgba(239,68,68,0.22)",
                    border: "1.5px solid rgba(239,68,68,0.65)",
                    borderRadius: 20,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#FECACA" }}>
                      FLOATING P/L
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: "#EF4444" }}>
                      -${floatLoss}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#FFFFFF",
                      background: "#DC2626",
                      padding: "6px 12px",
                      borderRadius: 10,
                    }}
                  >
                    {marginPct}%
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Tilted Reversal Chart */}
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${-5 * entrySpring}deg) scale(${0.93 + 0.07 * entrySpring})`,
                position: "relative",
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "14px 14px -14px -14px",
                  borderRadius: 30,
                  background: "rgba(239,68,68,0.12)",
                  border: "1.5px solid rgba(239,68,68,0.28)",
                }}
              />
              <div
                style={{
                  ...GLASS_DARK,
                  position: "relative",
                  padding: 26,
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
                  <span style={{ fontSize: 19, fontWeight: 800, color: "#93C5FD" }}>
                    XAU/USD • M15 FALSE BREAKOUT
                  </span>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#FCA5A5" }}>
                    BUY ENTRY @ 2,651
                  </span>
                </div>

                <ProOhlcSvg
                  candles={SCENE1_CANDLES}
                  progress={chartProg}
                  height={440}
                  yLabels={["2,654", "2,642", "2,630", "2,618"]}
                  highlightBand={{
                    yTopFrac: 0.14,
                    heightFrac: 0.11,
                    fill: "rgba(239,68,68,0.12)",
                    linePriceFrac: 0.25,
                    lineColor: "#60A5FA",
                    label: "4 LAYER BUY TERKUNCI @ 2,651",
                  }}
                  liveTag={{
                    price: "2,616.4",
                    yFrac: 0.91,
                    bg: "#EF4444",
                  }}
                />
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (11540ms - 17320ms): 1-WAY DIAL VS DYNAMIC GOLD WAVE (Light)
// ============================================================================
export const Scene2OneWayVsWave: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 11400 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Dial arrows sweep strictly from 0 right on "bekerja satu arah" (13480ms -> 14800ms)
  const dialProg = msProgress(absMs, 13400, 14800, EXPO_OUT);
  // Wave draws strictly from 0 right on "menghadapi gejolak pasar yang cepat" (15100ms -> 17150ms)
  const waveProg = msProgress(absMs, 15100, 17150, FLUID_EASE);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div
          style={{
            position: "absolute",
            top: "66%",
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(15,58,194,0.30) 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.62)",
            zIndex: 1,
          }}
        />
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1.15fr",
                gap: 18,
                alignItems: "stretch",
                opacity: cardSpring,
                transform: `scale(${0.93 + 0.07 * cardSpring})`,
              }}
            >
              {/* Left: Locked 1-Way Dial */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, color: "#475569" }}>
                  ASUMSI ROBOT
                </div>
                <svg width={220} height={220} viewBox="0 0 220 220">
                  <circle
                    cx={110}
                    cy={110}
                    r={88}
                    fill="rgba(15,58,194,0.08)"
                    stroke="#94A3B8"
                    strokeWidth={10}
                    strokeDasharray="14 10"
                  />
                  <circle cx={110} cy={110} r={64} fill="#0B1A42" />
                  <path
                    d="M 78 110 L 142 110 M 122 90 L 142 110 L 122 130"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth={7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={140}
                    strokeDashoffset={140 * (1 - dialProg)}
                  />
                  {dialProg > 0.7 && (
                    <text
                      x={110}
                      y={156}
                      textAnchor="middle"
                      fill="#FCA5A5"
                      fontSize={14}
                      fontWeight={800}
                    >
                      LOCKED
                    </text>
                  )}
                </svg>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#0B1A42",
                    textAlign: "center",
                  }}
                >
                  Kaku 1 Arah Saja
                </div>
              </div>

              {/* Right: Dynamic Multi-Swing Wave */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  borderColor: "#3B82F6",
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#1E6BFF" }}>
                    REALITA PASAR GOLD
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#0B1A42" }}>
                    Berbalik Tajam 2 Arah
                  </div>
                </div>

                <svg
                  width={400}
                  height={210}
                  viewBox="0 0 400 210"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="waveArea22" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(30,107,255,0.28)" />
                      <stop offset="100%" stopColor="rgba(30,107,255,0.02)" />
                    </linearGradient>
                    <clipPath id="waveClip22">
                      <rect x={0} y={0} width={10 + 388 * waveProg} height={210} />
                    </clipPath>
                  </defs>
                  <path
                    d="M 10 150 C 60 40, 100 40, 140 165 C 180 185, 220 35, 270 50 C 315 65, 345 170, 390 42 L 390 195 L 10 195 Z"
                    fill="url(#waveArea22)"
                    clipPath="url(#waveClip22)"
                  />
                  <path
                    d="M 10 150 C 60 40, 100 40, 140 165 C 180 185, 220 35, 270 50 C 315 65, 345 170, 390 42"
                    fill="none"
                    stroke="#1E6BFF"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    clipPath="url(#waveClip22)"
                  />
                  {waveProg > 0.34 && (
                    <circle
                      cx={140}
                      cy={165}
                      r={8}
                      fill="#EF4444"
                      stroke="#FFF"
                      strokeWidth={2.5}
                    />
                  )}
                  {waveProg > 0.68 && (
                    <circle
                      cx={270}
                      cy={50}
                      r={8}
                      fill="#0F3AC2"
                      stroke="#FFF"
                      strokeWidth={2.5}
                    />
                  )}
                  {waveProg > 0.96 && (
                    <circle
                      cx={390}
                      cy={42}
                      r={8}
                      fill="#0F3AC2"
                      stroke="#FFF"
                      strokeWidth={2.5}
                    />
                  )}
                </svg>

                <div style={{ fontSize: 17, fontWeight: 700, color: "#334155" }}>
                  Sistem 1 arah gagal ikuti ayunan
                </div>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={16040}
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
                  padding: "22px 32px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 20px 44px rgba(15,58,194,0.28)",
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 700, color: "#BFDBFE" }}>
                  KESIMPULAN:
                </span>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                  BUKAN ROBOTNYA, TAPI LOGIKANYA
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
// SCENE 3 (17320ms - 24260ms): BROKEN LEGACY BOT CORE (Danger)
// ============================================================================
export const Scene3BrokenBotCore: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Left node activates on "tanpa pembacaan sentimen langsung" (20000ms)
  const leftProg = msProgress(absMs, 20000, 21400, EXPO_OUT);
  // Right node activates on "tanpa pengaman risiko per transaksi" (22260ms)
  const rightProg = msProgress(absMs, 22260, 23800, EXPO_OUT);
  const drawdown = (64.0 * rightProg).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.025}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3000, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DANGER,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                opacity: entrySpring,
                transform: `scale(${0.93 + 0.07 * entrySpring})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 21, fontWeight: 800, color: "#FECACA" }}>
                  SISTEM ROBOT BIASA
                </span>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#FFF",
                    background: "#DC2626",
                    padding: "6px 14px",
                    borderRadius: 10,
                  }}
                >
                  CRITICAL ERROR
                </span>
              </div>

              <svg
                width={860}
                height={230}
                viewBox="0 0 860 230"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Left Node: BACA SENTIMEN */}
                <g opacity={0.18 + 0.82 * leftProg}>
                  <rect
                    x={20}
                    y={34}
                    width={240}
                    height={150}
                    rx={22}
                    fill="rgba(239,68,68,0.12)"
                    stroke="rgba(239,68,68,0.55)"
                    strokeDasharray="7 5"
                    strokeWidth={2}
                  />
                  <text
                    x={140}
                    y={88}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontSize={30}
                    fontWeight={900}
                  >
                    OFFLINE
                  </text>
                  <text
                    x={140}
                    y={128}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={800}
                  >
                    BACA SENTIMEN
                  </text>
                  <text
                    x={140}
                    y={156}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={15}
                    fontWeight={600}
                  >
                    Buta arah volatil
                  </text>
                  <line
                    x1={265}
                    y1={109}
                    x2={335}
                    y2={109}
                    stroke="#EF4444"
                    strokeWidth={3}
                    strokeDasharray="6 6"
                  />
                  <circle cx={300} cy={109} r={14} fill="#DC2626" />
                  <text
                    x={300}
                    y={115}
                    textAnchor="middle"
                    fill="#FFF"
                    fontSize={16}
                    fontWeight={900}
                  >
                    ✕
                  </text>
                </g>

                {/* Center Core */}
                <circle
                  cx={430}
                  cy={109}
                  r={76}
                  fill="rgba(239,68,68,0.22)"
                  stroke="#EF4444"
                  strokeWidth={4}
                />
                <text
                  x={430}
                  y={102}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={22}
                  fontWeight={900}
                >
                  LEGACY
                </text>
                <text
                  x={430}
                  y={132}
                  textAnchor="middle"
                  fill="#FCA5A5"
                  fontSize={20}
                  fontWeight={800}
                >
                  BOT
                </text>

                {/* Right Node: PENGAMAN RISIKO */}
                <g opacity={0.18 + 0.82 * rightProg}>
                  <line
                    x1={525}
                    y1={109}
                    x2={595}
                    y2={109}
                    stroke="#EF4444"
                    strokeWidth={3}
                    strokeDasharray="6 6"
                  />
                  <circle cx={560} cy={109} r={14} fill="#DC2626" />
                  <text
                    x={560}
                    y={115}
                    textAnchor="middle"
                    fill="#FFF"
                    fontSize={16}
                    fontWeight={900}
                  >
                    ✕
                  </text>
                  <rect
                    x={600}
                    y={34}
                    width={240}
                    height={150}
                    rx={22}
                    fill="rgba(239,68,68,0.12)"
                    stroke="rgba(239,68,68,0.55)"
                    strokeDasharray="7 5"
                    strokeWidth={2}
                  />
                  <text
                    x={720}
                    y={88}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontSize={30}
                    fontWeight={900}
                  >
                    KOSONG
                  </text>
                  <text
                    x={720}
                    y={128}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={800}
                  >
                    PENGAMAN RISIKO
                  </text>
                  <text
                    x={720}
                    y={156}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={15}
                    fontWeight={600}
                  >
                    Tanpa batas rugi
                  </text>
                </g>
              </svg>
            </div>

            <div
              style={{
                ...GLASS_DANGER,
                padding: "24px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: entrySpring,
              }}
            >
              <div>
                <div style={{ fontSize: 19, fontWeight: 800, color: "#FECACA" }}>
                  AKIBAT SAAT MARKET GEJOLAK
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#94A3B8", marginTop: 4 }}>
                  Ekuitas anjlok tanpa batas per transaksi
                </div>
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, color: "#EF4444" }}>
                -{drawdown}%
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (24260ms - 37960ms): PRO EMA + S/R ADAPTIF 2 ARAH CHART (Dark)
// ============================================================================
const SCENE4_CANDLES: OhlcCandle[] = [
  // Base + Wave 1 Up ("harga emas terbang" 28520ms..29540ms)
  { open: 2624.0, high: 2626.8, low: 2622.8, close: 2626.2 },
  { open: 2626.2, high: 2631.0, low: 2625.4, close: 2630.2 },
  { open: 2630.2, high: 2631.8, low: 2628.8, close: 2629.4 },
  { open: 2629.4, high: 2638.0, low: 2628.8, close: 2637.2 },
  { open: 2637.2, high: 2645.8, low: 2636.6, close: 2644.8 },
  { open: 2644.8, high: 2652.0, low: 2644.2, close: 2651.2 },
  { open: 2651.2, high: 2654.4, low: 2648.6, close: 2649.6 },
  // Wave 2 Sharp Drop ("anjlok" 29880ms..30400ms)
  { open: 2649.6, high: 2650.2, low: 2641.2, close: 2642.0 },
  { open: 2642.0, high: 2643.8, low: 2639.0, close: 2642.8 },
  { open: 2642.8, high: 2643.4, low: 2633.2, close: 2634.0 },
  { open: 2634.0, high: 2635.0, low: 2627.2, close: 2628.0 },
  { open: 2628.0, high: 2629.2, low: 2623.0, close: 2624.2 },
  // Wave 3 Sharp Reversal Up ("atau berbalik arah?" 30760ms..31520ms)
  { open: 2624.2, high: 2627.6, low: 2622.2, close: 2626.8 },
  { open: 2626.8, high: 2634.2, low: 2626.2, close: 2633.2 },
  { open: 2633.2, high: 2639.8, low: 2632.4, close: 2638.8 },
  { open: 2638.8, high: 2640.0, low: 2636.2, close: 2637.0 },
  { open: 2637.0, high: 2646.2, low: 2636.4, close: 2645.2 },
  { open: 2645.2, high: 2651.8, low: 2644.6, close: 2650.8 },
  { open: 2650.8, high: 2655.4, low: 2650.0, close: 2654.4 },
  { open: 2654.4, high: 2657.6, low: 2653.6, close: 2656.2 },
];

export const Scene4AdaptiveTwoWay: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 24133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // 100% locked strictly to exact Whisper words from 0:
  // Base 0..2 (24500-27500ms) -> 0.12
  // "emas terbang" (28520-29600ms) -> +0.26 = 0.38 (candles 2..7 climb to 2,654)
  // "anjlok" (29800-30450ms) -> +0.27 = 0.65 (candles 7..12 plunge + SELL AI pin!)
  // "berbalik arah" (30760-32200ms) -> +0.35 = 1.00 (candles 12..20 reverse up + BUY AI pin!)
  const pBase = msProgress(absMs, 24500, 27600, EXPO_OUT);
  const pTerbang = msProgress(absMs, 28520, 29650, EXPO_OUT);
  const pAnjlok = msProgress(absMs, 29800, 30500, FLUID_EASE);
  const pBalik = msProgress(absMs, 30760, 32600, EXPO_OUT);
  const chartProg = pBase * 0.12 + pTerbang * 0.26 + pAnjlok * 0.27 + pBalik * 0.35;

  const oppsCaught = pBalik > 0.7 ? 3 : pAnjlok > 0.7 ? 2 : pTerbang > 0.7 ? 1 : 0;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3500, zoom: 1.0, curve: "appleFluid" },
            { ms: 9000, zoom: 1.02, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 26,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                opacity: entrySpring,
                transform: `scale(${0.93 + 0.07 * entrySpring})`,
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
                    XAU/USD • REAL-TIME SENTIMENT AI
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    IKUTI TREN NAIK, TURUN, &amp; REVERSAL
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#1E6BFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                  }}
                >
                  2-WAY AI
                </span>
              </div>

              <ProOhlcSvg
                candles={SCENE4_CANDLES}
                progress={chartProg}
                height={470}
                yLabels={["2,658", "2,646", "2,634", "2,622"]}
                highlightBand={{
                  yTopFrac: 0.78,
                  heightFrac: 0.12,
                  fill: "rgba(59,130,246,0.12)",
                }}
                emaPathD="M 24 355 C 120 265, 200 130, 270 150 C 350 185, 420 385, 490 365 C 580 330, 670 165, 768 95"
                markers={[
                  {
                    candleIdx: 6,
                    text: "SELL AI ✓",
                    above: true,
                    bg: "#EF4444",
                    color: "#FFFFFF",
                    pinColor: "#EF4444",
                    show: pAnjlok > 0.15,
                  },
                  {
                    candleIdx: 12,
                    text: "BUY AI ✓",
                    above: false,
                    bg: "#1E6BFF",
                    color: "#FFFFFF",
                    pinColor: "#3B82F6",
                    show: pBalik > 0.15,
                  },
                ]}
                liveTag={{
                  price: "2,656.2",
                  yFrac: 0.14,
                  bg: "#1E6BFF",
                }}
              />
            </div>

            <VoSyncedReveal
              triggerMs={31820}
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
                <span style={{ fontSize: 20, fontWeight: 700, color: "#93C5FD" }}>
                  ADAPTIF DUA ARAH REAL-TIME
                </span>
                <span style={{ fontSize: 24, fontWeight: 900, color: "#60A5FA" }}>
                  {oppsCaught}/3 PELUANG TERTANGKAP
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
// SCENE 5 (37960ms - 42280ms): PEMBUKTIAN 5 HARI + ORB (Light)
// ============================================================================
const DAYS = [
  { label: "HARI 1", pct: 1.8, hFrac: 0.55 },
  { label: "HARI 2", pct: 2.4, hFrac: 0.74 },
  { label: "HARI 3", pct: 1.2, hFrac: 0.42 },
  { label: "HARI 4", pct: 3.1, hFrac: 0.94 },
  { label: "HARI 5", pct: 2.2, hFrac: 0.68 },
];

export const Scene5FiveDayConsistency: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 37867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Bar 1..5 sweep strictly from 0 across "konsistensinya dapat dibuktikan dalam lima hari" (39400ms..42100ms)
  const matrixProg = msProgress(absMs, 39400, 42100, EXPO_OUT);
  const totalPct = (10.7 * matrixProg).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div
          style={{
            position: "absolute",
            top: "66%",
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(15,58,194,0.30) 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.62)",
            zIndex: 1,
          }}
        />
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 14 }}>
            <div
              style={{
                marginBottom: -18,
                opacity: entrySpring,
                transform: `scale(${0.88 + 0.12 * entrySpring})`,
              }}
            >
              <ScalvexOrb size={128} expression="confident" withTie={true} />
            </div>

            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${4 * entrySpring}deg) scale(${0.93 + 0.07 * entrySpring})`,
                zIndex: 4,
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 28,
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
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#1E6BFF" }}>
                      UJI DATA HISTORIS TERUKUR
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#0B1A42" }}>
                      Progres Profit 5 Hari
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#0F3AC2",
                      color: "#FFFFFF",
                      padding: "8px 18px",
                      borderRadius: 12,
                      fontSize: 20,
                      fontWeight: 900,
                    }}
                  >
                    +{totalPct}%
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gap: 12,
                    alignItems: "end",
                    height: 195,
                  }}
                >
                  {DAYS.map((d, idx) => {
                    const startMs = 39300 + idx * 420;
                    const barP = msProgress(absMs, startMs, startMs + 750, EXPO_OUT);
                    const pctStr = (d.pct * barP).toFixed(1);
                    return (
                      <div
                        key={d.label}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 6,
                          height: "100%",
                          justifyContent: "flex-end",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 800,
                            color: "#0F3AC2",
                            opacity: barP,
                          }}
                        >
                          +{pctStr}%
                        </span>
                        <div
                          style={{
                            width: "100%",
                            height: `${Math.round(d.hFrac * 100 * barP)}%`,
                            borderRadius: 12,
                            background:
                              idx === 3
                                ? "linear-gradient(180deg, #60A5FA, #0F3AC2)"
                                : "linear-gradient(180deg, #3B82F6, #0F3AC2)",
                          }}
                        />
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 800,
                            color: idx === 3 ? "#0B1A42" : "#334155",
                          }}
                        >
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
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
// SCENE 6 (42280ms - 50150ms): RADIAL 3.0s AI HUB + RP 0 SHIMMER PILLS (Dark)
// ============================================================================
export const Scene6RadialAiHub: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 42133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const hubSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Exact word timestamps: BUY (42980ms), SELL (43840ms), Stop Loss (44460ms), Take Profit (45520ms)
  const lineBuy = msProgress(absMs, 42850, 43400, EXPO_OUT);
  const lineSell = msProgress(absMs, 43700, 44250, EXPO_OUT);
  const lineSl = msProgress(absMs, 44400, 44950, EXPO_OUT);
  const lineTp = msProgress(absMs, 45450, 46050, EXPO_OUT);

  // Center timer sweeps 0.0s -> 3.0s finishing right on "dalam 3 detik" (46420-47300ms)
  const timerProg = msProgress(absMs, 42900, 47250, EXPO_OUT);
  const secVal = (3.0 * timerProg).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 4000, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                position: "relative",
                width: 880,
                height: 420,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: hubSpring,
              }}
            >
              <svg
                width={880}
                height={420}
                viewBox="0 0 880 420"
                style={{ position: "absolute", inset: 0 }}
              >
                <line
                  x1={440}
                  y1={210}
                  x2={440 - 260 * lineBuy}
                  y2={210 - 120 * lineBuy}
                  stroke="#3B82F6"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                />
                <line
                  x1={440}
                  y1={210}
                  x2={440 + 260 * lineSell}
                  y2={210 - 120 * lineSell}
                  stroke="#3B82F6"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                />
                <line
                  x1={440}
                  y1={210}
                  x2={440 - 260 * lineSl}
                  y2={210 + 120 * lineSl}
                  stroke="#3B82F6"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                />
                <line
                  x1={440}
                  y1={210}
                  x2={440 + 260 * lineTp}
                  y2={210 + 120 * lineTp}
                  stroke="#3B82F6"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                />
              </svg>

              {/* Center 3.0s Core */}
              <div
                style={{
                  width: 210,
                  height: 210,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, #1E6BFF 0%, #092166 70%)",
                  border: "3px solid #93C5FD",
                  boxShadow: "0 0 48px rgba(59,130,246,0.55)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 4,
                  transform: `scale(${0.86 + 0.14 * hubSpring})`,
                }}
              >
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    lineHeight: 1,
                  }}
                >
                  {secVal}s
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#DBEAFE",
                    letterSpacing: "0.08em",
                  }}
                >
                  AI ENGINE
                </div>
              </div>

              {/* 4 Orbiting Nodes synced to exact words */}
              <VoSyncedReveal
                triggerMs={42880}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", top: 36, left: 24, width: 260 }}
              >
                <div style={{ ...GLASS_DARK, padding: "18px 22px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    AUTO BUY
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#60A5FA" }}>
                    Eksekusi Instan
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={43740}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", top: 36, right: 24, width: 260 }}
              >
                <div style={{ ...GLASS_DARK, padding: "18px 22px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    AUTO SELL
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#60A5FA" }}>
                    Eksekusi Instan
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={44420}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", bottom: 36, left: 24, width: 260 }}
              >
                <div style={{ ...GLASS_DARK, padding: "18px 22px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    STOP LOSS
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#60A5FA" }}>
                    Anti-MC Aktif
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={45480}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", bottom: 36, right: 24, width: 260 }}
              >
                <div style={{ ...GLASS_DARK, padding: "18px 22px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    TAKE PROFIT
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#60A5FA" }}>
                    Target Terkunci
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal
              triggerMs={47460}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <ScalvexShimmerPill
                label="BIAYA MEMBER BULANAN • RP 0"
                width={880}
                height={94}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={48820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <ScalvexShimmerPill
                label="POTONGAN BAGI HASIL • RP 0"
                width={880}
                height={94}
              />
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 7A (50150ms - 54000ms): CTA 2.5D MONOLITH TERMINAL (Light)
// ============================================================================
export const Scene7CtaMonolith: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 49933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div
          style={{
            position: "absolute",
            top: "66%",
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(15,58,194,0.30) 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.62)",
            zIndex: 1,
          }}
        />
        <CameraRig
          drift={0}
          continuousPush={0.025}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                width: 840,
                background: "linear-gradient(155deg, #0E3494 0%, #051136 100%)",
                border: "2.5px solid rgba(255,255,255,0.88)",
                borderRadius: 36,
                padding: "46px 40px",
                boxShadow: "0 36px 70px rgba(15,58,194,0.34)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                textAlign: "center",
                opacity: ctaSpring,
                transform: `scale(${0.90 + 0.10 * ctaSpring})`,
              }}
            >
              <div style={{ display: "flex", gap: 12 }}>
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
                  EA 925 • XAU/USD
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
                  ADAPTIF 2 ARAH
                </span>
              </div>

              <div
                style={{
                  fontSize: 66,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.05,
                }}
              >
                EA SCALVEX
              </div>

              <VoSyncedReveal
                triggerMs={51400}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div style={{ fontSize: 25, fontWeight: 700, color: "#BFDBFE" }}>
                  Robot Trading Canggih Anti-MC
                </div>
              </VoSyncedReveal>

              <div
                style={{
                  width: "100%",
                  height: 2,
                  background: "rgba(147,197,253,0.24)",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: "100%",
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#FFFFFF",
                }}
              >
                <span>EKSEKUSI 3 DETIK</span>
                <span style={{ color: "#60A5FA" }}>•</span>
                <span>24/7 NON-STOP</span>
                <span style={{ color: "#60A5FA" }}>•</span>
                <span>www.ea925.com</span>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
