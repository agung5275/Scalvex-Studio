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

const SPREAD_SPIKE_CANDLES: CandleSpec[] = [
  { o: 96, h: 74, l: 104, c: 78 },
  { o: 78, h: 62, l: 88, c: 68 },
  { o: 68, h: 66, l: 98, c: 90 },
  { o: 90, h: 58, l: 92, c: 62 },
  { o: 62, h: 18, l: 66, c: 24 },
  { o: 24, h: 22, l: 86, c: 76 },
  { o: 76, h: 70, l: 128, c: 118 },
  { o: 118, h: 110, l: 156, c: 148 },
  { o: 148, h: 122, l: 152, c: 130 },
  { o: 130, h: 104, l: 138, c: 110 },
  { o: 110, h: 108, l: 146, c: 138 },
  { o: 138, h: 128, l: 158, c: 150 },
  { o: 150, h: 138, l: 162, c: 156 },
  { o: 156, h: 144, l: 164, c: 160 },
];

const EXEC_10_CANDLES: CandleSpec[] = [
  { o: 116, h: 98, l: 126, c: 102 },
  { o: 102, h: 84, l: 110, c: 88 },
  { o: 88, h: 70, l: 96, c: 74 },
  { o: 74, h: 72, l: 96, c: 88 },
  { o: 88, h: 56, l: 90, c: 60 },
  { o: 60, h: 42, l: 70, c: 46 },
  { o: 46, h: 30, l: 56, c: 34 },
  { o: 34, h: 32, l: 54, c: 46 },
  { o: 46, h: 22, l: 48, c: 26 },
  { o: 26, h: 14, l: 38, c: 18 },
];

const AnimatedCandles: React.FC<{
  candles: CandleSpec[];
  progress: number;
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
// SCENE 1: VERTICAL CLOSE TIMELINE (LEFT) + MASCOT & METER (RIGHT)
// ---------------------------------------------------------------------------
export const Scene1CloseTimeline: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  const liqWidth = interpolate(globalMs, [500, 9000], [92, 24], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const orbX = noise2D("s16-1-ox", t * 0.65, 0) * 8;
  const orbY = noise2D("s16-1-oy", 0, t * 0.65) * 10;

  const slots = [
    { time: "07:00 – 14:00 WIB", lbl: "ASIA & LONDON", bg: "transparent", col: "#0B1A42", atMs: 500 },
    { time: "20:30 WIB", lbl: "JOBLESS CLAIMS", bg: "#DBEAFE", col: "#1D4ED8", atMs: 4200 },
    { time: "01:45 WIB", lbl: "EARLY CLOSE", bg: "#FEE2E2", col: "#DC2626", atMs: 2140 },
    { time: "25 DESEMBER", lbl: "MARKET TUTUP", bg: "transparent", col: "#DC2626", atMs: 8500 },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02, y: 12 },
        { frame: Math.round(fps * 6.0), zoom: 1.07, y: -4 },
        { frame: Math.round(fps * 12.5), zoom: 1.04, y: 0 },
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
          gap: 22,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.3fr 0.9fr",
            gap: 20,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          {/* Left: Vertical Market Close Timeline */}
          <div
            style={{
              padding: "28px 26px",
              borderRadius: 28,
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.97), rgba(226,238,255,0.92))",
              border: "2px solid #FFFFFF",
              boxShadow: "0 26px 52px rgba(15, 58, 194, 0.2)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 900, color: "#1E40AF" }}>
              JADWAL 24 DES 2026
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 16,
                borderLeft: "5px solid #3B82F6",
                paddingLeft: 20,
              }}
            >
              {slots.map((s) => {
                const on = globalMs >= s.atMs;
                return (
                  <div
                    key={s.lbl}
                    style={{
                      background: s.bg,
                      padding: s.bg === "transparent" ? "2px 0" : "12px 16px",
                      borderRadius: 14,
                      opacity: on ? 1 : 0.35,
                      transform: on ? "translateX(0px)" : "translateX(-10px)",
                    }}
                  >
                    <div
                      style={{ fontSize: 16, fontWeight: 800, color: "#64748B" }}
                    >
                      {s.time}
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: s.col,
                        marginTop: 2,
                      }}
                    >
                      {s.lbl}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Mascot + Thin-Liquidity Card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div style={{ transform: `translate(${orbX}px, ${orbY}px)` }}>
              <ScalvexOrb size={260} />
            </div>

            <div
              style={{
                width: "100%",
                padding: "24px 20px",
                borderRadius: 26,
                background:
                  "linear-gradient(155deg, rgba(255,255,255,0.97), rgba(226,238,255,0.92))",
                border: "2px solid #FFFFFF",
                textAlign: "center",
                boxShadow: "0 22px 44px rgba(15, 58, 194, 0.18)",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 900, color: "#DC2626" }}>
                LIKUIDITAS
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 900,
                  color: "#0B1A42",
                  marginTop: 4,
                }}
              >
                MENIPIS
              </div>
              <div
                style={{
                  height: 14,
                  background: "#FEE2E2",
                  borderRadius: 99,
                  marginTop: 14,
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
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={11500}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="RAWAN NYANGKUT JELANG LIBUR" width={944} />
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: BID/ASK SPREAD WIDENER + 14-CANDLE SPIKE (DARK)
// ---------------------------------------------------------------------------
export const Scene2SpreadWidener: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 13500 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  // Coupled Spread Widening (19000ms -> 24400ms) & Candle Growth (14000ms -> 24600ms)
  const spreadMix = interpolate(globalMs, [19000, 24200], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const spreadGapPct = interpolate(spreadMix, [0, 1], [6, 36]);
  const spreadPips = Math.round(interpolate(spreadMix, [0, 1], [12, 80]));

  const candleProg = interpolate(globalMs, [14000, 24600], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.01, rotateY: 3 },
        { frame: Math.round(fps * 5.8), zoom: 1.08, rotateY: -2 },
        { frame: Math.round(fps * 11.2), zoom: 1.04, rotateY: 0 },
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
          gap: 22,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {/* Coupled Live Bid/Ask Spread Widener */}
        <div
          style={{
            width: "100%",
            padding: "24px 28px",
            borderRadius: 26,
            background:
              "linear-gradient(160deg, rgba(23,62,168,0.82), rgba(9,24,72,0.96))",
            border: "1.5px solid rgba(147,197,253,0.38)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 18,
              fontWeight: 900,
              marginBottom: 14,
            }}
          >
            <span style={{ color: "#60A5FA" }}>BID $3,596</span>
            <span
              style={{
                color: "#FCA5A5",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {`SPREAD MELEBAR ${spreadPips} PIPS`}
            </span>
            <span style={{ color: "#F87171" }}>ASK $3,604</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              height: 24,
            }}
          >
            <div
              style={{
                flex: 1,
                height: "100%",
                background: "#3B82F6",
                borderRadius: "99px 0 0 99px",
              }}
            />
            <div
              style={{
                width: `${spreadGapPct}%`,
                height: "100%",
                background: "rgba(239,68,68,0.35)",
                border: "2px dashed #F87171",
              }}
            />
            <div
              style={{
                flex: 1,
                height: "100%",
                background: "#EF4444",
                borderRadius: "0 99px 99px 0",
              }}
            />
          </div>
        </div>

        {/* 14-Candle Pre-Close Spike Chart */}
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
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#BFDBFE" }}>
                XAUUSD • JOBLESS CLAIMS
              </span>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#FCA5A5" }}>
                PRE-CLOSE SPIKE
              </span>
            </div>

            <svg
              viewBox="0 0 640 380"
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
                y="112"
                width="640"
                height="60"
                fill="rgba(239,68,68,0.14)"
              />
              <text
                x="18"
                y="102"
                fill="#FCA5A5"
                fontSize="16"
                fontWeight="900"
              >
                SPREAD WIDEN ZONE
              </text>

              <AnimatedCandles
                candles={SPREAD_SPIKE_CANDLES}
                progress={candleProg}
                startX={34}
                stepX={43}
                candleW={28}
                scaleY={2.15}
              />
            </svg>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: MANUAL VS EA SCALVEX CONTRAST STACK (DANGER • NO RING)
// ---------------------------------------------------------------------------
export const Scene3ManualVsAi: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 25200 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 3.0), zoom: 1.08 },
        { frame: Math.round(fps * 6.0), zoom: 1.04 },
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
          alignItems: "center",
          padding: "350px 68px 180px",
          gap: 24,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        <VoSyncedReveal
          triggerMs={25600}
          sceneStartMs={sceneStartMs}
          direction="left"
          style={{ width: "100%" }}
        >
          <div
            style={{
              width: "100%",
              padding: "34px 32px",
              borderRadius: 28,
              background:
                "linear-gradient(165deg, rgba(68,14,22,0.92), rgba(18,8,12,0.96))",
              border: "2px solid rgba(248,113,113,0.55)",
              boxShadow: "0 24px 48px rgba(0,0,0,0.55)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#FCA5A5" }}>
                TRADER MANUAL
              </span>
              <span
                style={{
                  background: "#DC2626",
                  color: "#FFFFFF",
                  fontSize: 17,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                }}
              >
                RISIKO TINGGI
              </span>
            </div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 900,
                color: "#FFFFFF",
                marginTop: 14,
              }}
            >
              Ketiduran &amp; Nyangkut Libur
            </div>
            <div
              style={{
                fontSize: 21,
                fontWeight: 700,
                color: "#FCA5A5",
                marginTop: 8,
              }}
            >
              Terjebak gap saat market tutup awal
            </div>
          </div>
        </VoSyncedReveal>

        <div
          style={{
            background: "#0F172A",
            border: "2px solid rgba(148,163,184,0.45)",
            padding: "10px 28px",
            borderRadius: 99,
            fontSize: 22,
            fontWeight: 900,
            color: "#93C5FD",
          }}
        >
          VS
        </div>

        <VoSyncedReveal
          triggerMs={28000}
          sceneStartMs={sceneStartMs}
          direction="right"
          style={{ width: "100%" }}
        >
          <div
            style={{
              width: "100%",
              padding: "34px 32px",
              borderRadius: 28,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.86), rgba(9,24,72,0.96))",
              border: "2px solid rgba(96,165,250,0.68)",
              boxShadow: "0 24px 48px rgba(37,99,235,0.28)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 900, color: "#60A5FA" }}>
                EA SCALVEX AI
              </span>
              <span
                style={{
                  background: "#2563EB",
                  color: "#FFFFFF",
                  fontSize: 17,
                  fontWeight: 900,
                  padding: "6px 16px",
                  borderRadius: 99,
                }}
              >
                OTOMATIS 3S
              </span>
            </div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 900,
                color: "#FFFFFF",
                marginTop: 14,
              }}
            >
              SL Terkunci &amp; Aman
            </div>
            <div
              style={{
                fontSize: 21,
                fontWeight: 700,
                color: "#BFDBFE",
                marginTop: 8,
              }}
            >
              Eksekusi real-time tanpa panik
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: FULL-WIDTH 10-CANDLE 3S TERMINAL (DARK • ALL FROM 0)
// ---------------------------------------------------------------------------
export const Scene4Full3sTerminal: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 31500 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const globalMs = sceneStartMs + t * 1000;

  const secVal = interpolate(globalMs, [32000, 40300], [0, 3.0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const candleProg = interpolate(globalMs, [32400, 40500], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateX: 3 },
        { frame: Math.round(fps * 5.0), zoom: 1.07, rotateX: 0 },
        { frame: Math.round(fps * 10.0), zoom: 1.03, rotateX: -2 },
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
        <div style={{ width: "100%", position: "relative" }}>
          <Backplate25D tone="dark" />
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: "26px 28px",
              borderRadius: 28,
              background:
                "linear-gradient(160deg, rgba(23,62,168,0.8), rgba(9,24,72,0.96))",
              border: "1.5px solid rgba(147,197,253,0.38)",
              boxShadow: "0 28px 54px rgba(0,0,0,0.58)",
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
              <span style={{ fontSize: 20, fontWeight: 900, color: "#BFDBFE" }}>
                XAUUSD • REAL-TIME AI
              </span>
              <span
                style={{
                  background: "#2563EB",
                  color: "#FFFFFF",
                  fontSize: 21,
                  fontWeight: 900,
                  padding: "8px 20px",
                  borderRadius: 99,
                  boxShadow: "0 0 22px rgba(59,130,246,0.6)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {`${secVal.toFixed(1)} DETIK`}
              </span>
            </div>

            <svg
              viewBox="0 0 640 360"
              width="100%"
              style={{
                display: "block",
                background: "rgba(2, 6, 23, 0.7)",
                borderRadius: 20,
                border: "1.5px solid rgba(59,130,246,0.28)",
              }}
            >
              <line
                x1="0"
                y1="54"
                x2="640"
                y2="54"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text x="18" y="42" fill="#38BDF8" fontSize="17" fontWeight="900">
                TP TERKUNCI
              </text>
              <line
                x1="0"
                y1="296"
                x2="640"
                y2="296"
                stroke="#F87171"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
              <text
                x="18"
                y="330"
                fill="#FCA5A5"
                fontSize="17"
                fontWeight="900"
              >
                SL KETAT ANTI-MC
              </text>

              <AnimatedCandles
                candles={EXEC_10_CANDLES}
                progress={candleProg}
                startX={46}
                stepX={58}
                candleW={30}
                scaleY={2.2}
              />
            </svg>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            padding: "22px 28px",
            borderRadius: 22,
            background:
              "linear-gradient(160deg, rgba(23,62,168,0.78), rgba(9,24,72,0.96))",
            border: "1.5px solid rgba(147,197,253,0.36)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 900, color: "#60A5FA" }}>
            01 BUY • 02 SELL
          </span>
          <span style={{ fontSize: 20, fontWeight: 900, color: "#38BDF8" }}>
            03 SL • 04 TP
          </span>
        </div>
      </div>
    </CameraRig>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5: TILTED 2-WAY MATRIX + 0% FEE SHIMMER PILLS (LIGHT)
// ---------------------------------------------------------------------------
export const Scene5Tilted2Way: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 41700 }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const tiltY = interpolate(t, [0, 6], [-4, 2], { easing: SILKY_EASE });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02 },
        { frame: Math.round(fps * 3.2), zoom: 1.06, y: -8 },
        { frame: Math.round(fps * 6.2), zoom: 1.03, y: 0 },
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
              padding: "32px 28px",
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
                marginBottom: 22,
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 900, color: "#1E40AF" }}>
                PERFORMA SISTEM
              </span>
              <span
                style={{
                  background: "#DBEAFE",
                  color: "#1D4ED8",
                  fontSize: 18,
                  fontWeight: 900,
                  padding: "6px 18px",
                  borderRadius: 99,
                }}
              >
                ANTI-MC
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
              }}
            >
              <div
                style={{
                  background: "#EFF6FF",
                  border: "1.5px solid #BFDBFE",
                  padding: "28px 14px",
                  borderRadius: 20,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900, color: "#1D4ED8" }}>
                  ▲ NAIK
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#475569",
                    marginTop: 6,
                  }}
                >
                  AUTO BUY
                </div>
              </div>
              <div
                style={{
                  background: "#EFF6FF",
                  border: "1.5px solid #BFDBFE",
                  padding: "28px 14px",
                  borderRadius: 20,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900, color: "#EF4444" }}>
                  ▼ TURUN
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#475569",
                    marginTop: 6,
                  }}
                >
                  AUTO SELL
                </div>
              </div>
            </div>
          </div>
        </div>

        <VoSyncedReveal
          triggerMs={44600}
          sceneStartMs={sceneStartMs}
          direction="up"
        >
          <ScalvexShimmerPill label="TANPA BIAYA MEMBER" width={944} />
        </VoSyncedReveal>
        <VoSyncedReveal
          triggerMs={46400}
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
// SCENE 6: DARK-GLASS CTA STAGE + CONCENTRIC HALO ORB (LIGHT)
// ---------------------------------------------------------------------------
export const Scene6CtaMandatory16: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames }) => {
  const { frame, fps, opacity, translateY, scale } =
    useSceneLifecycle(durationInFrames);
  const t = frame / fps;
  const orbY = noise2D("s16-6-oy", 0, t * 0.7) * 10;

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
        <div
          style={{
            position: "relative",
            width: 340,
            height: 340,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "2px solid rgba(255,255,255,0.75)",
              background:
                "radial-gradient(circle, rgba(59,130,246,0.28), transparent 72%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 34,
              borderRadius: "50%",
              border: "2px dashed rgba(37,99,235,0.45)",
            }}
          />
          <div style={{ transform: `translateY(${orbY}px)`, zIndex: 25 }}>
            <ScalvexOrb size={280} />
          </div>
        </div>

        <div
          style={{
            width: "100%",
            padding: "34px 30px",
            borderRadius: 30,
            background: "linear-gradient(155deg, #0B1A42 0%, #1E40AF 100%)",
            border: "2px solid rgba(191,219,254,0.62)",
            textAlign: "center",
            boxShadow: "0 28px 56px rgba(11,26,66,0.32)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <SpecularSheen periodSec={2.4} />
          <div
            style={{
              fontSize: 19,
              fontWeight: 900,
              color: "#93C5FD",
              letterSpacing: "0.14em",
            }}
          >
            XAUUSD SPECIALIST
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              marginTop: 6,
            }}
          >
            EA SCALVEX
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "#BFDBFE",
              marginTop: 6,
            }}
          >
            www.ea925.com
          </div>
        </div>

        <ScalvexShimmerPill label="ROBOT TRADING CANGGIH ANTI-MC" width={944} />
      </div>
    </CameraRig>
  );
};
