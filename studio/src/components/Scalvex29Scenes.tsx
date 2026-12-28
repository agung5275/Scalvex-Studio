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
  height: 1100,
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

function formatDollar(val: number): string {
  return Math.round(val)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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
// SCENE 1 (0ms - 8100ms): NIGHT CLOCK DIAL 23:30 + ACTIVE 0.50 LOT RISK (Dark)
// ============================================================================
export const Scene1NightDialOrder: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Dial danger arc & dashed orbit sweep starting strictly from 0 at "tidur dengan perasaan cemas" (1360..4800ms)
  const dialArcProg = msProgress(absMs, 1360, 4800, EXPO_OUT);
  const dialOrbitAngle = interpolate(absMs, [0, 8100], [0, 52], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  // Order risk card escalation at "kaget saat bangun pagi melihat saldo terkuras" (4980..7520ms)
  const wakeShockProg = msProgress(absMs, 4980, 7520, EXPO_OUT);
  const dangerPulse = 0.72 + 0.28 * Math.sin(frame / 4);

  const arcRadius = 198;
  const arcQuarterLen = (Math.PI * arcRadius) / 2;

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
            { ms: 3200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5800, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Top Telemetry Header Strip */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "rgba(15, 43, 115, 0.72)",
                border: "1.5px solid rgba(147, 197, 253, 0.34)",
                borderRadius: 20,
                padding: "16px 26px",
                transform: `scale(${0.96 + 0.04 * entrySpring})`,
              }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#93C5FD",
                  letterSpacing: "0.04em",
                }}
              >
                XAU/USD • JAM ISTIRAHAT TRADER
              </span>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  background: "#DC2626",
                  padding: "6px 16px",
                  borderRadius: 10,
                  boxShadow: `0 0 ${Math.round(18 * dangerPulse)}px rgba(239, 68, 68, 0.55)`,
                }}
              >
                RISIKO BERMALAM
              </span>
            </div>

            {/* Centerpiece Glowing Night Chronometer Dial (1360..4800ms) */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                position: "relative",
                boxShadow: `0 28px 64px rgba(2, 6, 23, 0.74), 0 0 ${Math.round(
                  36 * (0.3 + 0.7 * dialArcProg)
                )}px rgba(30, 107, 255, 0.28)`,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <svg width={440} height={440} viewBox="0 0 460 460">
                <defs>
                  <radialGradient id="s29DialGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(30, 107, 255, 0.42)" />
                    <stop offset="72%" stopColor="rgba(11, 34, 102, 0.16)" />
                    <stop offset="100%" stopColor="rgba(5, 12, 38, 0)" />
                  </radialGradient>
                </defs>
                <circle cx={230} cy={230} r={222} fill="url(#s29DialGlow)" />
                <circle
                  cx={230}
                  cy={230}
                  r={198}
                  fill="rgba(5, 14, 44, 0.90)"
                  stroke="rgba(147, 197, 253, 0.28)"
                  strokeWidth={3}
                />

                {/* Rotating dashed inner cobalt ring */}
                <g transform={`rotate(${dialOrbitAngle} 230 230)`}>
                  <circle
                    cx={230}
                    cy={230}
                    r={182}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={4.5}
                    strokeDasharray="6 11"
                    strokeOpacity={0.75}
                  />
                </g>

                {/* Danger Overnight Arc (23:30 to 03:30 quadrant) drawing strictly from 0 */}
                <path
                  d="M 230 32 A 198 198 0 0 1 428 230"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeDasharray={arcQuarterLen}
                  strokeDashoffset={arcQuarterLen * (1 - dialArcProg)}
                />

                {/* Clock Ticks */}
                <g stroke="rgba(191, 219, 254, 0.65)" strokeWidth={3}>
                  <line x1={230} y1={36} x2={230} y2={54} />
                  <line x1={424} y1={230} x2={406} y2={230} />
                  <line x1={230} y1={424} x2={230} y2={406} />
                  <line x1={36} y1={230} x2={54} y2={230} />
                </g>

                {/* Crescent Moon Icon */}
                <path
                  d="M 222 92 A 22 22 0 1 0 248 118 A 17 17 0 1 1 222 92 Z"
                  fill="#93C5FD"
                />

                <text
                  x={230}
                  y={218}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={88}
                  fontWeight={900}
                  letterSpacing={-2}
                >
                  23:30
                </text>
                <text
                  x={230}
                  y={264}
                  textAnchor="middle"
                  fill="#60A5FA"
                  fontSize={24}
                  fontWeight={800}
                  letterSpacing={4}
                >
                  WIB • MALAM
                </text>

                <rect
                  x={114}
                  y={294}
                  width={232}
                  height={44}
                  rx={22}
                  fill={`rgba(239, 68, 68, ${(0.20 + 0.14 * dialArcProg).toFixed(2)})`}
                  stroke="#EF4444"
                  strokeWidth={2}
                />
                <text
                  x={230}
                  y={323}
                  textAnchor="middle"
                  fill="#FCA5A5"
                  fontSize={18}
                  fontWeight={800}
                >
                  TRADER MULAI TIDUR
                </text>
              </svg>
            </div>

            {/* Sleeping Trader Risk Card: 0.50 LOT @ 3,648 TANPA PENGAWAL */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "22px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                borderColor: `rgba(239, 68, 68, ${(0.38 + 0.44 * wakeShockProg).toFixed(2)})`,
                boxShadow: `0 24px 56px rgba(2, 6, 23, 0.72), 0 0 ${Math.round(
                  26 * wakeShockProg * dangerPulse
                )}px rgba(239, 68, 68, 0.35)`,
                transform: `scale(${0.96 + 0.04 * entrySpring})`,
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
                      color: "#FCA5A5",
                      letterSpacing: "0.04em",
                    }}
                  >
                    STATUS AKUN MANUAL
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    1 POSISI TERBUKA • TANPA PENGAWAL
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(239, 68, 68, 0.24)",
                    border: "1.5px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  SL: KOSONG
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    background: "rgba(5, 14, 44, 0.82)",
                    border: "1px solid rgba(147, 197, 253, 0.28)",
                    borderRadius: 16,
                    padding: "14px 18px",
                  }}
                >
                  <div
                    style={{ fontSize: 14, fontWeight: 700, color: "#93C5FD" }}
                  >
                    POSISI BUY EMAS
                  </div>
                  <div
                    style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    0.50 LOT @ 3,648
                  </div>
                </div>

                <div
                  style={{
                    background: `rgba(69, 10, 15, ${(0.55 + 0.30 * wakeShockProg).toFixed(2)})`,
                    border: `1.5px solid rgba(239, 68, 68, ${(0.42 + 0.48 * wakeShockProg).toFixed(2)})`,
                    borderRadius: 16,
                    padding: "14px 18px",
                  }}
                >
                  <div
                    style={{ fontSize: 14, fontWeight: 700, color: "#FECACA" }}
                  >
                    SESI NEW YORK
                  </div>
                  <div
                    style={{ fontSize: 23, fontWeight: 900, color: "#EF4444" }}
                  >
                    SIAP MENGGUNCANG
                  </div>
                </div>
              </div>
            </div>

            {/* Wake-Up Warning Ribbon synced to "kaget saat bangun pagi melihat saldo terkuras" (4980..7520ms) */}
            <VoSyncedReveal
              triggerMs={4980}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background:
                    "linear-gradient(90deg, rgba(127, 29, 29, 0.90), rgba(30, 58, 138, 0.72))",
                  border: "1.5px solid rgba(239, 68, 68, 0.68)",
                  borderRadius: 20,
                  padding: "18px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 18px 40px rgba(239, 68, 68, 0.24)",
                }}
              >
                <span
                  style={{ fontSize: 18, fontWeight: 800, color: "#FECACA" }}
                >
                  BANGUN PAGI SAAT OVERNIGHT
                </span>
                <span
                  style={{ fontSize: 19, fontWeight: 900, color: "#FFFFFF" }}
                >
                  SALDO TERKURAS TANPA DISADARI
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
// SCENE 2 (7633ms - 18200ms): 3-TIMEZONE VOLATILITY BARS (Light + Floor)
// ============================================================================
export const Scene2TimezoneVolatilityBars: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // All 3 bars strictly start at 0 after the 14-frame transition (7633 + 467 = 8100ms)
  const asiaProg = msProgress(absMs, 8140, 9120, EXPO_OUT);
  const londonProg = msProgress(absMs, 9220, 10250, EXPO_OUT);
  // New York bar rockets up right on "di jam malam" (10500ms)
  const nyProg = msProgress(absMs, 10500, 11850, EXPO_OUT);

  // Myth vs Reality contrast highlight synced to "mengira harga emas tenang" (14600ms)
  const mythReveal = msProgress(absMs, 13400, 14600, EXPO_OUT);
  const realityPulse = 0.72 + 0.28 * Math.sin(frame / 4);

  const asiaPct = Math.round(28 * asiaProg);
  const londonPct = Math.round(74 * londonProg);
  const nyPct = Math.round(96 * nyProg);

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
            { ms: 7400, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Depth Backplate Stack */}
            <div style={{ width: "100%", position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  inset: "16px -12px -14px 12px",
                  borderRadius: 32,
                  background: "rgba(15, 58, 194, 0.16)",
                  border: "1.5px solid rgba(255, 255, 255, 0.65)",
                }}
              />
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: "30px 30px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 22,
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
                  <div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#1E6BFF",
                        letterSpacing: "0.04em",
                      }}
                    >
                      INDEKS PERGERAKAN HARGA XAU/USD
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      Volatilitas Lintas 3 Zona Waktu
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#0B1A42",
                      color: "#FFFFFF",
                      padding: "10px 18px",
                      borderRadius: 14,
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    WIB
                  </div>
                </div>

                {/* 3-Column Escalating Bar Chart */}
                <div
                  style={{
                    position: "relative",
                    height: 520,
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 24,
                    alignItems: "end",
                    padding: "34px 18px 18px",
                    background: "rgba(219, 234, 254, 0.44)",
                    borderRadius: 24,
                    border: "1.5px solid rgba(59, 130, 246, 0.22)",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 18,
                      right: 18,
                      top: 110,
                      borderTop: "1.5px dashed rgba(15, 58, 194, 0.16)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 18,
                      right: 18,
                      top: 240,
                      borderTop: "1.5px dashed rgba(15, 58, 194, 0.16)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 18,
                      right: 18,
                      top: 370,
                      borderTop: "1.5px dashed rgba(15, 58, 194, 0.16)",
                    }}
                  />

                  {/* Bar 1: Pagi Asia 28% */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 10,
                      height: "100%",
                      justifyContent: "flex-end",
                      zIndex: 2,
                    }}
                  >
                    <div
                      style={{
                        background: "#FFFFFF",
                        border: "1.5px solid #93C5FD",
                        color: "#1E40AF",
                        padding: "6px 16px",
                        borderRadius: 99,
                        fontSize: 24,
                        fontWeight: 900,
                        fontVariantNumeric: "tabular-nums",
                        opacity: asiaProg,
                      }}
                    >
                      {asiaPct}%
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: Math.max(8, 118 * asiaProg),
                        borderRadius: "20px 20px 10px 10px",
                        background:
                          "linear-gradient(180deg, #93C5FD 0%, #3B82F6 100%)",
                        borderTop: "2px solid #FFFFFF",
                        boxShadow: "0 12px 26px rgba(59, 130, 246, 0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                        fontSize: 16,
                        fontWeight: 800,
                        overflow: "hidden",
                      }}
                    >
                      {asiaProg > 0.45 ? "TENANG" : ""}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Pagi Asia
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#475569",
                        }}
                      >
                        07:00 – 14:00
                      </div>
                    </div>
                  </div>

                  {/* Bar 2: Sore London 74% */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 10,
                      height: "100%",
                      justifyContent: "flex-end",
                      zIndex: 2,
                    }}
                  >
                    <div
                      style={{
                        background: "#FFFFFF",
                        border: "1.5px solid #3B82F6",
                        color: "#0F3AC2",
                        padding: "6px 16px",
                        borderRadius: 99,
                        fontSize: 26,
                        fontWeight: 900,
                        fontVariantNumeric: "tabular-nums",
                        opacity: londonProg,
                      }}
                    >
                      {londonPct}%
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: Math.max(8, 276 * londonProg),
                        borderRadius: "20px 20px 10px 10px",
                        background:
                          "linear-gradient(180deg, #3B82F6 0%, #0F3AC2 100%)",
                        borderTop: "2px solid #DBEAFE",
                        boxShadow: "0 16px 32px rgba(15, 58, 194, 0.28)",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "center",
                        paddingTop: 20,
                        color: "#DBEAFE",
                        fontSize: 17,
                        fontWeight: 800,
                        overflow: "hidden",
                      }}
                    >
                      {londonProg > 0.35 ? "DERAS" : ""}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Sore London
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#475569",
                        }}
                      >
                        14:00 – 19:00
                      </div>
                    </div>
                  </div>

                  {/* Bar 3: Malam New York 96% PUNCAK (synced to 10500ms) */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 10,
                      height: "100%",
                      justifyContent: "flex-end",
                      zIndex: 2,
                    }}
                  >
                    <div
                      style={{
                        background: "#DC2626",
                        color: "#FFFFFF",
                        padding: "7px 14px",
                        borderRadius: 99,
                        fontSize: 20,
                        fontWeight: 900,
                        fontVariantNumeric: "tabular-nums",
                        whiteSpace: "nowrap",
                        boxShadow: `0 8px ${Math.round(24 * realityPulse)}px rgba(220, 38, 38, 0.42)`,
                        opacity: nyProg,
                      }}
                    >
                      {nyPct}% PUNCAK
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: Math.max(8, 364 * nyProg),
                        borderRadius: "20px 20px 10px 10px",
                        background:
                          "linear-gradient(180deg, #EF4444 0%, #1E6BFF 58%, #0B1A42 100%)",
                        borderTop: "3px solid #FEE2E2",
                        boxShadow: `0 20px 44px rgba(239, 68, 68, ${(0.28 + 0.14 * realityPulse).toFixed(2)})`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "flex-start",
                        paddingTop: 22,
                        gap: 8,
                        overflow: "hidden",
                      }}
                    >
                      {nyProg > 0.3 && (
                        <>
                          <span
                            style={{
                              color: "#FFFFFF",
                              fontSize: 18,
                              fontWeight: 900,
                            }}
                          >
                            LONJAKAN
                          </span>
                          <span
                            style={{
                              color: "#FECACA",
                              fontSize: 15,
                              fontWeight: 800,
                            }}
                          >
                            EKSTREM
                          </span>
                        </>
                      )}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#DC2626",
                        }}
                      >
                        Malam New York
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: "#0B1A42",
                        }}
                      >
                        19:00 – 03:00
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Callout Strip synced to "mengira harga emas tenang" (14600ms) */}
            <VoSyncedReveal
              triggerMs={10500}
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
                  padding: "22px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: `1.5px solid rgba(96, 165, 250, ${(0.35 + 0.45 * mythReveal).toFixed(2)})`,
                  boxShadow: "0 20px 42px rgba(15, 58, 194, 0.28)",
                }}
              >
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: mythReveal > 0.5 ? "#FCA5A5" : "#BFDBFE",
                  }}
                >
                  {mythReveal > 0.5
                    ? "MITOS: MALAM HARGA TENANG"
                    : "JAM TIDUR INDONESIA"}
                </span>
                <span
                  style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}
                >
                  JUSTRU PUNCAK LIKUIDITAS NEW YORK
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
// SCENE 3 (17733ms - 27100ms): 20-CANDLE MIDNIGHT CRASH OHLC (Danger)
// ============================================================================
const S3_CRASH_CANDLES: OhlcBar[] = [
  // 1-7: Calm 23:00-00:30 WIB
  { x: 28, wTop: 92, wBot: 132, bTop: 102, bH: 18, up: true },
  { x: 66, wTop: 96, wBot: 138, bTop: 106, bH: 20, up: false },
  { x: 105, wTop: 90, wBot: 134, bTop: 100, bH: 22, up: true },
  { x: 143, wTop: 94, wBot: 130, bTop: 102, bH: 16, up: false },
  { x: 181, wTop: 88, wBot: 128, bTop: 98, bH: 18, up: true },
  { x: 220, wTop: 94, wBot: 136, bTop: 104, bH: 22, up: false },
  { x: 258, wTop: 102, wBot: 142, bTop: 112, bH: 16, up: true },
  // 8-20: 02:00 WIB New York sharp drop
  { x: 296, wTop: 108, wBot: 188, bTop: 118, bH: 54, up: false },
  { x: 334, wTop: 158, wBot: 232, bTop: 170, bH: 46, up: false },
  { x: 373, wTop: 196, wBot: 246, bTop: 206, bH: 22, up: true },
  { x: 411, wTop: 202, wBot: 288, bTop: 212, bH: 62, up: false },
  { x: 449, wTop: 264, wBot: 336, bTop: 274, bH: 48, up: false },
  { x: 488, wTop: 306, wBot: 352, bTop: 316, bH: 18, up: true },
  { x: 526, wTop: 312, wBot: 394, bTop: 322, bH: 58, up: false },
  { x: 564, wTop: 364, wBot: 416, bTop: 376, bH: 28, up: false },
  { x: 603, wTop: 382, wBot: 432, bTop: 394, bH: 24, up: false },
  { x: 641, wTop: 396, wBot: 438, bTop: 406, bH: 16, up: true },
  { x: 679, wTop: 398, wBot: 452, bTop: 408, bH: 32, up: false },
  { x: 718, wTop: 422, wBot: 464, bTop: 432, bH: 20, up: false },
  { x: 756, wTop: 436, wBot: 470, bTop: 446, bH: 16, up: false },
];

export const Scene3MidnightCrashOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17733 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles 0..6 calm at 23:00 WIB (18250..20400ms), then Candles 7..19 crash (20640..25400ms)
  const calmProg = msProgress(absMs, 18250, 20400, FLUID_EASE);
  const crashProg = msProgress(absMs, 20640, 25400, EXPO_OUT);
  const stopOutHitP = msProgress(absMs, 24760, 25900, EXPO_OUT);

  const lossVal = Math.round(1850 * stopOutHitP);
  const pulse = 1 + Math.sin(frame / 4) * 0.14;

  // Impact shake right when Stop Out -$1,850 is swept (24760..25450ms)
  const shakeEnv = interpolate(absMs, [24680, 24860, 25450], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.5) * 8 * shakeEnv;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3000, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.03, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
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
                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#FECACA",
                    }}
                  >
                    XAU/USD • M15 • 23:00 → 02:15 WIB
                  </div>
                  <div
                    style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    TENANG SEBENTAR, LALU MENUKIK TAJAM
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "8px 16px",
                    borderRadius: 12,
                    flexShrink: 0,
                  }}
                >
                  02:00 WIB CRASH
                </span>
              </div>

              {/* 20 Tight Candles full width x=28..756 up to Y-axis ticks at x=790 */}
              <svg
                width={880}
                height={490}
                viewBox="0 0 880 490"
                style={{ width: "100%", height: "auto" }}
              >
                <line
                  x1={16}
                  y1={62}
                  x2={778}
                  y2={62}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={68} fill="#FECACA" fontSize={17} fontWeight={700}>
                  2,654
                </text>
                <line
                  x1={16}
                  y1={164}
                  x2={778}
                  y2={164}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={170} fill="#FECACA" fontSize={17} fontWeight={700}>
                  2,642
                </text>
                <line
                  x1={16}
                  y1={266}
                  x2={778}
                  y2={266}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={272} fill="#FECACA" fontSize={17} fontWeight={700}>
                  2,630
                </text>
                <line
                  x1={16}
                  y1={368}
                  x2={778}
                  y2={368}
                  stroke="rgba(239, 68, 68, 0.45)"
                />
                <text x={790} y={374} fill="#FCA5A5" fontSize={17} fontWeight={800}>
                  2,618
                </text>

                {/* 23:00 Flat Sleep Zone shading */}
                <rect
                  x={16}
                  y={76}
                  width={268 * calmProg}
                  height={82}
                  rx={8}
                  fill="rgba(59, 130, 246, 0.12)"
                />
                <text
                  x={150}
                  y={64}
                  textAnchor="middle"
                  fill="#93C5FD"
                  fontSize={15}
                  fontWeight={800}
                  opacity={calmProg}
                >
                  23:00 WIB (TENANG)
                </text>

                {/* Vertical Divider 02:00 WIB */}
                {crashProg > 0.01 && (
                  <g opacity={Math.min(1, crashProg * 3)}>
                    <line
                      x1={296}
                      y1={30}
                      x2={296}
                      y2={430}
                      stroke="rgba(252, 165, 165, 0.55)"
                      strokeWidth={2}
                      strokeDasharray="6 5"
                    />
                    <text
                      x={310}
                      y={48}
                      fill="#FCA5A5"
                      fontSize={15}
                      fontWeight={900}
                    >
                      02:00 WIB NEW YORK SPIKE
                    </text>
                  </g>
                )}

                {/* Stop Out Line */}
                <line
                  x1={16}
                  y1={392}
                  x2={16 + 762 * Math.max(0.25, calmProg)}
                  y2={392}
                  stroke="#EF4444"
                  strokeWidth={3}
                  strokeDasharray="8 6"
                />
                <rect
                  x={26}
                  y={362}
                  width={262}
                  height={26}
                  rx={6}
                  fill="rgba(220, 38, 38, 0.90)"
                />
                <text
                  x={157}
                  y={380}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={14}
                  fontWeight={900}
                >
                  STOP OUT -$1,850
                </text>

                {/* 20 OHLC Candles */}
                {S3_CRASH_CANDLES.map((c, idx) => {
                  const isCalmPhase = idx < 7;
                  const phaseProg = isCalmPhase ? calmProg : crashProg;
                  const localIdx = isCalmPhase ? idx : idx - 7;
                  const totalInPhase = isCalmPhase ? 7 : 13;
                  const threshold = localIdx / totalInPhase;
                  const localP = interpolate(
                    phaseProg,
                    [threshold, threshold + 0.14],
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

                {/* Glowing Impact Dot at Stop Out (Candle 14, x=564, y=392) */}
                {stopOutHitP > 0.05 && (
                  <g
                    transform={`translate(564, 392) scale(${pulse * Math.min(1, stopOutHitP * 2)})`}
                  >
                    <circle r={19} fill="rgba(239, 68, 68, 0.36)" />
                    <circle
                      r={9}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  </g>
                )}

                {/* Crash Price Tag */}
                {crashProg > 0.85 && (
                  <g opacity={stopOutHitP}>
                    <rect
                      x={780}
                      y={436}
                      width={88}
                      height={28}
                      rx={6}
                      fill="#EF4444"
                    />
                    <text
                      x={824}
                      y={456}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      2,611.8
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Bottom Stop Out Summary Dock */}
            <VoSyncedReveal
              triggerMs={23360}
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
                  borderColor:
                    stopOutHitP > 0.1
                      ? "#EF4444"
                      : "rgba(239, 68, 68, 0.45)",
                }}
              >
                <div>
                  <div
                    style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}
                  >
                    SAAT PEMILIK AKUN TERLELAP
                  </div>
                  <div
                    style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    STOP OUT TERSAPU DI JAM 02:14 WIB
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#EF4444",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -${formatDollar(lossVal)}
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
// SCENE 4 (26633ms - 33467ms): 06:00 WIB MORNING ALERT STACK (Dark)
// ============================================================================
export const Scene4MorningAlertStack: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Clock counts up smoothly from 00:00 -> 06:00 after 14-frame transition (27100ms)
  const clockProg = msProgress(absMs, 27100, 28100, EXPO_OUT);
  const hourDisp = `0${Math.round(6 * clockProg)}:00`;

  // Session highlights across "di sesi Asia, London, hingga New York tanpa harus begadang?" (29420..32980ms)
  const asiaActive = msProgress(absMs, 29420, 30000, EXPO_OUT);
  const londonActive = msProgress(absMs, 30400, 31000, EXPO_OUT);
  const nyActive = msProgress(absMs, 31340, 32200, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5800, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Morning Clock Hero */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                marginBottom: 4,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#93C5FD",
                  letterSpacing: "0.12em",
                }}
              >
                06:00 WIB • NOTIFIKASI DARURAT
              </div>
              <div
                style={{
                  fontSize: 106,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 0.95,
                  letterSpacing: "-0.03em",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {hourDisp}
              </div>
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.22)",
                  border: "1.5px solid rgba(239, 68, 68, 0.62)",
                  color: "#FECACA",
                  padding: "8px 22px",
                  borderRadius: 99,
                  fontSize: 17,
                  fontWeight: 800,
                  marginTop: 6,
                }}
              >
                3 PESAN KRITIS DARI SERVER TRADING
              </div>
            </div>

            {/* Stacked Alert Cards with 2.5D Depth */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                transform: "perspective(1000px) rotateX(2deg)",
              }}
            >
              {/* Card 1: 00:30 WIB -45% */}
              <VoSyncedReveal
                triggerMs={27240}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ width: "100%" }}
              >
                <div
                  style={{
                    width: "92%",
                    margin: "0 auto",
                    background: "rgba(16, 46, 126, 0.48)",
                    border: "1px solid rgba(147, 197, 253, 0.28)",
                    borderRadius: 22,
                    padding: "18px 26px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    opacity: 0.85,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      00:30 WIB • PERINGATAN AWAL
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 800,
                        color: "#E2E8F0",
                      }}
                    >
                      00:30 WIB: Floating Loss -45%
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#93C5FD",
                    }}
                  >
                    TERLEWAT
                  </span>
                </div>
              </VoSyncedReveal>

              {/* Card 2: 02:14 WIB MARGIN CALL */}
              <VoSyncedReveal
                triggerMs={27820}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ width: "100%" }}
              >
                <div
                  style={{
                    ...GLASS_DANGER,
                    padding: "24px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 20,
                  }}
                >
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 6 }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <span
                        style={{
                          background: "#DC2626",
                          color: "#FFFFFF",
                          padding: "5px 14px",
                          borderRadius: 8,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        02:14 WIB
                      </span>
                      <span
                        style={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: "#FECACA",
                        }}
                      >
                        MARGIN ALERT
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      02:14 WIB: MARGIN CALL
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 600,
                        color: "#FCA5A5",
                      }}
                    >
                      Margin level jatuh di bawah 30% saat kamu terlelap.
                    </div>
                  </div>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 20,
                      background: "rgba(239, 68, 68, 0.24)",
                      border: "2px solid #EF4444",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#EF4444",
                      flexShrink: 0,
                    }}
                  >
                    !
                  </div>
                </div>
              </VoSyncedReveal>

              {/* Card 3: 06:00 WIB SALDO TERKURAS -$1,850 */}
              <VoSyncedReveal
                triggerMs={28440}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ width: "100%" }}
              >
                <div
                  style={{
                    width: "100%",
                    background:
                      "linear-gradient(155deg, rgba(127, 29, 29, 0.92) 0%, rgba(16, 12, 36, 0.96) 100%)",
                    border: "2px solid #EF4444",
                    borderRadius: 30,
                    padding: "26px 30px",
                    boxShadow: "0 30px 70px rgba(239, 68, 68, 0.28)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 20,
                  }}
                >
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 6 }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <span
                        style={{
                          background: "#EF4444",
                          color: "#FFFFFF",
                          padding: "5px 14px",
                          borderRadius: 8,
                          fontSize: 15,
                          fontWeight: 900,
                        }}
                      >
                        06:00 WIB
                      </span>
                      <span
                        style={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: "#FECACA",
                        }}
                      >
                        AKUN TERLIKUIDASI
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      06:00 WIB: SALDO TERKURAS -$1,850
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#E2E8F0",
                      }}
                    >
                      Total kerugian semalam:{" "}
                      <strong style={{ color: "#FCA5A5" }}>-$1,850</strong>{" "}
                      (Sisa $14.20)
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#DC2626",
                      color: "#FFFFFF",
                      padding: "14px 18px",
                      borderRadius: 18,
                      fontSize: 19,
                      fontWeight: 900,
                      textAlign: "center",
                      flexShrink: 0,
                      lineHeight: 1.15,
                    }}
                  >
                    STOP
                    <br />
                    OUT
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Bottom 3-Session Guard Strip synced to 29420..32980ms */}
            <VoSyncedReveal
              triggerMs={29420}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {[
                    { label: "ASIA", p: asiaActive },
                    { label: "LONDON", p: londonActive },
                    { label: "NEW YORK", p: nyActive },
                  ].map((s) => (
                    <span
                      key={s.label}
                      style={{
                        background:
                          s.p > 0.3 ? "#1E6BFF" : "rgba(30, 107, 255, 0.18)",
                        border: `1px solid ${s.p > 0.3 ? "#93C5FD" : "rgba(147, 197, 253, 0.3)"}`,
                        color: "#FFFFFF",
                        padding: "6px 12px",
                        borderRadius: 10,
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
                <span
                  style={{ fontSize: 19, fontWeight: 900, color: "#60A5FA" }}
                >
                  TANPA HARUS BEGADANG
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
// SCENE 5 (33000ms - 38533ms): SCALVEXORB + 3 SESSION CLOCK RINGS (Light + Floor)
// ============================================================================
export const Scene5OrbSessionRings: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 33000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly at 0 after 14-frame transition (33000 + 467 = 33467ms)
  const orbProg = msProgress(absMs, 33480, 34300, EXPO_OUT);
  const ringDrawProg = msProgress(absMs, 33480, 35400, EXPO_OUT);
  const orbitRot = interpolate(absMs, [33480, 38533], [0, 28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const ringCircumference = 2 * Math.PI * 290;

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
            { ms: 4800, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                position: "relative",
                width: 920,
                height: 740,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Illuminated Orbital Clock Rings & Beams */}
              <svg
                width={920}
                height={740}
                viewBox="0 0 920 740"
                style={{ position: "absolute", inset: 0, zIndex: 1 }}
              >
                <g transform={`rotate(${orbitRot} 460 360)`}>
                  <circle
                    cx={460}
                    cy={360}
                    r={290}
                    fill="none"
                    stroke="rgba(15, 58, 194, 0.24)"
                    strokeWidth={3}
                    strokeDasharray="10 8"
                    opacity={ringDrawProg}
                  />
                </g>
                <circle
                  cx={460}
                  cy={360}
                  r={220}
                  fill="rgba(255, 255, 255, 0.28)"
                  stroke="rgba(30, 107, 255, 0.48)"
                  strokeWidth={3}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - ringDrawProg)}
                />
                {/* Beams from Orb halo perimeter to 3 Session Rings (zero overlap over Orb face/tie) */}
                <line
                  x1={382}
                  y1={296}
                  x2={382 + (185 - 382) * ringDrawProg}
                  y2={296 + (145 - 296) * ringDrawProg}
                  stroke="#1E6BFF"
                  strokeWidth={3.5}
                  strokeDasharray="7 5"
                />
                <line
                  x1={538}
                  y1={296}
                  x2={538 + (735 - 538) * ringDrawProg}
                  y2={296 + (145 - 296) * ringDrawProg}
                  stroke="#1E6BFF"
                  strokeWidth={3.5}
                  strokeDasharray="7 5"
                />
                <line
                  x1={460}
                  y1={476}
                  x2={460}
                  y2={476 + (615 - 476) * ringDrawProg}
                  stroke="#0F3AC2"
                  strokeWidth={3.5}
                  strokeDasharray="7 5"
                />
              </svg>

              {/* Ring 1: ASIA 07:00 */}
              <VoSyncedReveal
                triggerMs={33940}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", top: 24, left: 24 }}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    width: 332,
                    padding: "18px 22px",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    border: "2px solid #FFFFFF",
                  }}
                >
                  <svg
                    width={64}
                    height={64}
                    viewBox="0 0 64 64"
                    style={{ flexShrink: 0 }}
                  >
                    <circle
                      cx={32}
                      cy={32}
                      r={28}
                      fill="#0F3AC2"
                      stroke="#93C5FD"
                      strokeWidth={3}
                    />
                    <line
                      x1={32}
                      y1={32}
                      x2={32}
                      y2={15}
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <line
                      x1={32}
                      y1={32}
                      x2={44}
                      y2={38}
                      stroke="#60A5FA"
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1E6BFF",
                      }}
                    >
                      SESI 1 • WIB
                    </div>
                    <div
                      style={{
                        fontSize: 23,
                        fontWeight: 900,
                        color: "#0B1A42",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ASIA 07:00
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#059669",
                      }}
                    >
                      ● 24/7 AKTIF
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>

              {/* Ring 2: LONDON 14:00 */}
              <VoSyncedReveal
                triggerMs={34860}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{ position: "absolute", top: 24, right: 24 }}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    width: 332,
                    padding: "18px 22px",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    border: "2px solid #FFFFFF",
                  }}
                >
                  <svg
                    width={64}
                    height={64}
                    viewBox="0 0 64 64"
                    style={{ flexShrink: 0 }}
                  >
                    <circle
                      cx={32}
                      cy={32}
                      r={28}
                      fill="#0F3AC2"
                      stroke="#93C5FD"
                      strokeWidth={3}
                    />
                    <line
                      x1={32}
                      y1={32}
                      x2={32}
                      y2={14}
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <line
                      x1={32}
                      y1={32}
                      x2={20}
                      y2={36}
                      stroke="#60A5FA"
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1E6BFF",
                      }}
                    >
                      SESI 2 • WIB
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#0B1A42",
                        whiteSpace: "nowrap",
                      }}
                    >
                      LONDON 14:00
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#059669",
                      }}
                    >
                      ● 24/7 AKTIF
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>

              {/* Centered ScalvexOrb (withCard=false, zero mini double-card clutter) */}
              <div
                style={{
                  zIndex: 5,
                  marginTop: -12,
                  opacity: orbProg,
                  transform: `scale(${0.78 + 0.22 * orbProg})`,
                }}
              >
                <ScalvexOrb
                  size={212}
                  expression="confident"
                  withTie={true}
                  withCard={false}
                />
              </div>

              {/* Ring 3: NEW YORK 19:00 */}
              <VoSyncedReveal
                triggerMs={35840}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: "50%",
                  marginLeft: -260,
                  zIndex: 6,
                }}
              >
                <div
                  style={{
                    width: 520,
                    background:
                      "linear-gradient(155deg, #0E3494 0%, #06143E 100%)",
                    border: "2px solid #FFFFFF",
                    borderRadius: 26,
                    padding: "18px 26px",
                    boxShadow: "0 24px 52px rgba(15, 58, 194, 0.38)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 16 }}
                  >
                    <svg
                      width={62}
                      height={62}
                      viewBox="0 0 64 64"
                      style={{ flexShrink: 0 }}
                    >
                      <circle
                        cx={32}
                        cy={32}
                        r={28}
                        fill="#1E6BFF"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                      <line
                        x1={32}
                        y1={32}
                        x2={32}
                        y2={15}
                        stroke="#FFFFFF"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                      />
                      <line
                        x1={32}
                        y1={32}
                        x2={45}
                        y2={25}
                        stroke="#DBEAFE"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#93C5FD",
                        }}
                      >
                        SESI 3 • OVERNIGHT
                      </div>
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 900,
                          color: "#FFFFFF",
                          whiteSpace: "nowrap",
                        }}
                      >
                        NEW YORK 19:00
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "8px 16px",
                      borderRadius: 12,
                      fontSize: 14,
                      fontWeight: 900,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    24/7 AKTIF
                  </span>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Bottom Analyst Team Strip */}
            <VoSyncedReveal
              triggerMs={36860}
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
                  padding: "20px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 20px 42px rgba(15, 58, 194, 0.28)",
                }}
              >
                <span
                  style={{ fontSize: 19, fontWeight: 700, color: "#BFDBFE" }}
                >
                  SEPERTI TIM ANALIS PRIBADI
                </span>
                <span
                  style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}
                >
                  PANTAU NON-STOP SAAT KAMU TIDUR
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
// SCENE 6 (38067ms - 44567ms): 20-CANDLE MIDNIGHT AUTO-PROTECT OHLC (Dark)
// ============================================================================
const S6_PROTECT_CANDLES: OhlcBar[] = [
  { x: 28, wTop: 138, wBot: 180, bTop: 148, bH: 20, up: true },
  { x: 66, wTop: 124, wBot: 162, bTop: 132, bH: 18, up: true },
  { x: 105, wTop: 118, wBot: 152, bTop: 126, bH: 16, up: false },
  { x: 143, wTop: 108, wBot: 146, bTop: 116, bH: 18, up: true },
  { x: 181, wTop: 112, wBot: 150, bTop: 120, bH: 18, up: false },
  { x: 220, wTop: 104, wBot: 140, bTop: 112, bH: 16, up: true },
  // Candle 7 (idx 6): Rejection & AUTO SELL trigger
  { x: 258, wTop: 98, wBot: 154, bTop: 114, bH: 28, up: false },
  // Candles 8-15: Midnight Drop captured by SELL -> hits TP at idx 14
  { x: 296, wTop: 136, wBot: 206, bTop: 146, bH: 46, up: false },
  { x: 334, wTop: 182, wBot: 246, bTop: 192, bH: 40, up: false },
  { x: 373, wTop: 214, wBot: 254, bTop: 224, bH: 18, up: true },
  { x: 411, wTop: 220, wBot: 292, bTop: 230, bH: 48, up: false },
  { x: 449, wTop: 268, wBot: 336, bTop: 278, bH: 44, up: false },
  { x: 488, wTop: 308, wBot: 352, bTop: 318, bH: 18, up: true },
  { x: 526, wTop: 318, wBot: 386, bTop: 328, bH: 44, up: false },
  // Candle 15 (idx 14): Hits TP cleanly at 01:45 WIB
  { x: 564, wTop: 358, wBot: 402, bTop: 366, bH: 20, up: false },
  { x: 603, wTop: 372, wBot: 416, bTop: 382, bH: 22, up: true },
  { x: 641, wTop: 364, wBot: 404, bTop: 374, bH: 18, up: true },
  { x: 679, wTop: 370, wBot: 412, bTop: 380, bH: 18, up: false },
  { x: 718, wTop: 362, wBot: 406, bTop: 372, bH: 20, up: true },
  { x: 756, wTop: 356, wBot: 398, bTop: 366, bH: 18, up: true },
];

export const Scene6MidnightAutoProtectOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 38067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles draw strictly from 0 after 14-frame transition (38067 + 467 = 38534ms)
  const chartProg = msProgress(absMs, 38540, 43400, FLUID_EASE);

  // Synced protection milestones
  const autoSellP = msProgress(absMs, 39880, 40450, EXPO_OUT);
  const autoSlP = msProgress(absMs, 40480, 41100, EXPO_OUT);
  const autoTpP = msProgress(absMs, 41260, 41950, EXPO_OUT);
  const timerP = msProgress(absMs, 42140, 42950, EXPO_OUT);
  const profitProg = msProgress(absMs, 42950, 44050, EXPO_OUT);

  const timerSec = (3.0 * timerP).toFixed(1);
  const profitVal = Math.round(645 * profitProg);
  const tpLockPulse = 1 + Math.sin(frame / 4) * 0.12;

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
            { ms: 5400, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: "26px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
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
                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#93C5FD",
                    }}
                  >
                    XAU/USD • M15 • EA SCALVEX AUTO-PILOT
                  </div>
                  <div
                    style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    TANGKAP SELL MALAM HARI OTOMATIS
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      background:
                        timerP > 0.1
                          ? "#0F3AC2"
                          : "rgba(30, 107, 255, 0.25)",
                      border: "1px solid #60A5FA",
                      padding: "8px 14px",
                      borderRadius: 12,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {timerSec} DETIK
                  </span>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      background: "#1E6BFF",
                      padding: "8px 16px",
                      borderRadius: 12,
                    }}
                  >
                    01:45 WIB TP
                  </span>
                </div>
              </div>

              {/* 20 Tight Candles full width x=28..756 up to Y-axis ticks at x=790 */}
              <svg
                width={880}
                height={490}
                viewBox="0 0 880 490"
                style={{ width: "100%", height: "auto" }}
              >
                <line
                  x1={16}
                  y1={62}
                  x2={778}
                  y2={62}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={68} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,654
                </text>
                <line
                  x1={16}
                  y1={164}
                  x2={778}
                  y2={164}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={170} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,642
                </text>
                <line
                  x1={16}
                  y1={266}
                  x2={778}
                  y2={266}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={272} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,630
                </text>
                <line
                  x1={16}
                  y1={368}
                  x2={778}
                  y2={368}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={374} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  2,618
                </text>

                {/* SL ANTI-MC Protective Band (40480ms) */}
                {autoSlP > 0.01 && (
                  <g opacity={autoSlP}>
                    <line
                      x1={258}
                      y1={90}
                      x2={258 + 520 * autoSlP}
                      y2={90}
                      stroke="#60A5FA"
                      strokeWidth={2.5}
                      strokeDasharray="7 5"
                    />
                    <rect
                      x={464}
                      y={56}
                      width={230}
                      height={26}
                      rx={6}
                      fill="rgba(30, 107, 255, 0.88)"
                    />
                    <text
                      x={579}
                      y={74}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={800}
                    >
                      SL ANTI-MC @ 2,651
                    </text>
                  </g>
                )}

                {/* TAKE PROFIT Target Band (41260ms) */}
                {autoTpP > 0.01 && (
                  <g opacity={autoTpP}>
                    <line
                      x1={258}
                      y1={380}
                      x2={258 + 520 * autoTpP}
                      y2={380}
                      stroke="#3B82F6"
                      strokeWidth={3}
                      strokeDasharray="8 6"
                    />
                    <rect
                      x={16}
                      y={352}
                      width={228}
                      height={26}
                      rx={6}
                      fill="rgba(15, 58, 194, 0.90)"
                    />
                    <text
                      x={130}
                      y={370}
                      textAnchor="middle"
                      fill="#DBEAFE"
                      fontSize={14}
                      fontWeight={800}
                    >
                      TAKE PROFIT @ 2,617
                    </text>
                  </g>
                )}

                {/* 20 OHLC Candles */}
                {S6_PROTECT_CANDLES.map((c, idx) => {
                  const threshold = idx / S6_PROTECT_CANDLES.length;
                  const localP = interpolate(
                    chartProg,
                    [threshold, threshold + 0.09],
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

                {/* AUTO SELL 3s Badge & Entry Marker (39880ms) */}
                {autoSellP > 0.01 && (
                  <g
                    opacity={autoSellP}
                    transform={`translate(258, 142) scale(${0.75 + 0.25 * autoSellP}) translate(-258, -142)`}
                  >
                    <circle
                      cx={258}
                      cy={142}
                      r={9}
                      fill="#60A5FA"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                    <rect
                      x={172}
                      y={42}
                      width={174}
                      height={32}
                      rx={8}
                      fill="#1E6BFF"
                    />
                    <text
                      x={259}
                      y={64}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      AUTO SELL 3s
                    </text>
                  </g>
                )}

                {/* TP Hit Circle & Live Price Tag (43400ms+) */}
                {profitProg > 0.08 && (
                  <g opacity={Math.min(1, profitProg * 2)}>
                    <g
                      transform={`translate(564, 380) scale(${tpLockPulse})`}
                    >
                      <circle r={18} fill="rgba(59, 130, 246, 0.36)" />
                      <circle
                        r={9}
                        fill="#60A5FA"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                    </g>
                    <rect
                      x={470}
                      y={416}
                      width={190}
                      height={34}
                      rx={10}
                      fill="#1E6BFF"
                      stroke="#DBEAFE"
                      strokeWidth={1.5}
                    />
                    <text
                      x={565}
                      y={439}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      SELL ✓ TP • 01:45
                    </text>

                    <rect
                      x={780}
                      y={364}
                      width={88}
                      height={28}
                      rx={6}
                      fill="#1E6BFF"
                    />
                    <text
                      x={824}
                      y={384}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={800}
                    >
                      2,617.0
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Bottom Profit Lock Dock (+$645 ✓) */}
            <VoSyncedReveal
              triggerMs={42140}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor:
                    profitProg > 0.7
                      ? "#60A5FA"
                      : "rgba(147, 197, 253, 0.36)",
                }}
              >
                <div>
                  <div
                    style={{ fontSize: 15, fontWeight: 700, color: "#93C5FD" }}
                  >
                    EKSEKUSI BUY • SELL • SL • TP
                  </div>
                  <div
                    style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}
                  >
                    TERKUNCI RAPI SAAT TRADER TIDUR
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#60A5FA",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  +${profitVal}
                  {profitProg > 0.85 ? " ✓" : ""}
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
// SCENE 7 (44100ms - 47833ms): 3 COBALT GLASS + SHIMMER PILL BENEFITS (Dark)
// ============================================================================
export const Scene7ThreeShimmerBenefits: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // All 3 pills start strictly from 0 after 14-frame transition (44100 + 467 = 44567ms)
  const pill1Prog = msProgress(absMs, 44580, 45200, EXPO_OUT);
  const pill2Prog = msProgress(absMs, 45020, 45750, EXPO_OUT);
  const pill3Prog = msProgress(absMs, 45860, 46680, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 1800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 3400, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top Engine Header */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "24px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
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
                  ARSITEKTUR OTOMATIS • EA 925
                </div>
                <div
                  style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}
                >
                  EA SCALVEX SISTEM PENUH
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span
                  style={{
                    background: "rgba(59, 130, 246, 0.22)",
                    border: "1px solid rgba(147, 197, 253, 0.45)",
                    color: "#DBEAFE",
                    padding: "8px 14px",
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  XAU/USD
                </span>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "8px 14px",
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  ADAPTIF
                </span>
              </div>
            </div>

            {/* 3 Cobalt Glass + <ScalvexShimmerPill /> Benefit Rows */}
            <VoSyncedReveal
              triggerMs={44580}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "16px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <ScalvexShimmerPill
                  label="TIDAK PERLU BEGADANG 24/7"
                  enterProgress={pill1Prog}
                  width={900}
                  height={98}
                />
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0 10px",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#BFDBFE",
                  }}
                >
                  <span>Aktif otomatis sesi Asia, London &amp; New York</span>
                  <span style={{ color: "#60A5FA", fontWeight: 900 }}>
                    24/7 PENUH
                  </span>
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={44940}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "16px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <ScalvexShimmerPill
                  label="EKSEKUSI 3 DETIK ANTI-MC"
                  enterProgress={pill2Prog}
                  width={900}
                  height={98}
                />
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0 10px",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#BFDBFE",
                  }}
                >
                  <span>Pasang BUY, SELL, Stop Loss &amp; Take Profit</span>
                  <span style={{ color: "#60A5FA", fontWeight: 900 }}>
                    3.0 DETIK
                  </span>
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={45860}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "16px 20px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  borderColor: "rgba(96, 165, 250, 0.65)",
                }}
              >
                <ScalvexShimmerPill
                  label="RP 0 MEMBER & BAGI HASIL"
                  enterProgress={pill3Prog}
                  width={900}
                  height={98}
                />
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0 10px",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#BFDBFE",
                  }}
                >
                  <span>Bebas biaya bulanan &amp; potongan profit</span>
                  <span style={{ color: "#FFFFFF", fontWeight: 900 }}>
                    100% MILIKMU
                  </span>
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
// SCENE 8 (47367ms - 51633ms): DIAGONAL GLOSSY COBALT HORIZON CTA (Light + Floor)
// ============================================================================
export const Scene8DiagonalHorizonBadgeCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 47367 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly after 14-frame transition (47367 + 467 = 47834ms)
  const cardProg = msProgress(absMs, 47840, 48700, EXPO_OUT);
  const sheenLeft = interpolate(absMs, [47840, 51167], [-45, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const glowPulse = 0.72 + 0.28 * Math.sin(frame / 5);

  const tiltX = interpolate(cardProg, [0, 1], [10, 5]);
  const tiltY = interpolate(cardProg, [0, 1], [-9, -4]);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            {/* Diagonal Glossy Cobalt Horizon Badge */}
            <div
              style={{
                width: "100%",
                position: "relative",
                transform: `perspective(1100px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${0.90 + 0.10 * cardProg})`,
                opacity: Math.min(1, cardProg * 1.4),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "18px -14px -18px 14px",
                  borderRadius: 36,
                  background: "rgba(15, 58, 194, 0.28)",
                  filter: "blur(2px)",
                }}
              />
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  background:
                    "linear-gradient(132deg, #0D3598 0%, #07194E 54%, #1A56DB 100%)",
                  border: "2.5px solid rgba(255, 255, 255, 0.90)",
                  borderRadius: 36,
                  padding: "44px 38px",
                  boxShadow: `0 36px 76px rgba(15, 58, 194, 0.36), 0 0 ${Math.round(
                    42 * glowPulse
                  )}px rgba(30, 107, 255, 0.30)`,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                  textAlign: "center",
                }}
              >
                {/* Animated Diagonal Glossy Sheen */}
                <div
                  style={{
                    position: "absolute",
                    top: "-40%",
                    left: `${sheenLeft}%`,
                    width: "45%",
                    height: "200%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.20), transparent)",
                    transform: "rotate(24deg)",
                    pointerEvents: "none",
                  }}
                />

                <div style={{ display: "flex", gap: 12 }}>
                  <span
                    style={{
                      background: "rgba(255, 255, 255, 0.16)",
                      border: "1px solid rgba(219, 234, 254, 0.55)",
                      color: "#FFFFFF",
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
                      background: "#3B82F6",
                      color: "#FFFFFF",
                      padding: "8px 20px",
                      borderRadius: 99,
                      fontSize: 17,
                      fontWeight: 900,
                    }}
                  >
                    JAGA AKUN 24/7
                  </span>
                </div>

                <VoSyncedReveal
                  triggerMs={47840}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      fontSize: 74,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "-0.025em",
                      lineHeight: 1.02,
                    }}
                  >
                    EA SCALVEX
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={48880}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 700,
                      color: "#DBEAFE",
                    }}
                  >
                    Robot Trading Canggih Anti-MC
                  </div>
                </VoSyncedReveal>

                <div
                  style={{
                    width: "100%",
                    height: 2,
                    background:
                      "linear-gradient(90deg, transparent, rgba(219, 234, 254, 0.5), transparent)",
                  }}
                />

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.10)",
                      borderRadius: 16,
                      padding: "14px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      OPERASIONAL
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      24/7 PENUH
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.10)",
                      borderRadius: 16,
                      padding: "14px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      EKSEKUSI AI
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      3 DETIK
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.18)",
                      border: "1px solid rgba(255, 255, 255, 0.45)",
                      borderRadius: 16,
                      padding: "14px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#DBEAFE",
                      }}
                    >
                      SITUS RESMI
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      www.ea925.com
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
