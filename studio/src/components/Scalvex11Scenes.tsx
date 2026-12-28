import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ScalvexOrb, ScalvexShimmerPill } from "./ScalvexPrimitives";
import { STYLE_THEME } from "../theme";

const SILKY_SPRING = { damping: 28, stiffness: 105, mass: 1.05 };
const [AX1, AY1, AX2, AY2] = STYLE_THEME.easings.appleFluid;
const SILKY_EASE = Easing.bezier(AX1, AY1, AX2, AY2);

function useSceneLifecycle(durationInFrames: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: SILKY_SPRING,
  });

  const exitStart = Math.max(12, durationInFrames - 18);
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enter, exit);
  const enterY = interpolate(enter, [0, 1], [36, 0]);
  const exitY = interpolate(exit, [0, 1], [-20, 0]);
  const translateY = enterY + exitY;
  const scale =
    interpolate(enter, [0, 1], [0.95, 1]) *
    interpolate(exit, [0, 1], [0.97, 1]);

  return { frame, fps, enter, exit, opacity, translateY, scale };
}

type CandleSpec = { o: number; h: number; l: number; c: number };

const MORNING_WAVE_CANDLES: CandleSpec[] = [
  { o: 70, h: 54, l: 78, c: 58 },
  { o: 58, h: 42, l: 66, c: 46 },
  { o: 46, h: 32, l: 54, c: 36 },
  { o: 36, h: 34, l: 58, c: 50 },
  { o: 50, h: 46, l: 68, c: 61 },
  { o: 61, h: 40, l: 64, c: 44 },
  { o: 44, h: 26, l: 50, c: 30 },
  { o: 30, h: 18, l: 40, c: 22 },
  { o: 22, h: 20, l: 46, c: 39 },
  { o: 39, h: 32, l: 52, c: 45 },
  { o: 45, h: 24, l: 48, c: 28 },
  { o: 28, h: 14, l: 36, c: 18 },
  { o: 18, h: 16, l: 38, c: 31 },
  { o: 31, h: 26, l: 44, c: 29 },
  { o: 29, h: 20, l: 40, c: 24 },
  { o: 24, h: 16, l: 34, c: 20 },
];

const WHIPSAW_CANDLES: CandleSpec[] = [
  { o: 82, h: 68, l: 88, c: 72 },
  { o: 72, h: 62, l: 80, c: 66 },
  { o: 66, h: 64, l: 84, c: 79 },
  { o: 79, h: 70, l: 88, c: 75 },
  { o: 75, h: 62, l: 82, c: 66 },
  { o: 66, h: 54, l: 74, c: 58 },
  { o: 58, h: 26, l: 62, c: 30 },
  { o: 30, h: 10, l: 40, c: 14 },
  { o: 14, h: 12, l: 64, c: 56 },
  { o: 56, h: 52, l: 104, c: 96 },
  { o: 96, h: 88, l: 114, c: 106 },
  { o: 106, h: 84, l: 108, c: 88 },
  { o: 88, h: 86, l: 118, c: 110 },
  { o: 110, h: 102, l: 124, c: 116 },
];

const SWEEP_CANDLES: CandleSpec[] = [
  { o: 51, h: 36, l: 56, c: 40 },
  { o: 40, h: 26, l: 48, c: 30 },
  { o: 30, h: 22, l: 42, c: 34 },
  { o: 34, h: 18, l: 40, c: 24 },
  { o: 24, h: 22, l: 50, c: 43 },
  { o: 43, h: 30, l: 60, c: 53 },
  { o: 53, h: 48, l: 70, c: 62 },
  { o: 62, h: 56, l: 84, c: 78 },
  { o: 78, h: 70, l: 94, c: 87 },
  { o: 87, h: 74, l: 92, c: 78 },
  { o: 78, h: 76, l: 118, c: 110 },
  { o: 110, h: 100, l: 124, c: 117 },
  { o: 117, h: 108, l: 130, c: 123 },
];

const V_REVERSAL_CANDLES: CandleSpec[] = [
  { o: 26, h: 22, l: 46, c: 40 },
  { o: 40, h: 34, l: 62, c: 55 },
  { o: 55, h: 48, l: 74, c: 67 },
  { o: 67, h: 60, l: 86, c: 78 },
  { o: 78, h: 66, l: 90, c: 70 },
  { o: 70, h: 54, l: 78, c: 58 },
  { o: 58, h: 48, l: 68, c: 61 },
  { o: 61, h: 36, l: 60, c: 40 },
  { o: 40, h: 26, l: 48, c: 30 },
  { o: 30, h: 28, l: 48, c: 42 },
  { o: 42, h: 20, l: 42, c: 24 },
  { o: 24, h: 12, l: 34, c: 16 },
  { o: 16, h: 14, l: 34, c: 27 },
  { o: 27, h: 8, l: 28, c: 12 },
  { o: 12, h: 4, l: 22, c: 8 },
];

/* ═══════════════════════════════════════════════════════════════
   SCENE 1 — MORNING TERMINAL + LARGE FOREGROUND ORB
   ═══════════════════════════════════════════════════════════════ */
export const Scene1MorningTerminal: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);

  const sway = Math.sin(frame * 0.06) * 1.5;
  const orbFloat = Math.sin(frame * 0.07) * 8;
  // Warning alert pops at 6160ms ("Padahal, justru di minggu libur Natal...") -> frame 185
  const warnReveal = spring({
    frame: Math.max(0, frame - 184),
    fps: 30,
    config: SILKY_SPRING,
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 68px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div style={{ width: "100%", position: "relative" }}>
        {/* Large Floating 2.5D Terminal */}
        <div
          style={{
            width: "96%",
            padding: "30px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.95), rgba(219,234,254,0.85))",
            border: "2px solid #FFFFFF",
            boxShadow: "0 28px 60px rgba(15,58,194,0.18)",
            transform: `perspective(850px) rotateY(${4 + sway}deg)`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <span style={{ fontSize: 20, fontWeight: 900, color: "#1D4ED8" }}>
              SEL 22 DES • 08:00 WIB
            </span>
            <span
              style={{
                background: warnReveal > 0.3 ? "#FEE2E2" : "#DBEAFE",
                color: warnReveal > 0.3 ? "#DC2626" : "#1E40AF",
                fontSize: 18,
                fontWeight: 900,
                padding: "6px 16px",
                borderRadius: 99,
              }}
            >
              {warnReveal > 0.3 ? "⚠ MINGGU NATAL" : "ASIA SESSION"}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 18,
            }}
          >
            <span style={{ fontSize: 44, fontWeight: 900, color: "#0B1A42" }}>
              XAU/USD $3,645
            </span>
            <span style={{ fontSize: 24, fontWeight: 800, color: "#2563EB" }}>
              +0.18%
            </span>
          </div>

          <svg width="100%" height="230" viewBox="0 0 250 92">
            <line
              x1="0"
              y1="24"
              x2="250"
              y2="24"
              stroke="rgba(15,58,194,0.08)"
              strokeDasharray="3 3"
            />
            <line
              x1="0"
              y1="62"
              x2="250"
              y2="62"
              stroke="rgba(15,58,194,0.08)"
              strokeDasharray="3 3"
            />
            {MORNING_WAVE_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [6 + idx * 8, 16 + idx * 8],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 10 + idx * 15;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g
                  key={idx}
                  opacity={cp}
                  transform={`translate(0, ${(1 - cp) * 7})`}
                >
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#3B82F6" : "#EF4444"}
                    strokeWidth="1.4"
                  />
                  <rect
                    x={x - 4}
                    y={bodyTop}
                    width={8}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#2563EB" : "#EF4444"}
                  />
                </g>
              );
            })}
          </svg>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
              marginTop: 14,
            }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.88)",
                padding: "14px 18px",
                borderRadius: 16,
                fontSize: 19,
                fontWeight: 800,
                color: "#0B1A42",
              }}
            >
              VOLATILITAS: <span style={{ color: "#2563EB" }}>RENDAH</span>
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.88)",
                padding: "14px 18px",
                borderRadius: 16,
                fontSize: 19,
                fontWeight: 800,
                color: "#0B1A42",
              }}
            >
              SPREAD: <span style={{ color: "#2563EB" }}>NORMAL</span>
            </div>
          </div>
        </div>

        {/* Large Foreground Locked Mascot */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: -64,
            marginRight: -10,
            transform: `translateY(${orbFloat}px)`,
            position: "relative",
            zIndex: 30,
          }}
        >
          <ScalvexOrb
            size={370}
            expression={warnReveal > 0.4 ? "alert" : "calm"}
          />
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 2 — MACRO CALENDAR & THIN LIQUIDITY RING (DARK)
   ═══════════════════════════════════════════════════════════════ */
export const Scene2MacroLiquidity: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const ringProgress = interpolate(frame, [8, 64], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dashLen = Math.round(145 * ringProgress);
  const gdpActive = absMs >= 14600;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.18);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {/* Radial Depth Ring Header */}
        <div
          style={{
            padding: "30px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(145deg, rgba(15,58,194,0.48), rgba(5,14,44,0.92))",
            border: "1.5px solid rgba(147,197,253,0.36)",
            boxShadow: "0 28px 60px rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            gap: 28,
          }}
        >
          <svg width="168" height="168" viewBox="0 0 90 90" style={{ flexShrink: 0 }}>
            <circle
              cx="45"
              cy="45"
              r="34"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="9"
            />
            <circle
              cx="45"
              cy="45"
              r="34"
              fill="none"
              stroke="#F87171"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${dashLen} 220`}
              transform="rotate(-90 45 45)"
            />
            <text
              x="45"
              y="50"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="16"
              fontWeight="900"
            >
              -{Math.round(68 * ringProgress)}%
            </text>
          </svg>
          <div>
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: "#93C5FD",
                letterSpacing: 1.5,
              }}
            >
              MINGGU LIBUR NATAL
            </div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: "#FFFFFF",
                margin: "6px 0",
              }}
            >
              LIKUIDITAS MENIPIS
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#FCA5A5" }}>
              Bank besar kurangi volume
            </div>
          </div>
        </div>

        {/* 2-Day Macro Cards */}
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 28,
            background: "rgba(15,58,194,0.24)",
            border: "1.5px solid rgba(147,197,253,0.28)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
              SELASA • 22 DES (HARI INI)
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#93C5FD", marginTop: 4 }}>
              CB Consumer Confidence
            </div>
          </div>
          <span
            style={{
              background: "rgba(251,191,36,0.22)",
              border: "1.5px solid #FBBF24",
              color: "#FDE68A",
              fontSize: 18,
              fontWeight: 900,
              padding: "8px 18px",
              borderRadius: 99,
            }}
          >
            THIN
          </span>
        </div>

        <div
          style={{
            padding: "24px 28px",
            borderRadius: 28,
            background:
              "linear-gradient(135deg, rgba(220,38,38,0.28), rgba(153,27,27,0.4))",
            border: `2px solid rgba(248,113,113,${gdpActive ? 0.5 + 0.45 * pulse : 0.45})`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `scale(${gdpActive ? 1.02 : 1})`,
          }}
        >
          <div>
            <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
              RABU • 23 DES (BESOK)
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#FECACA", marginTop: 4 }}>
              US GDP + Core PCE Inflation
            </div>
          </div>
          <span
            style={{
              background: "#DC2626",
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 900,
              padding: "8px 18px",
              borderRadius: 99,
            }}
          >
            HIGH
          </span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 3 — ORDER BOOK VACUUM + WHIPSAW SPIKE (DARK)
   ═══════════════════════════════════════════════════════════════ */
export const Scene3OrderBookSpike: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const bidW = interpolate(frame, [6, 36], [48, 22], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const askW = interpolate(frame, [6, 36], [44, 14], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const spikeTriggered = absMs >= 25800;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Order Book Card */}
        <div
          style={{
            padding: "26px 30px",
            borderRadius: 30,
            background:
              "linear-gradient(155deg, rgba(15,58,194,0.4), rgba(4,12,38,0.92))",
            border: "1.5px solid rgba(147,197,253,0.32)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 20,
              fontWeight: 900,
              color: "#93C5FD",
              marginBottom: 16,
            }}
          >
            <span>ORDER BOOK • XAU/USD</span>
            <span style={{ color: "#F87171" }}>GAP LIKUIDITAS</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 64, fontSize: 20, fontWeight: 800, color: "#93C5FD" }}>
                BID
              </span>
              <div
                style={{
                  flex: 1,
                  height: 16,
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: 99,
                }}
              >
                <div
                  style={{
                    width: `${bidW}%`,
                    height: "100%",
                    background: "#3B82F6",
                    borderRadius: 99,
                  }}
                />
              </div>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#CBD5E1" }}>
                {Math.round(bidW)}%
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 64, fontSize: 20, fontWeight: 800, color: "#FCA5A5" }}>
                ASK
              </span>
              <div
                style={{
                  flex: 1,
                  height: 16,
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: 99,
                }}
              >
                <div
                  style={{
                    width: `${askW}%`,
                    height: "100%",
                    background: "#EF4444",
                    borderRadius: 99,
                  }}
                />
              </div>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#FCA5A5" }}>
                {Math.round(askW)}%
              </span>
            </div>
          </div>
        </div>

        {/* Whipsaw Chart */}
        <div
          style={{
            padding: "26px 30px",
            borderRadius: 32,
            background: "rgba(2,6,23,0.88)",
            border: "1.5px solid rgba(96,165,250,0.3)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 20,
              fontWeight: 800,
              color: "#93C5FD",
              marginBottom: 14,
            }}
          >
            <span>1 DORONGAN POSISI</span>
            <span style={{ color: "#F87171" }}>HITUNGAN DETIK</span>
          </div>

          <svg width="100%" height="290" viewBox="0 0 260 130">
            {WHIPSAW_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [8 + idx * 10, 18 + idx * 10],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 17.2;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g
                  key={idx}
                  opacity={cp}
                  transform={`translate(0, ${(1 - cp) * 8})`}
                >
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#60A5FA" : "#F87171"}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={x - 4}
                    y={bodyTop}
                    width={8}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#3B82F6" : "#EF4444"}
                  />
                </g>
              );
            })}

            {spikeTriggered && (
              <g>
                <rect x="150" y="18" width="100" height="22" rx="11" fill="#DC2626" />
                <text
                  x="200"
                  y="32"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="900"
                >
                  WHIPSAW SPIKE!
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 4 — MANUAL LAG VS SL SWEEP (CRIMSON DANGER)
   ═══════════════════════════════════════════════════════════════ */
export const Scene4ManualSweep: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const lagMs = Math.min(284, Math.round(interpolate(frame, [4, 48], [45, 284], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })));
  const slHit = absMs >= 31800;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 28,
            background:
              "linear-gradient(145deg, rgba(153,27,27,0.46), rgba(14,6,9,0.92))",
            border: "1.5px solid rgba(248,113,113,0.45)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, color: "#FCA5A5" }}>
              REAKSI MATA MANUSIA
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
              {lagMs}ms+ PANIK &amp; TELAT
            </div>
          </div>
          <span
            style={{
              background: "#DC2626",
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 900,
              padding: "8px 18px",
              borderRadius: 99,
            }}
          >
            TERLAMBAT
          </span>
        </div>

        <div
          style={{
            padding: "26px 30px",
            borderRadius: 32,
            background:
              "linear-gradient(170deg, rgba(28,9,13,0.94), rgba(7,7,12,0.98))",
            border: "1.5px solid rgba(248,113,113,0.32)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 20,
              fontWeight: 800,
              color: "#FCA5A5",
              marginBottom: 14,
            }}
          >
            <span>XAU/USD • STOP LOSS SWEEP</span>
            <span style={{ color: "#EF4444" }}>-180 PIPS</span>
          </div>

          <svg width="100%" height="295" viewBox="0 0 260 135">
            <line
              x1="0"
              y1="104"
              x2="215"
              y2="104"
              stroke="rgba(239,68,68,0.75)"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <text x="220" y="107" fill="#EF4444" fontSize="8.5" fontWeight="900">
              $3,615
            </text>

            {SWEEP_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [4 + idx * 6.5, 13 + idx * 6.5],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 15.2;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g
                  key={idx}
                  opacity={cp}
                  transform={`translate(0, ${(1 - cp) * 8})`}
                >
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#60A5FA" : "#F87171"}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={x - 3.8}
                    y={bodyTop}
                    width={7.6}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#3B82F6" : "#DC2626"}
                  />
                </g>
              );
            })}

            {slHit && (
              <g>
                <circle
                  cx="166"
                  cy="104"
                  r={7 + pulse * 5}
                  fill="rgba(239,68,68,0.35)"
                />
                <circle cx="166" cy="104" r="4" fill="#FFFFFF" />
                <rect
                  x="8"
                  y="93"
                  width="72"
                  height="20"
                  rx="10"
                  fill="#991B1B"
                  stroke="#F87171"
                  strokeWidth="1"
                />
                <text
                  x="44"
                  y="106"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="900"
                >
                  SL TERSAPU
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 5 — EA SCALVEX 3-SECOND AI ENGINE (LIGHT)
   ═══════════════════════════════════════════════════════════════ */
export const Scene5EaScalvex3s: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const showExec = absMs >= 40500;
  const showTpSl = absMs >= 41960;
  const pill1Active = absMs >= 45160;
  const pill2Active = absMs >= 46880;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.95), rgba(219,234,254,0.85))",
            border: "2px solid #FFFFFF",
            boxShadow: "0 24px 52px rgba(15,58,194,0.16)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <span style={{ fontSize: 21, fontWeight: 900, color: "#1E40AF" }}>
              EA SCALVEX • REAL-TIME AI
            </span>
            <span
              style={{
                background: "#1D4ED8",
                color: "#FFFFFF",
                fontSize: 18,
                fontWeight: 900,
                padding: "7px 18px",
                borderRadius: 99,
              }}
            >
              EKSEKUSI 3 DETIK
            </span>
          </div>

          <svg width="100%" height="265" viewBox="0 0 260 118">
            {V_REVERSAL_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [8 + idx * 14, 22 + idx * 14],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 16.5;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g
                  key={idx}
                  opacity={cp}
                  transform={`translate(0, ${(1 - cp) * 7})`}
                >
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#3B82F6" : "#EF4444"}
                    strokeWidth="1.4"
                  />
                  <rect
                    x={x - 4}
                    y={bodyTop}
                    width={8}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#2563EB" : "#EF4444"}
                  />
                </g>
              );
            })}

            {showExec && (
              <g>
                <rect x="52" y="94" width="52" height="17" rx="8.5" fill="#1D4ED8" />
                <text
                  x="78"
                  y="105.5"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8"
                  fontWeight="900"
                >
                  BUY • 3s
                </text>
              </g>
            )}

            {showTpSl && (
              <g>
                <rect x="162" y="48" width="90" height="20" rx="10" fill="#0B1A42" />
                <text
                  x="207"
                  y="61"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8"
                  fontWeight="900"
                >
                  TP + SL OTOMATIS
                </text>
              </g>
            )}
          </svg>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ transform: `scale(${pill1Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="ADAPTIF 2 ARAH" width={440} height={76} />
          </div>
          <div style={{ transform: `scale(${pill2Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="24/7 NON-STOP" width={440} height={76} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 6 — CTA WAJIB (ASYMMETRIC REF2_10S)
   ═══════════════════════════════════════════════════════════════ */
export const Scene6CtaScalvex: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const floatSphere = Math.sin(frame * 0.09) * 8;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: -30,
        }}
      >
        <div style={{ marginLeft: -12 }}>
          <ScalvexOrb size={380} withTie expression="confident" />
        </div>

        <div
          style={{
            width: 245,
            height: 245,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 28%, #3B82F6, #0B2878 65%, #02081A 100%)",
            border: "6px solid #FFFFFF",
            boxShadow: "0 24px 54px rgba(15,58,194,0.42)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            transform: `translateY(${-28 + floatSphere}px)`,
          }}
        >
          <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1 }}>3 DETIK</div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: "#BFDBFE",
              marginTop: 8,
            }}
          >
            ANTI-MC
          </div>
        </div>
      </div>

      <div
        style={{
          width: "100%",
          padding: "30px 34px",
          borderRadius: 34,
          background: "linear-gradient(145deg, #0F3AC2, #1E4BD1)",
          border: "2px solid rgba(191,219,254,0.8)",
          boxShadow: "0 28px 60px rgba(15,58,194,0.36)",
          color: "#FFFFFF",
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: "#BFDBFE",
              letterSpacing: 1.5,
            }}
          >
            EA SCALVEX • WWW.EA925.COM
          </span>
          <span
            style={{
              background: "rgba(255,255,255,0.2)",
              fontSize: 17,
              fontWeight: 900,
              padding: "5px 14px",
              borderRadius: 99,
            }}
          >
            0% BAGI HASIL
          </span>
        </div>
        <div style={{ fontSize: 34, fontWeight: 900 }}>
          Robot Trading Canggih Anti-MC
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
            marginTop: 16,
            textAlign: "center",
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            XAU/USD
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            24/7 AI
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            NO MEMBER
          </div>
        </div>
      </div>
    </div>
  );
};
