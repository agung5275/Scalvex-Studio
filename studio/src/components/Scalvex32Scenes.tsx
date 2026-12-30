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

function interpolatePolyline(
  pts: [number, number][],
  p: number
): { x: number; y: number } {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (p <= 0) return { x: pts[0][0], y: pts[0][1] };
  if (p >= 1) return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
  const f = p * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(f));
  const t = f - idx;
  return {
    x: pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * t,
    y: pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * t,
  };
}

const FULL_CANVAS: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: 1080,
  height: 1920,
  overflow: "hidden",
};

const BG_LIGHT_V3: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(218deg, #FFFFFF 0%, #D9E8FF 34%, #5A94FA 72%, #1D55EB 100%)",
  pointerEvents: "none",
};

const BG_DARK_V3: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(ellipse 98% 70% at 50% 6%, #1850DB 0%, #091E5A 46%, #020510 88%)",
  pointerEvents: "none",
};

const BG_DANGER_V3: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(ellipse 92% 58% at 50% 14%, #5E0F19 0%, #20060B 48%, #060408 100%)",
  pointerEvents: "none",
};

const SUN_FLARE: React.CSSProperties = {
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

const COBALT_HALO: React.CSSProperties = {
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

const FLOOR_HORIZON: React.CSSProperties = {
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

const AMBIENT_GRID: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(96,165,250,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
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

const SHIMMER_PILL_LIGHT: React.CSSProperties = {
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

const SHIMMER_PILL_DANGER: React.CSSProperties = {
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

// ============================================================================
// SCENE 1 (0ms - 9780ms, Light + Floor): 2.5D DESKRIG + BREACH TELEMETRY
// ============================================================================
const S1_CURVE_PTS: [number, number][] = [
  [28, 74],
  [94, 56],
  [154, 84],
  [210, 90],
  [278, 188],
  [334, 156],
  [402, 254],
  [468, 198],
  [542, 232],
  [620, 182],
  [696, 206],
  [760, 192],
];

export const Scene1DeskBreach: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Speed-modulated multi-wave curve starting strictly from 0:
  // Wave A: steady test above $3,595 (450..2520ms) -> hold/hesitation on $3,595 (2520..4200ms)
  // Wave B: sharp drop on "resmi jebol" -> $3,535 low (4200..7500ms)
  // Wave C: rebound toward current $3,548 range (7500..9300ms)
  const pWaveA = msProgress(absMs, 450, 2600, FLUID_EASE);
  const pPause = msProgress(absMs, 2600, 4300, FLUID_EASE);
  const pDrop = msProgress(absMs, 4300, 7460, EXPO_OUT);
  const pRebound = msProgress(absMs, 7460, 9200, EXPO_OUT);

  const curveProg =
    pWaveA * (2.6 / 11) +
    pPause * (0.4 / 11) +
    pDrop * (3.0 / 11) +
    pRebound * (5.0 / 11);

  const head = interpolatePolyline(S1_CURVE_PTS, curveProg);
  const fullPathD = S1_CURVE_PTS.map(
    (p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`
  ).join(" ");
  const fullAreaD = `${fullPathD} L 760 294 L 28 294 Z`;

  // Coupled price & delta counter synced 1:1 to curveProg
  const livePrice =
    curveProg < 6 / 11
      ? 3602 - (3602 - 3535) * (curveProg / (6 / 11))
      : 3535 + (3548.4 - 3535) * ((curveProg - 6 / 11) / (5 / 11));
  const formattedPrice = `$${livePrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  const pctChange = (-1.42 * Math.min(1, curveProg * 1.15)).toFixed(1);

  const breachGlow = msProgress(absMs, 4200, 5400, EXPO_OUT);
  const lowGlow = msProgress(absMs, 7400, 8200, EXPO_OUT);
  const pulseBreach = 1 + Math.sin(frame / 4.5) * 0.14 * breachGlow;
  const pulseLow = 1 + Math.sin(frame / 4) * 0.14 * lowGlow;

  const sheenLeft = interpolate(absMs, [7900, 9600], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      immediateStart
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V3} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 4, curve: "expoOut" },
            { ms: 4800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8800, zoom: 1.026, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            {/* Top Floating Breach Metric Strip */}
            <div
              style={{
                ...GLASS_WHITE_LIGHT,
                padding: "24px 28px",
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
                    color: "#1D55EB",
                    letterSpacing: "0.1em",
                  }}
                >
                  XAU/USD • RABU 30 DES 2026
                </div>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: "#0B1A42",
                    marginTop: 2,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formattedPrice}{" "}
                  <span style={{ fontSize: 22, color: "#DC2626" }}>
                    ▼ {pctChange}%
                  </span>
                </div>
              </div>
              <div
                style={{
                  background: "linear-gradient(135deg,#2563EB,#1E40AF)",
                  color: "#FFFFFF",
                  borderRadius: 18,
                  padding: "14px 24px",
                  textAlign: "right",
                  boxShadow: "0 12px 26px rgba(29,85,235,0.28)",
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#BFDBFE",
                  }}
                >
                  NOTULEN FOMC
                </div>
                <div style={{ fontSize: 28, fontWeight: 900 }}>02:00 WIB</div>
              </div>
            </div>

            {/* Wide Frosted Blue Monitor Display resting naturally on DeskRig */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  ...GLASS_COBALT_LIGHT,
                  padding: "24px 24px 16px",
                }}
              >
                <svg
                  viewBox="0 0 880 340"
                  width="100%"
                  style={{ display: "block" }}
                >
                  <defs>
                    <linearGradient id="s32S1Area" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.34" />
                      <stop
                        offset="100%"
                        stopColor="#EFF6FF"
                        stopOpacity="0.02"
                      />
                    </linearGradient>
                    <clipPath id="s32S1Clip">
                      <rect x={0} y={0} width={head.x + 2} height={340} />
                    </clipPath>
                  </defs>

                  <g stroke="rgba(29,85,235,0.14)" strokeWidth={1.5}>
                    <line x1={20} y1={54} x2={770} y2={54} />
                    <line x1={20} y1={154} x2={770} y2={154} />
                    <line x1={20} y1={254} x2={770} y2={254} />
                  </g>
                  <g
                    fill="#1E40AF"
                    fontSize={18}
                    fontWeight={800}
                    fontFamily="Poppins"
                  >
                    <text x={784} y={60}>
                      $3,610
                    </text>
                    <text x={784} y={160}>
                      $3,570
                    </text>
                    <text x={784} y={260}>
                      $3,535
                    </text>
                  </g>

                  {/* Broken Level $3,595 */}
                  <line
                    x1={20}
                    y1={90}
                    x2={770}
                    y2={90}
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    strokeDasharray="10 7"
                  />

                  {/* Animated Multi-wave Curve */}
                  <g clipPath="url(#s32S1Clip)">
                    <path d={fullAreaD} fill="url(#s32S1Area)" />
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="#1E40AF"
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 210 90 L 278 188 L 334 156 L 402 254"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Live Tracer Head */}
                  {curveProg > 0.01 && (
                    <g transform={`translate(${head.x}, ${head.y})`}>
                      <circle r={12} fill="rgba(37,99,235,0.22)" />
                      <circle
                        r={6}
                        fill="#FFFFFF"
                        stroke="#1E40AF"
                        strokeWidth={3}
                      />
                    </g>
                  )}

                  {/* Callout 1: $3,595 Jebol */}
                  {breachGlow > 0.02 && (
                    <g opacity={breachGlow}>
                      <line
                        x1={183}
                        y1={54}
                        x2={210}
                        y2={90}
                        stroke="#EF4444"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                      />
                      <rect
                        x={24}
                        y={14}
                        width={318}
                        height={40}
                        rx={11}
                        fill="#EF4444"
                      />
                      <text
                        x={183}
                        y={40}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={19}
                        fontWeight={900}
                        fontFamily="Poppins"
                      >
                        BENTENG $3,595 JEBOL
                      </text>
                      <g
                        transform={`translate(210, 90) scale(${pulseBreach})`}
                      >
                        <circle r={16} fill="rgba(239,68,68,0.24)" />
                        <circle
                          r={9}
                          fill="#EF4444"
                          stroke="#FFFFFF"
                          strokeWidth={3}
                        />
                      </g>
                    </g>
                  )}

                  {/* Callout 2: $3,535 Low */}
                  {lowGlow > 0.02 && (
                    <g opacity={lowGlow}>
                      <g transform={`translate(402, 254) scale(${pulseLow})`}>
                        <circle r={20} fill="rgba(220,38,38,0.28)" />
                        <circle
                          r={11}
                          fill="#EF4444"
                          stroke="#FFFFFF"
                          strokeWidth={3}
                        />
                      </g>
                      <rect
                        x={236}
                        y={280}
                        width={336}
                        height={44}
                        rx={12}
                        fill="#DC2626"
                      />
                      <text
                        x={404}
                        y={308}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={19}
                        fontWeight={900}
                        fontFamily="Poppins"
                      >
                        $3,535 • TERENDAH 1 BULAN
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* Monitor Stand & 2-Tone Desk Edge resting flush on Horizon Floor */}
              <div
                style={{
                  width: 86,
                  height: 36,
                  background: "linear-gradient(180deg,#FFFFFF,#BBD4FF)",
                  clipPath: "polygon(20% 0%,80% 0%,100% 100%,0% 100%)",
                }}
              />
              <div
                style={{
                  width: "94%",
                  height: 72,
                  borderRadius: 16,
                  display: "flex",
                  overflow: "hidden",
                  boxShadow: "0 24px 48px rgba(21,76,224,0.24)",
                }}
              >
                <div
                  style={{
                    width: "36%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg,#FFFFFF 0%,#8CB3FA 62%,#2563EB 100%)",
                  }}
                />
                <div
                  style={{
                    width: "64%",
                    height: "100%",
                    background:
                      "linear-gradient(125deg,#D9E8FF 0%,#F8FBFF 52%,#FFFFFF 100%)",
                  }}
                />
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={7460}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 88 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenLeft}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 24, fontWeight: 900 }}>
                  KISARAN TERKINI: $3,540 – $3,570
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
// SCENE 2 (9767ms - 16933ms, Dark): MONUMENTAL 02:00 WIB NIGHT RISK DIAL
// ============================================================================
export const Scene2FomcNightDial: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 9767 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 after 15-frame scene entrance (10267ms)
  const dialEnter = msProgress(absMs, 10267, 10900, EXPO_OUT);
  const blueArcProg = msProgress(absMs, 10300, 12600, EXPO_OUT);
  const redArcProg = msProgress(absMs, 12600, 15200, EXPO_OUT);
  const clockProg = msProgress(absMs, 13600, 15600, EXPO_OUT);

  // Arc math: Circle r=230, circumference = 2 * PI * 230 = 1445.13
  // Blue arc spans from 12 o'clock (-90deg) clockwise ~110deg -> length = 1445.13 * (110/360) = 441.5
  // Red arc continues clockwise ~70deg -> length = 1445.13 * (70/360) = 281.0
  const circ = 2 * Math.PI * 230;
  const blueLen = (110 / 360) * circ;
  const redLen = (70 / 360) * circ;

  const totalMinutes = Math.round(clockProg * 120);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");

  const redPulse = 1 + Math.sin(frame / 4.5) * 0.04 * redArcProg;
  const sheenLeft = interpolate(absMs, [13800, 16400], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V3} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6600, zoom: 1.03, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Hero Concentric Luminous Night Dial */}
            <svg
              viewBox="0 0 640 560"
              width="84%"
              style={{
                display: "block",
                filter: "drop-shadow(0 0 40px rgba(59,130,246,0.45))",
                transform: `scale(${0.92 + 0.08 * dialEnter})`,
                opacity: 0.35 + 0.65 * dialEnter,
              }}
            >
              <circle
                cx={320}
                cy={270}
                r={230}
                fill="rgba(25,74,194,0.34)"
                stroke="rgba(147,197,253,0.45)"
                strokeWidth={3}
              />
              <circle
                cx={320}
                cy={270}
                r={190}
                fill="none"
                stroke="rgba(191,219,254,0.28)"
                strokeWidth={2}
                strokeDasharray="10 8"
                transform={`rotate(${(frame * 0.4) % 360} 320 270)`}
              />
              {/* Animated Blue Arc (16:30 -> 20:00) */}
              <circle
                cx={320}
                cy={270}
                r={230}
                fill="none"
                stroke="#3B82F6"
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={`${blueLen * blueArcProg} ${circ}`}
                transform="rotate(-90 320 270)"
              />
              {/* Animated Crimson Danger Arc (20:00 -> 02:00) */}
              {redArcProg > 0.01 && (
                <circle
                  cx={320}
                  cy={270}
                  r={230}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth={16 * redPulse}
                  strokeLinecap="round"
                  strokeDasharray={`${redLen * redArcProg} ${circ}`}
                  transform="rotate(20 320 270)"
                />
              )}
              <text
                x={320}
                y={232}
                textAnchor="middle"
                fill="#93C5FD"
                fontSize={22}
                fontWeight={800}
                fontFamily="Poppins"
                letterSpacing={3}
              >
                19:00 GMT
              </text>
              <text
                x={320}
                y={308}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={86}
                fontWeight={900}
                fontFamily="Poppins"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {hh}:{mm}
              </text>
              <text
                x={320}
                y={356}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={24}
                fontWeight={900}
                fontFamily="Poppins"
              >
                WIB • DINI HARI
              </text>
            </svg>

            {/* Clean 3-Session Horizontal Row */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 14,
              }}
            >
              <VoSyncedReveal
                triggerMs={11300}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "22px 16px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#93C5FD",
                    }}
                  >
                    16:30 SORE
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 6,
                    }}
                  >
                    $3,548
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#BFDBFE",
                      marginTop: 4,
                    }}
                  >
                    Pantulan Sempit
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={12700}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_DARK,
                    padding: "22px 16px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#93C5FD",
                    }}
                  >
                    20:00 SESI NY
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#60A5FA",
                      marginTop: 6,
                    }}
                  >
                    VOLATIL
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#BFDBFE",
                      marginTop: 4,
                    }}
                  >
                    Spread Melebar
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={13860}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_DANGER,
                    padding: "22px 16px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 900,
                      color: "#FCA5A5",
                    }}
                  >
                    02:00 FOMC
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      marginTop: 6,
                    }}
                  >
                    SPIKE SL
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#FCA5A5",
                      marginTop: 4,
                    }}
                  >
                    Rilis Notulen
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal
              triggerMs={13000}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_DANGER, height: 98 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenLeft}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 24, fontWeight: 900 }}>
                  POSISI BELI SORE RAWAN TERSAPU DINI HARI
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
// SCENE 3 (16500ms - 21967ms, Light + Floor): GRAND 2.5D ORDERBOOK TABLET
// ============================================================================
export const Scene3OrderbookTablet: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 16500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Bars fill strictly from 0 after 13-frame overlap settles (16950ms)
  const bidProg = msProgress(absMs, 16960, 18700, EXPO_OUT);
  const sellProg = msProgress(absMs, 19200, 21100, EXPO_OUT);
  const tiltDrift = Math.sin(frame / 28) * 1.1;

  const sellRows = [
    { price: "$3,600.00", lot: 4820, pct: 90 },
    { price: "$3,595.00", lot: 3640, pct: 76 },
    { price: "$3,572.00", lot: 2190, pct: 56 },
  ];

  const buyRows = [
    { price: "$3,545.00", lot: 620, pct: 32 },
    { price: "$3,535.00", lot: 490, pct: 22 },
  ];

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V3} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5000, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_COBALT_LIGHT,
                padding: "34px 32px",
                transform: `perspective(1150px) rotateY(${-8 + tiltDrift}deg) rotateX(2deg) scale(${0.94 + 0.06 * entrySpring})`,
                opacity: entrySpring,
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1.5px solid rgba(255,255,255,0.72)",
                  paddingBottom: 18,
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
                    ORDERBOOK DEPTH • XAU/USD
                  </div>
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 900,
                      color: "#0B1A42",
                      marginTop: 2,
                    }}
                  >
                    Tembok Sell vs Beli Manual
                  </div>
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    color: "#1D55EB",
                    padding: "10px 20px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 900,
                    boxShadow: "0 8px 18px rgba(29,85,235,0.14)",
                  }}
                >
                  ASUMSI MANUAL
                </div>
              </div>

              {/* Heavy Sell Wall Stack */}
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#B91C1C",
                  }}
                >
                  TEMBOK RESISTENSI SELL WALL
                </div>
                {sellRows.map((row, idx) => {
                  const rowP = msProgress(
                    absMs,
                    19100 + idx * 140,
                    20900 + idx * 140,
                    EXPO_OUT
                  );
                  const wPct = row.pct * rowP;
                  const lotCount = Math.round(row.lot * rowP).toLocaleString(
                    "en-US"
                  );
                  return (
                    <div
                      key={row.price}
                      style={{
                        position: "relative",
                        height: 58,
                        background: "rgba(255,255,255,0.88)",
                        borderRadius: 14,
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 22px",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          right: 0,
                          top: 0,
                          bottom: 0,
                          width: `${wPct}%`,
                          background: `linear-gradient(90deg,rgba(239,68,68,0.16),rgba(239,68,68,${0.58 + (2 - idx) * 0.12}))`,
                        }}
                      />
                      <span
                        style={{
                          position: "relative",
                          zIndex: 2,
                          fontSize: 23,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        {row.price}
                      </span>
                      <span
                        style={{
                          position: "relative",
                          zIndex: 2,
                          fontSize: 21,
                          fontWeight: 900,
                          color: rowP > 0.35 ? "#FFFFFF" : "#B91C1C",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        SELL {lotCount} LOT
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Central Price Trap Divider */}
              <VoSyncedReveal
                triggerMs={19300}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    background: "linear-gradient(112deg,#1E40AF,#2563EB)",
                    color: "#FFFFFF",
                    borderRadius: 16,
                    padding: "16px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    boxShadow: `0 12px ${26 + 14 * sellProg}px rgba(30,64,175,0.34)`,
                  }}
                >
                  <span style={{ fontSize: 22, fontWeight: 900 }}>
                    HARGA SAAT INI: $3,548
                  </span>
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#FCA5A5",
                    }}
                  >
                    JEBAKAN PANTULAN ▼
                  </span>
                </div>
              </VoSyncedReveal>

              {/* Thin Manual Buy Stack */}
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#1E40AF",
                  }}
                >
                  ANTREAN BUY MANUAL (TIPIS)
                </div>
                {buyRows.map((row, idx) => {
                  const rowP = msProgress(
                    absMs,
                    17000 + idx * 140,
                    18600 + idx * 140,
                    EXPO_OUT
                  );
                  const wPct = row.pct * rowP;
                  const lotCount = Math.round(row.lot * rowP).toLocaleString(
                    "en-US"
                  );
                  return (
                    <div
                      key={row.price}
                      style={{
                        position: "relative",
                        height: 58,
                        background: "rgba(255,255,255,0.88)",
                        borderRadius: 14,
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 22px",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: `${wPct}%`,
                          background:
                            idx === 0
                              ? "linear-gradient(90deg,#2563EB,rgba(59,130,246,0.24))"
                              : "linear-gradient(90deg,#3B82F6,rgba(59,130,246,0.20))",
                        }}
                      />
                      <span
                        style={{
                          position: "relative",
                          zIndex: 2,
                          fontSize: 23,
                          fontWeight: 900,
                          color:
                            idx === 0 && bidProg > 0.45 ? "#FFFFFF" : "#0B1A42",
                        }}
                      >
                        {row.price}
                      </span>
                      <span
                        style={{
                          position: "relative",
                          zIndex: 2,
                          fontSize: 21,
                          fontWeight: 900,
                          color: "#1E40AF",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        BUY {lotCount} LOT
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (21500ms - 30767ms, Dark): 3 LUMINOUS STANDING PILLARS (REF 1.MP4)
// ============================================================================
export const Scene4MacroPillars: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Strictly from 0 after 14-frame entrance (21967ms), synced 1:1 to VO beats
  const pDxy = msProgress(absMs, 22050, 24500, EXPO_OUT);
  const pYield = msProgress(absMs, 24620, 27000, EXPO_OUT);
  const pOdds = msProgress(absMs, 27380, 29700, EXPO_OUT);

  const dxyVal = (100.0 + 6.7 * pDxy).toFixed(1);
  const yieldVal = (4.0 + 1.0 * pYield).toFixed(1);
  const oddsVal = Math.round(84 * pOdds);

  const hDxy = Math.round(440 * pDxy);
  const hYield = Math.round(390 * pYield);
  const hOdds = Math.round(495 * pOdds);

  const sheenLeft = interpolate(absMs, [27900, 30400], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V3} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 4600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8600, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#60A5FA",
                  letterSpacing: "0.12em",
                }}
              >
                3 KATALIS MAKRO AMERIKA
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                Semua Menguat Menekan Emas
              </div>
            </div>

            {/* 3 Sculptural Glowing Metallic Pillars directly rising from 0 */}
            <div
              style={{
                width: "100%",
                height: 640,
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 26,
                alignItems: "end",
                padding: "0 10px",
              }}
            >
              {/* Pillar 1: DXY 106.7 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    fontSize: 46,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    fontVariantNumeric: "tabular-nums",
                    opacity: 0.25 + 0.75 * pDxy,
                  }}
                >
                  {dxyVal}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#93C5FD",
                  }}
                >
                  INDEKS DXY
                </div>
                <div
                  style={{
                    width: "100%",
                    height: Math.max(8, hDxy),
                    borderRadius: "20px 20px 8px 8px",
                    background:
                      "linear-gradient(180deg,#FFFFFF 0%,#BFDBFE 24%,#3B82F6 74%,#1E40AF 100%)",
                    boxShadow: `0 0 ${16 + 26 * pDxy}px rgba(59,130,246,0.45)`,
                    opacity: pDxy > 0.01 ? 1 : 0,
                  }}
                />
              </div>

              {/* Pillar 2: Yield >5.0% */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    fontSize: 46,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    fontVariantNumeric: "tabular-nums",
                    opacity: 0.25 + 0.75 * pYield,
                  }}
                >
                  {pYield > 0.9 ? `>${yieldVal}%` : `${yieldVal}%`}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#93C5FD",
                  }}
                >
                  OBLIGASI 10Y
                </div>
                <div
                  style={{
                    width: "100%",
                    height: Math.max(8, hYield),
                    borderRadius: "20px 20px 8px 8px",
                    background:
                      "linear-gradient(180deg,#FFFFFF 0%,#BFDBFE 24%,#3B82F6 74%,#1E40AF 100%)",
                    boxShadow: `0 0 ${16 + 26 * pYield}px rgba(59,130,246,0.45)`,
                    opacity: pYield > 0.01 ? 1 : 0,
                  }}
                />
              </div>

              {/* Pillar 3: Rate Hike Odds 84% */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  height: "100%",
                  justifyContent: "flex-end",
                }}
              >
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: "#FCA5A5",
                    fontVariantNumeric: "tabular-nums",
                    opacity: 0.25 + 0.75 * pOdds,
                  }}
                >
                  {oddsVal}%
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#FCA5A5",
                  }}
                >
                  NAIK BUNGA JAN
                </div>
                <div
                  style={{
                    width: "100%",
                    height: Math.max(8, hOdds),
                    borderRadius: "20px 20px 8px 8px",
                    background:
                      "linear-gradient(180deg,#FFF5F5 0%,#FECACA 22%,#EF4444 74%,#991B1B 100%)",
                    boxShadow: `0 0 ${16 + 32 * pOdds}px rgba(239,68,68,0.48)`,
                    opacity: pOdds > 0.01 ? 1 : 0,
                  }}
                />
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={28100}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 98 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenLeft}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 24, fontWeight: 900 }}>
                  TEKANAN JUAL BESAR SIAP SERET EMAS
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
// SCENE 5 (30300ms - 35533ms, Danger): 23-CANDLE MULTI-WAVE BREAKDOWN ($3,500)
// ============================================================================
const S5_23_CANDLES = [
  // Wave 1 (C1-C4): Early climb from $3,540 to $3,556
  { cx: 36, wT: 210, wB: 254, bT: 220, bH: 24, up: true, vh: 22 },
  { cx: 68, wT: 184, wB: 230, bT: 194, bH: 28, up: true, vh: 26 },
  { cx: 100, wT: 188, wB: 226, bT: 198, bH: 16, up: false, vh: 16 },
  { cx: 132, wT: 158, wB: 210, bT: 168, bH: 32, up: true, vh: 30 },
  // Wave 2 (C5-C6): Massive 02:00 fake blue breakout marubozu + extreme upper wick rejection at $3,578
  { cx: 164, wT: 74, wB: 178, bT: 84, bH: 84, up: true, vh: 58 },
  { cx: 196, wT: 32, wB: 148, bT: 96, bH: 26, up: false, vh: 66 },
  // Wave 3 (C7-C9): Fierce bearish marubozu breakdown
  { cx: 228, wT: 112, wB: 236, bT: 120, bH: 104, up: false, vh: 64 },
  { cx: 260, wT: 208, wB: 304, bT: 218, bH: 72, up: false, vh: 52 },
  { cx: 292, wT: 274, wB: 318, bT: 286, bH: 14, up: false, vh: 18 },
  // Wave 4 (C10-C13): Sharp bullish counter-bounce back up to $3,546
  { cx: 324, wT: 226, wB: 300, bT: 236, bH: 52, up: true, vh: 40 },
  { cx: 356, wT: 184, wB: 250, bT: 194, bH: 44, up: true, vh: 36 },
  { cx: 388, wT: 158, wB: 212, bT: 170, bH: 28, up: true, vh: 24 },
  { cx: 420, wT: 162, wB: 224, bT: 174, bH: 36, up: false, vh: 28 },
  // Wave 5 (C14-C23): Second massive crash piercing $3,511 & sweeping $3,500
  { cx: 452, wT: 204, wB: 332, bT: 212, bH: 106, up: false, vh: 60 },
  { cx: 484, wT: 306, wB: 384, bT: 316, bH: 54, up: false, vh: 46 },
  { cx: 516, wT: 342, wB: 386, bT: 352, bH: 20, up: true, vh: 22 },
  { cx: 548, wT: 322, wB: 372, bT: 332, bH: 24, up: true, vh: 26 },
  { cx: 580, wT: 330, wB: 412, bT: 338, bH: 62, up: false, vh: 50 },
  { cx: 612, wT: 392, wB: 458, bT: 400, bH: 44, up: false, vh: 48 },
  { cx: 644, wT: 418, wB: 462, bT: 428, bH: 18, up: true, vh: 22 },
  { cx: 676, wT: 422, wB: 468, bT: 430, bH: 24, up: false, vh: 28 },
  { cx: 708, wT: 440, wB: 474, bT: 448, bH: 14, up: false, vh: 18 },
  { cx: 740, wT: 438, wB: 472, bT: 448, bH: 12, up: true, vh: 16 },
];

export const Scene5Breakdown23Candles: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 30300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Multi-wave speed-modulated candle reveal starting strictly from 0 after 14-frame entrance (30767ms)
  const w1 = msProgress(absMs, 30780, 31420, FLUID_EASE); // C1-C4 steady initial wave
  const w2 = msProgress(absMs, 31420, 32050, EXPO_OUT); // C5-C6 burst fake breakout & slow on $3,578 rejection
  const w34 = msProgress(absMs, 32050, 33100, FLUID_EASE); // C7-C13 crash + counter-bounce
  const w5 = msProgress(absMs, 33100, 34450, EXPO_OUT); // C14-C23 fierce drop sweeping $3,500 on "FOMC keras"

  const ohlcProg =
    w1 * (4 / 23) + w2 * (2 / 23) + w34 * (7 / 23) + w5 * (10 / 23);

  // Subtle micro-impulse right when C19 sweeps $3,500 (33780ms)
  const sweepImpulse =
    absMs >= 33780 && absMs <= 34180
      ? Math.sin(((absMs - 33780) / 400) * Math.PI * 2) *
        (1 - (absMs - 33780) / 400) *
        2.8
      : 0;
  const pulseDot = 1 + Math.sin(frame / 4) * 0.14;

  const sheenLeft = interpolate(absMs, [33400, 35200], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DANGER_V3} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 5, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4600, zoom: 1.032, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 18,
              transform: `translateY(${sweepImpulse}px)`,
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 8px",
                opacity: entrySpring,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#FCA5A5",
                    letterSpacing: "0.08em",
                  }}
                >
                  SKENARIO FOMC 02:00 WIB • M15
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  Uji Support Psikologis $3,500
                </div>
              </div>
              <div
                style={{
                  background: "#DC2626",
                  color: "#FFFFFF",
                  padding: "10px 20px",
                  borderRadius: 14,
                  fontSize: 18,
                  fontWeight: 900,
                  boxShadow: "0 10px 26px rgba(220,38,38,0.42)",
                }}
              >
                HAWKISH SPIKE
              </div>
            </div>

            {/* 23 Tight Dynamic Candles + Synced Volume Bars */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "20px 22px 16px",
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <svg
                viewBox="0 0 880 560"
                width="100%"
                style={{ display: "block" }}
              >
                <g stroke="rgba(252,165,165,0.14)" strokeWidth={1.5}>
                  <line x1={20} y1={68} x2={770} y2={68} />
                  <line x1={20} y1={164} x2={770} y2={164} />
                  <line x1={20} y1={260} x2={770} y2={260} />
                  <line x1={20} y1={356} x2={770} y2={356} />
                  <line x1={20} y1={444} x2={770} y2={444} />
                </g>
                <g
                  fill="#FCA5A5"
                  fontSize={18}
                  fontWeight={800}
                  fontFamily="Poppins"
                >
                  <text x={784} y={74}>
                    $3,580
                  </text>
                  <text x={784} y={170}>
                    $3,558
                  </text>
                  <text x={784} y={266}>
                    $3,535
                  </text>
                  <text x={784} y={362}>
                    $3,511
                  </text>
                  <text x={784} y={450}>
                    $3,500
                  </text>
                </g>

                <line
                  x1={20}
                  y1={356}
                  x2={770}
                  y2={356}
                  stroke="#60A5FA"
                  strokeWidth={2}
                  strokeDasharray="8 6"
                />
                <line
                  x1={20}
                  y1={444}
                  x2={770}
                  y2={444}
                  stroke="#EF4444"
                  strokeWidth={3}
                  strokeDasharray="10 6"
                />

                {/* 23 Animated OHLC Candles & Synced Volume Bars */}
                {S5_23_CANDLES.map((c, idx) => {
                  const thr = idx / S5_23_CANDLES.length;
                  const lp = interpolate(ohlcProg, [thr, thr + 0.06], [0, 1], {
                    easing: EXPO_OUT,
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (lp <= 0.01) return null;
                  const col = c.up ? "#3B82F6" : "#EF4444";
                  const midY = c.bT + c.bH / 2;
                  const rx = c.bH <= 16 ? 2 : 3;
                  return (
                    <React.Fragment key={idx}>
                      <g
                        strokeWidth={3}
                        transform={`translate(${c.cx}, ${midY}) scale(1, ${lp}) translate(${-c.cx}, ${-midY})`}
                      >
                        <line
                          x1={c.cx}
                          y1={c.wT}
                          x2={c.cx}
                          y2={c.wB}
                          stroke={col}
                        />
                        <rect
                          x={c.cx - 11}
                          y={c.bT}
                          width={22}
                          height={c.bH}
                          rx={rx}
                          fill={col}
                        />
                      </g>
                      <rect
                        x={c.cx - 7}
                        y={544 - c.vh * lp}
                        width={14}
                        height={c.vh * lp}
                        rx={2}
                        fill={col}
                        opacity={0.72}
                      />
                    </React.Fragment>
                  );
                })}

                {/* Callout 1: Spike Palsu 02:00 */}
                {w2 > 0.4 && (
                  <g
                    opacity={interpolate(w2, [0.4, 0.9], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}
                  >
                    <rect
                      x={256}
                      y={14}
                      width={260}
                      height={40}
                      rx={10}
                      fill="#1E40AF"
                    />
                    <text
                      x={386}
                      y={40}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={18}
                      fontWeight={900}
                      fontFamily="Poppins"
                    >
                      SPIKE PALSU 02:00
                    </text>
                    <line
                      x1={208}
                      y1={34}
                      x2={256}
                      y2={34}
                      stroke="#93C5FD"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                  </g>
                )}

                {/* Callout 2: Target Psikologis $3,500 + Impact Dot */}
                {w5 > 0.3 && (
                  <g
                    opacity={interpolate(w5, [0.3, 0.85], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}
                  >
                    <rect
                      x={26}
                      y={372}
                      width={332}
                      height={40}
                      rx={10}
                      fill="#B91C1C"
                    />
                    <text
                      x={192}
                      y={398}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={18}
                      fontWeight={900}
                      fontFamily="Poppins"
                    >
                      TARGET PSIKOLOGIS $3,500
                    </text>
                    <line
                      x1={358}
                      y1={392}
                      x2={600}
                      y2={442}
                      stroke="#FCA5A5"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                    />
                    <g transform={`translate(612, 444) scale(${pulseDot})`}>
                      <circle r={16} fill="rgba(239,68,68,0.34)" />
                      <circle
                        r={7}
                        fill="#FFFFFF"
                        stroke="#EF4444"
                        strokeWidth={3}
                      />
                    </g>
                  </g>
                )}
              </svg>
            </div>

            <VoSyncedReveal
              triggerMs={33600}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_DANGER, height: 92 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenLeft}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 23, fontWeight: 900 }}>
                  RISIKO TRADER MANUAL: SL TERSAPU DINI HARI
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
// SCENE 6 (35067ms - 40300ms, Light + Floor): 24/7 NIGHT-WATCH SHIELD + CARDS
// ============================================================================
export const Scene6NightWatchRadar: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 35067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Radar sweep starts strictly from 0 after 14-frame entrance (35534ms)
  const sweepProg = msProgress(absMs, 35540, 39800, FLUID_EASE);
  const sweepDeg = sweepProg * 420;
  const ringExpand = msProgress(absMs, 35540, 36600, EXPO_OUT);

  const cards = [
    {
      label: "1. Pantau Sentimen Real-Time",
      tag: "LIVE",
      ms: 36300,
    },
    {
      label: "2. Kawal DXY & Rilis FOMC",
      tag: "OTOMATIS",
      ms: 37540,
    },
    {
      label: "3. Adaptif Peluang Dua Arah",
      tag: "ZERO SLEEP RISK",
      ms: 38880,
    },
  ];

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V3} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Luminous Frosted Radar Panel */}
            <div
              style={{
                ...GLASS_COBALT_LIGHT,
                padding: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 28,
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <svg
                viewBox="0 0 280 280"
                width={260}
                style={{ flexShrink: 0 }}
              >
                <circle
                  cx={140}
                  cy={140}
                  r={126 * (0.5 + 0.5 * ringExpand)}
                  fill="rgba(37,99,235,0.16)"
                  stroke="#2563EB"
                  strokeWidth={3}
                />
                <circle
                  cx={140}
                  cy={140}
                  r={88 * (0.5 + 0.5 * ringExpand)}
                  fill="none"
                  stroke="rgba(37,99,235,0.45)"
                  strokeWidth={2}
                  strokeDasharray="8 6"
                />
                <g transform={`rotate(${sweepDeg} 140 140)`}>
                  <path
                    d="M 140 140 L 238 62 A 126 126 0 0 1 258 175 Z"
                    fill="rgba(37,99,235,0.34)"
                  />
                  <line
                    x1={140}
                    y1={140}
                    x2={238}
                    y2={62}
                    stroke="#1E40AF"
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                </g>
                <circle
                  cx={140}
                  cy={140}
                  r={44}
                  fill="#1D55EB"
                  stroke="#FFFFFF"
                  strokeWidth={3}
                />
                <text
                  x={140}
                  y={149}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={28}
                  fontWeight={900}
                  fontFamily="Poppins"
                >
                  24/7
                </text>
              </svg>

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#1E40AF",
                    letterSpacing: "0.1em",
                  }}
                >
                  PENGAWAL OTOMATIS
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 1.15,
                  }}
                >
                  Aktif Penuh Jam 02:00 WIB
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 600,
                    color: "#1E3A8A",
                  }}
                >
                  Membaca arah pasar real-time tanpa perlu begadang.
                </div>
              </div>
            </div>

            {/* 3 Clean Aligned Telemetry Cards */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {cards.map((c) => (
                <VoSyncedReveal
                  key={c.label}
                  triggerMs={c.ms}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      ...GLASS_WHITE_LIGHT,
                      padding: "24px 30px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 26,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      {c.label}
                    </span>
                    <span
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#1D55EB",
                      }}
                    >
                      {c.tag}
                    </span>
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
// SCENE 7 (39833ms - 55167ms, Dark): EXECUTIVE SCALVEXORB + CONSOLE + SHIMMER PILLS
// ONLY scene featuring ScalvexOrb!
// ============================================================================
export const Scene7OrbConsoleShimmer: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 39833 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const badge247 = msProgress(absMs, 42760, 44200, EXPO_OUT);
  // 3.0s counter & progress bar start cleanly from 0 on execution phrase ("mengeksekusi... dalam 3 detik")
  const execProg = msProgress(absMs, 46300, 49980, EXPO_OUT);
  const execSecs = (3.0 * execProg).toFixed(1);

  const actions = [
    { code: "BUY", sub: "Naik", ms: 46580 },
    { code: "SELL", sub: "Turun", ms: 47460 },
    { code: "SL", sub: "Batas Rugi", ms: 47940 },
    { code: "TP", sub: "Profit", ms: 48680 },
  ];

  const sheen1 = interpolate(absMs, [51040, 53400], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheen2 = interpolate(absMs, [51800, 54300], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V3} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 7200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 14400, zoom: 1.026, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Patent Executive ScalvexOrb (ONLY scene with Orb!) */}
            <div
              style={{
                marginBottom: -28,
                zIndex: 2,
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
              }}
            >
              <ScalvexOrb
                size={230}
                expression="confident"
                withTie={true}
                withCard={false}
              />
            </div>

            {/* Execution Console Card */}
            <div
              style={{
                ...GLASS_DARK,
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
                      fontWeight: 700,
                      color: "#93C5FD",
                      letterSpacing: "0.08em",
                    }}
                  >
                    EKSEKUSI OTOMATIS • XAU/USD
                  </div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Analisa → Eksekusi
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      background:
                        badge247 > 0.5
                          ? "rgba(37,99,235,0.68)"
                          : "rgba(37,99,235,0.28)",
                      border: "1.5px solid #93C5FD",
                      color: "#FFFFFF",
                      borderRadius: 14,
                      padding: "10px 16px",
                      fontSize: 22,
                      fontWeight: 900,
                      transform: `scale(${0.92 + 0.08 * badge247})`,
                    }}
                  >
                    24/7
                  </div>
                  <div
                    style={{
                      background: "rgba(59,130,246,0.34)",
                      border: "1.5px solid #93C5FD",
                      color: "#FFFFFF",
                      borderRadius: 16,
                      padding: "10px 22px",
                      fontSize: 30,
                      fontWeight: 900,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {execSecs}s
                  </div>
                </div>
              </div>

              {/* Execution 0.0s -> 3.0s Progress Track */}
              <div
                style={{
                  height: 10,
                  background: "rgba(147,197,253,0.16)",
                  borderRadius: 99,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${execProg * 100}%`,
                    height: "100%",
                    background:
                      "linear-gradient(90deg, #2563EB 0%, #60A5FA 55%, #FFFFFF 100%)",
                    borderRadius: 99,
                  }}
                />
              </div>

              {/* 4 Action Tiles (BUY / SELL / SL / TP) synced to exact words */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4,1fr)",
                  gap: 12,
                }}
              >
                {actions.map((act, idx) => {
                  const p = msProgress(absMs, act.ms, act.ms + 360, EXPO_OUT);
                  const isProtect = idx >= 2;
                  return (
                    <div
                      key={act.code}
                      style={{
                        background:
                          p > 0.5
                            ? "rgba(37,99,235,0.56)"
                            : "rgba(37,99,235,0.22)",
                        border:
                          p > 0.5
                            ? "1.5px solid #DBEAFE"
                            : "1.5px solid rgba(147,197,253,0.38)",
                        borderRadius: 18,
                        padding: "18px 8px",
                        textAlign: "center",
                        opacity: 0.28 + 0.72 * p,
                        transform: `scale(${0.90 + 0.10 * p})`,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 27,
                          fontWeight: 900,
                          color: isProtect ? "#93C5FD" : "#FFFFFF",
                        }}
                      >
                        {act.code}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: "#DBEAFE",
                        }}
                      >
                        {act.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pure Reference 1.mp4 00:06 Metallic Shimmer Pills */}
            <VoSyncedReveal
              triggerMs={51040}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", zIndex: 6 }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 92 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen1}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.50), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 27, fontWeight: 900 }}>
                  Sistem Anti-MC &amp; Teruji Backtest
                </span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={51800}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", zIndex: 6 }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 92 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen2}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.50), transparent)",
                    transform: "skewX(-20deg)",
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
// SCENE 8 (54700ms - 59000ms, Light + Floor): LUMINOUS SKY HORIZON CTA
// ============================================================================
export const Scene8SkyHorizonCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 54700 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const sheenLeft = interpolate(absMs, [55300, 58100], [-30, 125], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const stats = [
    { val: "3 DETIK", sub: "Eksekusi AI", ms: 55880 },
    { val: "24 / 7", sub: "Non-Stop", ms: 56260, accent: true },
    { val: "RP 0", sub: "Member & Bagi Hasil", ms: 56620 },
  ];

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V3} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.028, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 28, textAlign: "center" }}>
            <div
              style={{
                background: "rgba(255,255,255,0.94)",
                border: "2px solid #93C5FD",
                color: "#1E40AF",
                borderRadius: 999,
                padding: "12px 30px",
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: "0.12em",
                opacity: ctaSpring,
                transform: `scale(${0.92 + 0.08 * ctaSpring})`,
              }}
            >
              XAU/USD AI TRADING SYSTEM
            </div>

            <div
              style={{
                opacity: ctaSpring,
                transform: `translateY(${(1 - ctaSpring) * 18}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 88,
                  fontWeight: 900,
                  color: "#0B1A42",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.05,
                }}
              >
                EA SCALVEX
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#1D55EB",
                  marginTop: 10,
                }}
              >
                Robot Trading Canggih Anti-MC
              </div>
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
              {stats.map((st) => (
                <VoSyncedReveal
                  key={st.val}
                  triggerMs={st.ms}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      ...GLASS_WHITE_LIGHT,
                      padding: "26px 14px",
                      borderRadius: 22,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 34,
                        fontWeight: 900,
                        color: st.accent ? "#1D55EB" : "#0B1A42",
                      }}
                    >
                      {st.val}
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#2563EB",
                        marginTop: 4,
                      }}
                    >
                      {st.sub}
                    </div>
                  </div>
                </VoSyncedReveal>
              ))}
            </div>

            <div
              style={{
                width: "100%",
                height: 114,
                borderRadius: 28,
                position: "relative",
                overflow: "hidden",
                background: "linear-gradient(112deg,#2563EB 0%,#1E40AF 100%)",
                border: "2px solid rgba(255,255,255,0.88)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 22px 48px rgba(30,64,175,0.34)",
                marginTop: 8,
                opacity: ctaSpring,
                transform: `scale(${0.94 + 0.06 * ctaSpring})`,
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
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.24), transparent)",
                  transform: "skewX(-22deg)",
                  pointerEvents: "none",
                }}
              />
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#FFFFFF",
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
