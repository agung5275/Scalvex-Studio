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

  const enter = spring({ frame, fps, config: SILKY_SPRING });
  const exitStart = Math.max(12, durationInFrames - 15);
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enter, exit);
  const translateY =
    interpolate(enter, [0, 1], [32, 0]) + interpolate(exit, [0, 1], [-18, 0]);
  const scale =
    interpolate(enter, [0, 1], [0.95, 1]) *
    interpolate(exit, [0, 1], [0.97, 1]);

  return { frame, fps, enter, exit, opacity, translateY, scale };
}

type CandleSpec = { o: number; h: number; l: number; c: number; v?: number };

const DUAL_SWEEP_CANDLES: CandleSpec[] = [
  { o: 108, h: 90, l: 116, c: 96, v: 22 },
  { o: 96, h: 78, l: 106, c: 84, v: 28 },
  { o: 84, h: 54, l: 86, c: 58, v: 36 },
  { o: 58, h: 20, l: 62, c: 26, v: 46 }, // sapu atas
  { o: 26, h: 24, l: 78, c: 70, v: 52 }, // banting turun
  { o: 70, h: 66, l: 116, c: 108, v: 48 },
  { o: 108, h: 102, l: 152, c: 144, v: 54 }, // sapu bawah
  { o: 144, h: 118, l: 148, c: 122, v: 32 },
  { o: 122, h: 92, l: 126, c: 96, v: 38 },
  { o: 96, h: 74, l: 104, c: 78, v: 28 },
  { o: 78, h: 76, l: 114, c: 106, v: 34 },
  { o: 106, h: 98, l: 130, c: 122, v: 30 },
  { o: 122, h: 82, l: 112, c: 86, v: 36 },
  { o: 86, h: 64, l: 94, c: 68, v: 40 },
];

const EXEC_8_CANDLES: CandleSpec[] = [
  { o: 140, h: 118, l: 148, c: 122 },
  { o: 122, h: 100, l: 132, c: 104 },
  { o: 104, h: 84, l: 116, c: 88 },
  { o: 88, h: 86, l: 114, c: 106 },
  { o: 106, h: 68, l: 102, c: 72 },
  { o: 72, h: 48, l: 80, c: 52 },
  { o: 52, h: 30, l: 62, c: 34 },
  { o: 34, h: 18, l: 46, c: 22 },
];

/** Renders uniform-width candles growing smoothly from 0 (never starting mid-chart). */
const AnimatedCandles: React.FC<{
  candles: CandleSpec[];
  progress: number;
  startX: number;
  stepX: number;
  candleW: number;
  scaleY: number;
  volumeBaseY?: number;
}> = ({
  candles,
  progress,
  startX,
  stepX,
  candleW,
  scaleY,
  volumeBaseY,
}) => {
  const total = candles.length;
  const cursor = Math.max(0, Math.min(total, progress * total));

  return (
    <g>
      {candles.map((c, i) => {
        const local = Math.max(0, Math.min(1, cursor - i));
        if (local <= 0.001) return null;
        const eased = SILKY_EASE(local);

        const cx = startX + i * stepX;
        const isUp = c.c < c.o;
        const bodyCol = isUp ? "#3B82F6" : "#EF4444";
        const wickCol = isUp ? "#60A5FA" : "#F87171";

        const oY = c.o * scaleY;
        const cY = interpolate(eased, [0, 1], [oY, c.c * scaleY]);
        const hY = interpolate(eased, [0, 1], [oY, c.h * scaleY]);
        const lY = interpolate(eased, [0, 1], [oY, c.l * scaleY]);

        const top = Math.min(oY, cY);
        const h = Math.max(3, Math.abs(cY - oY));

        return (
          <g key={i} opacity={Math.min(1, eased * 2.5)}>
            <line
              x1={cx}
              y1={hY}
              x2={cx}
              y2={lY}
              stroke={wickCol}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect
              x={cx - candleW / 2}
              y={top}
              width={candleW}
              height={h}
              rx="4"
              fill={bodyCol}
            />
            {typeof volumeBaseY === "number" && c.v && (
              <rect
                x={cx - (candleW * 0.7) / 2}
                y={volumeBaseY - c.v * eased}
                width={candleW * 0.7}
                height={c.v * eased}
                rx="2"
                fill={
                  isUp ? "rgba(59,130,246,0.45)" : "rgba(239,68,68,0.55)"
                }
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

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
// SCENE 1: MACRO BRIEFING 20:30 WIB + SPARKLINE + MASCOT LEFT (ALL FROM 0)
// ---------------------------------------------------------------------------
export const Scene1Macro2030: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Starts strictly from 0 after transition settles (450ms)
  const sparkProg = interpolate(globalMs, [500, 6200], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liqWidth = interpolate(globalMs, [5500, 9200], [82, 24], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pathLen = 680;
  const dashOffset = pathLen * (1 - sparkProg);

  const orbX = noise2D("s15-1-ox", t * 0.65, 0) * 8;
  const orbY = noise2D("s15-1-oy", 0, t * 0.65) * 10;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02, y: 14 },
        { frame: Math.round(fps * 6.0), zoom: 1.07, y: -4 },
        { frame: Math.round(fps * 14.0), zoom: 1.04, y: 0 },
      ]}
      continuousPush={0.01}
      drift={0.34}
    >
      <ParallaxAtmosphere tone="light" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "350px 68px 180px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {/* Event Calendar Ribbon */}
        <VoSyncedReveal
          triggerMs={300}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <div
            style={{
              width: "100%",
              padding: "22px 28px",
              borderRadius: 26,
              background: "linear-gradient(135deg, #0B1A42 0%, #1E40AF 100%)",
              border: "2px solid rgba(191,219,254,0.55)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxShadow: "0 20px 42px rgba(11,26,66,0.28)",
            }}
          >
            <div>
              <div
                style={{ fontSize: 17, fontWeight: 900, color: "#93C5FD" }}
              >
                RABU, 23 DESEMBER 2026
              </div>
              <div
                style={{
                  fontSize: 29,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                US CORE PCE &amp; GDP
              </div>
            </div>
            <span
              style={{
                background: "#3B82F6",
                color: "#FFFFFF",
                fontSize: 22,
                fontWeight: 900,
                padding: "12px 20px",
                borderRadius: 16,
              }}
            >
              20:30 WIB
            </span>
          </div>
        </VoSyncedReveal>

        {/* Full-Width Gold Spot + Sparkline + Dual Gauge */}
        <div style={{ width: "100%", position: "relative" }}>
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
            <SpecularSheen periodSec={2.8} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div>
                <div
                  style={{ fontSize: 18, fontWeight: 900, color: "#3B82F6" }}
                >
                  XAU/USD SPOT
                </div>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 1.05,
                  }}
                >
                  $3,600.50
                </div>
              </div>
              <span
                style={{
                  background: "#FEE2E2",
                  color: "#DC2626",
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "8px 18px",
                  borderRadius: 99,
                }}
              >
                LIKUIDITAS TIPIS
              </span>
            </div>

            <svg
              viewBox="0 0 640 164"
              width="100%"
              style={{
                display: "block",
                background: "linear-gradient(180deg, #EFF6FF, #F8FAFF)",
                borderRadius: 18,
                border: "1.5px solid rgba(59,130,246,0.22)",
              }}
            >
              <line
                x1="0"
                y1="82"
                x2="640"
                y2="82"
                stroke="rgba(59,130,246,0.22)"
                strokeDasharray="8 6"
              />
              <path
                d="M18,124 L82,110 L144,118 L210,86 L276,94 L344,54 L412,68 L482,40 L552,48 L620,28"
                fill="none"
                stroke="#2563EB"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={pathLen}
                strokeDashoffset={dashOffset}
              />
            </svg>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginTop: 18,
              }}
            >
              <div
                style={{
                  background: "#EFF6FF",
                  padding: "16px 18px",
                  borderRadius: 18,
                  border: "1.5px solid #BFDBFE",
                }}
              >
                <div
                  style={{ fontSize: 16, fontWeight: 800, color: "#64748B" }}
                >
                  LIKUIDITAS NATAL
                </div>
                <div
                  style={{
                    height: 14,
                    background: "#FEE2E2",
                    borderRadius: 99,
                    marginTop: 10,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${liqWidth}%`,
                      background: "#EF4444",
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  background: "#EFF6FF",
                  padding: "16px 18px",
                  borderRadius: 18,
                  border: "1.5px solid #BFDBFE",
                }}
              >
                <div
                  style={{ fontSize: 16, fontWeight: 800, color: "#64748B" }}
                >
                  RISIKO SPIKE
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 900,
                    color: "#DC2626",
                    marginTop: 4,
                  }}
                >
                  EKSTREM
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mascot Left + Warning Callout Right */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              transform: `translate(${orbX}px, ${orbY}px)`,
              flexShrink: 0,
            }}
          >
            <ScalvexOrb size={236} />
          </div>
          <div style={{ flex: 1 }}>
            <VoSyncedReveal
              triggerMs={9600}
              sceneStartMs={sceneStartMs}
              direction="right"
            >
              <ScalvexShimmerPill
                label="RAWAN SAPUAN HITUNGAN DETIK"
                width={680}
              />
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: EDGE-TO-EDGE 14-CANDLE DUAL LIQUIDITY SWEEP (DARK PURE UI)
// ---------------------------------------------------------------------------
export const Scene2DualSweep: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 14867 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Starts strictly from 0 after transition settles (15300ms -> 27000ms)
  const sweepProg = interpolate(globalMs, [15300, 26800], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isLambat = globalMs >= 26500;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.01, rotateY: -3 },
        { frame: Math.round(fps * 6.5), zoom: 1.08, rotateY: 2 },
        { frame: Math.round(fps * 13.0), zoom: 1.04, rotateY: 0 },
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
          padding: "350px 68px 180px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "16px 24px",
            borderRadius: 99,
            background: "rgba(15, 23, 42, 0.82)",
            border: "1.5px solid rgba(148,163,184,0.3)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: "#94A3B8",
              textDecoration: "line-through",
            }}
          >
            TEBAK NAIK / TURUN
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 900,
              color: "#FCA5A5",
              background: "rgba(239,68,68,0.25)",
              padding: "8px 18px",
              borderRadius: 99,
            }}
          >
            SAPUAN 2 ARAH
          </span>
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
                "linear-gradient(160deg, rgba(23,62,168,0.78), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.36)",
              boxShadow: "0 28px 54px rgba(0,0,0,0.58)",
              overflow: "hidden",
            }}
          >
            <SpecularSheen periodSec={2.6} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#BFDBFE" }}>
                XAU/USD • M1 RILIS PCE
              </span>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#FCA5A5" }}>
                LIKUIDITAS TIPIS
              </span>
            </div>

            <svg
              viewBox="0 0 640 420"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.7)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <rect
                x="0"
                y="48"
                width="548"
                height="34"
                fill="rgba(59,130,246,0.14)"
              />
              <line
                x1="0"
                y1="65"
                x2="548"
                y2="65"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <text
                x="14"
                y="40"
                fill="#60A5FA"
                fontSize="16"
                fontWeight="900"
              >
                SAPU ATAS $3,612
              </text>
              <text
                x="558"
                y="71"
                fill="#60A5FA"
                fontSize="16"
                fontWeight="900"
              >
                3,612
              </text>

              <rect
                x="0"
                y="302"
                width="548"
                height="34"
                fill="rgba(239,68,68,0.14)"
              />
              <line
                x1="0"
                y1="319"
                x2="548"
                y2="319"
                stroke="#F87171"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <text
                x="14"
                y="356"
                fill="#F87171"
                fontSize="16"
                fontWeight="900"
              >
                SAPU BAWAH $3,585
              </text>
              <text
                x="558"
                y="325"
                fill="#F87171"
                fontSize="16"
                fontWeight="900"
              >
                3,585
              </text>

              <AnimatedCandles
                candles={DUAL_SWEEP_CANDLES}
                progress={sweepProg}
                startX={34}
                stepX={37}
                candleW={25}
                scaleY={2.12}
                volumeBaseY={412}
              />
            </svg>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={26500}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <div
            style={{
              width: "100%",
              padding: "22px 28px",
              borderRadius: 24,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.78), rgba(9,24,72,0.96))",
              border: isLambat
                ? "1.5px solid rgba(248,113,113,0.6)"
                : "1.5px solid rgba(147,197,253,0.36)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 19, fontWeight: 800, color: "#93C5FD" }}>
              REAKSI TANGAN MANUSIA
            </span>
            <span style={{ fontSize: 23, fontWeight: 900, color: "#F87171" }}>
              250ms TERLALU LAMBAT
            </span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: SHOCKWAVE SHIELD REACTOR (DANGER • NO DUPLICATE CHART)
// ---------------------------------------------------------------------------
export const Scene3ShockwaveShield: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 28567 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;

  // Starts strictly from 0 after transition settles
  const shieldScale = interpolate(t, [0.35, 1.5], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringRot = interpolate(t, [0.35, 5.6], [0, 360], {
    easing: SILKY_EASE,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 2.8), zoom: 1.08 },
        { frame: Math.round(fps * 5.4), zoom: 1.04 },
      ]}
      continuousPush={0.012}
      drift={0.34}
    >
      <ParallaxAtmosphere tone="danger" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "350px 68px 180px",
          gap: 24,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <VoSyncedReveal
          triggerMs={29100}
          sceneStartMs={sceneStartMs}
          direction="left"
        >
          <div
            style={{
              width: "100%",
              padding: "24px 30px",
              borderRadius: 24,
              background:
                "linear-gradient(90deg, rgba(37,99,235,0.44), rgba(15,23,42,0.94))",
              border: "2px solid rgba(96,165,250,0.62)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 23, fontWeight: 900, color: "#BFDBFE" }}>
              ▲ SPIKE ATAS
            </span>
            <span style={{ fontSize: 26, fontWeight: 900, color: "#60A5FA" }}>
              +120 PIPS
            </span>
          </div>
        </VoSyncedReveal>

        {/* Rich Center Shield Reactor */}
        <div
          style={{
            width: "100%",
            padding: "38px 30px",
            borderRadius: 32,
            background:
              "radial-gradient(circle, rgba(37,99,235,0.34), rgba(15,10,16,0.96))",
            border: "2px solid rgba(96,165,250,0.65)",
            textAlign: "center",
            boxShadow: "0 0 56px rgba(59,130,246,0.3)",
            transform: `scale(${interpolate(shieldScale, [0, 1], [0.5, 1])})`,
          }}
        >
          <div
            style={{
              width: 196,
              height: 196,
              margin: "0 auto 22px",
              borderRadius: "50%",
              border: "4px dashed rgba(96,165,250,0.65)",
              background:
                "radial-gradient(circle, rgba(59,130,246,0.45), rgba(15,23,42,0.92))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${ringRot}deg)`,
            }}
          >
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: "#FFFFFF",
                transform: `rotate(${-ringRot}deg)`,
              }}
            >
              SHIELD
            </span>
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>
            TANGKAP PELUANG
          </div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 800,
              color: "#FCA5A5",
              marginTop: 8,
            }}
          >
            ANTI-TERSAPU LONJAKAN
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
              marginTop: 26,
            }}
          >
            <div
              style={{
                background: "rgba(15,23,42,0.82)",
                border: "1.5px solid rgba(96,165,250,0.38)",
                padding: "16px 10px",
                borderRadius: 16,
                fontSize: 19,
                fontWeight: 900,
                color: "#BFDBFE",
              }}
            >
              SL KETAT AKTIF
            </div>
            <div
              style={{
                background: "rgba(15,23,42,0.82)",
                border: "1.5px solid rgba(96,165,250,0.38)",
                padding: "16px 10px",
                borderRadius: 16,
                fontSize: 19,
                fontWeight: 900,
                color: "#BFDBFE",
              }}
            >
              ADAPTIF 2 ARAH
            </div>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={31800}
          sceneStartMs={sceneStartMs}
          direction="right"
        >
          <div
            style={{
              width: "100%",
              padding: "24px 30px",
              borderRadius: 24,
              background:
                "linear-gradient(90deg, rgba(220,38,38,0.44), rgba(15,10,14,0.94))",
              border: "2px solid rgba(248,113,113,0.62)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 23, fontWeight: 900, color: "#FCA5A5" }}>
              ▼ SPIKE BAWAH
            </span>
            <span style={{ fontSize: 26, fontWeight: 900, color: "#F87171" }}>
              -140 PIPS
            </span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: SPLIT 2-COLUMN 3S EXECUTION ENGINE (DARK • ALL FROM 0)
// ---------------------------------------------------------------------------
export const Scene4Split3sEngine: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 34200 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Chronometer counts 0.0s -> 3.0s starting cleanly after transition
  const secVal = interpolate(globalMs, [34700, 44180], [0, 3.0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Candles grow from 0 -> 1 over 35200ms -> 43880ms
  const chartProg = interpolate(globalMs, [35200, 43880], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const actions = [
    { lbl: "01 BUY", atMs: 40680, col: "#60A5FA" },
    { lbl: "02 SELL", atMs: 41520, col: "#60A5FA" },
    { lbl: "03 SET SL", atMs: 42320, col: "#F87171" },
    { lbl: "04 SET TP", atMs: 43380, col: "#38BDF8" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateX: 3 },
        { frame: Math.round(fps * 5.5), zoom: 1.07, rotateX: 0 },
        { frame: Math.round(fps * 11.0), zoom: 1.03, rotateX: -2 },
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
          padding: "350px 68px 180px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.9fr 1.35fr",
            gap: 18,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          {/* Left Column: Big 3.0s Ring + 4 Tight Action Tiles */}
          <div
            style={{
              padding: "24px 18px",
              borderRadius: 26,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.38)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                width: 146,
                height: 146,
                borderRadius: "50%",
                border: "5px solid #60A5FA",
                background:
                  "radial-gradient(circle, rgba(59,130,246,0.45), rgba(15,23,42,0.95))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 28px rgba(59,130,246,0.5)",
              }}
            >
              <span
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {`${secVal.toFixed(1)}s`}
              </span>
            </div>

            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                flex: 1,
                justifyContent: "flex-end",
              }}
            >
              {actions.map((a) => {
                const on = globalMs >= a.atMs;
                return (
                  <div
                    key={a.lbl}
                    style={{
                      background: on
                        ? "rgba(59,130,246,0.32)"
                        : "rgba(15,23,42,0.7)",
                      border: on
                        ? `1.5px solid ${a.col}`
                        : "1px solid rgba(148,163,184,0.22)",
                      borderRadius: 14,
                      padding: "14px 8px",
                      textAlign: "center",
                      fontSize: 20,
                      fontWeight: 900,
                      color: on ? "#FFFFFF" : "#94A3B8",
                      opacity: on ? 1 : 0.55,
                    }}
                  >
                    {a.lbl}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Edge-to-Edge 8-Candle Live Chart */}
          <div
            style={{
              padding: "22px 20px",
              borderRadius: 26,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.38)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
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
              <span style={{ fontSize: 19, fontWeight: 900, color: "#93C5FD" }}>
                XAU/USD
              </span>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#38BDF8" }}>
                TP LOCKED
              </span>
            </div>
            <svg
              viewBox="0 0 340 410"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.7)",
                borderRadius: 18,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <line
                x1="0"
                y1="56"
                x2="340"
                y2="56"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text x="14" y="44" fill="#38BDF8" fontSize="16" fontWeight="900">
                TP $3,625
              </text>
              <line
                x1="0"
                y1="278"
                x2="340"
                y2="278"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
              <text x="14" y="266" fill="#93C5FD" fontSize="15" fontWeight="800">
                BUY
              </text>
              <line
                x1="0"
                y1="358"
                x2="340"
                y2="358"
                stroke="#F87171"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text
                x="14"
                y="386"
                fill="#FCA5A5"
                fontSize="16"
                fontWeight="900"
              >
                SL $3,590
              </text>

              <AnimatedCandles
                candles={EXEC_8_CANDLES}
                progress={chartProg}
                startX={36}
                stepX={39}
                candleW={26}
                scaleY={2.2}
              />
            </svg>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={38380}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="BACA SENTIMEN REAL-TIME • 2 ARAH" width={944} />
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5: 3-ROW GLASS MATRIX (24/7 + 0% FEE + ADAPTIF)
// ---------------------------------------------------------------------------
export const Scene5Matrix247: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44947 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Counter starts from 100 -> 0 cleanly after transition
  const feeDisplay = Math.round(
    interpolate(globalMs, [45580, 49180], [100, 0], {
      easing: SILKY_EASE,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 3.5), zoom: 1.06, y: -8 },
        { frame: Math.round(fps * 6.8), zoom: 1.03, y: 0 },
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
          padding: "350px 68px 180px",
          gap: 20,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="light" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "28px 28px",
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
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, color: "#1E40AF" }}>
                OPERASIONAL OTOMATIS
              </span>
              <span
                style={{
                  background: "#DBEAFE",
                  color: "#1D4ED8",
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                }}
              >
                24 JAM • 7 HARI
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
              }}
            >
              {[
                { name: "ASIA", hrs: "07–16 WIB" },
                { name: "LONDON", hrs: "14–23 WIB" },
                { name: "NEW YORK", hrs: "19–04 WIB" },
              ].map((s, idx) => {
                const on = globalMs >= 47240 + idx * 240;
                return (
                  <div
                    key={s.name}
                    style={{
                      background: on ? "#DBEAFE" : "#EFF6FF",
                      border: on
                        ? "2px solid #2563EB"
                        : "1.5px solid #BFDBFE",
                      padding: "20px 8px",
                      borderRadius: 18,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#1D4ED8",
                      }}
                    >
                      {s.name}
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#475569",
                        marginTop: 6,
                      }}
                    >
                      {s.hrs}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            width: "100%",
          }}
        >
          {[
            { lbl: "BIAYA MEMBER", atMs: 49720 },
            { lbl: "BAGI HASIL", atMs: 51160 },
          ].map((b) => (
            <VoSyncedReveal
              key={b.lbl}
              triggerMs={b.atMs - 1400}
              sceneStartMs={sceneStartMs}
              direction="up"
            >
              <div
                style={{
                  padding: "34px 16px",
                  borderRadius: 26,
                  background:
                    "linear-gradient(155deg, rgba(255,255,255,0.97), rgba(226,238,255,0.92))",
                  border: "2px solid #FFFFFF",
                  textAlign: "center",
                  boxShadow: "0 22px 44px rgba(15,58,194,0.18)",
                }}
              >
                <div
                  style={{
                    fontSize: 56,
                    fontWeight: 900,
                    color: "#1D4ED8",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {`${feeDisplay}%`}
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#0B1A42",
                    marginTop: 10,
                  }}
                >
                  {b.lbl}
                </div>
              </div>
            </VoSyncedReveal>
          ))}
        </div>

        <ScalvexShimmerPill label="ADAPTIF DUA ARAH • ANTI-MC" width={944} />
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6: CTA WAJIB SCALVEX (HERO CARD + CORNER MASCOT)
// ---------------------------------------------------------------------------
export const Scene6CtaMandatory15: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 51780 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const orbY = noise2D("s15-6-oy", 0, t * 0.7) * 10;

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
          padding: "350px 68px 180px",
          gap: 24,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div style={{ width: "100%", position: "relative", paddingTop: 92 }}>
          <div
            style={{
              position: "absolute",
              right: -12,
              top: -28 + orbY,
              zIndex: 30,
            }}
          >
            <ScalvexOrb size={240} />
          </div>

          <div style={{ width: "100%", position: "relative" }}>
            <Backplate25D tone="light" />
            <div
              style={{
                position: "relative",
                zIndex: 2,
                padding: "40px 32px",
                borderRadius: 30,
                background:
                  "linear-gradient(155deg, rgba(255,255,255,0.98), rgba(219,234,254,0.92))",
                border: "2px solid #FFFFFF",
                boxShadow: "0 28px 56px rgba(15,58,194,0.22)",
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
                  fontSize: 58,
                  fontWeight: 900,
                  color: "#0B1A42",
                  letterSpacing: "-0.02em",
                  marginTop: 6,
                  lineHeight: 1.05,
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
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 12,
                  marginTop: 28,
                }}
              >
                {["3 DETIK", "24/7", "ANTI-MC"].map((tag) => (
                  <div
                    key={tag}
                    style={{
                      background: "#DBEAFE",
                      color: "#1D4ED8",
                      fontSize: 19,
                      fontWeight: 900,
                      padding: "12px 6px",
                      borderRadius: 99,
                      textAlign: "center",
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ScalvexShimmerPill label="ROBOT TRADING CANGGIH ANTI-MC" width={944} />
      </div>
    </CameraRig>
  );
};
