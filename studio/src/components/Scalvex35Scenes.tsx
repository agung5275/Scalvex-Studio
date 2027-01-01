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

function cubicBezierPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number
): { x: number; y: number } {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    y: uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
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

const SHIMMER_PILL_DANGER: React.CSSProperties = {
  width: "100%",
  borderRadius: 28,
  background:
    "linear-gradient(112deg, #FFF5F5 0%, #FECACA 38%, #F87171 78%, #B91C1C 100%)",
  border: "2px solid rgba(254,226,226,0.94)",
  boxShadow:
    "0 22px 48px rgba(127,29,29,0.50), inset 0 3px 6px rgba(255,255,255,0.96)",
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
// SCENE 1 (0ms - 11000ms, Dark): OPEN PRICE CORRIDOR ($3,510 – $3,600)
// ============================================================================
const S1_WAVE_PTS: [number, number][] = [
  [28, 180],
  [122, 52],
  [220, 218],
  [318, 308],
  [414, 142],
  [512, 46],
  [610, 248],
  [708, 312],
  [806, 132],
  [890, 108],
];

export const Scene1PriceCorridor: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Dynamic wave progression from 0 to 1 with slowdowns at peak ($3,600) & trough ($3,510)
  const w1 = msProgress(absMs, 280, 2800, FLUID_EASE); // initial sweep -> peak1 -> down
  const w2 = msProgress(absMs, 2800, 4620, EXPO_OUT); // trough1 ($3,510) highlight hold
  const w3 = msProgress(absMs, 4620, 6560, EXPO_OUT); // surge to peak2 ($3,600)
  const w4 = msProgress(absMs, 6560, 8460, FLUID_EASE); // drop to trough2 (708,312)
  const w5 = msProgress(absMs, 8460, 10450, EXPO_OUT); // rebound after -17% mention

  const waveProg =
    w1 * (2.5 / 9) +
    w2 * (1.2 / 9) +
    w3 * (1.3 / 9) +
    w4 * (2.0 / 9) +
    w5 * (2.0 / 9);

  const head = interpolatePolyline(S1_WAVE_PTS, waveProg);
  const fullPathD = S1_WAVE_PTS.map(
    (p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`
  ).join(" ");

  const floorHit = msProgress(absMs, 4620, 5600, EXPO_OUT);
  const ceilingHit = msProgress(absMs, 6560, 7400, EXPO_OUT);
  const dropBadge = msProgress(absMs, 8460, 9600, EXPO_OUT);
  const dropPct = Math.round(17 * msProgress(absMs, 8460, 10320, EXPO_OUT));

  const floorPulse = 1 + Math.sin(frame / 4.2) * 0.12 * floorHit;
  const ceilingPulse = 1 + Math.sin(frame / 4.2) * 0.12 * ceilingHit;

  const sheenFloor = interpolate(absMs, [4620, 6200], [-30, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheenCeiling = interpolate(absMs, [6560, 8100], [-30, 130], {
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
        <div style={BG_DARK_V4} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.012}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 4, curve: "expoOut" },
            { ms: 4620, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8460, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            {/* Top Corridor Header + PASCA -17% (2026) Badge */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#93C5FD",
                  letterSpacing: "0.06em",
                }}
              >
                XAU/USD • JANUARI 2027
              </span>
              <div
                style={{
                  background: "linear-gradient(135deg, #EF4444, #B91C1C)",
                  color: "#FFFFFF",
                  padding: "9px 22px",
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 900,
                  border: "1.5px solid rgba(254,202,202,0.7)",
                  boxShadow: `0 0 ${12 + 24 * dropBadge}px rgba(239,68,68,0.58)`,
                  opacity: 0.25 + 0.75 * dropBadge,
                  transform: `scale(${0.86 + 0.14 * dropBadge})`,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                PASCA -{dropPct}% (2026)
              </div>
            </div>

            {/* Glowing Corridor Ceiling ($3,600) */}
            <div
              style={{
                width: "100%",
                height: 70,
                borderRadius: 20,
                background: "linear-gradient(90deg,#EF4444,#B91C1C)",
                border: "1.5px solid rgba(254,202,202,0.78)",
                boxShadow: `0 0 ${24 + 28 * ceilingHit}px rgba(239,68,68,${0.42 + 0.34 * ceilingHit})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 30px",
                position: "relative",
                overflow: "hidden",
                transform: `scale(${1 + 0.025 * ceilingHit})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: `${sheenCeiling}%`,
                  width: "28%",
                  height: "100%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.34), transparent)",
                  transform: "skewX(-20deg)",
                  pointerEvents: "none",
                }}
              />
              <span
                style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}
              >
                BATAS ATAS
              </span>
              <span
                style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}
              >
                $3,600
              </span>
            </div>

            {/* Open Bouncing Pulse Wave */}
            <svg
              viewBox="0 0 920 350"
              width="100%"
              style={{ display: "block", overflow: "visible" }}
            >
              <defs>
                <linearGradient id="s35WaveStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#FCA5A5" />
                </linearGradient>
                <clipPath id="s35WaveClip">
                  <rect x={0} y={-20} width={head.x + 2} height={390} />
                </clipPath>
              </defs>

              {/* Subtle Corridor Mid Reference */}
              <line
                x1={24}
                y1={180}
                x2={896}
                y2={180}
                stroke="rgba(147,197,253,0.18)"
                strokeWidth={2}
                strokeDasharray="10 8"
              />

              <g clipPath="url(#s35WaveClip)">
                <path
                  d={fullPathD}
                  fill="none"
                  stroke="rgba(96,165,250,0.28)"
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={fullPathD}
                  fill="none"
                  stroke="url(#s35WaveStroke)"
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>

              {/* Ceiling Peak Impact Dot (512, 46) */}
              {ceilingHit > 0.05 && (
                <g transform={`translate(512, 46) scale(${ceilingPulse})`}>
                  <circle r={24 * ceilingHit} fill="rgba(239,68,68,0.34)" />
                  <circle
                    r={14 * ceilingHit}
                    fill="#EF4444"
                    stroke="#FFFFFF"
                    strokeWidth={4}
                  />
                </g>
              )}

              {/* Floor Trough Impact Dot (708, 312) */}
              {floorHit > 0.05 && (
                <g transform={`translate(318, 308) scale(${floorPulse})`}>
                  <circle r={22 * floorHit} fill="rgba(96,165,250,0.34)" />
                  <circle
                    r={12 * floorHit}
                    fill="#60A5FA"
                    stroke="#FFFFFF"
                    strokeWidth={3.5}
                  />
                </g>
              )}
              {w4 > 0.82 && (
                <g transform={`translate(708, 312) scale(${floorPulse})`}>
                  <circle r={24} fill="rgba(96,165,250,0.36)" />
                  <circle
                    r={14}
                    fill="#60A5FA"
                    stroke="#FFFFFF"
                    strokeWidth={4}
                  />
                </g>
              )}

              {/* Live Leading Tracer Orb */}
              <g transform={`translate(${head.x}, ${head.y})`}>
                <circle r={18} fill="rgba(255,255,255,0.28)" />
                <circle
                  r={8}
                  fill="#FFFFFF"
                  stroke="#3B82F6"
                  strokeWidth={3}
                />
              </g>
            </svg>

            {/* Glowing Corridor Floor ($3,510) */}
            <div
              style={{
                width: "100%",
                height: 70,
                borderRadius: 20,
                background: "linear-gradient(90deg,#3B82F6,#1D4ED8)",
                border: "1.5px solid rgba(191,219,254,0.82)",
                boxShadow: `0 0 ${24 + 28 * floorHit}px rgba(59,130,246,${0.44 + 0.34 * floorHit})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 30px",
                position: "relative",
                overflow: "hidden",
                transform: `scale(${1 + 0.025 * floorHit})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: `${sheenFloor}%`,
                  width: "28%",
                  height: "100%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.36), transparent)",
                  transform: "skewX(-20deg)",
                  pointerEvents: "none",
                }}
              />
              <span
                style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}
              >
                TAHANAN BAWAH
              </span>
              <span
                style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}
              >
                $3,510
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (11000ms - 21733ms, Light + Floor): TWO-WAY TUG-OF-WAR CLASH
// ============================================================================
export const Scene2TugOfWarClash: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 11000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Starts cleanly from 0 AFTER 14-frame transition completes (11467ms)
  const arenaIn = msProgress(absMs, 11480, 12600, EXPO_OUT);
  const clashCore = msProgress(absMs, 14980, 15900, EXPO_OUT);
  const buySurge = msProgress(absMs, 16700, 18000, EXPO_OUT);
  const sellSurge = msProgress(absMs, 18920, 20400, EXPO_OUT);

  const dashOffset = -(Math.max(0, absMs - 11480) / 18) % 24;
  const buyPullX = Math.sin(buySurge * Math.PI) * 26;
  const sellPullX = -Math.sin(sellSurge * Math.PI) * 26;
  const shockScale = 1 + clashCore * 0.72;
  const shockOpacity = Math.max(0, (1 - clashCore) * 0.78);

  const sheenPill = interpolate(absMs, [15200, 20500], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.012}
          keyframes={[
            { ms: 0, zoom: 1.0, y: 4, curve: "expoOut" },
            { ms: 4200, zoom: 1.03, y: 0, curve: "expoOut" },
            { ms: 9600, zoom: 1.014, y: -3, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 28 }}>
            <div
              style={{
                position: "relative",
                width: 920,
                height: 460,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {/* Tension Line */}
              <svg
                viewBox="0 0 920 460"
                width={920}
                height={460}
                style={{ position: "absolute", inset: 0 }}
              >
                <line
                  x1={210}
                  y1={230}
                  x2={710}
                  y2={230}
                  stroke="rgba(11,26,66,0.24)"
                  strokeWidth={10}
                  strokeDasharray="14 10"
                  strokeDashoffset={dashOffset}
                  opacity={arenaIn}
                />
                {clashCore > 0.02 && (
                  <circle
                    cx={460}
                    cy={230}
                    r={90 * shockScale}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={5}
                    opacity={shockOpacity}
                  />
                )}
              </svg>

              {/* Left 3D Sphere: BUY */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  zIndex: 4,
                  opacity: arenaIn,
                  transform: `translateX(${(1 - arenaIn) * -70 + buyPullX}px) scale(${0.7 + 0.3 * arenaIn + 0.06 * Math.sin(buySurge * Math.PI)})`,
                }}
              >
                <div
                  style={{
                    width: 230,
                    height: 230,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #93C5FD 28%, #2563EB 66%, #0B2878 100%)",
                    boxShadow: `0 24px 54px rgba(15,58,194,${0.36 + 0.25 * buySurge}), inset -8px -12px 24px rgba(5,18,64,0.42), inset 6px 8px 18px rgba(255,255,255,0.92)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: 40, fontWeight: 900 }}>BUY</span>
                  <span style={{ fontSize: 20, fontWeight: 800 }}>
                    MENTOK $3,600
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#1E40AF",
                  }}
                >
                  KEJAR PANTULAN
                </span>
              </div>

              {/* Central Diamond Collision Core (2x TERJEBAK) */}
              <div
                style={{
                  width: 140,
                  height: 140,
                  borderRadius: 26,
                  transform: `rotate(45deg) scale(${0.2 + 0.8 * clashCore})`,
                  opacity: clashCore,
                  background: "linear-gradient(135deg,#EF4444,#991B1B)",
                  border: "4px solid #FFFFFF",
                  boxShadow:
                    "0 20px 44px rgba(185,28,28,0.48), 0 0 36px rgba(239,68,68,0.36)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 5,
                }}
              >
                <span
                  style={{
                    transform: "rotate(-45deg)",
                    fontSize: 36,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  2×
                </span>
              </div>

              {/* Right 3D Sphere: SELL */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  zIndex: 4,
                  opacity: arenaIn,
                  transform: `translateX(${(1 - arenaIn) * 70 + sellPullX}px) scale(${0.7 + 0.3 * arenaIn + 0.06 * Math.sin(sellSurge * Math.PI)})`,
                }}
              >
                <div
                  style={{
                    width: 230,
                    height: 230,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 32% 28%, #FFF5F5 0%, #FCA5A5 26%, #EF4444 65%, #7F1D1D 100%)",
                    boxShadow: `0 24px 54px rgba(185,28,28,${0.40 + 0.28 * sellSurge}), inset -8px -12px 24px rgba(69,10,10,0.52), inset 6px 8px 18px rgba(255,255,255,0.92)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#FFFFFF",
                  }}
                >
                  <span style={{ fontSize: 40, fontWeight: 900 }}>SELL</span>
                  <span style={{ fontSize: 20, fontWeight: 800 }}>
                    TERPANTUL $3,510
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#B91C1C",
                  }}
                >
                  NEKAT JUAL
                </span>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={14980}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div style={{ ...SHIMMER_PILL_DANGER, height: 102 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheenPill}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 25, fontWeight: 900 }}>
                  TRADER 1 ARAH RAWAN TERJEBAK DUA KALI LIPAT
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
// SCENE 3 (21733ms - 30100ms, Dark): 3D ORBITAL MACRO RINGS
// ============================================================================
export const Scene3OrbitalMacroRings: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21733 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Circular gauge arcs & numeric counters start cleanly from 0 AFTER 14-frame transition (22200ms)
  const pDxy = msProgress(absMs, 22260, 24860, EXPO_OUT);
  const pYield = msProgress(absMs, 25200, 28260, EXPO_OUT);
  const pFed = msProgress(absMs, 28760, 29760, EXPO_OUT);

  const r1 = 154;
  const c1 = 2 * Math.PI * r1;
  const r3 = 144;
  const c3 = 2 * Math.PI * r3;

  const dxyTargetRatio = 0.78;
  const yieldTargetRatio = 0.76;
  const fedTargetRatio = 0.74;

  const dxyVal = (107.4 * pDxy).toFixed(1);
  const yieldVal = (5.21 * pYield).toFixed(2);
  const fedVal = (4.25 * pFed).toFixed(2);

  // Leading orbital tip angles (starting at -90deg top)
  const a1 = (-Math.PI / 2) + 2 * Math.PI * dxyTargetRatio * pDxy;
  const a2 = (-Math.PI / 2) + 2 * Math.PI * yieldTargetRatio * pYield;
  const a3 = (-Math.PI / 2) + 2 * Math.PI * fedTargetRatio * pFed;

  const sheenLeft = interpolate(absMs, [28260, 30000], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="up"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V4} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 5, curve: "expoOut" },
            { ms: 3800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            <svg
              viewBox="0 0 920 620"
              width="100%"
              style={{
                display: "block",
                filter: "drop-shadow(0 0 36px rgba(37,99,235,0.42))",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              {/* Top Left Ring: DXY 107.4 */}
              <circle
                cx={250}
                cy={200}
                r={r1}
                fill="rgba(25,74,194,0.34)"
                stroke="rgba(147,197,253,0.26)"
                strokeWidth={20}
              />
              <circle
                cx={250}
                cy={200}
                r={r1}
                fill="none"
                stroke="#60A5FA"
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={c1}
                strokeDashoffset={c1 * (1 - dxyTargetRatio * pDxy)}
                transform="rotate(-90 250 200)"
                opacity={pDxy > 0.01 ? 1 : 0}
              />
              {pDxy > 0.02 && (
                <circle
                  cx={250 + r1 * Math.cos(a1)}
                  cy={200 + r1 * Math.sin(a1)}
                  r={10}
                  fill="#FFFFFF"
                />
              )}
              <text
                x={250}
                y={180}
                textAnchor="middle"
                fill="#93C5FD"
                fontSize={22}
                fontWeight={800}
                fontFamily="Poppins"
              >
                INDEKS DXY
              </text>
              <text
                x={250}
                y={242}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={58}
                fontWeight={900}
                fontFamily="Poppins"
              >
                {dxyVal}
              </text>

              {/* Top Right Ring: OBLIGASI 10Y 5.21% */}
              <circle
                cx={670}
                cy={200}
                r={r1}
                fill="rgba(25,74,194,0.34)"
                stroke="rgba(147,197,253,0.26)"
                strokeWidth={20}
              />
              <circle
                cx={670}
                cy={200}
                r={r1}
                fill="none"
                stroke="#93C5FD"
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={c1}
                strokeDashoffset={c1 * (1 - yieldTargetRatio * pYield)}
                transform="rotate(-90 670 200)"
                opacity={pYield > 0.01 ? 1 : 0}
              />
              {pYield > 0.02 && (
                <circle
                  cx={670 + r1 * Math.cos(a2)}
                  cy={200 + r1 * Math.sin(a2)}
                  r={10}
                  fill="#FFFFFF"
                />
              )}
              <text
                x={670}
                y={180}
                textAnchor="middle"
                fill="#93C5FD"
                fontSize={22}
                fontWeight={800}
                fontFamily="Poppins"
              >
                OBLIGASI 10Y
              </text>
              <text
                x={670}
                y={242}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={58}
                fontWeight={900}
                fontFamily="Poppins"
              >
                {yieldVal}%
              </text>

              {/* Bottom Center Ring: BUNGA THE FED 4.25% */}
              <circle
                cx={460}
                cy={456}
                r={r3}
                fill="rgba(94,18,28,0.46)"
                stroke="rgba(248,113,113,0.26)"
                strokeWidth={20}
              />
              <circle
                cx={460}
                cy={456}
                r={r3}
                fill="none"
                stroke="#EF4444"
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={c3}
                strokeDashoffset={c3 * (1 - fedTargetRatio * pFed)}
                transform="rotate(-90 460 456)"
                opacity={pFed > 0.01 ? 1 : 0}
              />
              {pFed > 0.02 && (
                <circle
                  cx={460 + r3 * Math.cos(a3)}
                  cy={456 + r3 * Math.sin(a3)}
                  r={10}
                  fill="#FFFFFF"
                />
              )}
              <text
                x={460}
                y={436}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={22}
                fontWeight={800}
                fontFamily="Poppins"
              >
                BUNGA THE FED
              </text>
              <text
                x={460}
                y={498}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={56}
                fontWeight={900}
                fontFamily="Poppins"
              >
                {fedVal}%
              </text>
            </svg>

            <VoSyncedReveal
              triggerMs={28260}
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
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.48), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 25, fontWeight: 900 }}>
                  SINYAL KETAT THE FED MENAHAN RELI EMAS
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
// SCENE 4 (30100ms - 33467ms, Light + Floor): CHROME-COBALT RESERVE SHIELD
// ============================================================================
export const Scene4ReserveShield: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 30100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Shield build & $3,510 counter start cleanly from 0 AFTER 14-frame transition (30567ms)
  const pShield = msProgress(absMs, 30580, 31800, EXPO_OUT);
  const shieldVal = Math.round(3510 * pShield).toLocaleString("en-US");
  const pulseAura = 1 + Math.sin(frame / 5) * 0.05 * pShield;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 1800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 3200, zoom: 1.03, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 26 }}>
            {/* Giant Sculpted Chrome-Cobalt Shield */}
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.75 + 0.25 * pShield})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 440,
                  height: 440,
                  borderRadius: "50%",
                  border: "3px solid rgba(59,130,246,0.34)",
                  transform: `scale(${pulseAura})`,
                  opacity: pShield,
                  pointerEvents: "none",
                }}
              />
              <svg
                viewBox="0 0 420 420"
                width={410}
                style={{
                  display: "block",
                  filter: "drop-shadow(0 28px 54px rgba(29,85,235,0.38))",
                }}
              >
                <defs>
                  <linearGradient
                    id="chromeShield35"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#93C5FD" />
                    <stop offset="38%" stopColor="#2563EB" />
                    <stop offset="76%" stopColor="#1E40AF" />
                    <stop offset="100%" stopColor="#0B2878" />
                  </linearGradient>
                </defs>
                <path
                  d="M 210 22 L 376 86 L 376 218 C 376 318, 298 386, 210 408 C 122 386, 44 318, 44 218 L 44 86 Z"
                  fill="url(#chromeShield35)"
                  stroke="#FFFFFF"
                  strokeWidth={8}
                />
                <text
                  x={210}
                  y={182}
                  textAnchor="middle"
                  fill="#DBEAFE"
                  fontSize={22}
                  fontWeight={900}
                  fontFamily="Poppins"
                >
                  PENAHAN BAWAH
                </text>
                <text
                  x={210}
                  y={256}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={74}
                  fontWeight={900}
                  fontFamily="Poppins"
                >
                  ${shieldVal}
                </text>
              </svg>
            </div>

            {/* Two Grounded 3D Glass Reserve Cards */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
              }}
            >
              <VoSyncedReveal
                triggerMs={31360}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_3D_LIGHT,
                    padding: "26px 20px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#0B1A42",
                    }}
                  >
                    BANK SENTRAL
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#1D55EB",
                      marginTop: 4,
                    }}
                  >
                    Beli Cadangan Emas
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={32460}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_3D_LIGHT,
                    padding: "26px 20px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#0B1A42",
                    }}
                  >
                    FISIK ASIA
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#1D55EB",
                      marginTop: 4,
                    }}
                  >
                    Area $3,509–$3,514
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
// SCENE 5 (33467ms - 38933ms, Danger): OPEN-STAGE 23-CANDLE PING-PONG
// ============================================================================
const S5_23_CANDLES = [
  { cx: 38, wT: 292, wB: 382, bT: 306, bH: 62, up: true, vh: 34 },
  { cx: 72, wT: 192, wB: 314, bT: 206, bH: 94, up: true, vh: 48 },
  { cx: 106, wT: 102, wB: 224, bT: 114, bH: 86, up: true, vh: 54 },
  { cx: 140, wT: 72, wB: 156, bT: 112, bH: 24, up: false, vh: 60 },
  { cx: 174, wT: 132, wB: 278, bT: 142, bH: 118, up: false, vh: 64 },
  { cx: 208, wT: 246, wB: 376, bT: 256, bH: 102, up: false, vh: 58 },
  { cx: 242, wT: 336, wB: 396, bT: 352, bH: 24, up: true, vh: 28 },
  { cx: 276, wT: 344, wB: 472, bT: 354, bH: 98, up: false, vh: 56 },
  { cx: 310, wT: 432, wB: 492, bT: 446, bH: 26, up: true, vh: 48 },
  { cx: 344, wT: 334, wB: 454, bT: 346, bH: 94, up: true, vh: 54 },
  { cx: 378, wT: 230, wB: 362, bT: 242, bH: 102, up: true, vh: 60 },
  { cx: 412, wT: 138, wB: 258, bT: 150, bH: 86, up: true, vh: 52 },
  { cx: 446, wT: 132, wB: 184, bT: 148, bH: 16, up: false, vh: 22 },
  { cx: 480, wT: 158, wB: 310, bT: 168, bH: 120, up: false, vh: 64 },
  { cx: 514, wT: 280, wB: 388, bT: 288, bH: 82, up: false, vh: 52 },
  { cx: 548, wT: 330, wB: 386, bT: 346, bH: 20, up: true, vh: 26 },
  { cx: 582, wT: 342, wB: 466, bT: 354, bH: 92, up: false, vh: 56 },
  { cx: 616, wT: 378, wB: 462, bT: 390, bH: 52, up: true, vh: 36 },
  { cx: 650, wT: 284, wB: 404, bT: 296, bH: 88, up: true, vh: 52 },
  { cx: 684, wT: 210, wB: 310, bT: 224, bH: 68, up: true, vh: 44 },
  { cx: 718, wT: 214, wB: 278, bT: 226, bH: 32, up: false, vh: 28 },
  { cx: 752, wT: 184, wB: 254, bT: 196, bH: 36, up: true, vh: 30 },
  { cx: 786, wT: 178, wB: 232, bT: 190, bH: 22, up: false, vh: 22 },
];

export const Scene5PingPong23Candles: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 33467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Draw ALL 23 candles & synced volume bars strictly from 0 AFTER 14-frame transition (33930ms)
  // Dynamic speed modulation syncing to "bolak balik menguji batas atas dan bawah" (36440..38880ms)
  const w1 = msProgress(absMs, 33930, 35100, EXPO_OUT); // C1-C4 initial climb to $3,600
  const w2 = msProgress(absMs, 35100, 36440, FLUID_EASE); // C5-C9 sweep down to $3,510 bounce
  const w3 = msProgress(absMs, 36440, 37600, EXPO_OUT); // C10-C15 "bolak balik menguji" upper $3,600
  const w4 = msProgress(absMs, 37600, 38880, EXPO_OUT); // C16-C23 "batas atas dan bawah" swing

  const ohlcProg =
    w1 * (4 / 23) + w2 * (5 / 23) + w3 * (6 / 23) + w4 * (8 / 23);

  const upperBadgeP = msProgress(absMs, 37400, 38000, EXPO_OUT);
  const lowerBadgeP = msProgress(absMs, 35800, 36400, EXPO_OUT);
  const pulseUpper = 1 + Math.sin(frame / 4) * 0.12 * upperBadgeP;
  const pulseLower = 1 + Math.sin(frame / 4) * 0.12 * lowerBadgeP;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="left"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_DANGER_V4} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.014}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 4, curve: "expoOut" },
            { ms: 2800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4800, zoom: 1.03, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 6px",
                opacity: entrySpring,
              }}
            >
              <span
                style={{ fontSize: 22, fontWeight: 900, color: "#FCA5A5" }}
              >
                XAU/USD • RENTANG $3,510 – $3,600
              </span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  background: "#DC2626",
                  padding: "8px 18px",
                  borderRadius: 12,
                  boxShadow: "0 10px 26px rgba(220,38,38,0.42)",
                }}
              >
                DUA ARAH
              </span>
            </div>

            {/* Open-Stage 23-Candle Ping-Pong Battleground (NO chunky outer frame) */}
            <svg
              viewBox="0 0 920 620"
              width="100%"
              style={{ display: "block", opacity: entrySpring }}
            >
              <line
                x1={16}
                y1={84}
                x2={808}
                y2={84}
                stroke="#EF4444"
                strokeWidth={3}
                strokeDasharray="10 6"
              />
              <line
                x1={16}
                y1={286}
                x2={808}
                y2={286}
                stroke="rgba(252,165,165,0.16)"
                strokeWidth={1.5}
              />
              <line
                x1={16}
                y1={488}
                x2={808}
                y2={488}
                stroke="#60A5FA"
                strokeWidth={3}
                strokeDasharray="10 6"
              />
              <g
                fill="#FCA5A5"
                fontSize={19}
                fontWeight={800}
                fontFamily="Poppins"
              >
                <text x={822} y={90}>
                  $3,600
                </text>
                <text x={822} y={292}>
                  $3,555
                </text>
                <text x={822} y={494}>
                  $3,510
                </text>
              </g>

              {/* 23 Animated OHLC Candles & Synced Volume Bars */}
              {S5_23_CANDLES.map((c, idx) => {
                const thr = idx / S5_23_CANDLES.length;
                const lp = interpolate(ohlcProg, [thr, thr + 0.055], [0, 1], {
                  easing: EXPO_OUT,
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                if (lp <= 0.01) return null;
                const col = c.up ? "#3B82F6" : "#EF4444";
                const midY = c.bT + c.bH / 2;
                const rx = c.bH <= 24 ? 3 : 4;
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
                      y={612 - c.vh * lp}
                      width={16}
                      height={c.vh * lp}
                      rx={2}
                      fill={col}
                      opacity={0.74}
                    />
                  </React.Fragment>
                );
              })}

              {/* Upper Badge ($3,600) strictly clear of candles (y=20..60 < C4 wT=72 & C12 wT=138) */}
              {upperBadgeP > 0.02 && (
                <g opacity={upperBadgeP}>
                  <rect
                    x={468}
                    y={20}
                    width={284}
                    height={40}
                    rx={10}
                    fill="#B91C1C"
                  />
                  <text
                    x={610}
                    y={46}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                    fontFamily="Poppins"
                  >
                    PENOLAKAN ATAS $3,600
                  </text>
                  <line
                    x1={468}
                    y1={40}
                    x2={412}
                    y2={132}
                    stroke="#FCA5A5"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <g transform={`translate(412, 132) scale(${pulseUpper})`}>
                    <circle r={14} fill="rgba(239,68,68,0.34)" />
                    <circle
                      r={6.5}
                      fill="#FFFFFF"
                      stroke="#EF4444"
                      strokeWidth={3}
                    />
                  </g>
                </g>
              )}

              {/* Lower Badge ($3,510) strictly clear of candles (wB<=492) & volume bars (y>=548) */}
              {lowerBadgeP > 0.02 && (
                <g opacity={lowerBadgeP}>
                  <rect
                    x={24}
                    y={500}
                    width={292}
                    height={40}
                    rx={10}
                    fill="#1D55EB"
                  />
                  <text
                    x={170}
                    y={526}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                    fontFamily="Poppins"
                  >
                    PANTULAN BAWAH $3,510
                  </text>
                  <g transform={`translate(310, 488) scale(${pulseLower})`}>
                    <circle r={14} fill="rgba(96,165,250,0.34)" />
                    <circle
                      r={6.5}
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
// SCENE 6 (38933ms - 43167ms, Light + Floor): 2.5D DESKRIG BACKTEST STUDIO
// ============================================================================
export const Scene6DeskRigBacktest: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 38933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Ascending equity curve draws from 0 strictly AFTER 14-frame transition (39400ms..42560ms)
  const curveProg = msProgress(absMs, 39400, 42560, EXPO_OUT);
  const head = cubicBezierPoint(
    [28, 176],
    [260, 148],
    [540, 82],
    [810, 24],
    curveProg
  );
  const fullCurveD =
    "M 28 176 C 260 148, 540 82, 810 24";
  const fullAreaD = `${fullCurveD} L 810 184 L 28 184 Z`;
  const dotPulse = 1 + Math.sin(frame / 4.5) * 0.12 * curveProg;

  const tags = [
    { title: "TERUJI", sub: "Data Historis", ms: 40200 },
    { title: "24 / 7", sub: "Adaptif 2 Arah", ms: 41000 },
    { title: "ZERO", sub: "Tanpa Emosi", ms: 42060 },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="right"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2000, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 3800, zoom: 1.03, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 24 }}>
            {/* 2.5D DeskRig Studio Assembly */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div style={{ ...GLASS_3D_LIGHT, padding: "30px 32px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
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
                      DISIPLIN SISTEM • EA SCALVEX
                    </div>
                    <div
                      style={{
                        fontSize: 35,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      Kurva Teruji Data Historis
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
                      boxShadow: "0 10px 24px rgba(29,85,235,0.28)",
                    }}
                  >
                    BACKTESTED
                  </div>
                </div>

                <svg
                  viewBox="0 0 840 220"
                  width="100%"
                  style={{ display: "block" }}
                >
                  <defs>
                    <linearGradient id="s35EqArea" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#2563EB"
                        stopOpacity="0.32"
                      />
                      <stop
                        offset="100%"
                        stopColor="#EFF6FF"
                        stopOpacity="0.02"
                      />
                    </linearGradient>
                    <clipPath id="s35EqClip">
                      <rect x={0} y={0} width={head.x + 2} height={220} />
                    </clipPath>
                  </defs>
                  <line
                    x1={20}
                    y1={184}
                    x2={820}
                    y2={184}
                    stroke="rgba(29,85,235,0.22)"
                    strokeWidth={2}
                  />
                  <g clipPath="url(#s35EqClip)">
                    <path d={fullAreaD} fill="url(#s35EqArea)" />
                    <path
                      d={fullCurveD}
                      fill="none"
                      stroke="#1D55EB"
                      strokeWidth={7.5}
                      strokeLinecap="round"
                    />
                  </g>
                  {curveProg > 0.01 && (
                    <g
                      transform={`translate(${head.x}, ${head.y}) scale(${dotPulse})`}
                    >
                      <circle r={20} fill="rgba(29,85,235,0.24)" />
                      <circle
                        r={12}
                        fill="#1D55EB"
                        stroke="#FFFFFF"
                        strokeWidth={4}
                      />
                    </g>
                  )}
                </svg>
              </div>

              {/* Monitor Neck */}
              <div
                style={{
                  width: 86,
                  height: 36,
                  background: "linear-gradient(180deg,#FFFFFF,#BBD4FF)",
                  clipPath: "polygon(20% 0%,80% 0%,100% 100%,0% 100%)",
                }}
              />
              {/* Two-Tone 2.5D Desk Surface */}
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

            {/* 3 Clean Feature Tags */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 14,
              }}
            >
              {tags.map((tg) => (
                <VoSyncedReveal
                  key={tg.title}
                  triggerMs={tg.ms}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      ...GLASS_3D_LIGHT,
                      padding: "20px 14px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      {tg.title}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#1D55EB",
                        marginTop: 2,
                      }}
                    >
                      {tg.sub}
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
// SCENE 7 (43167ms - 55567ms, Dark): DUAL-DEPTH BOKEH ORBS + EXECUTION ARC
// ONLY scene featuring ScalvexOrb!
// ============================================================================
export const Scene7DualOrbsArc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 43167 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Orbs enter smoothly AFTER 14-frame transition (43633ms)
  const orbIn = msProgress(absMs, 43633, 44600, EXPO_OUT);
  const badge247 = msProgress(absMs, 44100, 45200, EXPO_OUT);

  // 0.0s -> 3.0s counter starts strictly from 0 on "Mengeksekusi" -> "3 detik" (46720..50800ms)
  const execProg = msProgress(absMs, 46720, 50800, EXPO_OUT);
  const execSecs = (3.0 * execProg).toFixed(1);

  const actions = [
    { code: "BUY", sub: "3 Detik", ms: 47480, lift: 0, protect: false },
    { code: "SELL", sub: "3 Detik", ms: 48200, lift: -14, protect: false },
    { code: "SL", sub: "Otomatis", ms: 48840, lift: -14, protect: true },
    { code: "TP", sub: "Kunci Profit", ms: 49560, lift: 0, protect: true },
  ];

  const sheen1 = interpolate(absMs, [51780, 53800], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const sheen2 = interpolate(absMs, [52920, 55400], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="up"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_DARK_V4} />
        <div style={COBALT_HALO} />
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 5800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 11200, zoom: 1.028, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Dual-Depth Bokeh Orbs (Ref 1.mp4 00:10 — ONLY Orb Scene!) */}
            <div
              style={{
                position: "relative",
                width: 760,
                height: 315,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-end",
              }}
            >
              {/* Background Bokeh Peer Orb */}
              <div
                style={{
                  position: "absolute",
                  left: 72,
                  top: 6,
                  opacity: orbIn * 0.72,
                  transform: `scale(${0.72 * (0.85 + 0.15 * orbIn)})`,
                }}
              >
                <ScalvexOrb
                  size={210}
                  expression="calm"
                  withTie={false}
                  withCard={false}
                  blurred={true}
                />
              </div>

              {/* Foreground Sharp Executive Orb */}
              <div
                style={{
                  zIndex: 5,
                  opacity: orbIn,
                  transform: `scale(${0.82 + 0.18 * orbIn})`,
                }}
              >
                <ScalvexOrb
                  size={248}
                  expression="confident"
                  withTie={true}
                  withCard={false}
                />
              </div>
            </div>

            {/* Compact 24/7 + 3.0s Execution Telemetry Strip */}
            <div
              style={{
                ...GLASS_3D_DARK,
                padding: "16px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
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
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      background:
                        badge247 > 0.5
                          ? "rgba(37,99,235,0.72)"
                          : "rgba(37,99,235,0.28)",
                      border: "1.5px solid #93C5FD",
                      color: "#FFFFFF",
                      borderRadius: 12,
                      padding: "6px 14px",
                      fontSize: 20,
                      fontWeight: 900,
                      transform: `scale(${0.92 + 0.08 * badge247})`,
                    }}
                  >
                    24/7
                  </div>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    EKSEKUSI ADAPTIF DUA ARAH
                  </span>
                </div>
                <div
                  style={{
                    background: "rgba(59,130,246,0.34)",
                    border: "1.5px solid #93C5FD",
                    color: "#FFFFFF",
                    borderRadius: 14,
                    padding: "6px 18px",
                    fontSize: 28,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {execSecs}s
                </div>
              </div>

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
            </div>

            {/* 4 Floating Curved Action Spheres/Cards (BUY / SELL / SL / TP) */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: 16,
                marginTop: 8,
              }}
            >
              {actions.map((act) => {
                const p = msProgress(absMs, act.ms, act.ms + 360, EXPO_OUT);
                return (
                  <div
                    key={act.code}
                    style={{
                      ...GLASS_3D_DARK,
                      padding: "24px 10px",
                      textAlign: "center",
                      opacity: 0.18 + 0.82 * p,
                      transform: `translateY(${act.lift + (1 - p) * 24}px) scale(${0.86 + 0.14 * p})`,
                      borderColor:
                        p > 0.6
                          ? "rgba(219,234,254,0.92)"
                          : "rgba(147,197,253,0.42)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: act.protect ? "#93C5FD" : "#FFFFFF",
                      }}
                    >
                      {act.code}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#DBEAFE",
                        marginTop: 2,
                      }}
                    >
                      {act.sub}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Anti-MC Shimmer Pill (51780ms) */}
            <VoSyncedReveal
              triggerMs={51780}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", zIndex: 6 }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 88 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen1}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 26, fontWeight: 900 }}>
                  Sistem Anti-MC • Proteksi Modal Otomatis
                </span>
              </div>
            </VoSyncedReveal>

            {/* Rp 0 Shimmer Pill (52920..55400ms) */}
            <VoSyncedReveal
              triggerMs={52920}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", zIndex: 6 }}
            >
              <div style={{ ...SHIMMER_PILL_LIGHT, height: 88 }}>
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: `${sheen2}%`,
                    width: "30%",
                    height: "100%",
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
                <span style={{ fontSize: 26, fontWeight: 900 }}>
                  Rp 0 Biaya Member &amp; Tanpa Bagi Hasil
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
// SCENE 8 (55567ms - 59433ms, Light + Floor): 3D LUMINOUS HALO EMBLEM CTA
// ============================================================================
export const Scene8HaloEmblemCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 55567 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Halo emblem & sheen start cleanly AFTER 14-frame transition (56033ms)
  const haloReveal = msProgress(absMs, 56033, 57100, EXPO_OUT);
  const subReveal = msProgress(absMs, 56780, 57900, EXPO_OUT);
  const sheenLeft = interpolate(absMs, [56400, 59100], [-30, 128], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const haloPulse = 1 + Math.sin(frame / 5.5) * 0.03 * haloReveal;

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      enterDirection="zoom"
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={BG_LIGHT_V4} />
        <div style={SUN_FLARE} />
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 2200, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 34, textAlign: "center" }}>
            {/* Concentric Sculpted Glass Halo Emblem */}
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.86 + 0.14 * haloReveal})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 780,
                  height: 470,
                  borderRadius: 235,
                  border: "2.5px solid rgba(255,255,255,0.72)",
                  boxShadow: "0 0 60px rgba(37,99,235,0.22)",
                  transform: `scale(${haloPulse})`,
                  opacity: haloReveal,
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  ...GLASS_3D_LIGHT,
                  width: 720,
                  height: 430,
                  borderRadius: 215,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  padding: "0 36px",
                }}
              >
                <div
                  style={{
                    fontSize: 88,
                    fontWeight: 900,
                    color: "#0B1A42",
                    letterSpacing: "-0.02em",
                    lineHeight: 1,
                  }}
                >
                  EA SCALVEX
                </div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#1D55EB",
                    opacity: 0.35 + 0.65 * subReveal,
                    transform: `translateY(${(1 - subReveal) * 8}px)`,
                  }}
                >
                  Robot Trading Canggih Anti-MC
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#1E40AF",
                    letterSpacing: "0.12em",
                    marginTop: 8,
                    opacity: 0.35 + 0.65 * subReveal,
                  }}
                >
                  3 DETIK • 24/7 • RP 0
                </div>
              </div>
            </div>

            {/* Official CTA Sheen Button */}
            <div
              style={{
                width: "100%",
                height: 116,
                borderRadius: 28,
                position: "relative",
                overflow: "hidden",
                background: "linear-gradient(112deg,#2563EB 0%,#1E40AF 100%)",
                border: "2px solid rgba(255,255,255,0.92)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 24px 52px rgba(30,64,175,0.34)",
                opacity: entrySpring,
                transform: `scale(${0.92 + 0.08 * haloReveal})`,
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
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
                  transform: "skewX(-22deg)",
                  pointerEvents: "none",
                }}
              />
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
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
