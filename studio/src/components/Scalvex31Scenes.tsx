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

const AMBIENT_GRID: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(96,165,250,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(96,165,250,0.06) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  pointerEvents: "none",
};

const FLOOR_HORIZON: React.CSSProperties = {
  position: "absolute",
  top: "66%",
  left: 0,
  right: 0,
  bottom: 0,
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(15,58,194,0.34) 100%)",
  borderTop: "1.5px solid rgba(255,255,255,0.68)",
  pointerEvents: "none",
};

const STAGE_WRAP: React.CSSProperties = {
  position: "absolute",
  top: 380,
  bottom: 200,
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
    "linear-gradient(155deg, rgba(16,46,126,0.84) 0%, rgba(7,19,54,0.96) 100%)",
  border: "1.5px solid rgba(147,197,253,0.38)",
  borderTop: "2px solid rgba(219,234,254,0.62)",
  borderRadius: 28,
  boxShadow: "0 28px 64px rgba(2,6,23,0.72)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72,13,20,0.90) 0%, rgba(20,6,9,0.96) 100%)",
  border: "1.5px solid rgba(239,68,68,0.52)",
  borderTop: "2px solid rgba(254,202,202,0.44)",
  borderRadius: 28,
  boxShadow: "0 28px 64px rgba(0,0,0,0.78)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255,255,255,0.96) 0%, rgba(226,238,255,0.92) 100%)",
  border: "1.5px solid rgba(255,255,255,0.98)",
  borderRadius: 28,
  boxShadow: "0 28px 64px rgba(15,58,194,0.20)",
};

// ============================================================================
// SCENE 1 (0ms - 7940ms, Dark): PRICE CLIFF & LIQUIDITY TERMINAL ($3,600)
// ============================================================================
export const Scene1PriceCliffTerminal: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Immediate readable hook at frame 0; curve & thinning bars start strictly from 0
  const curveProg = msProgress(absMs, 1100, 6200, EXPO_OUT);
  const cliffHeatProg = msProgress(absMs, 3340, 6400, FLUID_EASE);
  const criticalFocus = msProgress(absMs, 4900, 7200, EXPO_OUT);

  const cliffPts: [number, number][] = [
    [32, 64],
    [128, 84],
    [210, 68],
    [320, 124],
    [408, 108],
    [516, 172],
    [598, 158],
    [690, 206],
    [756, 212],
  ];
  const head = interpolatePolyline(cliffPts, curveProg);
  const lineD = cliffPts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`)
    .join(" ");
  const areaD = `${lineD} L 756 248 L 32 248 Z`;

  const displayPrice = Math.round(3634 - 34 * curveProg);
  const formattedPrice = `$${displayPrice.toLocaleString("en-US")}`;
  const pulse = 1 + Math.sin(frame / 5) * 0.14 * criticalFocus;

  const heatBars = [
    { x: 44, col: "rgba(59,130,246,0.48)", h: 18 },
    { x: 116, col: "rgba(59,130,246,0.48)", h: 18 },
    { x: 188, col: "rgba(59,130,246,0.40)", h: 16 },
    { x: 260, col: "rgba(59,130,246,0.32)", h: 14 },
    { x: 332, col: "rgba(239,68,68,0.38)", h: 14 },
    { x: 404, col: "rgba(239,68,68,0.48)", h: 16 },
    { x: 476, col: "rgba(239,68,68,0.62)", h: 16 },
    { x: 548, col: "rgba(239,68,68,0.75)", h: 18 },
    { x: 620, col: "rgba(239,68,68,0.88)", h: 18 },
    { x: 692, col: "#EF4444", h: 20 },
  ];

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      immediateStart
      floatAmplitude={0}
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 4, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.022, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top Live Session Ribbon */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "16px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderRadius: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    background: "#EF4444",
                    boxShadow: "0 0 12px #EF4444",
                  }}
                />
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#DBEAFE",
                    letterSpacing: "0.04em",
                  }}
                >
                  SELASA 29 DES 2026 • XAU/USD SPOT
                </span>
              </div>
              <span
                style={{
                  background: "rgba(239,68,68,0.22)",
                  border: "1px solid #EF4444",
                  color: "#FCA5A5",
                  padding: "6px 16px",
                  borderRadius: 10,
                  fontSize: 16,
                  fontWeight: 900,
                }}
              >
                ZONA PENENTU
              </span>
            </div>

            {/* Monumental Price Cliff Terminal */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "30px 32px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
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
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.08em",
                    }}
                  >
                    HARGA EMAS DUNIA SAAT INI
                  </div>
                  <div
                    style={{
                      fontSize: 104,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "-0.035em",
                      lineHeight: 0.96,
                      fontVariantNumeric: "tabular-nums",
                      textShadow: "0 10px 36px rgba(30,107,255,0.48)",
                      marginTop: 4,
                    }}
                  >
                    {formattedPrice}
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "right",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      background: "#DC2626",
                      color: "#FFFFFF",
                      padding: "8px 18px",
                      borderRadius: 12,
                      fontSize: 21,
                      fontWeight: 900,
                      opacity: 0.55 + 0.45 * msProgress(absMs, 3340, 4760, EXPO_OUT),
                      transform: `scale(${0.92 + 0.08 * msProgress(absMs, 3340, 4760, EXPO_OUT)})`,
                    }}
                  >
                    UJUNG TANDUK
                  </span>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#FCA5A5",
                    }}
                  >
                    Sesi Menipis Akhir Tahun
                  </span>
                </div>
              </div>

              {/* Cliff Shelf & Thinning Bid Heatmap */}
              <svg
                width={860}
                height={310}
                viewBox="0 0 860 310"
                style={{
                  width: "100%",
                  height: "auto",
                  background: "rgba(4,12,34,0.72)",
                  borderRadius: 20,
                  border: "1px solid rgba(147,197,253,0.22)",
                }}
              >
                <defs>
                  <linearGradient id="s31CliffFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(59,130,246,0.34)" />
                    <stop offset="70%" stopColor="rgba(239,68,68,0.18)" />
                    <stop offset="100%" stopColor="rgba(239,68,68,0.02)" />
                  </linearGradient>
                  <clipPath id="s31CliffClip">
                    <rect x={0} y={0} width={head.x + 2} height={310} />
                  </clipPath>
                </defs>

                <line
                  x1={24}
                  y1={56}
                  x2={770}
                  y2={56}
                  stroke="rgba(147,197,253,0.12)"
                  strokeDasharray="6 6"
                />
                <line
                  x1={24}
                  y1={138}
                  x2={770}
                  y2={138}
                  stroke="rgba(147,197,253,0.12)"
                  strokeDasharray="6 6"
                />
                <rect
                  x={24}
                  y={210}
                  width={746}
                  height={34}
                  fill={`rgba(239,68,68,${0.08 + 0.12 * criticalFocus})`}
                />
                <line
                  x1={24}
                  y1={210}
                  x2={770}
                  y2={210}
                  stroke="#EF4444"
                  strokeWidth={3}
                  strokeDasharray="10 6"
                />

                <text x={782} y={62} fill="#94A3B8" fontSize={15} fontWeight={800}>
                  $3,635
                </text>
                <text x={782} y={144} fill="#94A3B8" fontSize={15} fontWeight={800}>
                  $3,618
                </text>
                <text x={782} y={216} fill="#FCA5A5" fontSize={15} fontWeight={900}>
                  $3,600
                </text>
                <text x={782} y={246} fill="#EF4444" fontSize={15} fontWeight={900}>
                  $3,595
                </text>

                <g clipPath="url(#s31CliffClip)">
                  <path d={areaD} fill="url(#s31CliffFill)" />
                  <path
                    d={lineD}
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {heatBars.map((b, idx) => {
                  const p = interpolate(
                    cliffHeatProg,
                    [idx * 0.08, idx * 0.08 + 0.18],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  return (
                    <rect
                      key={idx}
                      x={b.x}
                      y={256}
                      width={52 * p}
                      height={b.h}
                      rx={4}
                      fill={b.col}
                    />
                  );
                })}

                {curveProg > 0.02 && (
                  <g transform={`translate(${head.x}, ${head.y}) scale(${pulse})`}>
                    <circle r={15} fill="rgba(239,68,68,0.34)" />
                    <circle
                      r={7.5}
                      fill="#FFFFFF"
                      stroke="#EF4444"
                      strokeWidth={3.5}
                    />
                  </g>
                )}

                <text
                  x={40}
                  y={298}
                  fill="#93C5FD"
                  fontSize={14}
                  fontWeight={800}
                >
                  BENTENG PENAHAN KRITIS: $3,595 – $3,600
                </text>
                <text
                  x={756}
                  y={298}
                  textAnchor="end"
                  fill="#FCA5A5"
                  fontSize={14}
                  fontWeight={900}
                >
                  LIKUIDITAS MENIPIS
                </text>
              </svg>
            </div>

            {/* Dual Macro Pressure Strip */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
              }}
            >
              <VoSyncedReveal
                triggerMs={4900}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_DARK,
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
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      TREN MINGGUAN
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      3 Pekan Turun
                    </div>
                  </div>
                  <span
                    style={{
                      background: "rgba(239,68,68,0.22)",
                      border: "1px solid #EF4444",
                      color: "#FCA5A5",
                      padding: "6px 14px",
                      borderRadius: 10,
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    BEARISH
                  </span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={5780}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_DARK,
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
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      KATALIS BESOK
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      Notulen FOMC
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "6px 14px",
                      borderRadius: 10,
                      fontSize: 16,
                      fontWeight: 900,
                    }}
                  >
                    H-1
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
// SCENE 2 (7940ms - 14380ms, Light + Floor): LUMINOUS H-1 FOMC SQUEEZE TERMINAL
// ============================================================================
export const Scene2SqueezeTerminal: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Starts strictly at 0 after 14-frame transition (8400ms)
  const wedgeProg = msProgress(absMs, 8400, 10200, EXPO_OUT);
  const coilProg = msProgress(absMs, 8600, 11700, EXPO_OUT);
  const trapPop = msProgress(absMs, 10740, 11600, EXPO_OUT);
  const fomcGlow = msProgress(absMs, 12300, 13800, EXPO_OUT);

  const coilPts: [number, number][] = [
    [48, 338],
    [146, 132],
    [246, 322],
    [348, 164],
    [448, 294],
    [546, 196],
    [636, 266],
    [718, 228],
  ];
  const coilHead = interpolatePolyline(coilPts, coilProg);
  const coilD = coilPts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`)
    .join(" ");

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6000, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                position: "relative",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "16px -12px -14px 12px",
                  borderRadius: 30,
                  background: "rgba(30,107,255,0.16)",
                  border: "1.5px solid rgba(255,255,255,0.72)",
                }}
              />
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: 30,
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
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 800,
                        color: "#1E6BFF",
                        letterSpacing: "0.06em",
                      }}
                    >
                      XAU/USD • KONSOLIDASI SEMPIT
                    </div>
                    <div
                      style={{
                        fontSize: 27,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      Ruang Gerak Menyempit Jelang FOMC
                    </div>
                  </div>
                  <span
                    style={{
                      background: "linear-gradient(135deg, #1E6BFF, #0F3AC2)",
                      color: "#FFFFFF",
                      padding: "10px 20px",
                      borderRadius: 14,
                      fontSize: 18,
                      fontWeight: 900,
                      boxShadow: `0 10px ${24 + 14 * fomcGlow}px rgba(30,107,255,${0.28 + 0.25 * fomcGlow})`,
                      transform: `scale(${1 + 0.05 * fomcGlow})`,
                    }}
                  >
                    H-1 RABU 30 DES
                  </span>
                </div>

                {/* Compressed Squeeze Channel SVG */}
                <svg
                  width={860}
                  height={460}
                  viewBox="0 0 860 460"
                  style={{
                    width: "100%",
                    height: "auto",
                    background: "#F0F6FF",
                    borderRadius: 22,
                    border: "1.5px solid rgba(30,107,255,0.22)",
                  }}
                >
                  <defs>
                    <clipPath id="s31CoilClip">
                      <rect x={0} y={0} width={coilHead.x + 2} height={460} />
                    </clipPath>
                  </defs>

                  <line
                    x1={24}
                    y1={84}
                    x2={770}
                    y2={84}
                    stroke="rgba(15,58,194,0.12)"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1={24}
                    y1={226}
                    x2={770}
                    y2={226}
                    stroke="rgba(15,58,194,0.12)"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1={24}
                    y1={366}
                    x2={770}
                    y2={366}
                    stroke="rgba(239,68,68,0.28)"
                    strokeDasharray="6 5"
                  />
                  <text
                    x={782}
                    y={90}
                    fill="#64748B"
                    fontSize={16}
                    fontWeight={800}
                  >
                    $3,618
                  </text>
                  <text
                    x={782}
                    y={232}
                    fill="#1E40AF"
                    fontSize={16}
                    fontWeight={800}
                  >
                    $3,604
                  </text>
                  <text
                    x={782}
                    y={372}
                    fill="#DC2626"
                    fontSize={16}
                    fontWeight={900}
                  >
                    $3,595
                  </text>

                  {/* Converging Wedge Lines */}
                  <polygon
                    points="36,92 746,204 746,278 36,388"
                    fill={`rgba(30,107,255,${0.09 * wedgeProg})`}
                  />
                  <line
                    x1={36}
                    y1={92}
                    x2={36 + (746 - 36) * wedgeProg}
                    y2={92 + (204 - 92) * wedgeProg}
                    stroke="#1E6BFF"
                    strokeWidth={3.5}
                    strokeDasharray="9 6"
                  />
                  <line
                    x1={36}
                    y1={388}
                    x2={36 + (746 - 36) * wedgeProg}
                    y2={388 + (278 - 388) * wedgeProg}
                    stroke="#EF4444"
                    strokeWidth={4}
                    strokeDasharray="9 6"
                  />

                  <g clipPath="url(#s31CoilClip)">
                    <path
                      d={coilD}
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth={6.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {coilProg > 0.45 && (
                    <circle
                      cx={348}
                      cy={164}
                      r={10}
                      fill="#3B82F6"
                      stroke="#FFFFFF"
                      strokeWidth={3.5}
                    />
                  )}
                  {coilProg > 0.02 && (
                    <circle
                      cx={coilHead.x}
                      cy={coilHead.y}
                      r={10}
                      fill="#1D4ED8"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}

                  {trapPop > 0.04 && (
                    <g opacity={trapPop}>
                      <line
                        x1={546}
                        y1={74}
                        x2={546}
                        y2={74 + (196 - 74) * trapPop}
                        stroke="#DC2626"
                        strokeWidth={2.5}
                        strokeDasharray="5 4"
                      />
                      <circle
                        cx={546}
                        cy={196}
                        r={12 * trapPop}
                        fill="#EF4444"
                        stroke="#FFFFFF"
                        strokeWidth={3.5}
                      />
                      <rect
                        x={400}
                        y={28}
                        width={292}
                        height={46}
                        rx={12}
                        fill="#DC2626"
                      />
                      <text
                        x={546}
                        y={57}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={16}
                        fontWeight={900}
                      >
                        JEBAKAN BUY MANUAL
                      </text>
                    </g>
                  )}

                  <text
                    x={36}
                    y={430}
                    fill="#1E40AF"
                    fontSize={16}
                    fontWeight={800}
                  >
                    RENTANG TERJEPIT: $13/OZ
                  </text>
                  <text
                    x={746}
                    y={430}
                    textAnchor="end"
                    fill="#DC2626"
                    fontSize={16}
                    fontWeight={900}
                  >
                    RAWAN SAPUAN CEPAT
                  </text>
                </svg>

                {/* Proportional 3-Tile Light Telemetry Row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3,1fr)",
                    gap: 14,
                  }}
                >
                  <VoSyncedReveal
                    triggerMs={11820}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "#EFF6FF",
                        border: "1.5px solid #BFDBFE",
                        borderRadius: 18,
                        padding: "16px 18px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: "#1E6BFF",
                        }}
                      >
                        AREA SUPPORT
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#0B1A42",
                          marginTop: 2,
                        }}
                      >
                        $3,595 – $3,600
                      </div>
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal
                    triggerMs={12450}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "#EFF6FF",
                        border: "1.5px solid #BFDBFE",
                        borderRadius: 18,
                        padding: "16px 18px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: "#1E6BFF",
                        }}
                      >
                        JADWAL FOMC
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#0B1A42",
                          marginTop: 2,
                        }}
                      >
                        Rabu 30 Des
                      </div>
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal
                    triggerMs={13100}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "#FEF2F2",
                        border: "1.5px solid #FECACA",
                        borderRadius: 18,
                        padding: "16px 18px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: "#DC2626",
                        }}
                      >
                        RESIKO MANUAL
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: "#991B1B",
                          marginTop: 2,
                        }}
                      >
                        Terjebak Arah
                      </div>
                    </div>
                  </VoSyncedReveal>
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
// SCENE 3 (14380ms - 18540ms, Light): ASUMSI "SUDAH MURAH" VS REALITA MAKRO
// ============================================================================
export const Scene3MythVsMacroFloor: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 14367 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Starts strictly at 0 after transition (14840ms)
  const leftHopeProg = msProgress(absMs, 15250, 17400, EXPO_OUT);
  const rightCrackProg = msProgress(absMs, 16900, 18300, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 4, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 3900, zoom: 1.02, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Top Myth Banner */}
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "26px 32px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: entrySpring,
                transform: `scale(${0.94 + 0.06 * entrySpring})`,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#1E6BFF",
                    letterSpacing: "0.06em",
                  }}
                >
                  ASUMSI MAYORITAS TRADER MANUAL
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 900,
                    color: "#0B1A42",
                    marginTop: 2,
                  }}
                >
                  &ldquo;Harga Sudah Murah, Pasti Naik&rdquo;
                </div>
              </div>
              <span
                style={{
                  background: "linear-gradient(135deg, #3B82F6, #1E6BFF)",
                  color: "#FFFFFF",
                  padding: "10px 20px",
                  borderRadius: 14,
                  fontSize: 16,
                  fontWeight: 900,
                }}
              >
                TANPA DATA
              </span>
            </div>

            {/* Dual Comparison Board */}
            <div
              style={{
                ...GLASS_LIGHT,
                padding: 28,
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 18,
                }}
              >
                {/* Left: Harapan Mantul */}
                <div
                  style={{
                    background: "#EFF6FF",
                    border: "1.5px solid #93C5FD",
                    borderRadius: 22,
                    padding: 22,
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
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 900,
                        color: "#1E40AF",
                      }}
                    >
                      HARAPAN MANUAL
                    </span>
                    <span
                      style={{
                        background: "#3B82F6",
                        color: "#FFFFFF",
                        padding: "4px 12px",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      FEELING
                    </span>
                  </div>

                  <svg
                    width={360}
                    height={270}
                    viewBox="0 0 360 270"
                    style={{
                      width: "100%",
                      height: "auto",
                      background: "#FFFFFF",
                      borderRadius: 16,
                      border: "1px solid #DBEAFE",
                    }}
                  >
                    <defs>
                      <clipPath id="s31HopeClip">
                        <rect x={0} y={0} width={360 * leftHopeProg} height={270} />
                      </clipPath>
                    </defs>
                    <line
                      x1={20}
                      y1={196}
                      x2={340}
                      y2={196}
                      stroke="#3B82F6"
                      strokeWidth={2.5}
                      strokeDasharray="6 5"
                    />
                    <text
                      x={24}
                      y={220}
                      fill="#1E6BFF"
                      fontSize={14}
                      fontWeight={800}
                    >
                      LANTAI $3,600
                    </text>
                    <g clipPath="url(#s31HopeClip)">
                      <path
                        d="M 30 96 L 105 148 L 175 192 Q 245 145 326 62"
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth={5.5}
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                      />
                    </g>
                    {leftHopeProg > 0.45 && (
                      <circle
                        cx={175}
                        cy={192}
                        r={10}
                        fill="#1E6BFF"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                    )}
                    {leftHopeProg > 0.72 && (
                      <g opacity={interpolate(leftHopeProg, [0.72, 1], [0, 1])}>
                        <rect
                          x={192}
                          y={34}
                          width={144}
                          height={32}
                          rx={8}
                          fill="#DBEAFE"
                        />
                        <text
                          x={264}
                          y={55}
                          textAnchor="middle"
                          fill="#1E40AF"
                          fontSize={13}
                          fontWeight={900}
                        >
                          HARAP MANTUL
                        </text>
                      </g>
                    )}
                  </svg>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#0B1A42",
                    }}
                  >
                    Beli Cepat Tanpa Pengaman
                  </div>
                </div>

                {/* Right: Realita Jebol */}
                <div
                  style={{
                    background: "#FEF2F2",
                    border: "1.5px solid #FCA5A5",
                    borderRadius: 22,
                    padding: 22,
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
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 900,
                        color: "#B91C1C",
                      }}
                    >
                      REALITA PASAR
                    </span>
                    <span
                      style={{
                        background: "#EF4444",
                        color: "#FFFFFF",
                        padding: "4px 12px",
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      MAKRO
                    </span>
                  </div>

                  <svg
                    width={360}
                    height={270}
                    viewBox="0 0 360 270"
                    style={{
                      width: "100%",
                      height: "auto",
                      background: "#FFFFFF",
                      borderRadius: 16,
                      border: "1px solid #FECACA",
                    }}
                  >
                    <defs>
                      <clipPath id="s31BreakClip">
                        <rect
                          x={0}
                          y={0}
                          width={360 * rightCrackProg}
                          height={270}
                        />
                      </clipPath>
                    </defs>
                    <line
                      x1={20}
                      y1={126}
                      x2={160}
                      y2={126}
                      stroke="#1E3A8A"
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <line
                      x1={196}
                      y1={132}
                      x2={340}
                      y2={132 + 24 * rightCrackProg}
                      stroke="#1E3A8A"
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    {rightCrackProg > 0.35 && (
                      <path
                        d="M 164 108 L 188 128 L 168 148 L 194 176"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        opacity={interpolate(rightCrackProg, [0.35, 0.7], [0, 1], {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        })}
                      />
                    )}
                    <g clipPath="url(#s31BreakClip)">
                      <path
                        d="M 30 62 L 105 94 L 176 126 L 246 192 L 326 244"
                        fill="none"
                        stroke="#EF4444"
                        strokeWidth={6.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                    {rightCrackProg > 0.45 && (
                      <circle
                        cx={176}
                        cy={126}
                        r={10}
                        fill="#EF4444"
                        stroke="#FFFFFF"
                        strokeWidth={3}
                      />
                    )}
                    {rightCrackProg > 0.72 && (
                      <g opacity={interpolate(rightCrackProg, [0.72, 1], [0, 1])}>
                        <rect
                          x={192}
                          y={210}
                          width={144}
                          height={32}
                          rx={8}
                          fill="#DC2626"
                        />
                        <text
                          x={264}
                          y={231}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize={13}
                          fontWeight={900}
                        >
                          JEBOL $3,595
                        </text>
                      </g>
                    )}
                  </svg>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#7F1D1D",
                    }}
                  >
                    Terseret Arus Jual Makro
                  </div>
                </div>
              </div>

              <VoSyncedReveal
                triggerMs={17100}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    background:
                      "linear-gradient(90deg, #DBEAFE 0%, #EFF6FF 100%)",
                    border: "1.5px solid #93C5FD",
                    borderRadius: 18,
                    padding: "18px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 800,
                      color: "#1E40AF",
                    }}
                  >
                    HARGA MURAH BUKAN JAMINAN MANTUL
                  </span>
                  <span
                    style={{
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#0B1A42",
                    }}
                  >
                    IKUTI FAKTA SENTIMEN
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
// SCENE 4 (18540ms - 27060ms, Dark): 1+2 MACRO PRESSURE BENTO (3W + 5.03% + 85%)
// ============================================================================
export const Scene4MacroPressureBento: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 18533 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Each metric starts at 0 after transition (19000ms) & syncs to exact VO phrase
  const w1Prog = msProgress(absMs, 19260, 19950, EXPO_OUT);
  const w2Prog = msProgress(absMs, 19650, 20300, EXPO_OUT);
  const w3Prog = msProgress(absMs, 20020, 20650, EXPO_OUT);

  const yieldProg = msProgress(absMs, 20780, 23280, EXPO_OUT);
  const oddsProg = msProgress(absMs, 24040, 26780, EXPO_OUT);

  const ringR = 102;
  const ringCirc = 2 * Math.PI * ringR;
  const oddsFilled = ringCirc * (0.85 * oddsProg);
  const displayOdds = Math.round(85 * oddsProg);
  const displayYield = (4.0 + 1.03 * yieldProg).toFixed(2);
  const yieldBarH = 144 * yieldProg;
  const yieldBarY = 232 - yieldBarH;

  const weeks = [
    {
      label: "PEKAN 1",
      val: `-${(1.4 * w1Prog).toFixed(1)}%`,
      wPct: 45 * w1Prog,
      col: "#F87171",
      bg: "rgba(5,14,44,0.75)",
      border: "rgba(239,68,68,0.40)",
    },
    {
      label: "PEKAN 2",
      val: `-${(2.1 * w2Prog).toFixed(1)}%`,
      wPct: 74 * w2Prog,
      col: "#EF4444",
      bg: "rgba(5,14,44,0.75)",
      border: "rgba(239,68,68,0.52)",
    },
    {
      label: "PEKAN 3",
      val: `-${(0.9 * w3Prog).toFixed(1)}% ↓`,
      wPct: 94 * w3Prog,
      col: "#DC2626",
      bg: "rgba(69,10,15,0.68)",
      border: "#EF4444",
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
            { ms: 0, zoom: 1.024, y: 6, curve: "expoOut" },
            { ms: 4200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7900, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Top Card: 3-Week Consecutive Decline */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "26px 28px",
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
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    PERFORMA XAU/USD AKHIR DESEMBER
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Tekanan Jual 3 Pekan Beruntun
                  </div>
                </div>
                <span
                  style={{
                    background: "rgba(239,68,68,0.22)",
                    border: "1.5px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "7px 16px",
                    borderRadius: 12,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  -4.4% TOTAL
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 14,
                }}
              >
                {weeks.map((wk) => (
                  <div
                    key={wk.label}
                    style={{
                      background: wk.bg,
                      border: `1.5px solid ${wk.border}`,
                      borderRadius: 18,
                      padding: "16px 18px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 15,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      <span>{wk.label}</span>
                      <span
                        style={{
                          color: "#FCA5A5",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {wk.val}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 10,
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: 99,
                      }}
                    >
                      <div
                        style={{
                          width: `${wk.wPct}%`,
                          height: "100%",
                          background: wk.col,
                          borderRadius: 99,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom 2 Proportional Cards */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                alignItems: "stretch",
                opacity: entrySpring,
              }}
            >
              {/* Left: US 10Y Yield Vertical Barometer */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "26px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  OBLIGASI AS 10 TAHUN
                </div>
                <svg
                  width={320}
                  height={260}
                  viewBox="0 0 320 260"
                  style={{ width: "100%", height: "auto" }}
                >
                  <line
                    x1={68}
                    y1={36}
                    x2={292}
                    y2={36}
                    stroke="rgba(255,255,255,0.12)"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1={68}
                    y1={100}
                    x2={292}
                    y2={100}
                    stroke="#FCA5A5"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                  />
                  <line
                    x1={68}
                    y1={168}
                    x2={292}
                    y2={168}
                    stroke="rgba(255,255,255,0.12)"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1={68}
                    y1={234}
                    x2={292}
                    y2={234}
                    stroke="rgba(255,255,255,0.18)"
                  />
                  <text
                    x={56}
                    y={42}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize={14}
                    fontWeight={800}
                  >
                    5.5%
                  </text>
                  <text
                    x={56}
                    y={106}
                    textAnchor="end"
                    fill="#FCA5A5"
                    fontSize={14}
                    fontWeight={900}
                  >
                    5.0%
                  </text>
                  <text
                    x={56}
                    y={174}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize={14}
                    fontWeight={800}
                  >
                    4.5%
                  </text>
                  <text
                    x={56}
                    y={238}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize={14}
                    fontWeight={800}
                  >
                    4.0%
                  </text>
                  <rect
                    x={114}
                    y={28}
                    width={124}
                    height={206}
                    rx={18}
                    fill="rgba(5,14,44,0.88)"
                    stroke="rgba(147,197,253,0.30)"
                    strokeWidth={2}
                  />
                  <rect
                    x={126}
                    y={yieldBarY}
                    width={100}
                    height={Math.max(0, yieldBarH)}
                    rx={12}
                    fill="#EF4444"
                  />
                  <text
                    x={176}
                    y={164}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={30}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {displayYield}%
                  </text>
                </svg>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#FCA5A5",
                  }}
                >
                  Di Atas Batas 5%
                </div>
              </div>

              {/* Right: Fed Rate Hike Odds 85% */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "26px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  PELUANG NAIK BUNGA
                </div>
                <svg width={256} height={256} viewBox="0 0 256 256">
                  <circle
                    cx={128}
                    cy={128}
                    r={ringR}
                    fill="none"
                    stroke="rgba(147,197,253,0.16)"
                    strokeWidth={22}
                  />
                  <circle
                    cx={128}
                    cy={128}
                    r={ringR}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeDasharray={`${oddsFilled} ${ringCirc}`}
                    transform="rotate(-90 128 128)"
                  />
                  <text
                    x={128}
                    y={134}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={56}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {displayOdds}%
                  </text>
                  <text
                    x={128}
                    y={166}
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize={14}
                    fontWeight={800}
                    letterSpacing={1}
                  >
                    CME FEDWATCH
                  </text>
                </svg>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "#DBEAFE",
                  }}
                >
                  Dolar AS Tetap Kuat
                </div>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={24980}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "18px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderRadius: 20,
                }}
              >
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#93C5FD",
                  }}
                >
                  INDEKS DOLAR (DXY ~106)
                </span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  TEKANAN BERAT KE EMAS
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
// SCENE 5 (27060ms - 33380ms, Danger): 19-CANDLE TIGHT BREAKDOWN + VOLUME
// ============================================================================
const S5_BREAKDOWN_CANDLES = [
  { x: 46, wT: 60, wB: 108, bT: 68, bH: 24, up: false, vh: 22 },
  { x: 86, wT: 84, wB: 132, bT: 92, bH: 28, up: false, vh: 26 },
  { x: 126, wT: 80, wB: 128, bT: 88, bH: 32, up: true, vh: 28 },
  { x: 166, wT: 54, wB: 98, bT: 62, bH: 26, up: true, vh: 24 },
  { x: 206, wT: 50, wB: 92, bT: 62, bH: 14, up: false, vh: 16 },
  { x: 246, wT: 70, wB: 122, bT: 76, bH: 36, up: false, vh: 30 },
  { x: 286, wT: 88, wB: 122, bT: 96, bH: 16, up: true, vh: 18 },
  { x: 326, wT: 92, wB: 148, bT: 96, bH: 44, up: false, vh: 34 },
  { x: 366, wT: 112, wB: 152, bT: 120, bH: 20, up: true, vh: 20 },
  { x: 406, wT: 116, wB: 156, bT: 120, bH: 26, up: false, vh: 24 },
  { x: 446, wT: 126, wB: 158, bT: 136, bH: 10, up: true, vh: 14 },
  { x: 486, wT: 132, wB: 168, bT: 136, bH: 20, up: false, vh: 26 },
  { x: 526, wT: 148, wB: 232, bT: 156, bH: 66, up: false, vh: 60 },
  { x: 566, wT: 212, wB: 268, bT: 222, bH: 34, up: false, vh: 44 },
  { x: 606, wT: 226, wB: 266, bT: 236, bH: 20, up: true, vh: 22 },
  { x: 646, wT: 232, wB: 306, bT: 236, bH: 58, up: false, vh: 54 },
  { x: 686, wT: 284, wB: 338, bT: 294, bH: 32, up: false, vh: 40 },
  { x: 726, wT: 298, wB: 342, bT: 310, bH: 16, up: true, vh: 18 },
  { x: 766, wT: 306, wB: 394, bT: 310, bH: 72, up: false, vh: 62 },
];

export const Scene5TightBreakdownOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 27033 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled dynamic pacing: phase1 consolidates above $3,595 -> phase2 punches through at "jebol" (30560..33160ms)
  const pConsolidate = msProgress(absMs, 27520, 30500, EXPO_OUT);
  const pBreak = msProgress(absMs, 30560, 33100, EXPO_OUT);
  const ohlcProg = pConsolidate * (12 / 19) + pBreak * (7 / 19);

  const breachTag = msProgress(absMs, 30860, 31900, EXPO_OUT);
  // Subtle, controlled micro impulse right on breach (30860ms)
  const breachImpulse =
    absMs >= 30860 && absMs <= 31300
      ? Math.sin(((absMs - 30860) / 440) * Math.PI * 2) *
        (1 - (absMs - 30860) / 440) *
        3.2
      : 0;
  const pulse = 1 + Math.sin(frame / 4) * 0.14;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.024, y: 5, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5800, zoom: 1.032, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateY(${breachImpulse}px)`,
            }}
          >
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 28px",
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
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      letterSpacing: "0.06em",
                    }}
                  >
                    XAU/USD • M30 CRITICAL BREAKDOWN
                  </div>
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Tembus Support Kritis $3,595
                  </div>
                </div>
                <span
                  style={{
                    background: "#EF4444",
                    color: "#FFFFFF",
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  RISIKO -$95/OZ
                </span>
              </div>

              {/* 19 Tight Varied Candles + Sell Volume Histogram */}
              <svg
                width={876}
                height={510}
                viewBox="0 0 876 510"
                style={{
                  width: "100%",
                  height: "auto",
                  background: "rgba(12,4,7,0.74)",
                  borderRadius: 20,
                  border: "1px solid rgba(239,68,68,0.28)",
                }}
              >
                <line
                  x1={20}
                  y1={54}
                  x2={788}
                  y2={54}
                  stroke="rgba(255,255,255,0.08)"
                />
                <line
                  x1={20}
                  y1={154}
                  x2={788}
                  y2={154}
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  strokeDasharray="8 6"
                />
                <line
                  x1={20}
                  y1={262}
                  x2={788}
                  y2={262}
                  stroke="rgba(255,255,255,0.08)"
                />
                <line
                  x1={20}
                  y1={382}
                  x2={788}
                  y2={382}
                  stroke="rgba(252,165,165,0.35)"
                  strokeDasharray="5 5"
                />
                <line
                  x1={20}
                  y1={422}
                  x2={788}
                  y2={422}
                  stroke="rgba(255,255,255,0.12)"
                />

                <text x={802} y={60} fill="#94A3B8" fontSize={16} fontWeight={800}>
                  $3,635
                </text>
                <rect x={794} y={138} width={74} height={28} rx={6} fill="#EF4444" />
                <text
                  x={831}
                  y={157}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={15}
                  fontWeight={900}
                >
                  $3,595
                </text>
                <text x={802} y={268} fill="#94A3B8" fontSize={16} fontWeight={800}>
                  $3,545
                </text>
                <text x={802} y={388} fill="#FCA5A5" fontSize={16} fontWeight={900}>
                  $3,500
                </text>
                <text x={802} y={472} fill="#94A3B8" fontSize={14} fontWeight={800}>
                  VOL
                </text>

                <rect
                  x={20}
                  y={142}
                  width={768}
                  height={22}
                  fill="rgba(239,68,68,0.16)"
                />

                {S5_BREAKDOWN_CANDLES.map((c, idx) => {
                  const thr = idx / S5_BREAKDOWN_CANDLES.length;
                  const lp = interpolate(ohlcProg, [thr, thr + 0.08], [0, 1], {
                    easing: EXPO_OUT,
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (lp <= 0.01) return null;
                  const col = c.up ? "#3B82F6" : "#EF4444";
                  const midY = c.bT + c.bH / 2;
                  const isHeavy = idx === 12 || idx === 15 || idx === 18;
                  const volFill = isHeavy
                    ? "#EF4444"
                    : c.up
                      ? "rgba(59,130,246,0.45)"
                      : "rgba(239,68,68,0.58)";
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
                          stroke={col}
                          strokeWidth={isHeavy ? 3.5 : 3}
                          strokeLinecap="round"
                        />
                        <rect
                          x={c.x - 11}
                          y={c.bT}
                          width={22}
                          height={c.bH}
                          rx={3}
                          fill={col}
                        />
                      </g>
                      <rect
                        x={c.x - 9}
                        y={498 - c.vh * lp}
                        width={18}
                        height={c.vh * lp}
                        rx={2}
                        fill={volFill}
                      />
                    </React.Fragment>
                  );
                })}

                {breachTag > 0.04 && (
                  <g opacity={breachTag}>
                    <g transform={`translate(526, 154) scale(${pulse})`}>
                      <circle r={15} fill="rgba(239,68,68,0.36)" />
                      <circle
                        r={7}
                        fill="#FFFFFF"
                        stroke="#EF4444"
                        strokeWidth={3}
                      />
                    </g>
                    <line
                      x1={398}
                      y1={226}
                      x2={514}
                      y2={162}
                      stroke="#FCA5A5"
                      strokeWidth={2.5}
                      strokeDasharray="5 4"
                    />
                    <rect
                      x={200}
                      y={216}
                      width={212}
                      height={36}
                      rx={10}
                      fill="#DC2626"
                    />
                    <text
                      x={306}
                      y={239}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      JEBOL $3,595 DI SINI
                    </text>
                  </g>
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
                    background: "rgba(239,68,68,0.16)",
                    border: "1px solid rgba(239,68,68,0.44)",
                    borderRadius: 16,
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FECACA",
                    }}
                  >
                    BENTENG TEMBUS
                  </span>
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    $3,595
                  </span>
                </div>
                <div
                  style={{
                    background: "rgba(239,68,68,0.26)",
                    border: "1.5px solid #EF4444",
                    borderRadius: 16,
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FECACA",
                    }}
                  >
                    TARGET KOREKSI
                  </span>
                  <span
                    style={{
                      fontSize: 21,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    $3,500
                  </span>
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
// SCENE 6 (33380ms - 44880ms, Light + Floor): TILTED 2.5D DUAL-DIRECTION MAP
// ============================================================================
export const Scene6TwoWayScenarioMap: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 33367 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Curves draw dynamically from 0 starting after transition (33850ms) and peak on "EA Scalvex membaca sentimen..." (38040..44880ms)
  const buyProg = msProgress(absMs, 38240, 42400, EXPO_OUT);
  const sellProg = msProgress(absMs, 38800, 42900, EXPO_OUT);
  const twoWayHighlight = msProgress(absMs, 43560, 44700, EXPO_OUT);

  const buyPts: [number, number][] = [
    [22, 142],
    [76, 148],
    [128, 118],
    [182, 126],
    [240, 68],
    [304, 44],
  ];
  const sellPts: [number, number][] = [
    [22, 40],
    [76, 34],
    [128, 66],
    [182, 58],
    [240, 116],
    [304, 146],
  ];

  const buyHead = interpolatePolyline(buyPts, buyProg);
  const sellHead = interpolatePolyline(sellPts, sellProg);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 5200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 10800, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                transform: "perspective(1000px) rotateY(-4deg) rotateX(2deg)",
                opacity: entrySpring,
              }}
            >
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    inset: "16px -12px -14px 12px",
                    borderRadius: 30,
                    background: "rgba(30,107,255,0.16)",
                    border: "1.5px solid rgba(255,255,255,0.72)",
                  }}
                />
                <div
                  style={{
                    ...GLASS_LIGHT,
                    position: "relative",
                    padding: 30,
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
                        EA SCALVEX • BACA SENTIMEN REAL-TIME
                      </div>
                      <div
                        style={{
                          fontSize: 27,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Tangkap Arah Tanpa Tebak-Tebakan
                      </div>
                    </div>
                    <span
                      style={{
                        background: "linear-gradient(135deg, #1E6BFF, #0F3AC2)",
                        color: "#FFFFFF",
                        padding: "8px 18px",
                        borderRadius: 99,
                        fontSize: 16,
                        fontWeight: 900,
                        transform: `scale(${1 + 0.06 * twoWayHighlight})`,
                      }}
                    >
                      2-WAY AI
                    </span>
                  </div>

                  {/* Dual Branching Trajectory Cards */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 16,
                    }}
                  >
                    {/* AUTO BUY */}
                    <div
                      style={{
                        background: "#EFF6FF",
                        border: "2px solid #3B82F6",
                        borderRadius: 22,
                        padding: 22,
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
                        <span
                          style={{
                            background: "#1E6BFF",
                            color: "#FFFFFF",
                            padding: "6px 14px",
                            borderRadius: 8,
                            fontSize: 14,
                            fontWeight: 900,
                          }}
                        >
                          AUTO BUY
                        </span>
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 900,
                            color: "#1E40AF",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          +{Math.round(60 * buyProg)} PIPS
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 19,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Jika Bertahan &amp; Mantul
                      </div>

                      <svg
                        width={330}
                        height={190}
                        viewBox="0 0 330 190"
                        style={{
                          width: "100%",
                          height: "auto",
                          background: "#FFFFFF",
                          borderRadius: 16,
                          border: "1px solid #DBEAFE",
                        }}
                      >
                        <defs>
                          <clipPath id="s31BuyClip">
                            <rect x={0} y={0} width={buyHead.x + 2} height={190} />
                          </clipPath>
                        </defs>
                        <line
                          x1={16}
                          y1={146}
                          x2={314}
                          y2={146}
                          stroke="rgba(59,130,246,0.35)"
                          strokeDasharray="6 5"
                        />
                        <g clipPath="url(#s31BuyClip)">
                          <path
                            d="M 22 142 L 76 148 L 128 118 L 182 126 L 240 68 L 304 44"
                            fill="none"
                            stroke="#1E6BFF"
                            strokeWidth={6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                        {buyProg > 0.45 && (
                          <circle
                            cx={128}
                            cy={118}
                            r={9}
                            fill="#1E6BFF"
                            stroke="#FFFFFF"
                            strokeWidth={3}
                          />
                        )}
                        {buyProg > 0.02 && (
                          <circle
                            cx={buyHead.x}
                            cy={buyHead.y}
                            r={7}
                            fill="#1E40AF"
                            stroke="#FFFFFF"
                            strokeWidth={2.5}
                          />
                        )}
                        {buyProg > 0.85 && (
                          <g opacity={interpolate(buyProg, [0.85, 1], [0, 1])}>
                            <rect
                              x={132}
                              y={16}
                              width={116}
                              height={30}
                              rx={8}
                              fill="#1E40AF"
                            />
                            <text
                              x={190}
                              y={36}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize={13}
                              fontWeight={900}
                            >
                              TP $3,660
                            </text>
                          </g>
                        )}
                      </svg>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#1E40AF",
                        }}
                      >
                        <span>ENTRY: $3,600</span>
                        <span>SL TERKUNCI</span>
                      </div>
                    </div>

                    {/* AUTO SELL */}
                    <div
                      style={{
                        background: "#FEF2F2",
                        border: "2px solid #EF4444",
                        borderRadius: 22,
                        padding: 22,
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
                        <span
                          style={{
                            background: "#EF4444",
                            color: "#FFFFFF",
                            padding: "6px 14px",
                            borderRadius: 8,
                            fontSize: 14,
                            fontWeight: 900,
                          }}
                        >
                          AUTO SELL
                        </span>
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 900,
                            color: "#B91C1C",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          +{Math.round(95 * sellProg)} PIPS
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 19,
                          fontWeight: 900,
                          color: "#7F1D1D",
                        }}
                      >
                        Jika Benteng $3,595 Jebol
                      </div>

                      <svg
                        width={330}
                        height={190}
                        viewBox="0 0 330 190"
                        style={{
                          width: "100%",
                          height: "auto",
                          background: "#FFFFFF",
                          borderRadius: 16,
                          border: "1px solid #FECACA",
                        }}
                      >
                        <defs>
                          <clipPath id="s31SellClip">
                            <rect x={0} y={0} width={sellHead.x + 2} height={190} />
                          </clipPath>
                        </defs>
                        <line
                          x1={16}
                          y1={44}
                          x2={314}
                          y2={44}
                          stroke="rgba(239,68,68,0.35)"
                          strokeDasharray="6 5"
                        />
                        <g clipPath="url(#s31SellClip)">
                          <path
                            d="M 22 40 L 76 34 L 128 66 L 182 58 L 240 116 L 304 146"
                            fill="none"
                            stroke="#EF4444"
                            strokeWidth={6}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                        {sellProg > 0.45 && (
                          <circle
                            cx={128}
                            cy={66}
                            r={9}
                            fill="#EF4444"
                            stroke="#FFFFFF"
                            strokeWidth={3}
                          />
                        )}
                        {sellProg > 0.02 && (
                          <circle
                            cx={sellHead.x}
                            cy={sellHead.y}
                            r={7}
                            fill="#DC2626"
                            stroke="#FFFFFF"
                            strokeWidth={2.5}
                          />
                        )}
                        {sellProg > 0.85 && (
                          <g opacity={interpolate(sellProg, [0.85, 1], [0, 1])}>
                            <rect
                              x={132}
                              y={144}
                              width={116}
                              height={30}
                              rx={8}
                              fill="#DC2626"
                            />
                            <text
                              x={190}
                              y={164}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize={13}
                              fontWeight={900}
                            >
                              TP $3,500
                            </text>
                          </g>
                        )}
                      </svg>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#B91C1C",
                        }}
                      >
                        <span>ENTRY: $3,595</span>
                        <span>SL TERKUNCI</span>
                      </div>
                    </div>
                  </div>

                  {/* Harmonious Cobalt-White Bottom Ribbon */}
                  <div
                    style={{
                      background:
                        "linear-gradient(90deg, #DBEAFE 0%, #EFF6FF 100%)",
                      border: "1.5px solid #93C5FD",
                      borderRadius: 18,
                      padding: "18px 26px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#1E40AF",
                      }}
                    >
                      ADAPTIF NAIK MAUPUN TURUN
                    </span>
                    <span
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      ANALISA CHART XAU/USD LIVE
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
// SCENE 7 (44880ms - 53260ms, Dark): HARMONIZED ORB + 3.0s CONSOLE + SAPPHIRE BARS
// Note: Replaced glaring green/red/white contrast with cohesive Deep Sapphire & Ice-Blue 2.5D!
// ============================================================================
export const Scene7OrbConsoleHarmonized: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const barProg = msProgress(absMs, 45350, 48820, EXPO_OUT);
  const pill1Prog = msProgress(absMs, 49440, 50400, EXPO_OUT);
  const pill2Prog = msProgress(absMs, 50960, 52100, EXPO_OUT);

  const sheenShift = interpolate(absMs, [49800, 52600], [-30, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  const actions = [
    { code: "BUY", sub: "ENTRY NAIK", ms: 45500 },
    { code: "SELL", sub: "ENTRY TURUN", ms: 46120 },
    { code: "SL", sub: "BATAS RUGI", ms: 46800 },
    { code: "TP", sub: "KUNCI PROFIT", ms: 47580 },
  ];

  const execSecs = (3.0 * barProg).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.022, y: 6, curve: "expoOut" },
            { ms: 4200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7800, zoom: 1.024, y: -3, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 14 }}>
            <div
              style={{
                marginBottom: -30,
                zIndex: 2,
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
              }}
            >
              <ScalvexOrb
                size={210}
                expression="confident"
                withTie={true}
                withCard={false}
              />
            </div>

            {/* Unified Cobalt-Sapphire Execution Console */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                zIndex: 5,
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
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  PIPELINE EKSEKUSI OTOMATIS
                </span>
                <span
                  style={{
                    background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
                    border: "1px solid rgba(191,219,254,0.45)",
                    color: "#FFFFFF",
                    padding: "5px 14px",
                    borderRadius: 99,
                    fontSize: 15,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  0.0s → {execSecs} DETIK
                </span>
              </div>

              {/* Harmonized Cobalt-Ice Progress Track (Zero Neon Clashes) */}
              <div
                style={{
                  height: 10,
                  background: "rgba(147,197,253,0.14)",
                  borderRadius: 99,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${barProg * 100}%`,
                    height: "100%",
                    background:
                      "linear-gradient(90deg, #1E6BFF 0%, #60A5FA 60%, #DBEAFE 100%)",
                    borderRadius: 99,
                  }}
                />
              </div>

              {/* 4 Cohesive Sapphire Tiles Popping On Exact Words */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4,1fr)",
                  gap: 12,
                }}
              >
                {actions.map((act) => {
                  const p = msProgress(absMs, act.ms, act.ms + 380, EXPO_OUT);
                  const active = p > 0.5;
                  return (
                    <div
                      key={act.code}
                      style={{
                        background: active
                          ? "linear-gradient(155deg, rgba(37,99,235,0.48), rgba(15,43,115,0.88))"
                          : "rgba(11,31,92,0.55)",
                        border: active
                          ? "1.5px solid #93C5FD"
                          : "1px solid rgba(147,197,253,0.22)",
                        borderRadius: 16,
                        padding: "18px 8px",
                        textAlign: "center",
                        opacity: 0.25 + 0.75 * p,
                        transform: `scale(${0.90 + 0.10 * p})`,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 900,
                          color: "#FFFFFF",
                        }}
                      >
                        {act.code}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#BFDBFE",
                          marginTop: 4,
                        }}
                      >
                        {act.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2 Harmonized Sapphire Metallic Glass Shimmer Bars (No Stark White Glare) */}
            <div
              style={{
                width: "100%",
                height: 108,
                borderRadius: 24,
                position: "relative",
                overflow: "hidden",
                background:
                  "linear-gradient(118deg, rgba(37,99,235,0.88) 0%, rgba(21,62,173,0.94) 55%, rgba(12,35,104,0.98) 100%)",
                border: "1.5px solid rgba(191,219,254,0.56)",
                boxShadow: "0 20px 44px rgba(8,26,84,0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 30px",
                zIndex: 5,
                opacity: pill1Prog,
                transform: `translateY(${(1 - pill1Prog) * 26}px) scale(${0.94 + 0.06 * pill1Prog})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: `${sheenShift}%`,
                  width: "35%",
                  height: "100%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)",
                  transform: "skewX(-20deg)",
                  pointerEvents: "none",
                }}
              />
              <span
                style={{
                  fontSize: 25,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                SISTEM ANTI-MC KHUSUS XAU/USD
              </span>
              <span
                style={{
                  background: "rgba(219,234,254,0.22)",
                  border: "1px solid rgba(219,234,254,0.55)",
                  color: "#FFFFFF",
                  padding: "8px 18px",
                  borderRadius: 12,
                  fontSize: 17,
                  fontWeight: 900,
                }}
              >
                AKTIF
              </span>
            </div>

            <div
              style={{
                width: "100%",
                height: 108,
                borderRadius: 24,
                position: "relative",
                overflow: "hidden",
                background:
                  "linear-gradient(118deg, rgba(219,234,254,0.92) 0%, rgba(147,197,253,0.88) 48%, rgba(59,130,246,0.92) 100%)",
                border: "1.5px solid rgba(255,255,255,0.78)",
                boxShadow: "0 20px 44px rgba(11,40,120,0.48)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 30px",
                zIndex: 5,
                opacity: pill2Prog,
                transform: `translateY(${(1 - pill2Prog) * 26}px) scale(${0.94 + 0.06 * pill2Prog})`,
              }}
            >
              <span
                style={{
                  fontSize: 25,
                  fontWeight: 900,
                  color: "#0B1A42",
                }}
              >
                BIAYA MEMBER &amp; BAGI HASIL
              </span>
              <span
                style={{
                  background: "#0F3AC2",
                  color: "#FFFFFF",
                  padding: "8px 20px",
                  borderRadius: 12,
                  fontSize: 18,
                  fontWeight: 900,
                }}
              >
                RP 0
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (53260ms - 57060ms, Light + Floor): LUMINOUS SAPPHIRE HORIZON CTA
// ============================================================================
export const Scene8SapphireHorizonCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 53267 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const sheenLeft = interpolate(absMs, [53800, 56600], [-30, 125], {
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
            { ms: 0, zoom: 1.028, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                width: "100%",
                position: "relative",
                opacity: ctaSpring,
                transform: `scale(${0.90 + 0.10 * ctaSpring})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "18px -14px -16px 14px",
                  borderRadius: 36,
                  background: "rgba(30,107,255,0.20)",
                  border: "1.5px solid rgba(255,255,255,0.75)",
                }}
              />
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: "44px 38px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                <span
                  style={{
                    background: "#EFF6FF",
                    border: "1.5px solid #93C5FD",
                    color: "#1E40AF",
                    padding: "8px 24px",
                    borderRadius: 99,
                    fontSize: 17,
                    fontWeight: 900,
                    letterSpacing: "0.04em",
                  }}
                >
                  EA 925 • SPESIALIS XAU/USD
                </span>

                <div
                  style={{
                    width: "100%",
                    position: "relative",
                    overflow: "hidden",
                    background:
                      "linear-gradient(125deg, #1E6BFF 0%, #0F3AC2 100%)",
                    borderRadius: 26,
                    padding: "28px 24px",
                    boxShadow: "0 22px 48px rgba(15,58,194,0.34)",
                    color: "#FFFFFF",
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
                        "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
                      transform: "skewX(-22deg)",
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    style={{
                      fontSize: 74,
                      fontWeight: 900,
                      letterSpacing: "-0.025em",
                      lineHeight: 1,
                    }}
                  >
                    EA SCALVEX
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 700,
                      color: "#DBEAFE",
                      marginTop: 8,
                    }}
                  >
                    Robot Trading Canggih Anti-MC
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 14,
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      background: "#EFF6FF",
                      border: "1.5px solid #BFDBFE",
                      borderRadius: 18,
                      padding: "18px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1E6BFF",
                      }}
                    >
                      EKSEKUSI AI
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#0B1A42",
                        marginTop: 2,
                      }}
                    >
                      3 DETIK
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#EFF6FF",
                      border: "1.5px solid #BFDBFE",
                      borderRadius: 18,
                      padding: "18px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1E6BFF",
                      }}
                    >
                      MEMBER &amp; PROFIT
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#0B1A42",
                        marginTop: 2,
                      }}
                    >
                      RP 0
                    </div>
                  </div>
                  <div
                    style={{
                      background: "linear-gradient(135deg, #DBEAFE, #EFF6FF)",
                      border: "1.5px solid #3B82F6",
                      borderRadius: 18,
                      padding: "18px 10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#1E40AF",
                      }}
                    >
                      SITUS RESMI
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#0B1A42",
                        marginTop: 2,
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
