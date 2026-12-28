import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { CameraParallaxBackdrop, CameraRig } from "./CameraRig";
import { SpecularSheen, VoSyncedReveal } from "./MotionPrimitives";
import { ScalvexOrb, ScalvexShimmerPill } from "./ScalvexPrimitives";
import { STYLE_THEME } from "../theme";

const SILKY_SPRING = { damping: 26, stiffness: 110, mass: 1.0 };
const [AX1, AY1, AX2, AY2] = STYLE_THEME.easings.appleFluid;
const SILKY_EASE = Easing.bezier(AX1, AY1, AX2, AY2);
const SNAP_EASE = Easing.bezier(0.16, 1, 0.3, 1);

function useSceneLifecycle(durationInFrames: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: SILKY_SPRING,
  });

  const exitStart = Math.max(12, durationInFrames - 16);
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enter, exit);
  const enterY = interpolate(enter, [0, 1], [34, 0]);
  const exitY = interpolate(exit, [0, 1], [-18, 0]);
  const translateY = enterY + exitY;
  const scale =
    interpolate(enter, [0, 1], [0.95, 1]) *
    interpolate(exit, [0, 1], [0.97, 1]);

  return { frame, fps, enter, exit, opacity, translateY, scale };
}

type CandleSpec = { o: number; h: number; l: number; c: number; v: number };

const SL_SHIFT_CANDLES: CandleSpec[] = [
  { o: 40, h: 20, l: 46, c: 25, v: 26 },
  { o: 25, h: 24, l: 56, c: 48, v: 36 },
  { o: 48, h: 36, l: 58, c: 41, v: 22 },
  { o: 41, h: 38, l: 76, c: 68, v: 46 },
  { o: 68, h: 56, l: 88, c: 81, v: 38 },
  { o: 81, h: 64, l: 90, c: 70, v: 26 },
  { o: 70, h: 68, l: 106, c: 98, v: 52 },
  { o: 98, h: 86, l: 116, c: 109, v: 42 },
  { o: 109, h: 98, l: 118, c: 103, v: 24 },
  { o: 103, h: 102, l: 134, c: 128, v: 58 },
];

const SCENE3_PRE_CANDLES: CandleSpec[] = [
  { o: 82, h: 60, l: 88, c: 66, v: 28 },
  { o: 66, h: 48, l: 76, c: 54, v: 34 },
  { o: 54, h: 52, l: 82, c: 72, v: 30 },
  { o: 72, h: 42, l: 74, c: 48, v: 40 },
  { o: 48, h: 36, l: 64, c: 42, v: 32 },
  { o: 42, h: 40, l: 70, c: 60, v: 36 },
  { o: 60, h: 46, l: 74, c: 52, v: 28 },
  { o: 52, h: 38, l: 68, c: 44, v: 42 },
  { o: 44, h: 34, l: 62, c: 40, v: 38 },
];

const EXEC_3S_CANDLES: CandleSpec[] = [
  { o: 98, h: 78, l: 104, c: 84, v: 30 },
  { o: 84, h: 68, l: 92, c: 74, v: 36 },
  { o: 74, h: 56, l: 82, c: 62, v: 42 },
  { o: 62, h: 58, l: 80, c: 72, v: 26 },
  { o: 72, h: 42, l: 74, c: 48, v: 48 },
  { o: 48, h: 32, l: 58, c: 38, v: 44 },
  { o: 38, h: 18, l: 44, c: 22, v: 56 },
];

const Backplate25D: React.FC<{ tone: "light" | "dark" | "danger" }> = ({
  tone,
}) => {
  const bg =
    tone === "light"
      ? "linear-gradient(155deg, rgba(191,219,254,0.75), rgba(59,130,246,0.34))"
      : tone === "danger"
        ? "linear-gradient(155deg, rgba(153,27,27,0.4), rgba(15,10,14,0.86))"
        : "linear-gradient(155deg, rgba(30,64,175,0.46), rgba(15,23,42,0.8))";
  const border =
    tone === "light"
      ? "1px solid rgba(255,255,255,0.68)"
      : tone === "danger"
        ? "1px solid rgba(248,113,113,0.3)"
        : "1px solid rgba(96,165,250,0.3)";

  return (
    <div
      style={{
        position: "absolute",
        inset: "12px -10px -12px 12px",
        borderRadius: 28,
        background: bg,
        border,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
};

const ParallaxAtmosphere: React.FC<{ tone: "light" | "dark" | "danger" }> = ({
  tone,
}) => {
  const ringBorder =
    tone === "light"
      ? "1.5px solid rgba(255,255,255,0.45)"
      : tone === "danger"
        ? "1.5px solid rgba(248,113,113,0.18)"
        : "1.5px solid rgba(96,165,250,0.2)";
  const glowBg =
    tone === "light"
      ? "radial-gradient(circle, rgba(255,255,255,0.35), transparent 70%)"
      : tone === "danger"
        ? "radial-gradient(circle, rgba(239,68,68,0.18), transparent 70%)"
        : "radial-gradient(circle, rgba(37,99,235,0.22), transparent 70%)";

  return (
    <CameraParallaxBackdrop depth={0.35}>
      <div
        style={{
          position: "absolute",
          right: -140,
          top: 260,
          width: 620,
          height: 620,
          borderRadius: "50%",
          border: ringBorder,
          background: glowBg,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -180,
          bottom: 220,
          width: 540,
          height: 540,
          borderRadius: "50%",
          border: ringBorder,
          opacity: 0.65,
        }}
      />
    </CameraParallaxBackdrop>
  );
};

// ---------------------------------------------------------------------------
// SCENE 1: 5D PROFIT SHOCK + MASCOT TOP-RIGHT (NO DESK)
// ---------------------------------------------------------------------------
export const Scene1ProfitShock: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;

  const growProgress = interpolate(t, [0.2, 2.4], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dropProgress = interpolate(t, [2.7, 3.85], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const equityNum = Math.round(
    interpolate(growProgress, [0, 1], [0, 1240]) *
      interpolate(dropProgress, [0, 1], [1, -0.05])
  );
  const isCollapsed = dropProgress > 0.35;

  const orbFloatX = noise2D("s1-orb-x", t * 0.65, 0) * 8;
  const orbFloatY = noise2D("s1-orb-y", 0, t * 0.65) * 10;

  const pts = [
    { x: 36, y: 210 },
    { x: 148, y: 174 },
    { x: 260, y: 138 },
    { x: 372, y: 98 },
    { x: 484, y: 58 },
  ];
  const activeCount = Math.max(1, Math.round(growProgress * pts.length));
  const visiblePts = pts.slice(0, activeCount);
  const polyStr = visiblePts.map((p) => `${p.x},${p.y}`).join(" ");
  const areaStr =
    visiblePts.length > 1
      ? `${polyStr} ${visiblePts[visiblePts.length - 1].x},236 ${visiblePts[0].x},236`
      : "";

  const dropEndX = interpolate(dropProgress, [0, 1], [484, 602]);
  const dropEndY = interpolate(dropProgress, [0, 1], [58, 224]);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.03, y: 18 },
        { frame: Math.round(fps * 3.0), zoom: 1.07, x: -8, y: 0 },
        { frame: Math.round(fps * 6.0), zoom: 1.1, x: 0, y: -10 },
      ]}
      continuousPush={0.012}
      drift={0.35}
    >
      <ParallaxAtmosphere tone="light" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "360px 68px 200px",
          gap: 22,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
          position: "relative",
        }}
      >
        {/* Top Row: Summary Card (Left) + Mascot (Right, NO DESK) */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <VoSyncedReveal
            triggerMs={200}
            sceneStartMs={sceneStartMs}
            direction="left"
          >
            <div
              style={{
                width: 580,
                padding: "26px 32px",
                borderRadius: 28,
                background:
                  "linear-gradient(155deg, rgba(255,255,255,0.97), rgba(219,234,254,0.9))",
                border: "2px solid #FFFFFF",
                boxShadow: "0 24px 48px rgba(15, 58, 194, 0.18)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <SpecularSheen periodSec={2.6} />
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: "#2563EB",
                  letterSpacing: "0.06em",
                }}
              >
                XAU/USD • REKAP 5 HARI
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginTop: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: isCollapsed ? "#DC2626" : "#1D4ED8",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {isCollapsed
                    ? "-100% MC"
                    : `+$${equityNum.toLocaleString("en-US")}`}
                </span>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    padding: "6px 14px",
                    borderRadius: 99,
                    background: isCollapsed ? "#FEE2E2" : "#DBEAFE",
                    color: isCollapsed ? "#DC2626" : "#1E40AF",
                  }}
                >
                  {isCollapsed ? "5 MENIT" : "5D WIN"}
                </span>
              </div>
            </div>
          </VoSyncedReveal>

          <div
            style={{
              transform: `translate(${orbFloatX}px, ${orbFloatY}px)`,
              marginRight: -10,
            }}
          >
            <ScalvexOrb size={240} />
          </div>
        </div>

        {/* Main Layered 2.5D Equity Chart Card */}
        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="light" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "28px 30px",
              borderRadius: 28,
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.97) 0%, rgba(226,238,255,0.92) 100%)",
              border: "2px solid #FFFFFF",
              boxShadow: "0 28px 58px rgba(15, 58, 194, 0.2)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={3.0} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900, color: "#0B1A42" }}>
                GRAFIK EKUITAS AKUN
              </span>
              <span
                style={{
                  fontSize: 19,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                  background: isCollapsed ? "#FEE2E2" : "#DBEAFE",
                  color: isCollapsed ? "#DC2626" : "#1D4ED8",
                  border: isCollapsed
                    ? "1.5px solid rgba(239,68,68,0.45)"
                    : "1.5px solid rgba(59,130,246,0.35)",
                }}
              >
                {isCollapsed ? "DROP 5 MENIT" : "PROFIT KONSISTEN"}
              </span>
            </div>

            <svg
              viewBox="0 0 640 264"
              width="100%"
              style={{
                display: "block",
                background: "linear-gradient(180deg, #F8FAFF, #EFF6FF)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.22)",
              }}
            >
              <defs>
                <linearGradient id="s1EqFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="66"
                x2="640"
                y2="66"
                stroke="rgba(148,163,184,0.25)"
                strokeDasharray="6 6"
              />
              <line
                x1="0"
                y1="132"
                x2="640"
                y2="132"
                stroke="rgba(148,163,184,0.25)"
                strokeDasharray="6 6"
              />
              <line
                x1="0"
                y1="198"
                x2="640"
                y2="198"
                stroke="rgba(148,163,184,0.25)"
                strokeDasharray="6 6"
              />
              {areaStr && <polygon points={areaStr} fill="url(#s1EqFill)" />}
              {visiblePts.length > 1 && (
                <polyline
                  points={polyStr}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {visiblePts.map((p, idx) => (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={idx === 4 ? 8 : 6}
                  fill="#1D4ED8"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
              ))}
              {dropProgress > 0.01 && (
                <>
                  <line
                    x1="484"
                    y1="58"
                    x2={dropEndX}
                    y2={dropEndY}
                    stroke="#EF4444"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={dropEndX}
                    cy={dropEndY}
                    r="9"
                    fill="#EF4444"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                  {dropProgress > 0.65 && (
                    <>
                      <rect
                        x="490"
                        y="182"
                        width="130"
                        height="34"
                        rx="17"
                        fill="#DC2626"
                      />
                      <text
                        x="555"
                        y="205"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="17"
                        fontWeight="900"
                      >
                        -100% MC
                      </text>
                    </>
                  )}
                </>
              )}
              {["H1", "H2", "H3", "H4", "H5", "5M"].map((lbl, i) => (
                <text
                  key={lbl}
                  x={i < 5 ? pts[i].x : 602}
                  y="254"
                  textAnchor="middle"
                  fill={i === 5 ? "#DC2626" : i === 4 ? "#1D4ED8" : "#64748B"}
                  fontSize="16"
                  fontWeight="900"
                >
                  {lbl}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Big Question Bar synced at 6.1s */}
        <VoSyncedReveal
          triggerMs={6100}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <div
            style={{
              width: "100%",
              padding: "22px 30px",
              borderRadius: 24,
              background:
                "linear-gradient(135deg, rgba(11,26,66,0.92), rgba(30,64,175,0.94))",
              border: "1.5px solid rgba(191,219,254,0.45)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxShadow: "0 20px 40px rgba(11,26,66,0.28)",
            }}
          >
            <span style={{ fontSize: 23, fontWeight: 800, color: "#E0ECFF" }}>
              Kenapa yang sering benar tetap MC?
            </span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: "#60A5FA",
                background: "rgba(59,130,246,0.2)",
                width: 44,
                height: 44,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ?
            </span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: HEAD FAKE — GESER SL & LOT 2X (DARK PURE UI • BLUE/RED UNIFORM OHLC)
// ---------------------------------------------------------------------------
export const Scene2SlShiftTrap: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 9167 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;

  const slShift = interpolate(t, [5.6, 7.2], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shiftedSlY = interpolate(slShift, [0, 1], [150, 250]);
  const slPrice = Math.round(interpolate(slShift, [0, 1], [2640, 2624]));

  const visibleCandles = Math.min(
    SL_SHIFT_CANDLES.length,
    Math.max(
      2,
      Math.floor(
        interpolate(t, [0.3, 6.8], [2, 10.9], {
          easing: SILKY_EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      )
    )
  );

  const lotStep = t > 7.8 ? "0.40 LOT" : t > 6.6 ? "0.20 LOT" : "0.10 LOT";

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.01, rotateY: -3 },
        { frame: Math.round(fps * 4.5), zoom: 1.07, rotateY: 2 },
        { frame: Math.round(fps * 9.0), zoom: 1.04, rotateY: 0 },
      ]}
      continuousPush={0.012}
      drift={0.32}
    >
      <ParallaxAtmosphere tone="dark" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "360px 68px 200px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            width: "100%",
          }}
        >
          <VoSyncedReveal
            triggerMs={9440}
            focusEndMs={12580}
            sceneStartMs={sceneStartMs}
            direction="left"
          >
            <div
              style={{
                padding: "20px 22px",
                borderRadius: 22,
                background: "rgba(15, 23, 42, 0.78)",
                border: "1.5px solid rgba(148, 163, 184, 0.25)",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: "#94A3B8" }}>
                ASUMSI UMUM
              </div>
              <div
                style={{
                  fontSize: 23,
                  fontWeight: 800,
                  color: "#CBD5E1",
                  textDecoration: "line-through",
                  marginTop: 6,
                }}
              >
                Salah Baca Tren
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={12580}
            sceneStartMs={sceneStartMs}
            direction="right"
          >
            <div
              style={{
                padding: "20px 22px",
                borderRadius: 22,
                background:
                  "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
                border: "1.5px solid rgba(96,165,250,0.7)",
                boxShadow: "0 16px 32px rgba(37, 99, 235, 0.28)",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 900, color: "#60A5FA" }}>
                FAKTA ASLI
              </div>
              <div
                style={{
                  fontSize: 23,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 6,
                }}
              >
                Geser SL &amp; Lot 2x
              </div>
            </div>
          </VoSyncedReveal>
        </div>

        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="dark" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "24px 26px",
              borderRadius: 28,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.78) 0%, rgba(9,24,72,0.95) 58%, rgba(5,13,40,0.99) 100%)",
              border: "1.5px solid rgba(147,197,253,0.36)",
              borderTop: "2px solid rgba(219,234,254,0.58)",
              boxShadow: "0 28px 54px rgba(0, 0, 0, 0.58)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.8} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, color: "#BFDBFE" }}>
                XAU/USD • M15 LIVE
              </span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: "#FCA5A5",
                  background: "rgba(239,68,68,0.22)",
                  padding: "6px 14px",
                  borderRadius: 99,
                  border: "1px solid rgba(248,113,113,0.48)",
                }}
              >
                {slShift > 0.2 ? "SL DIGESER JAUH" : "POSISI TERBUKA"}
              </span>
            </div>

            <svg
              viewBox="0 0 640 330"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.65)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              {[70, 150, 230].map((y, idx) => (
                <g key={y}>
                  <line
                    x1="0"
                    y1={y}
                    x2="544"
                    y2={y}
                    stroke="rgba(148,163,184,0.14)"
                    strokeDasharray="6 6"
                  />
                  <text
                    x="556"
                    y={y + 5}
                    fill={idx === 2 ? "#F87171" : "#94A3B8"}
                    fontSize="16"
                    fontWeight="800"
                  >
                    {idx === 0 ? "2,650" : idx === 1 ? "2,640" : "2,624"}
                  </text>
                </g>
              ))}

              {SL_SHIFT_CANDLES.slice(0, visibleCandles).map((c, i) => {
                const cx = 42 + i * 50;
                const isUp = c.c < c.o;
                const col = isUp ? "#3B82F6" : "#EF4444";
                const wickCol = isUp ? "#60A5FA" : "#F87171";
                const top = Math.min(c.o, c.c) * 2;
                const height = Math.max(12, Math.abs(c.c - c.o) * 2);
                return (
                  <g key={i}>
                    <line
                      x1={cx}
                      y1={c.h * 2}
                      x2={cx}
                      y2={c.l * 2}
                      stroke={wickCol}
                      strokeWidth="3.5"
                    />
                    <rect
                      x={cx - 12}
                      y={top}
                      width="24"
                      height={height}
                      rx="4"
                      fill={col}
                    />
                    <rect
                      x={cx - 9}
                      y={324 - c.v}
                      width="18"
                      height={c.v}
                      rx="2"
                      fill={
                        isUp
                          ? "rgba(59,130,246,0.45)"
                          : "rgba(239,68,68,0.55)"
                      }
                    />
                  </g>
                );
              })}

              <line
                x1="16"
                y1="150"
                x2="544"
                y2="150"
                stroke="rgba(148,163,184,0.5)"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <text
                x="24"
                y="140"
                fill="#94A3B8"
                fontSize="16"
                fontWeight="800"
              >
                SL AWAL $2,640
              </text>

              <line
                x1="16"
                y1={shiftedSlY}
                x2="544"
                y2={shiftedSlY}
                stroke="#EF4444"
                strokeWidth="3.5"
                strokeDasharray="10 6"
              />
              <text
                x="24"
                y={shiftedSlY - 10}
                fill="#F87171"
                fontSize="17"
                fontWeight="900"
              >
                {`SL DIGESER $${slPrice.toLocaleString("en-US")} ↓`}
              </text>
            </svg>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={16800}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <div
            style={{
              width: "100%",
              padding: "20px 28px",
              borderRadius: 24,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.75), rgba(9,24,72,0.94))",
              border: "1.5px solid rgba(147,197,253,0.34)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#93C5FD" }}>
                ESKALASI LOT BALAS DENDAM
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                0.10 → 0.20 →{" "}
                <span style={{ color: "#F87171" }}>{lotStep}</span>
              </div>
            </div>
            <span
              style={{
                background: "rgba(239,68,68,0.24)",
                color: "#FCA5A5",
                border: "1.5px solid rgba(248,113,113,0.5)",
                fontSize: 19,
                fontWeight: 900,
                padding: "10px 18px",
                borderRadius: 16,
              }}
            >
              RISIKO 4X
            </span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: USER REQUEST — BLUE UPWARD FAKEOUT -> "JEDER!" LONG RED DROP + P&L FLIP
// ---------------------------------------------------------------------------
export const Scene3CandleSnap: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 18933 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Before "candle merah panjang" (23940ms): hero candle rises BLUE & P&L shows PROFIT!
  const blueRise = interpolate(globalMs, [20200, 23800], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // At 23940ms ("candle") -> 24420ms ("merah panjang"): slams DOWN violently ("JEDER!")
  const redSlam = interpolate(globalMs, [23940, 24420], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isRed = redSlam > 0.12;
  const heroOpenY = 128;
  const heroBlueTopY = interpolate(blueRise, [0, 1], [124, 38]);
  const heroRedBottomY = interpolate(redSlam, [0, 1], [heroBlueTopY, 326]);

  const candleTop = isRed ? heroOpenY : heroBlueTopY;
  const candleBottom = isRed ? heroRedBottomY : heroOpenY;
  const candleHeight = Math.max(12, candleBottom - candleTop);
  const wickTop = isRed ? 112 : heroBlueTopY - 16;
  const wickBottom = isRed
    ? Math.min(354, candleBottom + 24)
    : heroOpenY + 14;

  // P&L shows PROFIT while blue, then flips sharply to -180 PIPS / MARGIN CALL after slam!
  const profitVal = Math.round(interpolate(blueRise, [0, 1], [140, 420]));
  const lossVal = Math.round(
    interpolate(redSlam, [0.2, 1], [0, 180], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const impactDecay = Math.exp(-Math.max(0, (globalMs - 24180) / 280));
  const impactShakeY =
    globalMs >= 24180
      ? noise2D("s3-shake", t * 28, 0) * 14 * impactDecay
      : 0;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02, y: 12 },
        { frame: Math.round(fps * 4.5), zoom: 1.06, y: 0 },
        { frame: Math.round(fps * 5.2), zoom: 1.11, y: 16 },
        { frame: Math.round(fps * 6.2), zoom: 1.07, y: 4 },
      ]}
      continuousPush={0.01}
      drift={0.32}
    >
      <ParallaxAtmosphere tone={isRed ? "danger" : "dark"} />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "360px 68px 200px",
          gap: 22,
          opacity,
          transform: `translateY(${translateY + impactShakeY}px) scale(${scale})`,
        }}
      >
        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone={isRed ? "danger" : "dark"} />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "26px 28px",
              borderRadius: 28,
              background: isRed
                ? "linear-gradient(165deg, rgba(58,14,22,0.9) 0%, rgba(18,9,14,0.96) 65%, rgba(10,6,10,0.99) 100%)"
                : "linear-gradient(160deg, rgba(23,62,168,0.8) 0%, rgba(9,24,72,0.95) 100%)",
              border: isRed
                ? "1.5px solid rgba(248,113,113,0.4)"
                : "1.5px solid rgba(147,197,253,0.38)",
              boxShadow: "0 28px 58px rgba(0,0,0,0.62)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.4} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                  background: isRed
                    ? "rgba(239,68,68,0.22)"
                    : "rgba(59,130,246,0.24)",
                  border: isRed
                    ? "1.5px solid rgba(248,113,113,0.5)"
                    : "1.5px solid rgba(96,165,250,0.55)",
                  color: isRed ? "#FCA5A5" : "#BFDBFE",
                }}
              >
                {isRed ? "▼ LIQUIDATION SPIKE" : "▲ BULLISH FAKEOUT"}
              </span>
              <span style={{ fontSize: 19, fontWeight: 800, color: "#D1D5DB" }}>
                XAU/USD • M5
              </span>
            </div>

            <svg
              viewBox="0 0 640 370"
              width="100%"
              style={{
                display: "block",
                background: "rgba(8, 4, 10, 0.62)",
                borderRadius: 20,
                border: isRed
                  ? "1.5px solid rgba(248,113,113,0.28)"
                  : "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <defs>
                <radialGradient id="s3HitGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="40%" stopColor="#EF4444" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </radialGradient>
              </defs>

              {[80, 180, 308].map((y, idx) => (
                <g key={y}>
                  <line
                    x1="0"
                    y1={y}
                    x2="544"
                    y2={y}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="6 6"
                  />
                  <text
                    x="556"
                    y={y + 6}
                    fill={idx === 2 ? "#F87171" : "#9CA3AF"}
                    fontSize="16"
                    fontWeight="800"
                  >
                    {idx === 0 ? "2,645" : idx === 1 ? "2,634" : "2,624"}
                  </text>
                </g>
              ))}

              {SCENE3_PRE_CANDLES.map((c, i) => {
                const cx = 46 + i * 48;
                const isUp = c.c < c.o;
                const col = isUp ? "#3B82F6" : "#EF4444";
                const wick = isUp ? "#60A5FA" : "#F87171";
                const top = Math.min(c.o, c.c) * 2.2;
                const h = Math.max(14, Math.abs(c.c - c.o) * 2.2);
                return (
                  <g key={i}>
                    <line
                      x1={cx}
                      y1={c.h * 2.2}
                      x2={cx}
                      y2={c.l * 2.2}
                      stroke={wick}
                      strokeWidth="3.5"
                    />
                    <rect
                      x={cx - 12}
                      y={top}
                      width="24"
                      height={h}
                      rx="4"
                      fill={col}
                    />
                  </g>
                );
              })}

              {/* HERO CANDLE (SAME 24px WIDTH): Blue Upward -> Red Violent Drop! */}
              <g>
                <line
                  x1="494"
                  y1={wickTop}
                  x2="494"
                  y2={wickBottom}
                  stroke={isRed ? "#F87171" : "#60A5FA"}
                  strokeWidth="4"
                />
                <rect
                  x="482"
                  y={candleTop}
                  width="24"
                  height={candleHeight}
                  rx="4"
                  fill={isRed ? "#EF4444" : "#3B82F6"}
                />
              </g>

              <line
                x1="16"
                y1="304"
                x2="544"
                y2="304"
                stroke="#EF4444"
                strokeWidth="3.5"
                strokeDasharray="10 8"
              />
              <rect
                x="20"
                y="282"
                width="216"
                height="40"
                rx="20"
                fill="rgba(26, 7, 7, 0.92)"
                stroke="rgba(239, 68, 68, 0.65)"
              />
              <text
                x="128"
                y="308"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="17"
                fontWeight="900"
              >
                STOP OUT $2,624
              </text>

              {redSlam > 0.72 && (
                <g>
                  <circle cx="494" cy="304" r="36" fill="url(#s3HitGlow)" />
                  <circle cx="494" cy="304" r="8" fill="#FFFFFF" />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* P/L Dock: PROFIT while rising blue -> LOSS / MARGIN CALL after slam! */}
        <div
          style={{
            width: "100%",
            padding: "24px 32px",
            borderRadius: 24,
            background: isRed
              ? "linear-gradient(165deg, rgba(58,14,22,0.92), rgba(14,8,12,0.98))"
              : "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
            border: isRed
              ? "1.5px solid rgba(248,113,113,0.45)"
              : "1.5px solid rgba(96,165,250,0.5)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#9CA3AF" }}>
              P/L REALTIME
            </div>
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: isRed ? "#F87171" : "#60A5FA",
                fontVariantNumeric: "tabular-nums",
                marginTop: 4,
              }}
            >
              {isRed ? `-${lossVal} PIPS` : `+$${profitVal}`}
            </div>
          </div>
          <div
            style={{
              borderLeft: "1.5px solid rgba(255,255,255,0.16)",
              paddingLeft: 22,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: "#9CA3AF" }}>
              STATUS AKUN
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: isRed ? "#FFFFFF" : "#BFDBFE",
                marginTop: 4,
              }}
            >
              {isRed ? "MARGIN CALL" : "FLOATING PROFIT"}
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: 3.0S AI EXECUTION (DARK COBALT-GLASS PURE UI • BLUE/RED OHLC)
// ---------------------------------------------------------------------------
export const Scene4AiExecution3s: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 25200 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  const ringRot = interpolate(t, [0, 12], [0, 720], {
    easing: SILKY_EASE,
  });
  const activeCandles = Math.min(
    EXEC_3S_CANDLES.length,
    Math.max(
      2,
      Math.floor(
        interpolate(t, [1.5, 9.5], [2, 7.9], {
          easing: SILKY_EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      )
    )
  );

  const steps = [
    { num: "01", label: "ANALISA", atMs: 28480, col: "#60A5FA" },
    { num: "02", label: "BUY/SELL", atMs: 33560, col: "#60A5FA" },
    { num: "03", label: "SET SL", atMs: 34920, col: "#F87171" },
    { num: "04", label: "SET TP", atMs: 35880, col: "#38BDF8" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateX: 3 },
        { frame: Math.round(fps * 6.0), zoom: 1.08, rotateX: 0 },
        { frame: Math.round(fps * 12.0), zoom: 1.04, rotateX: -2 },
      ]}
      continuousPush={0.012}
      drift={0.32}
    >
      <ParallaxAtmosphere tone="dark" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "360px 68px 200px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <VoSyncedReveal
          triggerMs={25500}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <div
            style={{
              width: "100%",
              padding: "22px 26px",
              borderRadius: 26,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.4)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.4} />
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div
                style={{
                  position: "relative",
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  border: "4px solid #60A5FA",
                  background:
                    "radial-gradient(circle, rgba(59,130,246,0.5), rgba(15,23,42,0.95))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 28px rgba(59,130,246,0.55)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: -9,
                    borderRadius: "50%",
                    border: "2.5px dashed rgba(147,197,253,0.55)",
                    transform: `rotate(${ringRot}deg)`,
                  }}
                />
                <span style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                  3.0s
                </span>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  EA SCALVEX AI ENGINE
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    marginTop: 4,
                  }}
                >
                  ZERO EMOSI • REAL-TIME
                </div>
              </div>
            </div>
            <span
              style={{
                background: "rgba(59,130,246,0.25)",
                border: "1.5px solid rgba(96,165,250,0.65)",
                color: "#BFDBFE",
                fontSize: 18,
                fontWeight: 900,
                padding: "8px 18px",
                borderRadius: 99,
              }}
            >
              AKTIF
            </span>
          </div>
        </VoSyncedReveal>

        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="dark" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "24px 26px",
              borderRadius: 28,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.78), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.36)",
              boxShadow: "0 26px 52px rgba(0,0,0,0.58)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#BFDBFE" }}>
                XAU/USD • AUTO EXECUTION
              </span>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#38BDF8" }}>
                TP TERKUNCI
              </span>
            </div>

            <svg
              viewBox="0 0 640 280"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.65)",
                borderRadius: 18,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <line
                x1="18"
                y1="44"
                x2="544"
                y2="44"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text x="24" y="34" fill="#38BDF8" fontSize="16" fontWeight="900">
                TP +65 PIPS
              </text>
              <text x="556" y="50" fill="#38BDF8" fontSize="16" fontWeight="900">
                2,665
              </text>

              <line
                x1="18"
                y1="176"
                x2="544"
                y2="176"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
              <text
                x="24"
                y="166"
                fill="#93C5FD"
                fontSize="16"
                fontWeight="900"
              >
                BUY ENTRY
              </text>
              <text
                x="556"
                y="182"
                fill="#93C5FD"
                fontSize="16"
                fontWeight="800"
              >
                2,640
              </text>

              <line
                x1="18"
                y1="234"
                x2="544"
                y2="234"
                stroke="#F87171"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <text
                x="24"
                y="260"
                fill="#FCA5A5"
                fontSize="16"
                fontWeight="900"
              >
                SL KETAT -20 PIPS
              </text>
              <text
                x="556"
                y="240"
                fill="#F87171"
                fontSize="16"
                fontWeight="800"
              >
                2,632
              </text>

              {EXEC_3S_CANDLES.slice(0, activeCandles).map((c, i) => {
                const cx = 190 + i * 52;
                const isUp = c.c < c.o;
                const col = isUp ? "#3B82F6" : "#EF4444";
                const wick = isUp ? "#60A5FA" : "#F87171";
                const top = Math.min(c.o, c.c) * 2.1;
                const h = Math.max(14, Math.abs(c.c - c.o) * 2.1);
                return (
                  <g key={i}>
                    <line
                      x1={cx}
                      y1={c.h * 2.1}
                      x2={cx}
                      y2={c.l * 2.1}
                      stroke={wick}
                      strokeWidth="3.5"
                    />
                    <rect
                      x={cx - 12}
                      y={top}
                      width="24"
                      height={h}
                      rx="4"
                      fill={col}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            width: "100%",
          }}
        >
          {steps.map((s) => {
            const active = globalMs >= s.atMs;
            return (
              <div
                key={s.num}
                style={{
                  padding: "16px 8px",
                  borderRadius: 20,
                  textAlign: "center",
                  background: active
                    ? "linear-gradient(160deg, rgba(30,64,175,0.9), rgba(9,24,72,0.96))"
                    : "rgba(15,23,42,0.7)",
                  border: active
                    ? `1.5px solid ${s.col}`
                    : "1px solid rgba(148,163,184,0.22)",
                  opacity: active ? 1 : 0.48,
                  transform: active ? "scale(1.03)" : "scale(0.97)",
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 900, color: s.col }}>
                  {s.num}
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    marginTop: 4,
                  }}
                >
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5: BACKTEST & 24/7 ZERO FEE (LIGHT TILTED 2.5D + SHIMMER PILLS)
// ---------------------------------------------------------------------------
export const Scene5Backtest247: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 37333 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;

  const curveDraw = interpolate(t, [0.2, 2.8], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const eqPts = [
    { x: 24, y: 176 },
    { x: 96, y: 156 },
    { x: 156, y: 162 },
    { x: 230, y: 124 },
    { x: 300, y: 130 },
    { x: 376, y: 88 },
    { x: 446, y: 94 },
    { x: 520, y: 52 },
    { x: 606, y: 26 },
  ];
  const count = Math.max(2, Math.round(curveDraw * eqPts.length));
  const vis = eqPts.slice(0, count);
  const polyStr = vis.map((p) => `${p.x},${p.y}`).join(" ");
  const areaStr = `${polyStr} ${vis[vis.length - 1].x},196 ${vis[0].x},196`;

  const tiltY = interpolate(t, [0, 7], [-4, 2], { easing: SILKY_EASE });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02, rotateY: 4 },
        { frame: Math.round(fps * 4.0), zoom: 1.06, rotateY: -2 },
        { frame: Math.round(fps * 7.8), zoom: 1.03, rotateY: 0 },
      ]}
      continuousPush={0.012}
      drift={0.32}
    >
      <ParallaxAtmosphere tone="light" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "360px 68px 200px",
          gap: 18,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            width: "100%",
            position: "relative",
            transform: `perspective(900px) rotateY(${tiltY}deg) rotateX(2deg)`,
          }}
        >
          <Backplate25D tone="light" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "26px 28px",
              borderRadius: 28,
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.97), rgba(226,238,255,0.92))",
              border: "2px solid #FFFFFF",
              boxShadow: "0 28px 56px rgba(15, 58, 194, 0.2)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.6} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 900, color: "#1E40AF" }}>
                DATA BACKTEST HISTORIS
              </span>
              <span
                style={{
                  background: "#DBEAFE",
                  color: "#1D4ED8",
                  fontSize: 17,
                  fontWeight: 900,
                  padding: "6px 14px",
                  borderRadius: 99,
                }}
              >
                TERUKUR
              </span>
            </div>

            <svg
              viewBox="0 0 630 210"
              width="100%"
              style={{
                display: "block",
                background:
                  "linear-gradient(180deg, rgba(239,246,255,0.96), rgba(219,234,254,0.62))",
                borderRadius: 18,
                border: "1.5px solid rgba(59,130,246,0.22)",
              }}
            >
              <defs>
                <linearGradient id="s5EqFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="62"
                x2="630"
                y2="62"
                stroke="rgba(148,163,184,0.24)"
                strokeDasharray="6 6"
              />
              <line
                x1="0"
                y1="130"
                x2="630"
                y2="130"
                stroke="rgba(148,163,184,0.24)"
                strokeDasharray="6 6"
              />
              <polygon points={areaStr} fill="url(#s5EqFill)" />
              <polyline
                points={polyStr}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={vis[vis.length - 1].x}
                cy={vis[vis.length - 1].y}
                r="9"
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
            </svg>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                marginTop: 16,
              }}
            >
              {[
                { k: "WIN RATE", v: "TERUJI", c: "#0B1A42" },
                { k: "DRAWDOWN", v: "TERJAGA", c: "#1D4ED8" },
                { k: "SESI", v: "24 JAM", c: "#1D4ED8" },
              ].map((m) => (
                <div
                  key={m.k}
                  style={{
                    background: "rgba(255,255,255,0.88)",
                    border: "1px solid rgba(59,130,246,0.2)",
                    padding: "14px 10px",
                    borderRadius: 16,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{ fontSize: 16, fontWeight: 800, color: "#64748B" }}
                  >
                    {m.k}
                  </div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: m.c,
                      marginTop: 4,
                    }}
                  >
                    {m.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={39600}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="24/7 ASIA • LONDON • NEW YORK" width={944} />
        </VoSyncedReveal>
        <VoSyncedReveal
          triggerMs={42960}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="TANPA BIAYA MEMBER" width={944} />
        </VoSyncedReveal>
        <VoSyncedReveal
          triggerMs={44240}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="TANPA BAGI HASIL PROFIT" width={944} />
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6: CTA WAJIB SCALVEX + MASCOT TOP-CENTER (NO DESK)
// ---------------------------------------------------------------------------
export const Scene6CtaMandatory13: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 45500 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const orbY = noise2D("s6-orb-y", 0, t * 0.7) * 10;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.05, y: 10 },
        { frame: Math.round(fps * 1.8), zoom: 1.0, y: 0 },
        { frame: Math.round(fps * 3.5), zoom: 1.04, y: -8 },
      ]}
      continuousPush={0.01}
      drift={0.32}
    >
      <ParallaxAtmosphere tone="light" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "360px 68px 200px",
          gap: 24,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 310,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 300,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(59,130,246,0.28), transparent 70%)",
              border: "1.5px solid rgba(255,255,255,0.68)",
            }}
          />
          <VoSyncedReveal
            triggerMs={45640}
            sceneStartMs={sceneStartMs}
            direction="left"
            style={{ position: "absolute", left: 0, top: 100, zIndex: 30 }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FFFFFF, #DBEAFE)",
                border: "2px solid #FFFFFF",
                padding: "14px 26px",
                borderRadius: 99,
                fontSize: 21,
                fontWeight: 900,
                color: "#1D4ED8",
                whiteSpace: "nowrap",
                boxShadow: "0 14px 28px rgba(15,58,194,0.18)",
              }}
            >
              AI 3 DETIK
            </div>
          </VoSyncedReveal>

          <div style={{ transform: `translateY(${orbY}px)`, zIndex: 25 }}>
            <ScalvexOrb size={290} />
          </div>

          <VoSyncedReveal
            triggerMs={46780}
            sceneStartMs={sceneStartMs}
            direction="right"
            style={{ position: "absolute", right: 0, top: 100, zIndex: 30 }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FFFFFF, #DBEAFE)",
                border: "2px solid #FFFFFF",
                padding: "14px 26px",
                borderRadius: 99,
                fontSize: 21,
                fontWeight: 900,
                color: "#1D4ED8",
                whiteSpace: "nowrap",
                boxShadow: "0 14px 28px rgba(15,58,194,0.18)",
              }}
            >
              ANTI-MC 24/7
            </div>
          </VoSyncedReveal>
        </div>

        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="light" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "32px 28px",
              borderRadius: 28,
              textAlign: "center",
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.98), rgba(219,234,254,0.92))",
              border: "2px solid #FFFFFF",
              boxShadow: "0 26px 52px rgba(15,58,194,0.22)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.4} />
            <div
              style={{
                fontSize: 19,
                fontWeight: 900,
                color: "#3B82F6",
                letterSpacing: "0.14em",
              }}
            >
              XAU/USD SPECIALIST
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                color: "#0B1A42",
                letterSpacing: "-0.02em",
                marginTop: 4,
              }}
            >
              EA SCALVEX
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: "#475569",
                marginTop: 6,
              }}
            >
              www.ea925.com
            </div>
          </div>
        </div>

        <ScalvexShimmerPill label="ROBOT TRADING CANGGIH ANTI-MC" width={944} />
      </div>
    </CameraRig>
  );
};
