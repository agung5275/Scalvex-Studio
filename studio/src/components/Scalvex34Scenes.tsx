import React from "react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "./CameraRig";
import { SceneMotionWrapper, VoSyncedReveal } from "./MotionPrimitives";
import { ScalvexOrb } from "./ScalvexPrimitives";

const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const FLUID_EASE = Easing.bezier(0.25, 0.1, 0.25, 1);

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

const BG_LIGHT_V4: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(218deg, #FFFFFF 0%, #D9E8FF 34%, #5A94FA 72%, #1D55EB 100%)",
  pointerEvents: "none",
};

const BG_DARK_V4: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(ellipse 98% 70% at 50% 6%, #1850DB 0%, #091E5A 46%, #020510 88%)",
  pointerEvents: "none",
};

const BG_DANGER_V4: React.CSSProperties = {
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

const GLASS_3D_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(160deg, rgba(255,255,255,0.95) 0%, rgba(214,232,255,0.88) 54%, rgba(128,176,255,0.78) 100%)",
  border: "2px solid rgba(255,255,255,0.96)",
  borderRadius: 30,
  boxShadow:
    "0 34px 72px -12px rgba(21,76,224,0.28), inset 0 4px 10px rgba(255,255,255,0.98), inset 0 -8px 18px rgba(37,99,235,0.14)",
};

const GLASS_3D_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(160deg, rgba(32,88,216,0.88) 0%, rgba(11,33,96,0.94) 100%)",
  border: "1.5px solid rgba(147,197,253,0.52)",
  borderTop: "2.5px solid rgba(219,234,254,0.82)",
  borderRadius: 30,
  boxShadow:
    "0 36px 76px -10px rgba(2,6,23,0.72), 0 0 48px rgba(37,99,235,0.34), inset 0 3px 10px rgba(191,219,254,0.28)",
};

const SPHERE_COBALT: React.CSSProperties = {
  borderRadius: "50%",
  background:
    "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #93C5FD 28%, #2563EB 66%, #0B2878 100%)",
  boxShadow:
    "0 24px 54px rgba(15,58,194,0.38), inset -8px -12px 24px rgba(5,18,64,0.42), inset 6px 8px 18px rgba(255,255,255,0.92)",
};

const SPHERE_CRIMSON: React.CSSProperties = {
  borderRadius: "50%",
  background:
    "radial-gradient(circle at 32% 28%, #FFF5F5 0%, #FCA5A5 26%, #EF4444 65%, #7F1D1D 100%)",
  boxShadow:
    "0 24px 54px rgba(185,28,28,0.44), inset -8px -12px 24px rgba(69,10,10,0.52), inset 6px 8px 18px rgba(255,255,255,0.92)",
};

const SHIMMER_PILL_LIGHT: React.CSSProperties = {
  width: "100%",
  borderRadius: 28,
  background:
    "linear-gradient(112deg, #FFFFFF 0%, #DFEBFF 38%, #5D8FF7 78%, #1D4DD8 100%)",
  border: "2px solid rgba(255,255,255,0.94)",
  boxShadow:
    "0 22px 48px rgba(11,40,120,0.40), inset 0 3px 6px rgba(255,255,255,0.96)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 36px",
  color: "#0A1C54",
  textAlign: "center",
  position: "relative",
  overflow: "hidden",
};

const SheenSweep: React.FC<{ leftPct: number; opacity?: number }> = ({
  leftPct,
  opacity = 0.45,
}) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: `${leftPct}%`,
      width: "32%",
      height: "100%",
      background: `linear-gradient(90deg, transparent, rgba(255,255,255,${opacity}), transparent)`,
      transform: "skewX(-20deg)",
      pointerEvents: "none",
    }}
  />
);

// ============================================================================
// SCENE 1 (0ms - 9640ms, Light + Floor): 1 JAN 2027 + PRICE HORIZON WAVE ($3,577)
// ============================================================================
const S1_WAVE_PTS: [number, number][] = [
  [48, 134],
  [104, 123],
  [160, 118],
  [215, 132],
  [260, 144],
  [320, 134],
  [380, 126],
  [440, 115],
  [500, 112],
  [560, 128],
  [620, 140],
  [680, 132],
  [740, 124],
  [798, 127],
  [856, 130],
];

export const Scene1OpeningHorizon: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts cleanly from 0 with speed modulation matched to VO phrases:
  // Gentle opening (360..2740ms) -> surge to $3,577 lock (2740..6040ms) -> holiday ripple (6710..9560ms)
  const pOpen = msProgress(absMs, 360, 2740, FLUID_EASE);
  const pSurge = msProgress(absMs, 2740, 6040, EXPO_OUT);
  const pHoliday = msProgress(absMs, 6710, 9560, FLUID_EASE);

  const waveProg = pOpen * 0.24 + pSurge * 0.44 + pHoliday * 0.32;
  const head = interpolatePolyline(S1_WAVE_PTS, waveProg);

  const pricePhase = msProgress(absMs, 2740, 6040, EXPO_OUT);
  const displayPrice = Math.round(3500 + 77 * pricePhase);
  const formattedPrice = `$${displayPrice.toLocaleString("en-US")}`;

  const lockPulse =
    absMs >= 4180
      ? 1 +
        Math.sin(msProgress(absMs, 4180, 5200, FLUID_EASE) * Math.PI) * 0.045
      : 1;
  const dotPulse = 1 + Math.sin(frame / 5) * 0.12 * Math.min(1, waveProg * 3);

  const badgeP = msProgress(absMs, 120, 960, EXPO_OUT);
  const waveTrackP = msProgress(absMs, 360, 1200, EXPO_OUT);

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      immediateStart
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 4600, zoom: 1.022, y: 0, curve: "appleFluid" },
            { ms: 9000, zoom: 1.032, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 28 }}>
            {/* Floating 3D Pill Date Header */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg,#2563EB,#1E40AF)",
                  color: "#FFFFFF",
                  padding: "12px 34px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 900,
                  letterSpacing: "0.1em",
                  boxShadow: "0 16px 36px rgba(30,64,175,0.34)",
                  opacity: badgeP,
                  transform: `translateY(${(1 - badgeP) * 16}px) scale(${0.92 + 0.08 * badgeP})`,
                }}
              >
                1 JANUARI 2027
              </div>

              <div
                style={{
                  fontSize: 102,
                  fontWeight: 900,
                  color: "#0B1A42",
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                  textShadow: "0 16px 36px rgba(29,85,235,0.18)",
                  fontVariantNumeric: "tabular-nums",
                  transform: `scale(${lockPulse})`,
                }}
              >
                {formattedPrice}
              </div>

              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#1D55EB",
                  opacity: badgeP,
                }}
              >
                XAU/USD • LIBUR TAHUN BARU
              </div>
            </div>

            {/* Open Glowing Horizon Wave directly on Canvas */}
            <svg
              viewBox="0 0 920 260"
              width="100%"
              style={{
                display: "block",
                filter: "drop-shadow(0 20px 36px rgba(29,85,235,0.22))",
                opacity: waveTrackP,
                transform: `scale(${0.94 + 0.06 * waveTrackP})`,
              }}
            >
              <defs>
                <clipPath id="s34S1WaveClip">
                  <rect x={0} y={0} width={head.x + 2} height={260} />
                </clipPath>
              </defs>

              <rect
                x={20}
                y={96}
                width={880}
                height={72}
                rx={36}
                fill="rgba(255,255,255,0.45)"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth={2}
              />

              <path
                d="M 48 134 C 160 112, 260 156, 380 126 C 500 100, 620 152, 740 124 L 856 130"
                fill="none"
                stroke="#1D55EB"
                strokeWidth={7}
                strokeLinecap="round"
                clipPath="url(#s34S1WaveClip)"
              />

              {waveProg > 0.01 && (
                <g transform={`translate(${head.x}, ${head.y}) scale(${dotPulse})`}>
                  <circle r={28} fill="rgba(29,85,235,0.20)" />
                  <circle
                    r={18}
                    fill="#1D55EB"
                    stroke="#FFFFFF"
                    strokeWidth={5}
                  />
                </g>
              )}

              <text
                x={460}
                y={214}
                textAnchor="middle"
                fill="#1E40AF"
                fontSize={22}
                fontWeight={900}
                fontFamily="Poppins"
                opacity={msProgress(absMs, 6710, 7600, EXPO_OUT)}
              >
                LIKUIDITAS PASAR MASIH SEPI
              </text>
            </svg>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (9633ms - 13967ms, Dark): LASER SPREAD JAWS (15 -> 68 PTS)
// ============================================================================
export const Scene2SpreadLaserJaws: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 9633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (9633 + 467 = 10100ms)
  const entryP = msProgress(absMs, 10100, 10520, EXPO_OUT);
  const spreadP = msProgress(absMs, 10480, 12500, EXPO_OUT);
  const slAlertP = msProgress(absMs, 11500, 12320, EXPO_OUT);

  const ptsVal = Math.round(15 + (68 - 15) * spreadP);
  const askPrice = (3577.8 + (3580.6 - 3577.8) * spreadP).toFixed(1);
  const bidPrice = (3576.3 - (3576.3 - 3573.8) * spreadP).toFixed(1);
  const fmtPrice = (val: string) => {
    const [whole, dec] = val.split(".");
    return `$${Number(whole).toLocaleString("en-US")}.${dec}`;
  };

  const askOffsetY = (1 - spreadP) * 52 - spreadP * 16;
  const bidOffsetY = -(1 - spreadP) * 52 + spreadP * 16;
  const pulseAlert = 1 + Math.sin(frame / 3.8) * 0.04 * slAlertP;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V4} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 2400, zoom: 1.028, y: 0, curve: "appleFluid" },
            { ms: 4400, zoom: 1.034, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Upper Crimson Blade: ASK */}
            <div
              style={{
                width: "94%",
                height: 118,
                borderRadius: 26,
                background:
                  "linear-gradient(125deg,#FCA5A5 0%,#EF4444 45%,#7F1D1D 100%)",
                boxShadow: `0 24px 52px rgba(239,68,68,${0.25 + 0.24 * spreadP}), inset 0 3px 8px rgba(255,255,255,0.85)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 34px",
                opacity: entryP,
                transform: `translateY(${askOffsetY}px) scale(${0.92 + 0.08 * entryP})`,
              }}
            >
              <span
                style={{ fontSize: 24, fontWeight: 900, color: "#450A0A" }}
              >
                GARIS ASK ATAS
              </span>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {fmtPrice(askPrice)}
              </span>
            </div>

            {/* Glowing Tension Core: 15 -> 68 PTS */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                padding: "18px 0",
                opacity: entryP,
                transform: `scale(${0.92 + 0.08 * entryP})`,
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  letterSpacing: "0.14em",
                }}
              >
                SPREAD MELEBAR DRASTIS
              </div>
              <div
                style={{
                  fontSize: 112,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 0.95,
                  fontVariantNumeric: "tabular-nums",
                  textShadow: `0 0 ${24 + 26 * spreadP}px rgba(239,68,68,${0.45 + 0.3 * slAlertP})`,
                }}
              >
                {ptsVal}{" "}
                <span style={{ fontSize: 44, color: "#FCA5A5" }}>PTS</span>
              </div>
              <div
                style={{
                  background: `rgba(239,68,68,${0.14 + 0.16 * slAlertP})`,
                  border: "1.5px solid #EF4444",
                  color: "#FEE2E2",
                  padding: "8px 24px",
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 800,
                  opacity: 0.35 + 0.65 * slAlertP,
                  transform: `scale(${pulseAlert})`,
                  boxShadow:
                    slAlertP > 0.2
                      ? `0 0 ${24 * slAlertP}px rgba(239,68,68,0.45)`
                      : "none",
                }}
              >
                RAWAN SLIPPAGE &amp; STOP LOSS TERSAPU
              </div>
            </div>

            {/* Lower Cobalt Blade: BID */}
            <div
              style={{
                width: "94%",
                height: 118,
                borderRadius: 26,
                background:
                  "linear-gradient(125deg,#FFFFFF 0%,#93C5FD 45%,#1D4DD8 100%)",
                boxShadow: `0 24px 52px rgba(37,99,235,${0.25 + 0.24 * spreadP}), inset 0 3px 8px rgba(255,255,255,0.95)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 34px",
                opacity: entryP,
                transform: `translateY(${bidOffsetY}px) scale(${0.92 + 0.08 * entryP})`,
              }}
            >
              <span
                style={{ fontSize: 24, fontWeight: 900, color: "#0A1C54" }}
              >
                GARIS BID BAWAH
              </span>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {fmtPrice(bidPrice)}
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 3 (13967ms - 19000ms, Light + Floor): 2.5D GLASS BALANCE SCALE
// ============================================================================
export const Scene3GlassBalanceScale: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 13967 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (13967 + 467 = 14434ms)
  const entryP = msProgress(absMs, 14440, 14980, EXPO_OUT);
  const tiltP = msProgress(absMs, 15220, 18460, EXPO_OUT);
  const volP = msProgress(absMs, 14500, 15600, EXPO_OUT);
  const volPct = Math.round(18 * volP);

  // Beam pivots around (460, 307); tilts from 0 to -13.6 deg toward left heavy sphere
  const angleRad = (-13.6 * tiltP * Math.PI) / 180;
  const halfLen = 319;
  const lx = 460 - Math.cos(angleRad) * halfLen;
  const ly = 307 - Math.sin(angleRad) * halfLen;
  const rx = 460 + Math.cos(angleRad) * halfLen;
  const ry = 307 + Math.sin(angleRad) * halfLen;

  // Position heavy left crimson sphere & light right cobalt bubble cleanly above beam tips
  const leftDropY = ly - 307;
  const rightLiftY = ry - 307;

  const sheenLeft = interpolate(absMs, [16800, 18850], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 2600, zoom: 1.024, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.032, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                position: "relative",
                width: 920,
                height: 530,
                opacity: entryP,
                transform: `scale(${0.92 + 0.08 * entryP})`,
              }}
            >
              {/* Left Heavy Red Sphere: LOT BESAR */}
              <div
                style={{
                  position: "absolute",
                  left: 72,
                  top: 0 + leftDropY,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#B91C1C",
                    background: "rgba(255,255,255,0.88)",
                    padding: "4px 16px",
                    borderRadius: 999,
                  }}
                >
                  ASUMSI MANUAL
                </span>
                <div
                  style={{
                    ...SPHERE_CRIMSON,
                    width: 230,
                    height: 230,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: 42, fontWeight: 900, lineHeight: 1 }}>
                    LOT
                  </span>
                  <span style={{ fontSize: 32, fontWeight: 900 }}>BESAR</span>
                </div>
              </div>

              {/* Right Light Blue Bubble: VOLUME 18% */}
              <div
                style={{
                  position: "absolute",
                  right: 100,
                  top: 94 + rightLiftY,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#1E40AF",
                    background: "rgba(255,255,255,0.88)",
                    padding: "4px 16px",
                    borderRadius: 999,
                  }}
                >
                  LIKUIDITAS LIBUR
                </span>
                <div
                  style={{
                    ...SPHERE_COBALT,
                    width: 136,
                    height: 136,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                    fontSize: 36,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {volPct}%
                </div>
              </div>

              {/* Tilted Glass Beam & Fulcrum cleanly underneath both spheres */}
              <svg
                viewBox="0 0 920 530"
                width={920}
                height={530}
                style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
              >
                <line
                  x1={lx}
                  y1={ly}
                  x2={rx}
                  y2={ry}
                  stroke="#1E40AF"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <polygon
                  points="460,307 400,486 520,486"
                  fill="rgba(255,255,255,0.90)"
                  stroke="#2563EB"
                  strokeWidth={4}
                />
                <circle
                  cx={460}
                  cy={307}
                  r={20}
                  fill="#1D55EB"
                  stroke="#FFFFFF"
                  strokeWidth={5}
                />
              </svg>
            </div>

            <VoSyncedReveal
              triggerMs={16820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 98 }}>
                <SheenSweep leftPct={sheenLeft} />
                <span style={{ fontSize: 25, fontWeight: 900 }}>
                  ORDER KECIL SAJA MEMICU LONJAKAN HARGA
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
// SCENE 4 (19000ms - 26880ms, Danger): OPEN-STAGE 23-CANDLE DOUBLE WHIP
// ============================================================================
const S4_23_CANDLES = [
  // C1-C4: Quiet holiday range (19480..21500ms)
  { cx: 38, wT: 186, wB: 230, bT: 198, bH: 18, up: true, vh: 18 },
  { cx: 72, wT: 192, wB: 234, bT: 202, bH: 16, up: false, vh: 16 },
  { cx: 106, wT: 182, wB: 224, bT: 194, bH: 18, up: true, vh: 18 },
  { cx: 140, wT: 194, wB: 236, bT: 204, bH: 14, up: false, vh: 14 },
  // C5-C6: Flush red marubozus down to $3,522 on "spread mudah melebar" (21600..23560ms)
  { cx: 174, wT: 210, wB: 384, bT: 220, bH: 142, up: false, vh: 62 },
  { cx: 208, wT: 350, wB: 514, bT: 360, bH: 62, up: false, vh: 68 },
  // C7-C9: Explosive Blue Whip straight to $3,592 on "lonjakan harga liar" (24140..25600ms)
  { cx: 242, wT: 248, wB: 438, bT: 260, bH: 160, up: true, vh: 66 },
  { cx: 276, wT: 112, wB: 276, bT: 126, bH: 136, up: true, vh: 60 },
  { cx: 310, wT: 48, wB: 170, bT: 96, bH: 36, up: true, vh: 50 },
  // C10-C13: Violent drop + rebound wave (25600..26350ms)
  { cx: 344, wT: 94, wB: 248, bT: 106, bH: 122, up: false, vh: 54 },
  { cx: 378, wT: 216, wB: 332, bT: 226, bH: 86, up: false, vh: 42 },
  { cx: 412, wT: 280, wB: 336, bT: 294, bH: 24, up: true, vh: 22 },
  { cx: 446, wT: 240, wB: 312, bT: 252, bH: 44, up: true, vh: 32 },
  // C14-C23: Volatile follow-through (26350..26880ms)
  { cx: 480, wT: 244, wB: 296, bT: 256, bH: 18, up: false, vh: 18 },
  { cx: 514, wT: 268, wB: 394, bT: 276, bH: 100, up: false, vh: 52 },
  { cx: 548, wT: 354, wB: 432, bT: 366, bH: 48, up: false, vh: 34 },
  { cx: 582, wT: 316, wB: 412, bT: 328, bH: 70, up: true, vh: 44 },
  { cx: 616, wT: 274, wB: 348, bT: 286, bH: 44, up: true, vh: 32 },
  { cx: 650, wT: 280, wB: 362, bT: 290, bH: 52, up: false, vh: 34 },
  { cx: 684, wT: 332, wB: 428, bT: 342, bH: 68, up: false, vh: 42 },
  { cx: 718, wT: 388, wB: 466, bT: 398, bH: 48, up: false, vh: 30 },
  { cx: 752, wT: 414, wB: 468, bT: 426, bH: 24, up: true, vh: 22 },
  { cx: 786, wT: 418, wB: 474, bT: 428, bH: 28, up: false, vh: 24 },
];

export const Scene4DoubleWhip23Candles: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 19000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (19000 + 467 = 19467ms)
  const entryP = msProgress(absMs, 19480, 19980, EXPO_OUT);

  // Genuine dynamic wave pacing matched 1:1 to VO:
  const wQuiet = msProgress(absMs, 19480, 21500, FLUID_EASE); // C1-C4
  const wFlush = msProgress(absMs, 21600, 23560, EXPO_OUT); // C5-C6 down to $3,522
  const wWhip = msProgress(absMs, 23800, 26100, EXPO_OUT); // C7-C13 explosive whip to $3,592 + violent drop
  const wFollow = msProgress(absMs, 26100, 26880, FLUID_EASE); // C14-C23 volatile follow-through

  const ohlcProg =
    wQuiet * (4 / 23) +
    wFlush * (2 / 23) +
    wWhip * (7 / 23) +
    wFollow * (10 / 23);

  const pulseDot = 1 + Math.sin(frame / 4) * 0.14;
  // Subtle micro-impulse on C6 low sweep (22600ms) & C9 top whip (25120ms)
  const sweepDownImpulse =
    absMs >= 22550 && absMs <= 22950
      ? Math.sin(((absMs - 22550) / 400) * Math.PI * 2) *
        (1 - (absMs - 22550) / 400) *
        2.2
      : 0;
  const whipUpImpulse =
    absMs >= 25100 && absMs <= 25500
      ? -Math.sin(((absMs - 25100) / 400) * Math.PI * 2) *
        (1 - (absMs - 25100) / 400) *
        2.4
      : 0;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DANGER_V4} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.012}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 3800, zoom: 1.026, y: 0, curve: "appleFluid" },
            { ms: 7800, zoom: 1.034, y: -3, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateY(${sweepDownImpulse + whipUpImpulse}px)`,
            }}
          >
            {/* Header Strip */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 6px",
                opacity: entryP,
                transform: `translateY(${(1 - entryP) * 14}px)`,
              }}
            >
              <span
                style={{ fontSize: 22, fontWeight: 900, color: "#FCA5A5" }}
              >
                XAU/USD • WHIPSAW LIKUIDITAS TIPIS
              </span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  background: "#DC2626",
                  padding: "8px 18px",
                  borderRadius: 12,
                  boxShadow: "0 10px 24px rgba(220,38,38,0.42)",
                }}
              >
                NFP 8 JANUARI
              </span>
            </div>

            {/* Open Full-Width 23-Candle Viewport (No suffocating outer card frame!) */}
            <svg
              viewBox="0 0 920 620"
              width="100%"
              style={{ display: "block", opacity: entryP }}
            >
              <g stroke="rgba(252,165,165,0.16)" strokeWidth={1.5}>
                <line x1={16} y1={84} x2={808} y2={84} />
                <line x1={16} y1={196} x2={808} y2={196} />
                <line x1={16} y1={308} x2={808} y2={308} />
                <line x1={16} y1={420} x2={808} y2={420} />
                <line x1={16} y1={510} x2={808} y2={510} />
              </g>

              <g
                fill="#FCA5A5"
                fontSize={19}
                fontWeight={800}
                fontFamily="Poppins"
              >
                <text x={822} y={90}>
                  $3,595
                </text>
                <text x={822} y={202}>
                  $3,575
                </text>
                <text x={822} y={314}>
                  $3,555
                </text>
                <text x={822} y={426}>
                  $3,535
                </text>
                <text x={822} y={516}>
                  $3,520
                </text>
              </g>

              {/* 23 Animated OHLC Candles & Synced Volume Bars */}
              {S4_23_CANDLES.map((c, idx) => {
                const thr = idx / S4_23_CANDLES.length;
                const lp = interpolate(ohlcProg, [thr, thr + 0.055], [0, 1], {
                  easing: EXPO_OUT,
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                if (lp <= 0.01) return null;
                const col = c.up ? "#3B82F6" : "#EF4444";
                const midY = c.bT + c.bH / 2;
                const rx = c.bH <= 16 ? 2 : c.bH >= 44 ? 4 : 3;
                return (
                  <React.Fragment key={idx}>
                    <g
                      strokeWidth={3.2}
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
                        x={c.cx - 12}
                        y={c.bT}
                        width={24}
                        height={c.bH}
                        rx={rx}
                        fill={col}
                      />
                    </g>
                    <rect
                      x={c.cx - 8}
                      y={606 - c.vh * lp}
                      width={16}
                      height={c.vh * lp}
                      rx={2}
                      fill={col}
                      opacity={0.72}
                    />
                  </React.Fragment>
                );
              })}

              {/* Callout 1: Sapuan Bawah $3,522 */}
              {wFlush > 0.5 && (
                <g
                  opacity={interpolate(wFlush, [0.5, 0.95], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                >
                  <rect
                    x={278}
                    y={482}
                    width={286}
                    height={42}
                    rx={12}
                    fill="#DC2626"
                  />
                  <text
                    x={421}
                    y={510}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                    fontFamily="Poppins"
                  >
                    SAPUAN BAWAH $3,522
                  </text>
                  <line
                    x1={220}
                    y1={504}
                    x2={278}
                    y2={504}
                    stroke="#FCA5A5"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <g transform={`translate(208, 514) scale(${pulseDot})`}>
                    <circle r={15} fill="rgba(239,68,68,0.34)" />
                    <circle
                      r={7}
                      fill="#FFFFFF"
                      stroke="#EF4444"
                      strokeWidth={3}
                    />
                  </g>
                </g>
              )}

              {/* Callout 2: Whipsaw Atas $3,592 */}
              {wWhip > 0.35 && (
                <g
                  opacity={interpolate(wWhip, [0.35, 0.8], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                >
                  <rect
                    x={368}
                    y={18}
                    width={276}
                    height={42}
                    rx={12}
                    fill="#2563EB"
                  />
                  <text
                    x={506}
                    y={46}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                    fontFamily="Poppins"
                  >
                    WHIPSAW ATAS $3,592
                  </text>
                  <line
                    x1={322}
                    y1={46}
                    x2={368}
                    y2={46}
                    stroke="#93C5FD"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <g transform={`translate(310, 48) scale(${pulseDot})`}>
                    <circle r={15} fill="rgba(59,130,246,0.34)" />
                    <circle
                      r={7}
                      fill="#FFFFFF"
                      stroke="#3B82F6"
                      strokeWidth={3}
                    />
                  </g>
                </g>
              )}
            </svg>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 5 (26867ms - 30067ms, Dark): 3D CALENDAR MONOLITH (08 JAN • NFP AS)
// ============================================================================
export const Scene5CalendarMonolithNfp: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (26867 + 467 = 27334ms)
  const entryP = msProgress(absMs, 27340, 27840, EXPO_OUT);
  const dayP = msProgress(absMs, 27400, 28600, EXPO_OUT);
  const dayNum = Math.max(1, Math.min(8, Math.round(1 + 7 * dayP)));
  const dayLabel = `0${dayNum}`;

  const driftA = Math.sin(frame / 16) * 8;
  const driftB = Math.cos(frame / 19) * 10;

  const sheenLeft = interpolate(absMs, [28200, 29850], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V4} />
        <div style={{ ...COBALT_HALO, top: 120, height: 840 }} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 1800, zoom: 1.024, y: 0, curve: "appleFluid" },
            { ms: 3400, zoom: 1.032, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 34 }}>
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 480,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {/* Background Depth Spheres */}
              <div
                style={{
                  ...SPHERE_COBALT,
                  position: "absolute",
                  left: 70,
                  top: 40 + driftA,
                  width: 96,
                  height: 96,
                  filter: "blur(6px)",
                  opacity: 0.55 * entryP,
                }}
              />
              <div
                style={{
                  ...SPHERE_COBALT,
                  position: "absolute",
                  right: 80,
                  bottom: 30 + driftB,
                  width: 124,
                  height: 124,
                  filter: "blur(8px)",
                  opacity: 0.55 * entryP,
                }}
              />

              {/* Sculptural 3D Calendar Monolith */}
              <div
                style={{
                  ...GLASS_3D_DARK,
                  width: 460,
                  height: 420,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  position: "relative",
                  zIndex: 4,
                  opacity: entryP,
                  transform: `translateY(${(1 - entryP) * 28}px) scale(${0.90 + 0.10 * entryP})`,
                }}
              >
                <div
                  style={{
                    background: "linear-gradient(135deg,#3B82F6,#1D4ED8)",
                    padding: 22,
                    textAlign: "center",
                    fontSize: 26,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.14em",
                  }}
                >
                  JANUARI 2027
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      fontSize: 158,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 0.9,
                      fontVariantNumeric: "tabular-nums",
                      textShadow: "0 16px 38px rgba(59,130,246,0.55)",
                    }}
                  >
                    {dayLabel}
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.08em",
                    }}
                  >
                    NFP AMERIKA • 20:30 WIB
                  </div>
                </div>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={28160}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 110 }}>
                <SheenSweep leftPct={sheenLeft} />
                <span style={{ fontSize: 28, fontWeight: 900 }}>
                  LIKUIDITAS PENUH • SIAGA VOLATILITAS BESAR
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
// SCENE 6 (30067ms - 34800ms, Light + Floor): FRONTAL SENTIMENT PULSE (24/7)
// ============================================================================
const S6_SENTIMENT_PTS: [number, number][] = [
  [20, 140],
  [90, 126],
  [160, 120],
  [215, 134],
  [260, 144],
  [330, 122],
  [400, 95],
  [470, 68],
  [540, 56],
  [605, 76],
  [660, 94],
  [735, 68],
  [810, 42],
];

export const Scene6FrontalSentimentPulse: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 30067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (30067 + 467 = 30534ms)
  const entryP = msProgress(absMs, 30540, 31060, EXPO_OUT);
  const ringExpand = msProgress(absMs, 30540, 31450, EXPO_OUT);
  const sweepProg = msProgress(absMs, 30540, 34600, FLUID_EASE);
  const sweepDeg = sweepProg * 360;

  // Smooth S-curve draw from 0 synced to "disiplin menjaga akun"
  const waveP = msProgress(absMs, 31280, 33680, EXPO_OUT);
  const head = interpolatePolyline(S6_SENTIMENT_PTS, waveP);
  const dotPulse = 1 + Math.sin(frame / 4.5) * 0.14 * waveP;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 2400, zoom: 1.022, y: 0, curve: "appleFluid" },
            { ms: 4600, zoom: 1.032, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Clean Frontal 3D Light Glass Panel */}
            <div
              style={{
                ...GLASS_3D_LIGHT,
                padding: 34,
                display: "flex",
                flexDirection: "column",
                gap: 24,
                opacity: entryP,
                transform: `scale(${0.92 + 0.08 * entryP})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                <svg viewBox="0 0 220 220" width={200} style={{ flexShrink: 0 }}>
                  <circle
                    cx={110}
                    cy={110}
                    r={96 * ringExpand}
                    fill="rgba(29,85,235,0.12)"
                    stroke="#2563EB"
                    strokeWidth={4}
                  />
                  <g transform={`rotate(${sweepDeg} 110 110)`}>
                    <path
                      d="M 110 14 A 96 96 0 0 1 202 138"
                      fill="none"
                      stroke="#1D55EB"
                      strokeWidth={12}
                      strokeLinecap="round"
                      opacity={ringExpand}
                    />
                  </g>
                  <circle
                    cx={110}
                    cy={110}
                    r={48 * (0.2 + 0.8 * ringExpand)}
                    fill="#1D55EB"
                    stroke="#FFFFFF"
                    strokeWidth={4}
                  />
                  <text
                    x={110}
                    y={120}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={30}
                    fontWeight={900}
                    fontFamily="Poppins"
                    opacity={ringExpand}
                  >
                    24/7
                  </text>
                </svg>

                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#1E40AF",
                      letterSpacing: "0.1em",
                    }}
                  >
                    EA SCALVEX AI
                  </div>
                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: 900,
                      color: "#0B1A42",
                      lineHeight: 1.15,
                    }}
                  >
                    Analisa Chart &amp; Sentimen Pasar
                  </div>
                </div>
              </div>

              {/* Smooth S-Curve Sentiment Wave */}
              <svg
                viewBox="0 0 840 190"
                width="100%"
                style={{ display: "block" }}
              >
                <defs>
                  <clipPath id="s34S6WaveClip">
                    <rect x={0} y={0} width={head.x + 2} height={190} />
                  </clipPath>
                </defs>
                <path
                  d="M 20 140 C 160 110, 260 160, 400 95 C 540 35, 660 115, 810 42"
                  fill="none"
                  stroke="#1D55EB"
                  strokeWidth={7}
                  strokeLinecap="round"
                  clipPath="url(#s34S6WaveClip)"
                />
                {waveP > 0.01 && (
                  <g
                    transform={`translate(${head.x}, ${head.y}) scale(${dotPulse})`}
                  >
                    <circle r={22} fill="rgba(29,85,235,0.22)" />
                    <circle
                      r={14}
                      fill="#1D55EB"
                      stroke="#FFFFFF"
                      strokeWidth={4}
                    />
                  </g>
                )}
              </svg>
            </div>

            {/* Side-by-Side Frontal Cards */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
              }}
            >
              <VoSyncedReveal
                triggerMs={31580}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div style={{ ...GLASS_3D_LIGHT, padding: 26, textAlign: "center" }}>
                  <div
                    style={{ fontSize: 28, fontWeight: 900, color: "#0B1A42" }}
                  >
                    ADAPTIF 2 ARAH
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#1D55EB",
                      marginTop: 4,
                    }}
                  >
                    Naik &amp; Turun
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={33180}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div style={{ ...GLASS_3D_LIGHT, padding: 26, textAlign: "center" }}>
                  <div
                    style={{ fontSize: 28, fontWeight: 900, color: "#0B1A42" }}
                  >
                    ZERO EMOSI
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#1D55EB",
                      marginTop: 4,
                    }}
                  >
                    Disiplin Penuh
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
// SCENE 7 (34800ms - 50820ms, Dark): SCALVEXORB + 3D MAGNIFYING LENS (1.mp4 00:12)
// ONLY scene featuring ScalvexOrb!
// ============================================================================
export const Scene7OrbLensExecution: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 34800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (34800 + 467 = 35267ms)
  const orbP = msProgress(absMs, 35270, 35980, EXPO_OUT);
  const lensP = msProgress(absMs, 35600, 36600, EXPO_OUT);

  const p247 = msProgress(absMs, 38960, 39600, EXPO_OUT);
  const pAdapt = msProgress(absMs, 41000, 41800, EXPO_OUT);

  const actions = [
    { code: "BUY", ms: 42920 },
    { code: "SELL", ms: 43720 },
    { code: "SL", ms: 44240 },
    { code: "TP", ms: 45000 },
  ];

  // 3.0s counter starts strictly from 0 at "dalam 3 detik" (45640..46720ms)
  const execP = msProgress(absMs, 45640, 46720, EXPO_OUT);
  const execSecs = (3.0 * execP).toFixed(1);
  const pAntiMc = msProgress(absMs, 47340, 48000, EXPO_OUT);

  const lensBreath = 1 + Math.sin(frame / 18) * 0.015 * lensP;
  const sheenLeft = interpolate(absMs, [48200, 50550], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V4} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 7600, zoom: 1.022, y: 0, curve: "appleFluid" },
            { ms: 15600, zoom: 1.033, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* Orb + Giant Sculpted 3D Magnifying Lens (Ref 1.mp4 00:12 — ONLY Orb scene!) */}
            <div
              style={{
                position: "relative",
                width: 820,
                height: 640,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  marginTop: -240,
                  opacity: orbP,
                  transform: `scale(${0.86 + 0.14 * orbP})`,
                }}
              >
                <ScalvexOrb
                  size={340}
                  expression="confident"
                  withTie={true}
                  withCard={false}
                  lookOffsetY={3}
                />
              </div>

              {/* Handle extending cleanly below-right */}
              <div
                style={{
                  position: "absolute",
                  right: 218,
                  bottom: 22,
                  width: 34,
                  height: 152,
                  borderRadius: 17,
                  background: "linear-gradient(180deg,#1E40AF,#0B2878)",
                  border: "2px solid #93C5FD",
                  transform: `rotate(-32deg) scale(${0.82 + 0.18 * lensP})`,
                  opacity: lensP,
                  zIndex: 7,
                }}
              />

              {/* Giant Sculpted 3D Magnifying Lens */}
              <div
                style={{
                  position: "absolute",
                  bottom: 62,
                  width: 390,
                  height: 390,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.96) 0%, rgba(191,219,254,0.90) 44%, rgba(37,99,235,0.86) 100%)",
                  border: "14px solid #1E40AF",
                  boxShadow:
                    "0 28px 64px rgba(0,0,0,0.65), 0 0 46px rgba(59,130,246,0.52), inset 0 6px 16px rgba(255,255,255,0.96)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  zIndex: 8,
                  opacity: lensP,
                  transform: `scale(${(0.72 + 0.28 * lensP) * lensBreath})`,
                }}
              >
                {/* Top Badges inside Lens: 24/7 + ADAPTIF 2 ARAH */}
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span
                    style={{
                      background:
                        p247 > 0.4
                          ? "#1D4ED8"
                          : "rgba(30, 64, 175, 0.25)",
                      color: "#FFFFFF",
                      padding: "4px 12px",
                      borderRadius: 999,
                      fontSize: 16,
                      fontWeight: 900,
                      opacity: 0.35 + 0.65 * p247,
                      transform: `scale(${0.88 + 0.12 * p247})`,
                    }}
                  >
                    24/7
                  </span>
                  <span
                    style={{
                      background:
                        pAdapt > 0.4
                          ? "#0B1A42"
                          : "rgba(11, 26, 66, 0.22)",
                      color: "#FFFFFF",
                      padding: "4px 12px",
                      borderRadius: 999,
                      fontSize: 15,
                      fontWeight: 800,
                      opacity: 0.35 + 0.65 * pAdapt,
                      transform: `scale(${0.88 + 0.12 * pAdapt})`,
                    }}
                  >
                    ADAPTIF 2 ARAH
                  </span>
                </div>

                {/* 3.0s Counter */}
                <div
                  style={{
                    fontSize: 74,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {execSecs}s
                </div>

                {/* BUY • SELL • SL • TP Synced Pills */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 22,
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                  }}
                >
                  {actions.map((act, idx) => {
                    const ap = msProgress(absMs, act.ms, act.ms + 340, EXPO_OUT);
                    return (
                      <React.Fragment key={act.code}>
                        <span
                          style={{
                            color: ap > 0.4 ? "#FFFFFF" : "#1E40AF",
                            background:
                              ap > 0.4 ? "#1D4ED8" : "rgba(255,255,255,0.45)",
                            padding: "3px 9px",
                            borderRadius: 8,
                            transform: `scale(${0.92 + 0.12 * ap})`,
                            opacity: 0.45 + 0.55 * ap,
                          }}
                        >
                          {act.code}
                        </span>
                        {idx < actions.length - 1 && (
                          <span style={{ color: "#1E40AF" }}>•</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Anti-MC Shield Lock Badge */}
                <div
                  style={{
                    background:
                      pAntiMc > 0.4 ? "#1D4ED8" : "rgba(11, 26, 66, 0.25)",
                    color: "#FFFFFF",
                    padding: "4px 16px",
                    borderRadius: 999,
                    fontSize: 16,
                    fontWeight: 900,
                    letterSpacing: "0.08em",
                    opacity: 0.25 + 0.75 * pAntiMc,
                    transform: `scale(${0.86 + 0.14 * pAntiMc})`,
                  }}
                >
                  ANTI-MC AKTIF
                </div>
              </div>
            </div>

            {/* Pure Metallic Shimmer Pill */}
            <VoSyncedReveal
              triggerMs={48140}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", zIndex: 9 }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 106 }}>
                <SheenSweep leftPct={sheenLeft} opacity={0.5} />
                <span style={{ fontSize: 27, fontWeight: 900 }}>
                  Sistem Anti-MC • Rp 0 Member &amp; Bagi Hasil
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
// SCENE 8 (50833ms - 54933ms, Light + Floor): EDITORIAL TYPOGRAPHIC SPLIT CTA
// ============================================================================
export const Scene8EditorialSplitCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 50833 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts strictly from 0 AFTER 14-frame transition (50833 + 467 = 51300ms)
  const splitP = msProgress(absMs, 51300, 52050, EXPO_OUT);
  const sphereP = msProgress(absMs, 51400, 52250, EXPO_OUT);
  const sphereFloat = Math.sin(frame / 14) * 5 * sphereP;

  const sheenLeft = interpolate(absMs, [52400, 54600], [-30, 125], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.01}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 2400, zoom: 1.028, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 34 }}>
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div
                style={{
                  flex: 1,
                  opacity: splitP,
                  transform: `translateX(${(1 - splitP) * -28}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#1D55EB",
                    letterSpacing: "0.12em",
                  }}
                >
                  AI TRADING GOLD
                </div>
                <div
                  style={{
                    fontSize: 96,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 0.95,
                    letterSpacing: "-0.03em",
                  }}
                >
                  EA
                  <br />
                  SCALVEX
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#1E40AF",
                    marginTop: 14,
                  }}
                >
                  Robot Trading Canggih Anti-MC
                </div>
              </div>

              <div
                style={{
                  ...SPHERE_COBALT,
                  width: 270,
                  height: 270,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  color: "#FFFFFF",
                  flexShrink: 0,
                  padding: 20,
                  opacity: sphereP,
                  transform: `translateY(${sphereFloat}px) scale(${0.78 + 0.22 * sphereP})`,
                }}
              >
                <span
                  style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.05 }}
                >
                  RP 0
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    lineHeight: 1.25,
                    marginTop: 6,
                  }}
                >
                  MEMBER &amp;
                  <br />
                  BAGI HASIL
                </span>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={52220}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  height: 118,
                  borderRadius: 28,
                  position: "relative",
                  overflow: "hidden",
                  background: "linear-gradient(112deg,#2563EB 0%,#1E40AF 100%)",
                  border: "2px solid rgba(255,255,255,0.90)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 24px 52px rgba(30,64,175,0.34)",
                }}
              >
                <SheenSweep leftPct={sheenLeft} opacity={0.28} />
                <span
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.06em",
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
