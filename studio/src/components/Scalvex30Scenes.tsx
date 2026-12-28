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
    "linear-gradient(155deg, rgba(16, 46, 126, 0.84) 0%, rgba(7, 19, 54, 0.96) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.36)",
  borderTop: "2px solid rgba(219, 234, 254, 0.62)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.72)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.92) 0%, rgba(20, 6, 9, 0.97) 100%)",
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

// ============================================================================
// SCENE 1 (0ms - 5100ms): DUAL SVG WAVEFORM — FEELING VS DATA HISTORIS (Light)
// ============================================================================
const S1_FEELING_PTS: Array<[number, number]> = [
  [24, 118],
  [92, 66],
  [164, 108],
  [240, 44],
  [318, 146],
  [392, 82],
  [468, 152],
  [544, 114],
  [620, 168],
  [698, 102],
  [774, 176],
  [842, 134],
];

function buildPolylinePoints(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x},${y}`).join(" ");
}

function samplePolylineY(pts: Array<[number, number]>, targetX: number): number {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    if (targetX >= x1 && targetX <= x2) {
      const t = (targetX - x1) / Math.max(1, x2 - x1);
      return y1 + (y2 - y1) * t;
    }
  }
  return pts[pts.length - 1][1];
}

export const Scene1FeelingVsDataWaves: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Wave animations strictly start from 0:
  // Jagged red FEELING wave peaks at 2200ms ("feeling"), finishes by 3300ms
  const redWaveProg = msProgress(absMs, 180, 2900, EXPO_OUT);
  // Smooth cobalt SISTEM DATA HISTORIS wave rises during 2600..4720ms ("menit ke menit")
  const blueWaveProg = msProgress(absMs, 2600, 4680, EXPO_OUT);
  const contrastPop = msProgress(absMs, 2100, 2750, EXPO_OUT);

  const redTipX = 24 + (842 - 24) * redWaveProg;
  const redTipY = samplePolylineY(S1_FEELING_PTS, redTipX);
  const redDotPulse = 1 + 0.14 * Math.sin(frame / 4);

  const blueTipX = 24 + (842 - 24) * blueWaveProg;
  // Smooth upward curve y = 170 - 122 * t - 10 * sin(t * pi)
  const blueTipY =
    170 - 122 * blueWaveProg - 10 * Math.sin(blueWaveProg * Math.PI);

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
            { ms: 2200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4600, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 0 }}>
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "24px 24px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                position: "relative",
                transform: `scale(${0.96 + 0.04 * entrySpring})`,
              }}
            >
              {/* TOP WAVE PANEL: FEELING (Jagged Red) */}
              <div
                style={{
                  background:
                    "linear-gradient(160deg, rgba(254, 242, 242, 0.96) 0%, rgba(254, 226, 226, 0.72) 100%)",
                  border: "1.5px solid rgba(239, 68, 68, 0.28)",
                  borderRadius: 22,
                  padding: "18px 20px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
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
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#DC2626",
                      letterSpacing: "0.03em",
                    }}
                  >
                    FEELING (SENIN → JUMAT)
                  </span>
                  <span
                    style={{
                      background: "#EF4444",
                      color: "#FFFFFF",
                      padding: "6px 14px",
                      borderRadius: 99,
                      fontSize: 13,
                      fontWeight: 900,
                      letterSpacing: "0.04em",
                      boxShadow: "0 6px 16px rgba(239, 68, 68, 0.30)",
                    }}
                  >
                    LABIL TIAP JAM
                  </span>
                </div>

                <svg
                  width={866}
                  height={210}
                  viewBox="0 0 866 210"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="s30RedArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(239, 68, 68, 0.28)" />
                      <stop offset="100%" stopColor="rgba(239, 68, 68, 0.01)" />
                    </linearGradient>
                    <clipPath id="s30RedWaveClip">
                      <rect x={0} y={0} width={866 * redWaveProg} height={210} />
                    </clipPath>
                  </defs>

                  {/* Baseline grid lines */}
                  {[52, 105, 158].map((gy) => (
                    <line
                      key={gy}
                      x1={20}
                      y1={gy}
                      x2={846}
                      y2={gy}
                      stroke="rgba(239, 68, 68, 0.14)"
                      strokeDasharray="6 6"
                    />
                  ))}

                  <g clipPath="url(#s30RedWaveClip)">
                    <polygon
                      points={`24,195 ${buildPolylinePoints(S1_FEELING_PTS)} 842,195`}
                      fill="url(#s30RedArea)"
                    />
                    <polyline
                      points={buildPolylinePoints(S1_FEELING_PTS)}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth={5.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </g>

                  {redWaveProg > 0.26 && (
                    <g opacity={msProgress(absMs, 750, 1200)}>
                      <rect
                        x={204}
                        y={10}
                        width={72}
                        height={24}
                        rx={8}
                        fill="#FEE2E2"
                        stroke="#FCA5A5"
                      />
                      <text
                        x={240}
                        y={27}
                        textAnchor="middle"
                        fill="#DC2626"
                        fontSize={13}
                        fontWeight={900}
                      >
                        FOMO
                      </text>
                    </g>
                  )}

                  {redWaveProg > 0.62 && (
                    <g opacity={msProgress(absMs, 1750, 2200)}>
                      <rect
                        x={430}
                        y={166}
                        width={76}
                        height={24}
                        rx={8}
                        fill="#FEE2E2"
                        stroke="#FCA5A5"
                      />
                      <text
                        x={468}
                        y={183}
                        textAnchor="middle"
                        fill="#B91C1C"
                        fontSize={13}
                        fontWeight={900}
                      >
                        STRES
                      </text>
                    </g>
                  )}

                  {redWaveProg > 0.02 && (
                    <g transform={`translate(${redTipX}, ${redTipY}) scale(${redDotPulse})`}>
                      <circle r={14} fill="rgba(239, 68, 68, 0.26)" />
                      <circle r={6.5} fill="#FFFFFF" stroke="#EF4444" strokeWidth={3} />
                    </g>
                  )}
                </svg>
              </div>

              {/* CENTER DIVIDER BADGE */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  margin: "-2px 0",
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: "rgba(15, 58, 194, 0.16)",
                  }}
                />
                <div
                  style={{
                    background: "#0B1A42",
                    color: "#FFFFFF",
                    padding: "8px 24px",
                    borderRadius: 99,
                    fontSize: 15,
                    fontWeight: 900,
                    letterSpacing: "0.08em",
                    boxShadow: "0 10px 24px rgba(11, 26, 66, 0.28)",
                    transform: `scale(${0.92 + 0.08 * contrastPop})`,
                  }}
                >
                  KONTRAST SISTEM
                </div>
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: "rgba(15, 58, 194, 0.16)",
                  }}
                />
              </div>

              {/* BOTTOM WAVE PANEL: SISTEM DATA HISTORIS (Smooth Rising Cobalt) */}
              <div
                style={{
                  background:
                    "linear-gradient(160deg, rgba(239, 246, 255, 0.96) 0%, rgba(219, 234, 254, 0.84) 100%)",
                  border: "1.5px solid rgba(59, 130, 246, 0.34)",
                  borderRadius: 22,
                  padding: "18px 20px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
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
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#0F3AC2",
                      letterSpacing: "0.03em",
                    }}
                  >
                    SISTEM DATA HISTORIS
                  </span>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "6px 14px",
                      borderRadius: 99,
                      fontSize: 13,
                      fontWeight: 900,
                      letterSpacing: "0.04em",
                      boxShadow: "0 6px 16px rgba(30, 107, 255, 0.30)",
                    }}
                  >
                    TERUKUR &amp; STABIL
                  </span>
                </div>

                <svg
                  width={866}
                  height={210}
                  viewBox="0 0 866 210"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="s30BlueArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(30, 107, 255, 0.30)" />
                      <stop offset="100%" stopColor="rgba(30, 107, 255, 0.02)" />
                    </linearGradient>
                    <clipPath id="s30BlueWaveClip">
                      <rect x={0} y={0} width={866 * blueWaveProg} height={210} />
                    </clipPath>
                  </defs>

                  {[52, 105, 158].map((gy) => (
                    <line
                      key={gy}
                      x1={20}
                      y1={gy}
                      x2={846}
                      y2={gy}
                      stroke="rgba(30, 107, 255, 0.14)"
                      strokeDasharray="6 6"
                    />
                  ))}

                  <g clipPath="url(#s30BlueWaveClip)">
                    <path
                      d="M 24 170 C 220 142, 460 96, 842 48 L 842 195 L 24 195 Z"
                      fill="url(#s30BlueArea)"
                    />
                    <path
                      d="M 24 170 C 220 142, 460 96, 842 48"
                      fill="none"
                      stroke="#1E6BFF"
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  </g>

                  {blueWaveProg > 0.02 && (
                    <g transform={`translate(${blueTipX}, ${blueTipY})`}>
                      <circle r={15} fill="rgba(30, 107, 255, 0.24)" />
                      <circle r={7} fill="#FFFFFF" stroke="#1E6BFF" strokeWidth={3.5} />
                    </g>
                  )}
                </svg>
              </div>

              {/* ATTACHED FOOTER BAR */}
              <div
                style={{
                  background: "#0B1A42",
                  borderRadius: 18,
                  padding: "16px 24px",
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
                    letterSpacing: "0.04em",
                  }}
                >
                  MOOD MANUSIA FLUKTUATIF
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.04em",
                  }}
                >
                  ATURAN DATA TIDAK BERUBAH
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
// SCENE 2 (4633ms - 15600ms): WEEKLY PNL COLLAPSE (Dark)
// ============================================================================
const S2_DAYS: Array<{
  day: string;
  pct: number;
  label: string;
  startMs: number;
  endMs: number;
}> = [
  { day: "SEN", pct: 3.1, label: "+3.1%", startMs: 5300, endMs: 7000 },
  { day: "SEL", pct: 2.0, label: "+2.0%", startMs: 6500, endMs: 8060 },
  { day: "RAB", pct: -1.2, label: "-1.2%", startMs: 8350, endMs: 8980 },
  { day: "KAM", pct: -4.4, label: "-4.4%", startMs: 8950, endMs: 9650 },
  { day: "JUM", pct: -11.5, label: "-11.5%", startMs: 9500, endMs: 10380 },
];

export const Scene2WeeklyPnlCollapse: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 4633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  const baselineY = 178;
  const pxPerPctUp = 28; // +3.1% -> ~87px up
  const pxPerPctDown = 26; // -11.5% -> ~299px down

  const dayStates = S2_DAYS.map((d, idx) => {
    const p = msProgress(absMs, d.startMs, d.endMs, EXPO_OUT);
    const val = d.pct * p;
    const isPos = d.pct >= 0;
    const barH = Math.abs(val) * (isPos ? pxPerPctUp : pxPerPctDown);
    const xCenter = 112 + idx * 158;
    const tipY = isPos ? baselineY - barH : baselineY + barH;
    return { ...d, p, val, isPos, barH, xCenter, tipY };
  });

  const netPct = dayStates.reduce((acc, s) => acc + s.val, 0);
  const netStr = `${netPct >= 0 ? "+" : ""}${netPct.toFixed(1)}%`;

  const hancurSlam = msProgress(absMs, 9850, 10450, EXPO_OUT);
  const instinctHoldReveal = msProgress(absMs, 12800, 13650, EXPO_OUT);
  const dangerPulse = 0.72 + 0.28 * Math.sin(frame / 4);

  // Subtle camera shake on Friday collapse
  const shakeEnv = interpolate(absMs, [9700, 10150, 10700], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.3) * 6 * shakeEnv;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6200, zoom: 1.024, y: -3, curve: "expoOut" },
            { ms: 9600, zoom: 1.032, y: -6, curve: "appleFluid" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            {/* Main Weekly Collapse Terminal */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "28px 28px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.08em",
                    }}
                  >
                    REKAP MINGGUAN TRADING INSTING
                  </div>
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    PERFORMA RUNTUH MENJELANG JUMAT
                  </div>
                </div>
                <span
                  style={{
                    background:
                      netPct < 0
                        ? "rgba(220, 38, 38, 0.92)"
                        : "rgba(30, 107, 255, 0.92)",
                    color: "#FFFFFF",
                    padding: "9px 16px",
                    borderRadius: 12,
                    fontSize: 16,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                    boxShadow:
                      netPct < 0
                        ? `0 0 ${Math.round(24 * dangerPulse)}px rgba(239, 68, 68, 0.48)`
                        : "0 8px 20px rgba(30, 107, 255, 0.35)",
                  }}
                >
                  AKHIR PEKAN {netStr}
                </span>
              </div>

              {/* Weekly Bars Plot */}
              <svg
                width={896}
                height={530}
                viewBox="0 0 896 530"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="s30PosBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#1E6BFF" />
                  </linearGradient>
                  <linearGradient id="s30NegBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F87171" />
                    <stop offset="100%" stopColor="#B91C1C" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[66, 122, 234, 316, 404, 488].map((gy) => (
                  <line
                    key={gy}
                    x1={56}
                    y1={gy}
                    x2={852}
                    y2={gy}
                    stroke="rgba(147, 197, 253, 0.10)"
                    strokeDasharray="6 6"
                  />
                ))}

                {/* 0.0% Reference Baseline */}
                <line
                  x1={56}
                  y1={baselineY}
                  x2={852}
                  y2={baselineY}
                  stroke="rgba(219, 234, 254, 0.45)"
                  strokeWidth={2}
                />
                <text
                  x={12}
                  y={baselineY + 5}
                  fill="#93C5FD"
                  fontSize={15}
                  fontWeight={800}
                >
                  0.0%
                </text>

                {/* Bars growing smoothly from 0 */}
                {dayStates.map((d) => {
                  const barW = 94;
                  const bx = d.xCenter - barW / 2;
                  const by = d.isPos ? baselineY - d.barH : baselineY;
                  const valText = `${d.val >= 0 ? "+" : ""}${d.val.toFixed(1)}%`;
                  const labelY = d.isPos ? by - 14 : by + d.barH + 26;
                  const isFriday = d.day === "JUM";

                  return (
                    <g key={d.day}>
                      {d.barH > 1 && (
                        <rect
                          x={bx}
                          y={by}
                          width={barW}
                          height={d.barH}
                          rx={10}
                          fill={d.isPos ? "url(#s30PosBar)" : "url(#s30NegBar)"}
                          stroke={
                            d.isPos
                              ? "rgba(191, 219, 254, 0.65)"
                              : "rgba(254, 202, 202, 0.55)"
                          }
                          strokeWidth={1.5}
                        />
                      )}

                      {/* Value readout */}
                      {d.p > 0.03 && (
                        <text
                          x={d.xCenter}
                          y={labelY}
                          textAnchor="middle"
                          fill={d.isPos ? "#DBEAFE" : "#FCA5A5"}
                          fontSize={isFriday ? 23 : 20}
                          fontWeight={900}
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {valText}
                        </text>
                      )}

                      {/* Day label */}
                      <text
                        x={d.xCenter}
                        y={baselineY + (d.isPos ? 28 : -16)}
                        textAnchor="middle"
                        fill={isFriday ? "#FCA5A5" : "#FFFFFF"}
                        fontSize={17}
                        fontWeight={900}
                        letterSpacing="0.06em"
                      >
                        {d.day}
                      </text>
                    </g>
                  );
                })}

                {/* Connecting dashed trajectory line through tips */}
                {dayStates[0].p > 0.2 && (
                  <polyline
                    points={dayStates
                      .filter((d) => d.p > 0.05)
                      .map((d) => `${d.xCenter},${d.tipY}`)
                      .join(" ")}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.62)"
                    strokeWidth={2.5}
                    strokeDasharray="6 6"
                  />
                )}

                {dayStates.map((d) =>
                  d.p > 0.1 ? (
                    <circle
                      key={`dot-${d.day}`}
                      cx={d.xCenter}
                      cy={d.tipY}
                      r={6}
                      fill={d.isPos ? "#93C5FD" : "#EF4444"}
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                  ) : null
                )}

                {/* Friday HANCUR slam tag */}
                {hancurSlam > 0.05 && (
                  <g
                    opacity={hancurSlam}
                    transform={`translate(${dayStates[4].xCenter}, 512) scale(${0.86 + 0.14 * hancurSlam})`}
                  >
                    <rect
                      x={-68}
                      y={-18}
                      width={136}
                      height={32}
                      rx={10}
                      fill="#DC2626"
                      stroke="#FECACA"
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                      letterSpacing="0.08em"
                    >
                      HANCUR
                    </text>
                  </g>
                )}
              </svg>

              {/* Attached Footer Strip */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 14,
                  borderTop: "1.5px solid rgba(147, 197, 253, 0.18)",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    EFEK LELAH &amp; STRES
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#FFFFFF" }}>
                    Insting Memburuk Seiring Jam Terbang Harian
                  </div>
                </div>
                <span
                  style={{
                    color: "#EF4444",
                    fontSize: 22,
                    fontWeight: 900,
                    letterSpacing: "0.06em",
                    opacity: 0.4 + 0.6 * hancurSlam,
                  }}
                >
                  HANCUR
                </span>
              </div>
            </div>

            {/* Secondary Beat Card holding through "tebakan instinct selalu akurat... pasar Gold" */}
            <VoSyncedReveal
              triggerMs={12600}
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
                  borderColor: `rgba(248, 113, 113, ${(0.28 + 0.42 * instinctHoldReveal).toFixed(2)})`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      letterSpacing: "0.08em",
                    }}
                  >
                    MITOS JAM TERBANG VS PASAR GOLD
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    Jam Terbang Tinggi ≠ Tebakan Selalu Akurat
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(239, 68, 68, 0.20)",
                    border: "1.5px solid #EF4444",
                    color: "#FECACA",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 16,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  XAU/USD TIDAK TERTEBAK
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
// SCENE 3 (15133ms - 20600ms): CHOPPY 20-CANDLE WHIPSAW OHLC (Danger)
// ============================================================================
type ChoppyBar = {
  x: number;
  wTop: number;
  wBot: number;
  bTop: number;
  bH: number;
  up: boolean;
};

const S3_CHOPPY_CANDLES: ChoppyBar[] = [
  { x: 42, wTop: 220, wBot: 298, bTop: 242, bH: 38, up: true },
  { x: 78, wTop: 184, wBot: 258, bTop: 204, bH: 38, up: true },
  { x: 114, wTop: 146, wBot: 218, bTop: 166, bH: 38, up: true },
  { x: 150, wTop: 108, wBot: 178, bTop: 122, bH: 40, up: true },
  { x: 186, wTop: 122, wBot: 228, bTop: 142, bH: 64, up: false },
  { x: 222, wTop: 196, wBot: 288, bTop: 210, bH: 58, up: false },
  { x: 258, wTop: 248, wBot: 344, bTop: 268, bH: 54, up: false },
  { x: 294, wTop: 288, wBot: 362, bTop: 310, bH: 32, up: false },
  { x: 330, wTop: 224, wBot: 322, bTop: 242, bH: 64, up: true },
  { x: 366, wTop: 172, wBot: 256, bTop: 188, bH: 52, up: true },
  { x: 402, wTop: 132, wBot: 202, bTop: 146, bH: 42, up: true },
  { x: 438, wTop: 112, wBot: 176, bTop: 128, bH: 34, up: true },
  { x: 474, wTop: 128, wBot: 238, bTop: 148, bH: 68, up: false },
  { x: 510, wTop: 206, wBot: 302, bTop: 222, bH: 60, up: false },
  { x: 546, wTop: 264, wBot: 356, bTop: 282, bH: 56, up: false },
  { x: 582, wTop: 318, wBot: 404, bTop: 334, bH: 52, up: false },
  { x: 618, wTop: 344, wBot: 416, bTop: 364, bH: 32, up: false },
  { x: 654, wTop: 326, wBot: 398, bTop: 346, bH: 34, up: true },
  { x: 690, wTop: 344, wBot: 432, bTop: 362, bH: 50, up: false },
  { x: 726, wTop: 374, wBot: 452, bTop: 394, bH: 42, up: false },
];

export const Scene3ChoppyGuessOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 15133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles & -$940 start strictly from 0 after 14-frame transition (15600ms)
  const ohlcProg = msProgress(absMs, 15620, 19850, FLUID_EASE);
  const lossUsd = Math.round(940 * ohlcProg);
  const livePrice = (2648.6 - 32.2 * ohlcProg).toFixed(1);
  const livePriceY = interpolate(ohlcProg, [0, 1], [238, 404], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Callout whiplashes synced to "suasana hati, stres, dan kelelahan" (17600..20000ms)
  const tag1Buy = msProgress(absMs, 16650, 17300, EXPO_OUT);
  const tag2Panik = msProgress(absMs, 17600, 18250, EXPO_OUT);
  const tag3Buy = msProgress(absMs, 18450, 19050, EXPO_OUT);
  const tag4Panik = msProgress(absMs, 19200, 19900, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4600, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 26px 22px",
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
                      color: "#FCA5A5",
                      letterSpacing: "0.08em",
                    }}
                  >
                    XAU/USD • M5 • TRADING TANPA SISTEM
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    JEBAKAN FOMO &amp; PANIK CUT BERUNTUN
                  </div>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 15,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  INSTING RUSAK
                </span>
              </div>

              {/* 20-Candle Choppy Plot Full Width */}
              <svg
                width={896}
                height={510}
                viewBox="0 0 896 510"
                style={{ width: "100%", height: "auto" }}
              >
                {[110, 198, 286, 374, 456].map((gy, idx) => {
                  const labels = ["2,654", "2,644", "2,634", "2,624", "2,616"];
                  return (
                    <g key={gy}>
                      <line
                        x1={16}
                        y1={gy}
                        x2={772}
                        y2={gy}
                        stroke="rgba(254, 202, 202, 0.14)"
                        strokeDasharray="6 6"
                      />
                      <text
                        x={786}
                        y={gy + 6}
                        fill="#FCA5A5"
                        fontSize={16}
                        fontWeight={700}
                      >
                        {labels[idx]}
                      </text>
                    </g>
                  );
                })}

                {S3_CHOPPY_CANDLES.map((c, idx) => {
                  const threshold = idx / S3_CHOPPY_CANDLES.length;
                  const localP = interpolate(
                    ohlcProg,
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

                {/* Whiplash Marker 1: TEBAK BUY */}
                {tag1Buy > 0.04 && (
                  <g
                    opacity={tag1Buy}
                    transform={`translate(150, 74) scale(${0.86 + 0.14 * tag1Buy})`}
                  >
                    <rect
                      x={-68}
                      y={-18}
                      width={136}
                      height={32}
                      rx={8}
                      fill="#1E40AF"
                      stroke="#93C5FD"
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      TEBAK BUY
                    </text>
                    <circle cx={0} cy={34} r={6} fill="#3B82F6" stroke="#FFF" strokeWidth={2} />
                  </g>
                )}

                {/* Whiplash Marker 2: PANIK CUT */}
                {tag2Panik > 0.04 && (
                  <g
                    opacity={tag2Panik}
                    transform={`translate(294, 396) scale(${0.86 + 0.14 * tag2Panik})`}
                  >
                    <circle cx={0} cy={-34} r={6} fill="#EF4444" stroke="#FFF" strokeWidth={2} />
                    <rect
                      x={-68}
                      y={-16}
                      width={136}
                      height={32}
                      rx={8}
                      fill="#DC2626"
                      stroke="#FECACA"
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      PANIK CUT
                    </text>
                  </g>
                )}

                {/* Whiplash Marker 3: TEBAK BUY */}
                {tag3Buy > 0.04 && (
                  <g
                    opacity={tag3Buy}
                    transform={`translate(438, 76) scale(${0.86 + 0.14 * tag3Buy})`}
                  >
                    <rect
                      x={-68}
                      y={-18}
                      width={136}
                      height={32}
                      rx={8}
                      fill="#1E40AF"
                      stroke="#93C5FD"
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      TEBAK BUY
                    </text>
                    <circle cx={0} cy={36} r={6} fill="#3B82F6" stroke="#FFF" strokeWidth={2} />
                  </g>
                )}

                {/* Whiplash Marker 4: PANIK CUT */}
                {tag4Panik > 0.04 && (
                  <g
                    opacity={tag4Panik}
                    transform={`translate(618, 456) scale(${0.86 + 0.14 * tag4Panik})`}
                  >
                    <circle cx={0} cy={-38} r={6} fill="#EF4444" stroke="#FFF" strokeWidth={2} />
                    <rect
                      x={-68}
                      y={-16}
                      width={136}
                      height={32}
                      rx={8}
                      fill="#DC2626"
                      stroke="#FECACA"
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={14}
                      fontWeight={900}
                    >
                      PANIK CUT
                    </text>
                  </g>
                )}

                {/* Live Price Pill */}
                <g transform={`translate(780, ${livePriceY})`}>
                  <rect x={0} y={0} width={104} height={32} rx={8} fill="#EF4444" />
                  <text
                    x={52}
                    y={22}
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

            {/* Attached Bottom Loss Counter Bar */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "22px 28px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: entrySpring,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#FCA5A5",
                    letterSpacing: "0.06em",
                  }}
                >
                  KEPUTUSAN BERUBAH TIAP MENIT
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                  BELI DI PUCUK, CUT LOSS DI DASAR
                </div>
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#EF4444",
                  fontVariantNumeric: "tabular-nums",
                  textShadow: "0 0 22px rgba(239, 68, 68, 0.45)",
                }}
              >
                -${lossUsd}
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (20133ms - 31033ms): BACKTEST PROCESSOR CARD (Dark)
// ============================================================================
export const Scene4BacktestProcessorCard: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 20133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Curve & gauges strictly start from 0 after 14-frame transition (20600ms)
  const curveProg = msProgress(absMs, 20700, 24820, EXPO_OUT);
  const g1Prog = msProgress(absMs, 22450, 24600, EXPO_OUT);
  const g2Prog = msProgress(absMs, 23200, 25600, EXPO_OUT);
  const g3Prog = msProgress(absMs, 24100, 26700, EXPO_OUT);
  const consistencyFocus = msProgress(absMs, 26680, 28440, EXPO_OUT);

  const radius = 58;
  const circ = 2 * Math.PI * radius;

  const gauges = [
    {
      label: "WIN RATE",
      targetPct: 0.742,
      display: `${(74.2 * g1Prog).toFixed(1)}%`,
      prog: g1Prog,
      color: "#60A5FA",
      sub: "WIN RATE 74.2%",
    },
    {
      label: "PROFIT FACTOR",
      targetPct: 0.82,
      display: (2.48 * g2Prog).toFixed(2),
      prog: g2Prog,
      color: "#38BDF8",
      sub: "PROFIT FACTOR 2.48",
    },
    {
      label: "MAX DRAWDOWN",
      targetPct: 0.24,
      display: `${(3.8 * g3Prog).toFixed(1)}%`,
      prog: g3Prog,
      color: "#34D399",
      sub: "MAX DD 3.8%",
    },
  ];

  const eqPts: [number, number][] = [
    [24, 236],
    [126, 198],
    [196, 214],
    [322, 154],
    [394, 172],
    [532, 102],
    [612, 118],
    [738, 60],
    [808, 44],
  ];
  const segFloat = curveProg * (eqPts.length - 1);
  const segIdx = Math.min(eqPts.length - 2, Math.floor(segFloat));
  const segT = segFloat - segIdx;
  const tipX = eqPts[segIdx][0] + (eqPts[segIdx + 1][0] - eqPts[segIdx][0]) * segT;
  const tipY = eqPts[segIdx][1] + (eqPts[segIdx + 1][1] - eqPts[segIdx][1]) * segT;
  const eqLineD = eqPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const eqAreaD = `${eqLineD} L 808 248 L 24 248 Z`;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            {/* Backtest Processor Card */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "28px 28px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Header */}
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
                      letterSpacing: "0.08em",
                    }}
                  >
                    MESIN BACKTEST • EA 925
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#FFFFFF" }}>
                    UJI DATA HISTORIS TERUKUR
                  </div>
                </div>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "8px 18px",
                    borderRadius: 99,
                    fontSize: 15,
                    fontWeight: 900,
                    boxShadow: "0 8px 20px rgba(30, 107, 255, 0.40)",
                  }}
                >
                  MULTI-TAHUN
                </span>
              </div>

              {/* Equity Curve Box */}
              <div
                style={{
                  background: "rgba(5, 14, 42, 0.78)",
                  border: "1px solid rgba(147, 197, 253, 0.25)",
                  borderRadius: 20,
                  padding: "16px 18px 10px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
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
                      fontSize: 13,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    KURVA EKUITAS HISTORIS XAU/USD
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 900,
                      color: "#6EE7B7",
                      letterSpacing: "0.05em",
                    }}
                  >
                    VALIDASI KONSISTEN ✓
                  </span>
                </div>

                <svg
                  width={832}
                  height={264}
                  viewBox="0 0 832 264"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="s30EqFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(59, 130, 246, 0.40)" />
                      <stop offset="100%" stopColor="rgba(59, 130, 246, 0.02)" />
                    </linearGradient>
                    <clipPath id="s30EqClip">
                      <rect x={0} y={0} width={tipX} height={264} />
                    </clipPath>
                  </defs>

                  {[56, 118, 180, 240].map((gy) => (
                    <line
                      key={gy}
                      x1={20}
                      y1={gy}
                      x2={812}
                      y2={gy}
                      stroke="rgba(147, 197, 253, 0.12)"
                      strokeDasharray="6 6"
                    />
                  ))}

                  <g clipPath="url(#s30EqClip)">
                    <path
                      d={eqAreaD}
                      fill="url(#s30EqFill)"
                    />
                    <path
                      d={eqLineD}
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {curveProg > 0.02 && (
                    <g transform={`translate(${tipX}, ${tipY})`}>
                      <circle r={15} fill="rgba(96, 165, 250, 0.28)" />
                      <circle r={7} fill="#FFFFFF" stroke="#3B82F6" strokeWidth={3.5} />
                    </g>
                  )}
                </svg>
              </div>

              {/* 3 Animated SVG Radial Gauges filling strictly from 0 */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 14,
                }}
              >
                {gauges.map((g) => {
                  const filledLen = circ * g.targetPct * g.prog;
                  return (
                    <div
                      key={g.sub}
                      style={{
                        background: "rgba(5, 14, 42, 0.78)",
                        border: "1px solid rgba(147, 197, 253, 0.26)",
                        borderRadius: 20,
                        padding: "18px 12px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <svg width={152} height={152} viewBox="0 0 152 152">
                        <circle
                          cx={76}
                          cy={76}
                          r={radius}
                          fill="none"
                          stroke="rgba(147, 197, 253, 0.16)"
                          strokeWidth={12}
                        />
                        <circle
                          cx={76}
                          cy={76}
                          r={radius}
                          fill="none"
                          stroke={g.color}
                          strokeWidth={12}
                          strokeLinecap="round"
                          strokeDasharray={`${filledLen} ${circ}`}
                          transform="rotate(-90 76 76)"
                        />
                        <text
                          x={76}
                          y={84}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize={28}
                          fontWeight={900}
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {g.display}
                        </text>
                      </svg>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 900,
                          color: "#DBEAFE",
                          letterSpacing: "0.04em",
                          textAlign: "center",
                        }}
                      >
                        {g.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer Telemetry */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 12,
                  borderTop: "1.5px solid rgba(147, 197, 253, 0.18)",
                }}
              >
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.05em",
                  }}
                >
                  STATISTIK TERBUKTI SEBELUM LIVE
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.05em",
                  }}
                >
                  NOL TEBAK-TEBAKAN
                </span>
              </div>
            </div>

            {/* Re-Hook Strip synced to "konsistensi sistem berbasis data" (26680..30640ms) */}
            <VoSyncedReveal
              triggerMs={26680}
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
                  borderColor: `rgba(96, 165, 250, ${(0.36 + 0.44 * consistencyFocus).toFixed(2)})`,
                  boxShadow: `0 22px 48px rgba(2, 6, 23, 0.65), 0 0 ${Math.round(28 * consistencyFocus)}px rgba(30, 107, 255, 0.30)`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.08em",
                    }}
                  >
                    KONSISTENSI SISTEM BERBASIS DATA
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    Tanpa Menebak Arah Market Sendirian
                  </div>
                </div>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "9px 18px",
                    borderRadius: 12,
                    fontSize: 15,
                    fontWeight: 900,
                    whiteSpace: "nowrap",
                  }}
                >
                  TERUJI OTOMATIS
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
// SCENE 5 (30567ms - 37067ms): 5-DAY CONSISTENCY VERIFICATION LADDER (Light)
// ============================================================================
const S5_DAYS = [
  { label: "HARI 1", pct: 1.9, maxFill: 58, startMs: 31250, endMs: 32200 },
  { label: "HARI 2", pct: 2.1, maxFill: 66, startMs: 32100, endMs: 33150 },
  { label: "HARI 3", pct: 2.2, maxFill: 74, startMs: 33050, endMs: 34100 },
  { label: "HARI 4", pct: 2.4, maxFill: 83, startMs: 34000, endMs: 35050 },
  { label: "HARI 5", pct: 2.6, maxFill: 94, startMs: 35050, endMs: 36300 },
];

export const Scene5FiveDayLadder: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 30567 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  const rungStates = S5_DAYS.map((d) => {
    const p = msProgress(absMs, d.startMs, d.endMs, EXPO_OUT);
    const val = d.pct * p;
    const widthPct = d.maxFill * p;
    return { ...d, p, val, widthPct };
  });

  const totalPct = rungStates.reduce((acc, r) => acc + r.val, 0);
  const badgePop = msProgress(absMs, 35140, 36400, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5400, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "30px 28px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 20,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Header */}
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
                      color: "#3B82F6",
                      letterSpacing: "0.08em",
                    }}
                  >
                    TANGGA VERIFIKASI PERFORMA
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#0B1A42" }}>
                    TERBUKTI 5 HARI
                  </div>
                </div>
                <div
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "10px 22px",
                    borderRadius: 16,
                    fontSize: 28,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                    boxShadow: `0 12px 26px rgba(30, 107, 255, ${(0.28 + 0.28 * badgePop).toFixed(2)})`,
                    transform: `scale(${0.96 + 0.06 * badgePop})`,
                  }}
                >
                  +{totalPct.toFixed(1)}%
                </div>
              </div>

              {/* 5 Ladder Rungs rising step-by-step from 0 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {rungStates.map((r, idx) => {
                  const isFinal = idx === 4;
                  return (
                    <div
                      key={r.label}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "110px 1fr 98px",
                        alignItems: "center",
                        gap: 14,
                        background: isFinal
                          ? "rgba(219, 234, 254, 0.72)"
                          : "rgba(239, 246, 255, 0.85)",
                        border: isFinal
                          ? "1.5px solid rgba(30, 107, 255, 0.45)"
                          : "1px solid rgba(147, 197, 253, 0.42)",
                        borderRadius: 16,
                        padding: "14px 18px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        {r.label}
                      </span>

                      <div
                        style={{
                          width: "100%",
                          height: 22,
                          borderRadius: 99,
                          background: "rgba(15, 58, 194, 0.10)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${r.widthPct}%`,
                            height: "100%",
                            borderRadius: 99,
                            background: isFinal
                              ? "linear-gradient(90deg, #1E6BFF 0%, #0F3AC2 100%)"
                              : "linear-gradient(90deg, #60A5FA 0%, #1E6BFF 100%)",
                            boxShadow: "0 4px 12px rgba(30, 107, 255, 0.25)",
                          }}
                        />
                      </div>

                      <span
                        style={{
                          fontSize: 21,
                          fontWeight: 900,
                          color: "#0F3AC2",
                          textAlign: "right",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        +{r.val.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Sub-summary Row */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#334155",
                    letterSpacing: "0.04em",
                  }}
                >
                  5 HARI PENUH HIJAU TERUKUR
                </span>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#0F3AC2",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  TOTAL +{totalPct.toFixed(1)}% ✓
                </span>
              </div>

              {/* Attached Navy Footer */}
              <div
                style={{
                  background: "#0B1A42",
                  borderRadius: 18,
                  padding: "16px 22px",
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
                    letterSpacing: "0.04em",
                  }}
                >
                  PERFORMA BISA DIBUKTIKAN
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.04em",
                  }}
                >
                  KONSISTEN TANPA MENEBAK SENDIRIAN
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
// SCENE 6 (36600ms - 42467ms): 2×2 AI EXECUTION MATRIX (Dark)
// ============================================================================
const S6_QUADRANTS = [
  {
    eyebrow: "AI MARKET SCAN",
    title: "SENTIMEN REAL-TIME",
    desc: "Analisa sentimen pasar emas secara langsung tanpa jeda.",
    badge: "REAL-TIME",
    triggerMs: 36760,
  },
  {
    eyebrow: "REAL-TIME ENGINE",
    title: "EKSEKUSI 3 DETIK",
    desc: "Analisa & eksekusi BUY, SELL, SL, TP super cepat.",
    badge: "3.0 DETIK",
    triggerMs: 38640,
  },
  {
    eyebrow: "NAIK & TURUN",
    title: "ADAPTIF 2 ARAH",
    desc: "Tetap tangguh saat harga emas melesat atau berbalik.",
    badge: "2 ARAH",
    triggerMs: 39760,
  },
  {
    eyebrow: "PROTEKSI AMAN",
    title: "SISTEM ANTI-MC",
    desc: "Menekan risiko kerugian di setiap transaksi akun.",
    badge: "ANTI-MC",
    triggerMs: 40880,
  },
];

export const Scene6AiExecutionMatrix: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const hubPulse = 1 + 0.05 * Math.sin(frame / 5);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5200, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: "28px 24px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                position: "relative",
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Top Matrix Header */}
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
                      letterSpacing: "0.08em",
                    }}
                  >
                    KEUNGGULAN EKSEKUSI AI
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#FFFFFF" }}>
                    MATRIKS KERJA OTOMATIS EA 925
                  </div>
                </div>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  24/7 AI
                </span>
              </div>

              {/* 2×2 Execution Matrix + Center EA 925 Core */}
              <div
                style={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                {S6_QUADRANTS.map((q) => {
                  const glow = msProgress(absMs, q.triggerMs, q.triggerMs + 650, EXPO_OUT);
                  return (
                    <VoSyncedReveal
                      key={q.title}
                      triggerMs={q.triggerMs}
                      sceneStartMs={sceneStartMs}
                      floatAmplitude={0}
                      direction="scale"
                      style={{ height: "100%" }}
                    >
                      <div
                        style={{
                          height: "100%",
                          minHeight: 230,
                          background:
                            "linear-gradient(155deg, rgba(12, 34, 96, 0.86) 0%, rgba(5, 13, 38, 0.96) 100%)",
                          border: `1.5px solid rgba(96, 165, 250, ${(0.28 + 0.56 * glow).toFixed(2)})`,
                          borderRadius: 22,
                          padding: "22px 22px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: 14,
                          boxShadow: `0 18px 40px rgba(2, 6, 23, 0.55), 0 0 ${Math.round(28 * glow)}px rgba(30, 107, 255, ${(0.28 * glow).toFixed(2)})`,
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: "#60A5FA",
                              letterSpacing: "0.08em",
                            }}
                          >
                            {q.eyebrow}
                          </span>
                          <span
                            style={{
                              fontSize: 24,
                              fontWeight: 900,
                              color: "#FFFFFF",
                              lineHeight: 1.15,
                            }}
                          >
                            {q.title}
                          </span>
                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 600,
                              color: "#CBD5E1",
                              lineHeight: 1.38,
                              marginTop: 2,
                            }}
                          >
                            {q.desc}
                          </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-start" }}>
                          <span
                            style={{
                              background: "rgba(30, 107, 255, 0.28)",
                              border: "1px solid #60A5FA",
                              color: "#DBEAFE",
                              padding: "7px 14px",
                              borderRadius: 10,
                              fontSize: 14,
                              fontWeight: 900,
                              letterSpacing: "0.04em",
                            }}
                          >
                            {q.badge}
                          </span>
                        </div>
                      </div>
                    </VoSyncedReveal>
                  );
                })}

                {/* Center EA 925 Hub Node */}
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    transform: `translate(-50%, -50%) scale(${hubPulse})`,
                    width: 78,
                    height: 78,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 35% 35%, #60A5FA 0%, #1E6BFF 55%, #0B2878 100%)",
                    border: "2.5px solid #FFFFFF",
                    boxShadow:
                      "0 0 32px rgba(30, 107, 255, 0.72), 0 12px 24px rgba(0,0,0,0.65)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 5,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 900,
                      color: "#DBEAFE",
                      lineHeight: 1,
                    }}
                  >
                    EA
                  </span>
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 1.05,
                    }}
                  >
                    925
                  </span>
                </div>
              </div>

              {/* Footer Telemetry */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 12,
                  borderTop: "1.5px solid rgba(147, 197, 253, 0.18)",
                }}
              >
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.05em",
                  }}
                >
                  KONSISTENSI OTOMATIS 24/7
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.05em",
                  }}
                >
                  100% DISIPLIN ALGORITMA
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
// SCENE 7 (42000ms - 45233ms): ORB + TILTED 2.5D DUAL ENGINE PROOF (Light)
// ============================================================================
export const Scene7OrbDualEngineProof: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 42000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Animations start cleanly from 0 after 14-frame transition (42467ms)
  const orbSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: SNAPPY_SPRING,
  });
  const cardProg = msProgress(absMs, 42470, 43450, EXPO_OUT);
  const zeroFeeGlow = msProgress(absMs, 42480, 44450, EXPO_OUT);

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
            { ms: 1600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 3000, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 10 }}>
            {/* Confident ScalvexOrb (zero mini double-card clutter) */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                opacity: Math.max(0.15, orbSpring),
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
                marginBottom: -28,
                zIndex: 2,
              }}
            >
              <ScalvexOrb
                size={212}
                expression="confident"
                withCard={false}
              />
            </div>

            {/* Tilted 2.5D Dual Engine + RP 0 Fee Card */}
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateX(${(1 - cardProg) * 8 + 3}deg) rotateY(-4deg) scale(${0.92 + 0.08 * cardProg})`,
                opacity: Math.max(0.15, cardProg),
                zIndex: 4,
              }}
            >
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: "28px 28px 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  boxShadow: "0 34px 72px rgba(15, 58, 194, 0.30)",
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
                      color: "#1E6BFF",
                      letterSpacing: "0.08em",
                    }}
                  >
                    DUAL INTELLIGENCE
                  </span>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#334155",
                      letterSpacing: "0.04em",
                    }}
                  >
                    EA SCALVEX • XAU/USD
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 33,
                    fontWeight: 900,
                    color: "#0B1A42",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.15,
                  }}
                >
                  DATA HISTORIS + SENTIMEN REAL-TIME
                </div>

                {/* 2 Clean Pillars */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(239, 246, 255, 0.92)",
                      border: "1.5px solid rgba(59, 130, 246, 0.30)",
                      borderRadius: 18,
                      padding: "18px 18px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 900,
                        color: "#1E6BFF",
                        letterSpacing: "0.06em",
                      }}
                    >
                      PILAR 1 • BACKTEST
                    </span>
                    <span
                      style={{ fontSize: 22, fontWeight: 900, color: "#0B1A42" }}
                    >
                      Data Multi-Tahun
                    </span>
                    <span
                      style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}
                    >
                      Win Rate 74.2% • DD 3.8%
                    </span>
                  </div>

                  <div
                    style={{
                      background: "rgba(239, 246, 255, 0.92)",
                      border: "1.5px solid rgba(59, 130, 246, 0.30)",
                      borderRadius: 18,
                      padding: "18px 18px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 900,
                        color: "#1E6BFF",
                        letterSpacing: "0.06em",
                      }}
                    >
                      PILAR 2 • LIVE AI
                    </span>
                    <span
                      style={{ fontSize: 22, fontWeight: 900, color: "#0B1A42" }}
                    >
                      Sentimen Langsung
                    </span>
                    <span
                      style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}
                    >
                      Eksekusi 3 Detik Adaptif
                    </span>
                  </div>
                </div>

                {/* RP 0 BIAYA MEMBER & BAGI HASIL Footer Banner */}
                <VoSyncedReveal
                  triggerMs={42480}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      background:
                        "linear-gradient(90deg, #0B1A42 0%, #1E6BFF 100%)",
                      borderRadius: 18,
                      padding: "18px 24px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      boxShadow: `0 14px 32px rgba(30, 107, 255, ${(0.28 + 0.24 * zeroFeeGlow).toFixed(2)})`,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 20,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        letterSpacing: "0.02em",
                      }}
                    >
                      RP 0 BIAYA MEMBER &amp; BAGI HASIL
                    </span>
                    <span
                      style={{
                        background: "rgba(255, 255, 255, 0.18)",
                        color: "#FFFFFF",
                        padding: "6px 14px",
                        borderRadius: 99,
                        fontSize: 14,
                        fontWeight: 900,
                        whiteSpace: "nowrap",
                      }}
                    >
                      TERBUKTI 5 HARI ✓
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
// SCENE 8 (44767ms - 49067ms): CHAMPIONSHIP DARK COBALT PLAQUE CTA (Dark)
// ============================================================================
export const Scene8ChampionshipPlaqueCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44767 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: SNAPPY_SPRING,
  });
  const glowPulse = 0.72 + 0.28 * Math.sin(frame / 6);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 6, curve: "expoOut" },
            { ms: 2200, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                width: "100%",
                padding: 18,
                borderRadius: 38,
                border: "1.5px solid rgba(96, 165, 250, 0.45)",
                background: "rgba(11, 40, 120, 0.24)",
                boxShadow: `0 36px 80px rgba(0, 0, 0, 0.80), 0 0 ${Math.round(52 * glowPulse)}px rgba(30, 107, 255, 0.28)`,
                opacity: Math.max(0.15, cardSpring),
                transform: `scale(${0.90 + 0.10 * cardSpring})`,
              }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "46px 36px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 22,
                }}
              >
                <div style={{ display: "flex", gap: 12 }}>
                  <span
                    style={{
                      background: "rgba(59, 130, 246, 0.24)",
                      border: "1px solid #60A5FA",
                      color: "#DBEAFE",
                      padding: "8px 20px",
                      borderRadius: 99,
                      fontSize: 16,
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
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    TERBUKTI BERBASIS DATA
                  </span>
                </div>

                <VoSyncedReveal
                  triggerMs={45080}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      fontSize: 78,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "-0.02em",
                      lineHeight: 1.04,
                    }}
                  >
                    EA SCALVEX
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={46300}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 800,
                      color: "#93C5FD",
                      letterSpacing: "0.04em",
                    }}
                  >
                    ROBOT TRADING CANGGIH ANTI-MC
                  </div>
                </VoSyncedReveal>

                <div
                  style={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 12,
                    marginTop: 4,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.78)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: "16px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      UJI SISTEM
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      DATA HISTORIS
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.78)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: "16px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      KONSISTENSI
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#FFFFFF",
                        marginTop: 4,
                      }}
                    >
                      5 HARI NYATA
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.78)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: "16px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#93C5FD",
                      }}
                    >
                      SITUS RESMI
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: "#60A5FA",
                        marginTop: 4,
                      }}
                    >
                      www.ea925.com
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    width: "100%",
                    height: 2,
                    background: "rgba(147, 197, 253, 0.22)",
                  }}
                />

                <VoSyncedReveal
                  triggerMs={47200}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "0.03em",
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
