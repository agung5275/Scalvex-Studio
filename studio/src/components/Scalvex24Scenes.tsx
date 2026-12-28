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
  top: 400,
  left: 64,
  width: 952,
  height: 1300,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 18,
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

const REFLECTIVE_FLOOR: React.CSSProperties = {
  position: "absolute",
  top: "66%",
  left: 0,
  right: 0,
  bottom: 0,
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(15,58,194,0.32) 100%)",
  borderTop: "1.5px solid rgba(255,255,255,0.68)",
  zIndex: 1,
  pointerEvents: "none",
};

const AMBIENT_GRID: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(96,165,250,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  zIndex: 1,
  pointerEvents: "none",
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

// ============================================================================
// SCENE 1 (0ms - 8140ms, Dark): 2-DAY ECONOMIC CALENDAR RAIL + VOLUME TIPIS
// ============================================================================
const EQ_BARS = [
  { targetH: 36, color: "rgba(148,163,184,0.45)" },
  { targetH: 28, color: "rgba(148,163,184,0.45)" },
  { targetH: 18, color: "#EF4444" },
  { targetH: 13, color: "#EF4444" },
  { targetH: 10, color: "#EF4444" },
];

export const Scene1CalendarRail: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Immediate entry on frame 0 for hook clarity, then word-locked rail progression
  const card1Highlight = msProgress(absMs, 3440, 4420, EXPO_OUT);
  const railDraw = msProgress(absMs, 3440, 5600, FLUID_EASE);
  const card2Active = msProgress(absMs, 5600, 6780, EXPO_OUT);
  const eqProg = msProgress(absMs, 6600, 7720, EXPO_OUT);

  const eqLivePulse = 0.88 + 0.12 * Math.sin((absMs / 1000) * 5.2);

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
            { ms: 3440, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5600, zoom: 1.015, y: -4, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Connected 2-Day Calendar Rail */}
            <div
              style={{
                width: "100%",
                display: "flex",
                gap: 20,
                alignItems: "stretch",
              }}
            >
              {/* Vertical Glowing Rail */}
              <div
                style={{
                  width: 36,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "56px 0",
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: "#3B82F6",
                    border: "4px solid #FFFFFF",
                    boxShadow: `0 0 ${14 + 14 * card1Highlight}px #60A5FA`,
                    transform: `scale(${0.85 + 0.2 * card1Highlight})`,
                  }}
                />
                <div
                  style={{
                    width: 4,
                    flex: 1,
                    margin: "6px 0",
                    background: "rgba(96,165,250,0.16)",
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 99,
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: `${railDraw * 100}%`,
                      background: "linear-gradient(180deg, #60A5FA, #EF4444)",
                      borderRadius: 99,
                    }}
                  />
                </div>
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: card2Active > 0.2 ? "#EF4444" : "#1E3A8A",
                    border: "4px solid #FFFFFF",
                    boxShadow:
                      card2Active > 0.2
                        ? `0 0 ${18 * card2Active}px #EF4444`
                        : "none",
                    transform: `scale(${0.82 + 0.22 * card2Active})`,
                  }}
                />
              </div>

              {/* 2-Day Event Cards */}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                {/* Event 1: US HOME PRICE INDEX (3440ms) */}
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "28px 30px",
                    borderColor:
                      card1Highlight > 0.1
                        ? "#60A5FA"
                        : "rgba(147, 197, 253, 0.36)",
                    boxShadow:
                      card1Highlight > 0.1
                        ? `0 28px 64px rgba(2,6,23,0.72), 0 0 ${32 * card1Highlight}px rgba(59,130,246,0.34)`
                        : GLASS_DARK.boxShadow,
                    transform: `scale(${0.98 + 0.02 * card1Highlight})`,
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
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#93C5FD",
                        letterSpacing: "0.05em",
                      }}
                    >
                      SELASA 29 DES • 09:00 ET
                    </span>
                    <span
                      style={{
                        background: "#1E6BFF",
                        color: "#FFFFFF",
                        padding: "6px 16px",
                        borderRadius: 10,
                        fontSize: 15,
                        fontWeight: 900,
                      }}
                    >
                      BESOK RILIS
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color:
                        card1Highlight > 0.2 ? "#FFFFFF" : "rgba(255,255,255,0.78)",
                      marginTop: 8,
                    }}
                  >
                    US HOME PRICE INDEX
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: "#BFDBFE",
                      marginTop: 4,
                    }}
                  >
                    FHFA &amp; S&amp;P/Case-Shiller Indeks Rumah AS
                  </div>
                </div>

                {/* Event 2: FOMC MINUTES (5600ms) */}
                <VoSyncedReveal
                  triggerMs={5600}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="right"
                >
                  <div
                    style={{
                      ...GLASS_DARK,
                      padding: "28px 30px",
                      borderColor: "rgba(239,68,68,0.68)",
                      boxShadow:
                        "0 28px 64px rgba(2,6,23,0.72), 0 0 32px rgba(239,68,68,0.22)",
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
                          fontSize: 16,
                          fontWeight: 800,
                          color: "#FCA5A5",
                          letterSpacing: "0.05em",
                        }}
                      >
                        RABU 30 DES • PUNCAK PEKAN
                      </span>
                      <span
                        style={{
                          background: "#DC2626",
                          color: "#FFFFFF",
                          padding: "6px 16px",
                          borderRadius: 10,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        HIGH IMPACT
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        marginTop: 8,
                      }}
                    >
                      FOMC MINUTES
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 600,
                        color: "#FECACA",
                        marginTop: 4,
                      }}
                    >
                      Notulen Rapat Kebijakan The Fed
                    </div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            {/* Volume Akhir Tahun: Tipis Equalizer Alert Bar */}
            <VoSyncedReveal
              triggerMs={6460}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "rgba(239,68,68,0.16)",
                  border: "1.5px solid rgba(239,68,68,0.58)",
                  borderRadius: 24,
                  padding: "22px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#FCA5A5",
                    }}
                  >
                    KONDISI PASAR PEKAN INI
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    VOLUME AKHIR TAHUN: TIPIS
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 6,
                    height: 44,
                  }}
                >
                  {EQ_BARS.map((bar, idx) => {
                    const barP = msProgress(
                      absMs,
                      6600 + idx * 140,
                      7350 + idx * 140,
                      EXPO_OUT
                    );
                    const liveMod = idx >= 2 ? eqLivePulse : 1;
                    return (
                      <div
                        key={idx}
                        style={{
                          width: 12,
                          height: Math.max(
                            3,
                            Math.round(bar.targetH * barP * liveMod * (0.4 + 0.6 * eqProg))
                          ),
                          borderRadius: 4,
                          background: bar.color,
                        }}
                      />
                    );
                  })}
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
// SCENE 2 (8140ms - 14500ms, Light): CONTRAST SPLIT + LIQUIDITY ARC 100% -> 26%
// ============================================================================
export const Scene2LiquidityContrast: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Arc fills from 0 -> 100% cleanly on entry (10600-11900ms),
  // then sweeps down 100% -> 26% right on "likuiditas tipis" (12660-13950ms), holding 26% for clean read!
  const arcInit = msProgress(absMs, 10600, 11900, EXPO_OUT);
  const liqDrop = msProgress(absMs, 12660, 13950, EXPO_OUT);

  const circumference = 2 * Math.PI * 92; // ~578.05
  const pctValue = Math.round(100 * arcInit - 74 * liqDrop);
  const activeFrac = Math.max(0, (1.0 * arcInit - 0.74 * liqDrop));
  const strokeDash = circumference * activeFrac;
  const isDangerArc = liqDrop > 0.25;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={REFLECTIVE_FLOOR} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, curve: "appleFluid" },
            { ms: 4727, zoom: 1.02, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top: Asumsi Trader Manual */}
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "26px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: entrySpring * 0.96,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#64748B" }}>
                  ASUMSI TRADER MANUAL
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 900,
                    color: "#0B1A42",
                    marginTop: 2,
                  }}
                >
                  DATA PERUMAHAN SEPELE
                </div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 600,
                    color: "#475569",
                    marginTop: 4,
                  }}
                >
                  Posisi dibiarkan terbuka semalaman
                </div>
              </div>
              <div
                style={{
                  background: "#E2E8F0",
                  color: "#475569",
                  padding: "10px 18px",
                  borderRadius: 14,
                  fontSize: 18,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                HOLD OVERNIGHT
              </div>
            </div>

            {/* Bottom: Realita Pasar + 26% Liquidity Gauge */}
            <VoSyncedReveal
              triggerMs={10600}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="up"
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: 30,
                  border: `2px solid ${isDangerArc ? "#EF4444" : "#3B82F6"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 24,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      alignSelf: "flex-start",
                      background: isDangerArc ? "#DC2626" : "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "6px 16px",
                      borderRadius: 10,
                      fontSize: 15,
                      fontWeight: 900,
                    }}
                  >
                    REALITA PASAR
                  </span>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#0B1A42",
                      lineHeight: 1.15,
                    }}
                  >
                    SPREAD LEBAR SAAT SEPI
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: "#334155",
                      lineHeight: 1.4,
                    }}
                  >
                    Order tipis membuat geseran Dolar AS langsung melebarkan
                    bid-ask semalaman.
                  </div>
                  <div
                    style={{
                      background: "rgba(220,38,38,0.10)",
                      border: "1px solid rgba(220,38,38,0.35)",
                      borderRadius: 14,
                      padding: "12px 16px",
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#991B1B",
                    }}
                  >
                    RISIKO SLIPPAGE &amp; GAP TINGGI
                  </div>
                </div>

                {/* Liquidity Gauge 100% -> 26% */}
                <div
                  style={{
                    width: 270,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <svg width={260} height={230} viewBox="0 0 260 230">
                    <circle
                      cx={130}
                      cy={120}
                      r={92}
                      fill="none"
                      stroke="rgba(15,58,194,0.12)"
                      strokeWidth={22}
                    />
                    <circle
                      cx={130}
                      cy={120}
                      r={92}
                      fill="none"
                      stroke={isDangerArc ? "#EF4444" : "#3B82F6"}
                      strokeWidth={22}
                      strokeDasharray={`${strokeDash.toFixed(1)} ${circumference.toFixed(1)}`}
                      strokeLinecap="round"
                      transform="rotate(-90 130 120)"
                    />
                    <text
                      x={130}
                      y={122}
                      textAnchor="middle"
                      fill={isDangerArc ? "#DC2626" : "#0F3AC2"}
                      fontSize={48}
                      fontWeight={900}
                    >
                      {pctValue}%
                    </text>
                    <text
                      x={130}
                      y={152}
                      textAnchor="middle"
                      fill="#0B1A42"
                      fontSize={16}
                      fontWeight={800}
                    >
                      LIKUIDITAS
                    </text>
                  </svg>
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
// SCENE 3 (14500ms - 21220ms, Danger): 20-CANDLE NEWS WHIPSAW (3,615 -> 3,590 -> 3,628)
// ============================================================================
const SCENE3_CANDLES: OhlcCandle[] = [
  // Consolidation around 3,615 (candles 0..4)
  { open: 3615.0, high: 3617.2, low: 3613.2, close: 3616.5 },
  { open: 3616.5, high: 3617.8, low: 3612.8, close: 3613.6 },
  { open: 3613.6, high: 3615.8, low: 3611.6, close: 3615.0 },
  { open: 3615.0, high: 3616.4, low: 3612.0, close: 3612.8 },
  { open: 3612.8, high: 3617.6, low: 3612.4, close: 3616.8 },
  // News Drop Spike Sweeping Lower Stops @ 3,590 (candles 5..9)
  { open: 3616.8, high: 3617.4, low: 3601.5, close: 3602.8 },
  { open: 3602.8, high: 3604.2, low: 3588.8, close: 3592.6, isSpike: true },
  { open: 3592.6, high: 3599.2, low: 3591.2, close: 3598.0 },
  { open: 3598.0, high: 3606.8, low: 3596.4, close: 3605.4 },
  { open: 3605.4, high: 3614.4, low: 3603.8, close: 3613.2 },
  // News Rebound Spike Sweeping Upper Stops @ 3,628 (candles 10..19)
  { open: 3613.2, high: 3624.0, low: 3611.8, close: 3622.6 },
  { open: 3622.6, high: 3629.8, low: 3619.2, close: 3626.8, isSpike: true },
  { open: 3626.8, high: 3627.6, low: 3616.4, close: 3618.2 },
  { open: 3618.2, high: 3619.6, low: 3609.2, close: 3611.0 },
  { open: 3611.0, high: 3616.8, low: 3608.0, close: 3615.6 },
  { open: 3615.6, high: 3621.2, low: 3614.2, close: 3620.0 },
  { open: 3620.0, high: 3624.6, low: 3618.4, close: 3623.4 },
  { open: 3623.4, high: 3625.8, low: 3619.2, close: 3620.6 },
  { open: 3620.6, high: 3625.2, low: 3619.8, close: 3624.4 },
  { open: 3624.4, high: 3628.6, low: 3622.8, close: 3627.6 },
];

export const Scene3WhipsawOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 14333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled Timeline Driver:
  // 0..0.25 (14500-17800ms): Consolidation @ 3,615
  // 0.25..0.52 (18400-19680ms): Drop to 3,590 -> sweeps lower stops at 19560ms ("posisi")
  // 0.52..1.00 (19680-20950ms): Violent reversal to 3,628 -> sweeps upper stops across "terbuka semalaman" (20000-20950ms)
  const pConsol = msProgress(absMs, 14500, 17800, EXPO_OUT);
  const pDrop = msProgress(absMs, 18400, 19680, FLUID_EASE);
  const pRebound = msProgress(absMs, 19680, 20950, EXPO_OUT);
  const chartProg = pConsol * 0.25 + pDrop * 0.27 + pRebound * 0.48;

  const plotLeft = 16;
  const plotRight = 778;
  const plotW = plotRight - plotLeft;
  const stepX = plotW / SCENE3_CANDLES.length;
  const bodyW = 22;
  const minP = 3586;
  const maxP = 3632;
  const toY = (p: number) => 472 - ((p - minP) / (maxP - minP)) * 412;

  const lowerSweepActive = pDrop > 0.65;
  const upperSweepActive = pRebound > 0.22;
  const lowerDotPulse = 1 + Math.sin(frame / 4) * 0.14;
  const upperDotPulse = 1 + Math.cos(frame / 4) * 0.14;

  const y3628 = toY(3628);
  const y3615 = toY(3615);
  const y3602 = toY(3602);
  const y3590 = toY(3590);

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
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 2800, zoom: 1.0, curve: "appleFluid" },
            { ms: 6200, zoom: 1.02, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DANGER,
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
                  <div
                    style={{ fontSize: 16, fontWeight: 700, color: "#FCA5A5" }}
                  >
                    XAU/USD • WHIPSAW LIKUIDITAS TIPIS
                  </div>
                  <div
                    style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    3,615 → 3,590 → 3,628
                  </div>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  2-SIDE SWEEP
                </span>
              </div>

              <svg
                width={880}
                height={510}
                viewBox="0 0 880 510"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Y-axis Gridlines & Labels */}
                <line
                  x1={plotLeft}
                  y1={y3628}
                  x2={plotRight}
                  y2={y3628}
                  stroke="rgba(239,68,68,0.45)"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
                <text
                  x={plotRight + 12}
                  y={y3628 + 6}
                  fill="#FCA5A5"
                  fontSize={17}
                  fontWeight={800}
                >
                  3,628
                </text>

                <line
                  x1={plotLeft}
                  y1={y3615}
                  x2={plotRight}
                  y2={y3615}
                  stroke="rgba(255,255,255,0.12)"
                />
                <text
                  x={plotRight + 12}
                  y={y3615 + 6}
                  fill="#CBD5E1"
                  fontSize={17}
                  fontWeight={700}
                >
                  3,615
                </text>

                <line
                  x1={plotLeft}
                  y1={y3602}
                  x2={plotRight}
                  y2={y3602}
                  stroke="rgba(255,255,255,0.12)"
                />
                <text
                  x={plotRight + 12}
                  y={y3602 + 6}
                  fill="#CBD5E1"
                  fontSize={17}
                  fontWeight={700}
                >
                  3,602
                </text>

                <line
                  x1={plotLeft}
                  y1={y3590}
                  x2={plotRight}
                  y2={y3590}
                  stroke="rgba(239,68,68,0.45)"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
                <text
                  x={plotRight + 12}
                  y={y3590 + 6}
                  fill="#FCA5A5"
                  fontSize={17}
                  fontWeight={800}
                >
                  3,590
                </text>

                {/* Stop Sweep Bands */}
                <rect
                  x={plotLeft}
                  y={y3628 - 22}
                  width={plotW}
                  height={36}
                  fill="rgba(239,68,68,0.14)"
                />
                <rect
                  x={plotLeft}
                  y={y3590 - 14}
                  width={plotW}
                  height={36}
                  fill="rgba(239,68,68,0.14)"
                />

                {/* 20 Candles drawing strictly from 0 */}
                {SCENE3_CANDLES.map((c, idx) => {
                  const threshold = idx / SCENE3_CANDLES.length;
                  const localP = interpolate(
                    chartProg,
                    [threshold, threshold + 0.06],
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
                  const fill = bullish ? "#3B82F6" : "#EF4444";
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
                        stroke={fill}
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

                {/* Lower Sweep Impact Dot + Label */}
                {lowerSweepActive && (
                  <g>
                    <circle
                      cx={plotLeft + 6 * stepX + stepX / 2}
                      cy={y3590}
                      r={18 * lowerDotPulse}
                      fill="rgba(239,68,68,0.28)"
                    />
                    <circle
                      cx={plotLeft + 6 * stepX + stepX / 2}
                      cy={y3590}
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect
                      x={plotLeft + 6 * stepX + stepX / 2 - 132}
                      y={y3590 + 18}
                      width={264}
                      height={30}
                      rx={8}
                      fill="#DC2626"
                    />
                    <text
                      x={plotLeft + 6 * stepX + stepX / 2}
                      y={y3590 + 39}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      LOWER STOPS SWEPT @ 3,590
                    </text>
                  </g>
                )}

                {/* Upper Sweep Impact Dot + Label */}
                {upperSweepActive && (
                  <g>
                    <circle
                      cx={plotLeft + 11 * stepX + stepX / 2}
                      cy={y3628}
                      r={18 * upperDotPulse}
                      fill="rgba(239,68,68,0.28)"
                    />
                    <circle
                      cx={plotLeft + 11 * stepX + stepX / 2}
                      cy={y3628}
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect
                      x={plotLeft + 11 * stepX + stepX / 2 - 132}
                      y={y3628 - 46}
                      width={264}
                      height={30}
                      rx={8}
                      fill="#DC2626"
                    />
                    <text
                      x={plotLeft + 11 * stepX + stepX / 2}
                      y={y3628 - 25}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      UPPER STOPS SWEPT @ 3,628
                    </text>
                  </g>
                )}

                {/* Live Price Pill at right edge */}
                {pRebound > 0.85 && (
                  <g>
                    <rect
                      x={plotRight + 4}
                      y={toY(3627.6) - 14}
                      width={92}
                      height={28}
                      rx={6}
                      fill="#3B82F6"
                    />
                    <text
                      x={plotRight + 50}
                      y={toY(3627.6) + 5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      3,627.6
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <VoSyncedReveal
              triggerMs={19560}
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
                  borderColor: "rgba(239,68,68,0.45)",
                }}
              >
                <span
                  style={{ fontSize: 19, fontWeight: 700, color: "#FECACA" }}
                >
                  BUY &amp; SELL MANUAL SAMA-SAMA TERSAPU
                </span>
                <span
                  style={{ fontSize: 20, fontWeight: 900, color: "#EF4444" }}
                >
                  VOLATILITAS EKSTREM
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
// SCENE 4 (21220ms - 30080ms, Dark): LIVE SPREAD EXPLOSION METER (18 -> 54 -> 95 PTS)
// ============================================================================
export const Scene4SpreadExplosion: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Word-synced spread bars starting strictly from 0:
  // Bar 1 (18 PTS): "volume pasar yang tipis" (21800-23400ms)
  // Bar 2 (54 PTS): "pergeseran sentimen Dolar AS" (24000-26400ms)
  // Bar 3 (95 PTS, 5.3x): "spread melebar" (28780-29720ms)
  const bar1P = msProgress(absMs, 21800, 23400, EXPO_OUT);
  const bar2P = msProgress(absMs, 24000, 26400, FLUID_EASE);
  const bar3P = msProgress(absMs, 28780, 29720, EXPO_OUT);

  const pts1 = Math.round(18 * bar1P);
  const pts2 = Math.round(54 * bar2P);
  const pts3 = Math.round(95 * bar3P);
  const multVal = (1.0 + 4.3 * bar3P).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, curve: "appleFluid" },
            { ms: 8400, zoom: 1.02, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 30,
                display: "flex",
                flexDirection: "column",
                gap: 20,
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
                  <div
                    style={{ fontSize: 15, fontWeight: 800, color: "#93C5FD" }}
                  >
                    MONITORING SPREAD XAU/USD
                  </div>
                  <div
                    style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    LONJAKAN SPREAD SAAT SEPI
                  </div>
                </div>
                <span
                  style={{
                    background:
                      bar3P > 0.2
                        ? "rgba(239,68,68,0.24)"
                        : "rgba(59,130,246,0.20)",
                    border: `1.5px solid ${bar3P > 0.2 ? "#EF4444" : "#60A5FA"}`,
                    color: bar3P > 0.2 ? "#FCA5A5" : "#DBEAFE",
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  {multVal}x LEBAR
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Bar 1: 18 PTS */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#BFDBFE",
                      }}
                    >
                      KONDISI NORMAL
                    </span>
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#60A5FA",
                      }}
                    >
                      {pts1} PTS
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 36,
                      background: "rgba(255,255,255,0.06)",
                      borderRadius: 12,
                      padding: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${19 * bar1P}%`,
                        height: "100%",
                        borderRadius: 8,
                        background: "#3B82F6",
                      }}
                    />
                  </div>
                </div>

                {/* Bar 2: 54 PTS */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#FECACA",
                      }}
                    >
                      TRANSISI SESI SEPI
                    </span>
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#F59E0B",
                      }}
                    >
                      {pts2} PTS
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 36,
                      background: "rgba(255,255,255,0.06)",
                      borderRadius: 12,
                      padding: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${57 * bar2P}%`,
                        height: "100%",
                        borderRadius: 8,
                        background: "linear-gradient(90deg, #3B82F6, #F59E0B)",
                      }}
                    />
                  </div>
                </div>

                {/* Bar 3: 95 PTS Explosion at 28780ms */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 21,
                        fontWeight: 800,
                        color: "#FFFFFF",
                      }}
                    >
                      RILIS DATA SAAT SEPI
                    </span>
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: "#EF4444",
                      }}
                    >
                      {pts3} PTS
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 48,
                      background: "rgba(239,68,68,0.14)",
                      borderRadius: 14,
                      padding: 5,
                      border: `1.5px solid ${bar3P > 0.1 ? "#EF4444" : "rgba(239,68,68,0.35)"}`,
                      boxShadow:
                        bar3P > 0.1
                          ? `0 0 ${26 * bar3P}px rgba(239,68,68,0.38)`
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        width: `${96 * bar3P}%`,
                        height: "100%",
                        borderRadius: 9,
                        background:
                          "linear-gradient(90deg, #F59E0B 0%, #EF4444 55%, #991B1B 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        paddingRight: bar3P > 0.45 ? 16 : 0,
                        overflow: "hidden",
                        fontSize: 17,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {bar3P > 0.45 ? "SPREAD MELONJAK!" : ""}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={29100}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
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
                  <div
                    style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}
                  >
                    EFEK POSISI MENGINAP
                  </div>
                  <div
                    style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    SL TERSENTUH SEBELUM ARAH JELAS
                  </div>
                </div>
                <span
                  style={{ fontSize: 24, fontWeight: 900, color: "#EF4444" }}
                >
                  -SL HIT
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
// SCENE 5 (30080ms - 36200ms, Dark): CURVED 24/7 3-SESSION COVERAGE ARC
// ============================================================================
export const Scene5SessionArc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 29933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled orbital arc sweep strictly from 0 across Asia (32840ms), London (33840ms), New York (34780ms)
  const pInit = msProgress(absMs, 30400, 32600, FLUID_EASE);
  const pAsia = msProgress(absMs, 32600, 33340, EXPO_OUT);
  const pLondon = msProgress(absMs, 33600, 34350, EXPO_OUT);
  const pNewYork = msProgress(absMs, 34650, 35600, EXPO_OUT);
  const arcProg = pInit * 0.08 + pAsia * 0.24 + pLondon * 0.30 + pNewYork * 0.38;

  const arcLen = 1040;
  const corePulse = 1 + Math.sin(frame / 10) * 0.025;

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
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 28,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 860,
                  height: 470,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                }}
              >
                <svg
                  width={860}
                  height={470}
                  viewBox="0 0 860 470"
                  style={{ position: "absolute", inset: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="s24ArcGrad"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="50%" stopColor="#93C5FD" />
                      <stop offset="100%" stopColor="#1E6BFF" />
                    </linearGradient>
                  </defs>
                  {/* Outer & Inner Orbital Tracks */}
                  <path
                    d="M 85 370 A 345 315 0 0 1 775 370"
                    fill="none"
                    stroke="rgba(147,197,253,0.18)"
                    strokeWidth={24}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 85 370 A 345 315 0 0 1 775 370"
                    fill="none"
                    stroke="url(#s24ArcGrad)"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeDasharray={arcLen}
                    strokeDashoffset={arcLen * (1 - arcProg)}
                  />
                  <path
                    d="M 155 370 A 275 245 0 0 1 705 370"
                    fill="none"
                    stroke="rgba(96,165,250,0.28)"
                    strokeWidth={2}
                    strokeDasharray="8 8"
                  />

                  {/* Beacon Nodes along Arc */}
                  {pAsia > 0.25 && (
                    <circle
                      cx={146}
                      cy={212}
                      r={18 * (0.6 + 0.4 * pAsia)}
                      fill="#1E6BFF"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                  )}
                  {pLondon > 0.25 && (
                    <circle
                      cx={430}
                      cy={56}
                      r={20 * (0.6 + 0.4 * pLondon)}
                      fill="#3B82F6"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                  )}
                  {pNewYork > 0.25 && (
                    <circle
                      cx={714}
                      cy={212}
                      r={18 * (0.6 + 0.4 * pNewYork)}
                      fill="#1E6BFF"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                  )}
                </svg>

                {/* 3 Session Pill Badges synced to exact words */}
                <VoSyncedReveal
                  triggerMs={32840}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                  style={{ position: "absolute", top: 250, left: 24 }}
                >
                  <div
                    style={{
                      background: "rgba(15,58,194,0.92)",
                      border: "1.5px solid #93C5FD",
                      borderRadius: 18,
                      padding: "14px 22px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      ASIA
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      07:00 WIB
                    </div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={33840}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                  style={{
                    position: "absolute",
                    top: 94,
                    left: "50%",
                    marginLeft: -96,
                    width: 192,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(15,58,194,0.95)",
                      border: "1.5px solid #FFFFFF",
                      borderRadius: 18,
                      padding: "14px 26px",
                      textAlign: "center",
                      boxShadow: "0 12px 30px rgba(30,107,255,0.45)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      LONDON
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#DBEAFE",
                      }}
                    >
                      14:00 WIB
                    </div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={34780}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                  style={{ position: "absolute", top: 250, right: 24 }}
                >
                  <div
                    style={{
                      background: "rgba(15,58,194,0.92)",
                      border: "1.5px solid #93C5FD",
                      borderRadius: 18,
                      padding: "14px 22px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      NEW YORK
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      19:00 WIB
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Central 24/7 Core */}
                <div
                  style={{
                    width: 270,
                    height: 170,
                    borderRadius: 28,
                    background:
                      "radial-gradient(circle at 50% 30%, #1E6BFF 0%, #07194E 85%)",
                    border: "2px solid #93C5FD",
                    boxShadow: "0 0 42px rgba(59,130,246,0.48)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 20,
                    zIndex: 4,
                    transform: `scale(${corePulse})`,
                  }}
                >
                  <div
                    style={{
                      fontSize: 52,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 1,
                    }}
                  >
                    24/7
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#DBEAFE",
                      marginTop: 4,
                    }}
                  >
                    GUARDING XAU/USD
                  </div>
                </div>
              </div>

              <VoSyncedReveal
                triggerMs={35160}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ width: "100%" }}
              >
                <div
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(147,197,253,0.28)",
                    borderRadius: 18,
                    padding: "16px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#93C5FD",
                    }}
                  >
                    EKSEKUSI OTOMATIS TANPA JEDA
                  </span>
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    DISIPLIN SEPANJANG PEKAN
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
// SCENE 6 (36200ms - 40960ms, Light + Tilted Backplate): BACKTEST CURVE
// ============================================================================
const BACKTEST_MILESTONES = [
  { x: 190, y: 232, frac: 0.24 },
  { x: 340, y: 202, frac: 0.43 },
  { x: 495, y: 150, frac: 0.64 },
  { x: 645, y: 108, frac: 0.83 },
];

export const Scene6BacktestCurve: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled Timeline Driver: sweeps strictly from 0 across 36500ms -> 40460ms ("5 hari")
  // Includes realistic pullback phases in the curve geometry (x=265 and x=570)
  const curveProg = msProgress(absMs, 36500, 40460, FLUID_EASE);
  const equityVal = Math.round(10000 + 7860 * curveProg);
  const pctGain = (78.6 * curveProg).toFixed(1);
  const winRate = (73.5 * curveProg).toFixed(1);
  const pfVal = (2.41 * curveProg).toFixed(2);
  const maxDd = (3.9 * curveProg).toFixed(1);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      enterDirection="left"
    >
      <div style={FULL_CANVAS}>
        <div style={REFLECTIVE_FLOOR} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${4 * entrySpring}deg) scale(${0.94 + 0.06 * entrySpring})`,
                position: "relative",
                opacity: entrySpring,
              }}
            >
              {/* Deep Cobalt Tilted Backplate */}
              <div
                style={{
                  position: "absolute",
                  inset: "16px -16px -16px 16px",
                  borderRadius: 30,
                  background: "linear-gradient(135deg, #0E3494, #06143E)",
                  border: "1.5px solid rgba(255,255,255,0.65)",
                }}
              />

              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: 28,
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
                        color: "#1E6BFF",
                        letterSpacing: "0.05em",
                      }}
                    >
                      STRATEGI BERBASIS DATA HISTORIS
                    </div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: "#0B1A42",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      $10,000 → ${equityVal.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#0F3AC2",
                      color: "#FFFFFF",
                      padding: "10px 20px",
                      borderRadius: 14,
                      fontSize: 28,
                      fontWeight: 900,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    +{pctGain}%
                  </div>
                </div>

                {/* Backtest Equity Curve with Realistic Pullbacks (full plot width up to Y-axis ticks) */}
                <svg
                  width={880}
                  height={310}
                  viewBox="0 0 880 310"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient
                      id="s24EqFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="rgba(15,58,194,0.34)" />
                      <stop offset="100%" stopColor="rgba(15,58,194,0.03)" />
                    </linearGradient>
                    <clipPath id="s24EqClip">
                      <rect
                        x={0}
                        y={0}
                        width={28 + 752 * curveProg}
                        height={310}
                      />
                    </clipPath>
                  </defs>

                  <line
                    x1={20}
                    y1={44}
                    x2={778}
                    y2={44}
                    stroke="rgba(15,58,194,0.12)"
                  />
                  <text
                    x={790}
                    y={50}
                    fill="#0F3AC2"
                    fontSize={16}
                    fontWeight={800}
                  >
                    $18.0k
                  </text>
                  <line
                    x1={20}
                    y1={124}
                    x2={778}
                    y2={124}
                    stroke="rgba(15,58,194,0.12)"
                  />
                  <text
                    x={790}
                    y={130}
                    fill="#475569"
                    fontSize={16}
                    fontWeight={700}
                  >
                    $15.0k
                  </text>
                  <line
                    x1={20}
                    y1={204}
                    x2={778}
                    y2={204}
                    stroke="rgba(15,58,194,0.12)"
                  />
                  <text
                    x={790}
                    y={210}
                    fill="#475569"
                    fontSize={16}
                    fontWeight={700}
                  >
                    $12.5k
                  </text>
                  <line
                    x1={20}
                    y1={274}
                    x2={778}
                    y2={274}
                    stroke="rgba(15,58,194,0.12)"
                  />
                  <text
                    x={790}
                    y={280}
                    fill="#475569"
                    fontSize={16}
                    fontWeight={700}
                  >
                    $10.0k
                  </text>

                  <path
                    d="M 28 270 L 110 250 L 190 232 L 265 240 L 340 202 L 420 176 L 495 150 L 570 158 L 645 108 L 710 78 L 766 50 L 766 286 L 28 286 Z"
                    fill="url(#s24EqFill)"
                    clipPath="url(#s24EqClip)"
                  />
                  <path
                    d="M 28 270 L 110 250 L 190 232 L 265 240 L 340 202 L 420 176 L 495 150 L 570 158 L 645 108 L 710 78 L 766 50"
                    fill="none"
                    stroke="#0F3AC2"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    clipPath="url(#s24EqClip)"
                  />

                  {BACKTEST_MILESTONES.map(
                    (pt, idx) =>
                      curveProg >= pt.frac && (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={7}
                          fill="#3B82F6"
                          stroke="#FFFFFF"
                          strokeWidth={2.5}
                        />
                      )
                  )}
                  {curveProg > 0.96 && (
                    <circle
                      cx={766}
                      cy={50}
                      r={10}
                      fill="#0F3AC2"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}
                </svg>

                {/* 3 Telemetry Metrics */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      background: "#0B1A42",
                      borderRadius: 18,
                      padding: 16,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      WIN RATE
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {winRate}%
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#0B1A42",
                      borderRadius: 18,
                      padding: 16,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      PROFIT FACTOR
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#60A5FA",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {pfVal}
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#0B1A42",
                      borderRadius: 18,
                      padding: 16,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      MAX DD
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {maxDd}%
                    </div>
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
// SCENE 7 (40960ms - 45980ms, Light): SCALVEX ORB + FLOATING TABLET + RP 0 PILL
// ============================================================================
export const Scene7OrbAiTablet: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 40800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const hrsProg = msProgress(absMs, 41660, 43340, EXPO_OUT);
  const sentimentActive = msProgress(absMs, 44020, 45140, EXPO_OUT);
  const pillProg = msProgress(absMs, 44460, 45400, EXPO_OUT);

  const hrsCount = Math.round(24 * hrsProg);
  const daysCount = Math.round(7 * hrsProg);
  const liveGlow = 0.72 + 0.28 * Math.sin(frame / 7);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={REFLECTIVE_FLOOR} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Orb + Held Strategy Tablet Assembly */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.92 + 0.08 * entrySpring})`,
              }}
            >
              <div style={{ marginBottom: -42, zIndex: 2 }}>
                <ScalvexOrb
                  size={208}
                  expression="confident"
                  withCard={false}
                />
              </div>

              {/* Floating Strategy Tablet Held by Orb Hands */}
              <div style={{ position: "relative", width: "100%", zIndex: 5 }}>
                {/* Left & Right Floating Orb Hands */}
                <div
                  style={{
                    position: "absolute",
                    left: -10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 35% 35%, #FFFFFF 0%, #93C5FD 65%, #1E6BFF 100%)",
                    boxShadow: "0 8px 20px rgba(15,58,194,0.35)",
                    border: "1.5px solid #FFFFFF",
                    zIndex: 8,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    right: -10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 35% 35%, #FFFFFF 0%, #93C5FD 65%, #1E6BFF 100%)",
                    boxShadow: "0 8px 20px rgba(15,58,194,0.35)",
                    border: "1.5px solid #FFFFFF",
                    zIndex: 8,
                  }}
                />

                <div
                  style={{
                    background:
                      "linear-gradient(155deg, #0E3494 0%, #051238 100%)",
                    border: "2.5px solid rgba(255,255,255,0.94)",
                    borderRadius: 30,
                    padding: "28px 34px",
                    boxShadow: `0 28px 60px rgba(15,58,194,${0.34 + 0.1 * sentimentActive * liveGlow})`,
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
                          color: "#93C5FD",
                          letterSpacing: "0.05em",
                        }}
                      >
                        EA SCALVEX TABLET ENGINE
                      </div>
                      <div
                        style={{
                          fontSize: 27,
                          fontWeight: 900,
                          color: "#FFFFFF",
                        }}
                      >
                        REAL-TIME SENTIMENT AI
                      </div>
                    </div>
                    <span
                      style={{
                        background: "#1E6BFF",
                        color: "#FFFFFF",
                        padding: "8px 18px",
                        borderRadius: 12,
                        fontSize: 20,
                        fontWeight: 900,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {hrsCount}/{daysCount} NON-STOP
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(147,197,253,0.32)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#93C5FD",
                        }}
                      >
                        SENTIMEN LIVE
                      </div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 900,
                          color: sentimentActive > 0.3 ? "#60A5FA" : "#FFFFFF",
                        }}
                      >
                        {sentimentActive > 0.3 ? "AKTIF 24/7" : "SCANNING"}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(147,197,253,0.32)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#93C5FD",
                        }}
                      >
                        PROTEKSI
                      </div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 900,
                          color: "#60A5FA",
                        }}
                      >
                        ANTI-MC
                      </div>
                    </div>
                    <div
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(147,197,253,0.32)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#93C5FD",
                        }}
                      >
                        INSTRUMEN
                      </div>
                      <div
                        style={{
                          fontSize: 22,
                          fontWeight: 900,
                          color: "#FFFFFF",
                        }}
                      >
                        XAU/USD
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shimmer Pill */}
            <ScalvexShimmerPill
              label="BIAYA MEMBER & BAGI HASIL • RP 0"
              enterProgress={pillProg}
              width={952}
              height={96}
            />
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (45980ms - 54520ms, Dark): CTA VERTICAL COBALT MONOLITH TERMINAL
// ============================================================================
export const Scene8CtaMonolith: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 45800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Exact word-locked progression:
  // 46360ms -> "3 detik" (3.0 DETIK)
  // 47800ms -> "Anti-MC" (ANTI-MC)
  // 48980ms -> "tanpa biaya member dan tanpa bagi hasil" (RP 0)
  // 50900ms - 54520ms -> "EA Scalvex, Robot Trading Canggih Anti-MC."
  const speedProg = msProgress(absMs, 46360, 47060, EXPO_OUT);
  const antiMcProg = msProgress(absMs, 47800, 48420, EXPO_OUT);
  const feeProg = msProgress(absMs, 48980, 50400, EXPO_OUT);
  const ctaHoldProg = msProgress(absMs, 50900, 52200, EXPO_OUT);

  const secVal = (3.0 * speedProg).toFixed(1);
  const monolithGlow = 0.38 + 0.14 * ctaHoldProg * (0.6 + 0.4 * Math.sin(frame / 10));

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
            { ms: 0, zoom: 1.025, curve: "expoOut" },
            { ms: 4200, zoom: 1.0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.015, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Sharp Vertical Architectural Cobalt Monolith */}
            <div
              style={{
                width: 680,
                background:
                  "linear-gradient(175deg, #1648C8 0%, #092166 52%, #030A22 100%)",
                border: "2px solid rgba(191,219,254,0.82)",
                borderTop: "3px solid #FFFFFF",
                borderRadius: 36,
                padding: "46px 40px",
                boxShadow: `0 38px 90px rgba(30,107,255,${monolithGlow}), inset 0 0 40px rgba(96,165,250,0.22)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
                textAlign: "center",
                opacity: entrySpring,
                transform: `scale(${0.92 + 0.08 * entrySpring})`,
              }}
            >
              <span
                style={{
                  background: "rgba(255,255,255,0.14)",
                  border: "1px solid rgba(255,255,255,0.42)",
                  color: "#FFFFFF",
                  padding: "8px 22px",
                  borderRadius: 99,
                  fontSize: 17,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                }}
              >
                EA 925 • XAU/USD AI
              </span>

              <div
                style={{
                  fontSize: 72,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1,
                  letterSpacing: "-0.025em",
                }}
              >
                EA SCALVEX
              </div>
              <div
                style={{
                  fontSize: 25,
                  fontWeight: 700,
                  color: ctaHoldProg > 0.2 ? "#FFFFFF" : "#BFDBFE",
                }}
              >
                Robot Trading Canggih Anti-MC
              </div>

              <div
                style={{
                  width: "100%",
                  height: 2,
                  background:
                    "linear-gradient(90deg, transparent, rgba(147,197,253,0.6), transparent)",
                }}
              />

              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {/* Row 1: 3.0 DETIK (46360ms) */}
                <div
                  style={{
                    background:
                      speedProg > 0.2
                        ? "rgba(59,130,246,0.22)"
                        : "rgba(255,255,255,0.08)",
                    border: `1.5px solid ${speedProg > 0.2 ? "#60A5FA" : "rgba(147,197,253,0.3)"}`,
                    borderRadius: 16,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ color: "#93C5FD" }}>KECEPATAN AI</span>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>
                    {secVal} DETIK
                  </span>
                </div>

                {/* Row 2: ANTI-MC (47800ms) */}
                <div
                  style={{
                    background:
                      antiMcProg > 0.2
                        ? "rgba(59,130,246,0.22)"
                        : "rgba(255,255,255,0.08)",
                    border: `1.5px solid ${antiMcProg > 0.2 ? "#60A5FA" : "rgba(147,197,253,0.3)"}`,
                    borderRadius: 16,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    opacity: 0.35 + 0.65 * antiMcProg,
                  }}
                >
                  <span style={{ color: "#93C5FD" }}>PROTEKSI MODAL</span>
                  <span>ANTI-MC</span>
                </div>

                {/* Row 3: RP 0 (48980ms) */}
                <div
                  style={{
                    background:
                      feeProg > 0.2
                        ? "rgba(59,130,246,0.22)"
                        : "rgba(255,255,255,0.08)",
                    border: `1.5px solid ${feeProg > 0.2 ? "#60A5FA" : "rgba(147,197,253,0.3)"}`,
                    borderRadius: 16,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    opacity: 0.35 + 0.65 * feeProg,
                  }}
                >
                  <span style={{ color: "#93C5FD" }}>MEMBER &amp; BAGI HASIL</span>
                  <span>RP 0</span>
                </div>
              </div>

              <div
                style={{
                  width: "100%",
                  background: "#FFFFFF",
                  color: "#0B1A42",
                  padding: "16px 28px",
                  borderRadius: 20,
                  fontSize: 26,
                  fontWeight: 900,
                  marginTop: 4,
                  boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
                  transform: `scale(${0.97 + 0.03 * ctaHoldProg})`,
                }}
              >
                www.ea925.com
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
