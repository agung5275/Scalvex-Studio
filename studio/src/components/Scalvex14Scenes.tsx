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

type CandleSpec = { o: number; h: number; l: number; c: number };

const BREAKOUT_TRAP_CANDLES: CandleSpec[] = [
  { o: 144, h: 124, l: 150, c: 128 },
  { o: 128, h: 110, l: 138, c: 114 },
  { o: 114, h: 98, l: 124, c: 108 },
  { o: 108, h: 84, l: 112, c: 88 },
  { o: 88, h: 68, l: 96, c: 72 },
  { o: 72, h: 50, l: 78, c: 54 },
  { o: 54, h: 16, l: 56, c: 22 }, // breakout
  { o: 22, h: 20, l: 72, c: 64 }, // reversal red
  { o: 64, h: 56, l: 98, c: 90 },
  { o: 90, h: 78, l: 104, c: 82 },
  { o: 82, h: 80, l: 122, c: 114 },
  { o: 114, h: 106, l: 144, c: 136 },
  { o: 136, h: 126, l: 162, c: 154 },
  { o: 154, h: 140, l: 168, c: 162 },
];

const ONE_WAY_DOWN_CANDLES: CandleSpec[] = [
  { o: 28, h: 22, l: 52, c: 46 },
  { o: 46, h: 38, l: 70, c: 64 },
  { o: 64, h: 54, l: 80, c: 58 },
  { o: 58, h: 56, l: 96, c: 88 },
  { o: 88, h: 78, l: 112, c: 106 },
  { o: 106, h: 98, l: 122, c: 102 },
  { o: 102, h: 100, l: 138, c: 132 },
  { o: 132, h: 120, l: 154, c: 148 },
  { o: 148, h: 136, l: 162, c: 140 },
  { o: 140, h: 138, l: 172, c: 166 },
  { o: 166, h: 154, l: 180, c: 176 },
  { o: 176, h: 162, l: 184, c: 180 },
  { o: 180, h: 168, l: 186, c: 184 },
];

/** Renders uniform-width candles growing smoothly from 0 (never starting mid-chart). */
const AnimatedCandles: React.FC<{
  candles: CandleSpec[];
  progress: number; // 0 -> 1 across all candles
  startX: number;
  stepX: number;
  candleW: number;
  scaleY: number;
}> = ({ candles, progress, startX, stepX, candleW, scaleY }) => {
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
// SCENE 1: FALSE BREAKOUT TRAP + COUPLED ORDER POPOVER + MASCOT BOTTOM-RIGHT
// ---------------------------------------------------------------------------
export const Scene1BreakoutTrap: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Starts strictly from 0 after transition settles (0.45s), coupled to breakout (2320ms) & reversal (5220ms)
  const climbProgress = interpolate(globalMs, [450, 3200], [0, 0.5], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dropProgress = interpolate(globalMs, [4900, 7600], [0, 0.5], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chartProgress = climbProgress + dropProgress;

  // Coupled Order Popover P/L driven by the SAME reversal timeline (5220ms -> 6800ms)
  const reversalMix = interpolate(globalMs, [5100, 6800], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isTrapped = reversalMix > 0.35;
  const pnlDisplay = isTrapped
    ? `-$${Math.round(interpolate(reversalMix, [0.35, 1], [0, 380])).toFixed(2)}`
    : `+$${Math.round(interpolate(climbProgress, [0, 0.5], [0, 240])).toFixed(2)}`;

  const orbX = noise2D("s14-1-ox", t * 0.65, 0) * 8;
  const orbY = noise2D("s14-1-oy", 0, t * 0.65) * 10;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.03, rotateY: -3 },
        { frame: Math.round(fps * 5.0), zoom: 1.08, rotateY: 2 },
        { frame: Math.round(fps * 10.5), zoom: 1.04, rotateY: 0 },
      ]}
      continuousPush={0.012}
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
            transform: "perspective(950px) rotateY(-3deg) rotateX(2deg)",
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
            <SpecularSheen periodSec={2.8} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, color: "#1E40AF" }}>
                XAU/USD • RESISTANCE BREAK
              </span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "6px 15px",
                  borderRadius: 99,
                  background: isTrapped ? "#FEE2E2" : "#DBEAFE",
                  color: isTrapped ? "#DC2626" : "#1D4ED8",
                }}
              >
                {isTrapped ? "JEBAKAN" : "BREAKOUT"}
              </span>
            </div>

            <svg
              viewBox="0 0 640 360"
              width="100%"
              style={{
                display: "block",
                background: "linear-gradient(180deg, #F8FAFF, #EFF6FF)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.22)",
              }}
            >
              <rect
                x="0"
                y="76"
                width="548"
                height="36"
                fill="rgba(59,130,246,0.14)"
              />
              <line
                x1="0"
                y1="94"
                x2="548"
                y2="94"
                stroke="#2563EB"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text
                x="18"
                y="66"
                fill="#1D4ED8"
                fontSize="16"
                fontWeight="900"
              >
                RESISTANCE $2,650
              </text>
              <text
                x="558"
                y="100"
                fill="#1D4ED8"
                fontSize="16"
                fontWeight="900"
              >
                2,650
              </text>
              <text
                x="558"
                y="310"
                fill="#DC2626"
                fontSize="16"
                fontWeight="900"
              >
                2,626
              </text>

              <AnimatedCandles
                candles={BREAKOUT_TRAP_CANDLES}
                progress={chartProgress}
                startX={34}
                stepX={36}
                candleW={26}
                scaleY={2.05}
              />
            </svg>
          </div>
        </div>

        {/* Coupled Order Ticket Popover + Mascot Bottom-Right */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <VoSyncedReveal
            triggerMs={1200}
            sceneStartMs={sceneStartMs}
            direction="left"
          >
            <div
              style={{
                width: 600,
                padding: "24px 30px",
                borderRadius: 26,
                background:
                  "linear-gradient(155deg, #0B1A42 0%, #1E3A8A 100%)",
                border: "2px solid rgba(191,219,254,0.6)",
                boxShadow: "0 24px 48px rgba(11,26,66,0.34)",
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
                  style={{ fontSize: 19, fontWeight: 900, color: "#93C5FD" }}
                >
                  BUY @ $2,650
                </span>
                <span
                  style={{
                    background: isTrapped ? "#DC2626" : "#2563EB",
                    color: "#FFFFFF",
                    fontSize: 17,
                    fontWeight: 900,
                    padding: "5px 14px",
                    borderRadius: 99,
                  }}
                >
                  {isTrapped ? "NYANGKUT" : "AKTIF"}
                </span>
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 900,
                  color: isTrapped ? "#F87171" : "#60A5FA",
                  fontVariantNumeric: "tabular-nums",
                  marginTop: 6,
                }}
              >
                {pnlDisplay}
              </div>
            </div>
          </VoSyncedReveal>

          <div
            style={{
              transform: `translate(${orbX}px, ${orbY}px)`,
              marginRight: -12,
            }}
          >
            <ScalvexOrb size={248} />
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: TOGGLE HEADER + ONE-WAY LOCKED GRID (DARK PURE UI • COUPLED DRAIN)
// ---------------------------------------------------------------------------
export const Scene2LockedGrid: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 11300 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Toggle snaps at 14340ms ("Faktanya")
  const isFakta = globalMs >= 14340;

  // Coupled downtrend + margin drain from 0 -> 1 over 14800ms -> 21100ms
  const stackProgress = interpolate(globalMs, [14800, 21100], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const marginDrain = Math.round(
    interpolate(stackProgress, [0, 1], [0, -68])
  );

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.01, rotateY: 3 },
        { frame: Math.round(fps * 5.0), zoom: 1.07, rotateY: -2 },
        { frame: Math.round(fps * 10.0), zoom: 1.04, rotateY: 0 },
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
          gap: 22,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {/* Sleek Toggle Pill */}
        <div
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 99,
            background:
              "linear-gradient(160deg, rgba(23,62,168,0.75), rgba(9,24,72,0.95))",
            border: "1.5px solid rgba(147,197,253,0.36)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            alignItems: "center",
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontSize: 19,
              fontWeight: 800,
              color: isFakta ? "#94A3B8" : "#FFFFFF",
              textDecoration: isFakta ? "line-through" : "none",
              background: isFakta ? "transparent" : "rgba(59,130,246,0.35)",
              padding: "12px 10px",
              borderRadius: 99,
            }}
          >
            SEMUA ROBOT SAMA
          </div>
          <div
            style={{
              textAlign: "center",
              fontSize: 19,
              fontWeight: 900,
              color: isFakta ? "#FFFFFF" : "#64748B",
              background: isFakta
                ? "linear-gradient(135deg, #2563EB, #EF4444)"
                : "transparent",
              padding: "12px 10px",
              borderRadius: 99,
              opacity: isFakta ? 1 : 0.45,
            }}
          >
            KAKU 1 ARAH
          </div>
        </div>

        {/* Full-Width Downtrend Terminal with Coupled Buy Layers */}
        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="dark" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "26px 28px",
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
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, color: "#BFDBFE" }}>
                TREN TURUN • LAWAN ARUS
              </span>
              <span
                style={{
                  background: "rgba(239,68,68,0.24)",
                  border: "1.5px solid rgba(248,113,113,0.5)",
                  color: "#FCA5A5",
                  fontSize: 19,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {`MARGIN ${marginDrain}%`}
              </span>
            </div>

            <svg
              viewBox="0 0 640 390"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.65)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              {[
                { y: 70, lbl: "BUY LAYER #1", thr: 0.05, col: "#60A5FA" },
                { y: 175, lbl: "BUY LAYER #2", thr: 0.35, col: "#60A5FA" },
                {
                  y: 280,
                  lbl: "BUY LAYER #3 (OVERLOT)",
                  thr: 0.65,
                  col: "#F87171",
                },
              ].map((l) => {
                const vis = stackProgress >= l.thr;
                return (
                  <g key={l.lbl} opacity={vis ? 1 : 0.15}>
                    <line
                      x1="18"
                      y1={l.y}
                      x2="622"
                      y2={l.y}
                      stroke={l.col}
                      strokeWidth="3"
                      strokeDasharray="8 6"
                    />
                    <text
                      x="24"
                      y={l.y - 10}
                      fill={l.col}
                      fontSize="17"
                      fontWeight="900"
                    >
                      {l.lbl}
                    </text>
                  </g>
                );
              })}

              <AnimatedCandles
                candles={ONE_WAY_DOWN_CANDLES}
                progress={stackProgress}
                startX={46}
                stepX={44}
                candleW={28}
                scaleY={2.02}
              />
            </svg>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: PURE KINETIC VOLATILITY RADAR (NO CANDLESTICK CHART!)
// ---------------------------------------------------------------------------
export const Scene3KineticRadar: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21600 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Radar ring draw starts strictly from 0 after transition settles
  const ringDraw = interpolate(t, [0.35, 1.8], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweepDeg = interpolate(t, [0.35, 5.3], [0, 420], {
    easing: SILKY_EASE,
  });

  // Coupled pulse at "perubahan" (24080ms)
  const changePulse = interpolate(globalMs, [24080, 24800], [0, 1], {
    easing: SNAP_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 2.8), zoom: 1.09 },
        { frame: Math.round(fps * 5.2), zoom: 1.04 },
      ]}
      continuousPush={0.012}
      drift={0.35}
    >
      <ParallaxAtmosphere tone="danger" />
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "360px 68px 200px",
          gap: 36,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <VoSyncedReveal
          triggerMs={22200}
          sceneStartMs={sceneStartMs}
          direction="left"
          style={{ alignSelf: "flex-start" }}
        >
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(37,99,235,0.48), rgba(15,23,42,0.92))",
              border: "2px solid rgba(96,165,250,0.7)",
              padding: "18px 32px",
              borderRadius: 99,
              fontSize: 23,
              fontWeight: 900,
              color: "#BFDBFE",
              boxShadow: "0 18px 36px rgba(37,99,235,0.28)",
              transform: `translateX(${changePulse * 14}px)`,
            }}
          >
            ▲ LONJAKAN NAIK CEPAT
          </div>
        </VoSyncedReveal>

        {/* Center 2.5D Circular Volatility Radar */}
        <div
          style={{
            position: "relative",
            width: 480,
            height: 480,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(239,68,68,0.26) 0%, rgba(15,23,42,0.94) 72%)",
            border: "3px solid rgba(248,113,113,0.52)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow:
              "0 0 64px rgba(239,68,68,0.28), inset 0 0 36px rgba(59,130,246,0.24)",
            transform: `scale(${interpolate(ringDraw, [0, 1], [0.4, 1])})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 34,
              borderRadius: "50%",
              border: "2px dashed rgba(248,113,113,0.48)",
              transform: `rotate(${sweepDeg * 0.4}deg)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 78,
              borderRadius: "50%",
              border: "2px solid rgba(96,165,250,0.48)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background:
                "conic-gradient(from 0deg, rgba(239,68,68,0.36) 0deg, transparent 70deg, rgba(59,130,246,0.32) 180deg, transparent 250deg)",
              transform: `rotate(${sweepDeg}deg)`,
            }}
          />
          <div
            style={{
              position: "relative",
              zIndex: 4,
              textAlign: "center",
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 19,
                fontWeight: 900,
                color: "#FCA5A5",
                letterSpacing: "0.08em",
              }}
            >
              XAU/USD VOLATILITAS
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                lineHeight: 1.15,
                marginTop: 8,
              }}
            >
              ARAH BERUBAH
            </div>
            <div
              style={{
                fontSize: 21,
                fontWeight: 800,
                color: "#93C5FD",
                marginTop: 8,
              }}
            >
              TANPA TERSERET ARUS
            </div>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={24080}
          sceneStartMs={sceneStartMs}
          direction="right"
          style={{ alignSelf: "flex-end" }}
        >
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(220,38,38,0.5), rgba(15,10,14,0.94))",
              border: "2px solid rgba(248,113,113,0.7)",
              padding: "18px 32px",
              borderRadius: 99,
              fontSize: 23,
              fontWeight: 900,
              color: "#FCA5A5",
              boxShadow: "0 18px 36px rgba(239,68,68,0.28)",
              transform: `translateX(${-changePulse * 14}px)`,
            }}
          >
            ▼ BANTINGAN TURUN TAJAM
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: SENTIMENT SPECTRUM NEEDLE + DUAL-COLOR ADAPTIVE WAVE (DARK)
// ---------------------------------------------------------------------------
export const Scene4AdaptiveTwoWay: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26900 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Coupled wave draw (starts from 0 after transition settles)
  const waveProg = interpolate(globalMs, [27400, 35500], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Coupled Sentiment Needle: swings Bullish (78%) -> Bearish (24%) -> Bullish (84%) in lockstep with wave!
  const needlePct =
    waveProg < 0.38
      ? interpolate(waveProg, [0, 0.38], [50, 80])
      : waveProg < 0.72
        ? interpolate(waveProg, [0.38, 0.72], [80, 22])
        : interpolate(waveProg, [0.72, 1], [22, 84]);

  const pathLen = 860;
  const dashOffset = pathLen * (1 - waveProg);

  const conds = [
    { k: "NAIK", v: "TERBANG", atMs: 32880, col: "#60A5FA" },
    { k: "TURUN", v: "ANJLOK", atMs: 33600, col: "#F87171" },
    { k: "REVERSAL", v: "BERBALIK", atMs: 34900, col: "#38BDF8" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateY: -3 },
        { frame: Math.round(fps * 4.5), zoom: 1.07, rotateY: 2 },
        { frame: Math.round(fps * 9.0), zoom: 1.03, rotateY: 0 },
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
        {/* AI Sentiment Spectrum with Coupled Live Needle */}
        <div
          style={{
            width: "100%",
            padding: "22px 26px",
            borderRadius: 24,
            background:
              "linear-gradient(160deg, rgba(23,62,168,0.8), rgba(9,24,72,0.96))",
            border: "1.5px solid rgba(147,197,253,0.38)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 17,
              fontWeight: 900,
              marginBottom: 14,
            }}
          >
            <span style={{ color: "#F87171" }}>BEARISH</span>
            <span style={{ color: "#93C5FD" }}>SENTIMEN REAL-TIME AI</span>
            <span style={{ color: "#60A5FA" }}>BULLISH</span>
          </div>
          <div
            style={{
              position: "relative",
              height: 18,
              borderRadius: 99,
              background: "linear-gradient(90deg, #EF4444 0%, #3B82F6 100%)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: `${needlePct}%`,
                top: -6,
                width: 30,
                height: 30,
                transform: "translateX(-50%)",
                borderRadius: "50%",
                background: "#FFFFFF",
                border: "5px solid #1D4ED8",
                boxShadow: "0 0 20px #60A5FA",
              }}
            />
          </div>
        </div>

        {/* Dual-Color Adaptive Wave */}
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
            <svg
              viewBox="0 0 640 310"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.65)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <defs>
                <linearGradient id="s14WaveGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="35%" stopColor="#60A5FA" />
                  <stop offset="50%" stopColor="#EF4444" />
                  <stop offset="72%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="100"
                x2="640"
                y2="100"
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray="6 6"
              />
              <line
                x1="0"
                y1="210"
                x2="640"
                y2="210"
                stroke="rgba(148,163,184,0.14)"
                strokeDasharray="6 6"
              />
              <path
                d="M28,262 C96,250 150,72 222,68 C294,64 344,256 416,252 C488,248 538,70 612,52"
                fill="none"
                stroke="url(#s14WaveGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={dashOffset}
              />

              {waveProg >= 0.12 && (
                <g>
                  <circle
                    cx="68"
                    cy="236"
                    r="11"
                    fill="#3B82F6"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <rect
                    x="22"
                    y="174"
                    width="116"
                    height="36"
                    rx="18"
                    fill="#2563EB"
                  />
                  <text
                    x="80"
                    y="198"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="17"
                    fontWeight="900"
                  >
                    ▲ BUY
                  </text>
                </g>
              )}

              {waveProg >= 0.42 && (
                <g>
                  <circle
                    cx="278"
                    cy="104"
                    r="11"
                    fill="#EF4444"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <rect
                    x="224"
                    y="30"
                    width="124"
                    height="36"
                    rx="18"
                    fill="#EF4444"
                  />
                  <text
                    x="286"
                    y="54"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="17"
                    fontWeight="900"
                  >
                    ▼ SELL
                  </text>
                </g>
              )}

              {waveProg >= 0.74 && (
                <g>
                  <circle
                    cx="468"
                    cy="222"
                    r="11"
                    fill="#38BDF8"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <rect
                    x="410"
                    y="248"
                    width="148"
                    height="36"
                    rx="18"
                    fill="#2563EB"
                  />
                  <text
                    x="484"
                    y="272"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="17"
                    fontWeight="900"
                  >
                    ▲ FLIP BUY
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* 3 Condition Chips */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 14,
            width: "100%",
          }}
        >
          {conds.map((c) => {
            const active = globalMs >= c.atMs;
            return (
              <div
                key={c.v}
                style={{
                  padding: "18px 8px",
                  borderRadius: 20,
                  textAlign: "center",
                  background: active
                    ? "linear-gradient(160deg, rgba(30,64,175,0.9), rgba(9,24,72,0.96))"
                    : "rgba(15,23,42,0.7)",
                  border: active
                    ? `1.5px solid ${c.col}`
                    : "1px solid rgba(148,163,184,0.22)",
                  opacity: active ? 1 : 0.48,
                  transform: active ? "scale(1.03)" : "scale(0.97)",
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, color: c.col }}>
                  {c.k}
                </div>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    marginTop: 4,
                  }}
                >
                  {c.v}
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
// SCENE 5: 3 DETIK & 24/7 ZERO FEE (LIGHT TILTED 2.5D + SHIMMER PILLS)
// ---------------------------------------------------------------------------
export const Scene5SpeedZeroFee: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36067 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Chronometer counts from 0.0 -> 3.0s starting cleanly after transition
  const secVal = interpolate(globalMs, [36500, 38600], [0, 3.0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tiltY = interpolate(t, [0, 8], [4, -2], { easing: SILKY_EASE });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 4.2), zoom: 1.06, y: -8 },
        { frame: Math.round(fps * 8.4), zoom: 1.03, y: 0 },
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
              padding: "28px 30px",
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
                alignItems: "center",
                gap: 22,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: "50%",
                  border: "5px solid #2563EB",
                  background: "#EFF6FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 14px 28px rgba(37,99,235,0.22)",
                }}
              >
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#1D4ED8",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {`${secVal.toFixed(1)}s`}
                </span>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#3B82F6",
                    letterSpacing: "0.06em",
                  }}
                >
                  ANALISA &amp; EKSEKUSI
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: "#0B1A42",
                    marginTop: 4,
                  }}
                >
                  3 DETIK SAJA
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
              }}
            >
              {["ASIA", "LONDON", "NEW YORK"].map((s, idx) => {
                const on = globalMs >= 39800 + idx * 240;
                return (
                  <div
                    key={s}
                    style={{
                      background: on ? "#DBEAFE" : "#EFF6FF",
                      border: on
                        ? "2px solid #2563EB"
                        : "1.5px solid #BFDBFE",
                      padding: "18px 8px",
                      borderRadius: 18,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 21,
                        fontWeight: 900,
                        color: "#1D4ED8",
                      }}
                    >
                      {s}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={39920}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="NON-STOP 24 JAM • 7 HARI" width={944} />
        </VoSyncedReveal>
        <VoSyncedReveal
          triggerMs={42340}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="TANPA BIAYA MEMBER" width={944} />
        </VoSyncedReveal>
        <VoSyncedReveal
          triggerMs={43600}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="TANPA POTONGAN BAGI HASIL" width={944} />
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6: CTA WAJIB SCALVEX (CENTERED ORB + 1-LINE WING BADGES)
// ---------------------------------------------------------------------------
export const Scene6CtaMandatory14: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44600 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const orbY = noise2D("s14-6-oy", 0, t * 0.7) * 10;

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
            triggerMs={44680}
            sceneStartMs={sceneStartMs}
            direction="left"
            style={{ position: "absolute", left: 0, top: 100, zIndex: 30 }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FFFFFF, #DBEAFE)",
                border: "2px solid #FFFFFF",
                padding: "14px 24px",
                borderRadius: 99,
                fontSize: 20,
                fontWeight: 900,
                color: "#1D4ED8",
                whiteSpace: "nowrap",
                boxShadow: "0 14px 28px rgba(15,58,194,0.18)",
              }}
            >
              ADAPTIF 2 ARAH
            </div>
          </VoSyncedReveal>

          <div style={{ transform: `translateY(${orbY}px)`, zIndex: 25 }}>
            <ScalvexOrb size={290} />
          </div>

          <VoSyncedReveal
            triggerMs={45600}
            sceneStartMs={sceneStartMs}
            direction="right"
            style={{ position: "absolute", right: 0, top: 100, zIndex: 30 }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FFFFFF, #DBEAFE)",
                border: "2px solid #FFFFFF",
                padding: "14px 24px",
                borderRadius: 99,
                fontSize: 20,
                fontWeight: 900,
                color: "#1D4ED8",
                whiteSpace: "nowrap",
                boxShadow: "0 14px 28px rgba(15,58,194,0.18)",
              }}
            >
              AI 3 DETIK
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
