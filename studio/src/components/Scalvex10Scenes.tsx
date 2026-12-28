import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ScalvexOrb,
  ScalvexShimmerPill,
} from "./ScalvexPrimitives";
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
  const enterY = interpolate(enter, [0, 1], [38, 0]);
  const exitY = interpolate(exit, [0, 1], [-22, 0]);
  const translateY = enterY + exitY;
  const scale = interpolate(enter, [0, 1], [0.95, 1]) * interpolate(exit, [0, 1], [0.97, 1]);

  return { frame, fps, enter, exit, opacity, translateY, scale };
}

type CandleSpec = {
  o: number;
  h: number;
  l: number;
  c: number;
};

const CRASH_CANDLES: CandleSpec[] = [
  { o: 68, h: 52, l: 78, c: 58 },
  { o: 58, h: 42, l: 68, c: 46 },
  { o: 46, h: 38, l: 60, c: 49 },
  { o: 49, h: 28, l: 55, c: 32 },
  { o: 32, h: 22, l: 48, c: 41 },
  { o: 41, h: 32, l: 56, c: 35 },
  { o: 35, h: 14, l: 48, c: 44 },
  { o: 44, h: 36, l: 78, c: 68 },
  { o: 68, h: 58, l: 82, c: 61 },
  { o: 61, h: 56, l: 102, c: 92 },
  { o: 92, h: 86, l: 112, c: 102 },
  { o: 102, h: 88, l: 110, c: 94 },
  { o: 94, h: 90, l: 144, c: 128 },
  { o: 128, h: 120, l: 156, c: 142 },
  { o: 142, h: 134, l: 168, c: 154 },
];

const V_REVERSAL_CANDLES: CandleSpec[] = [
  { o: 42, h: 30, l: 58, c: 48 },
  { o: 48, h: 42, l: 76, c: 66 },
  { o: 66, h: 56, l: 82, c: 59 },
  { o: 59, h: 54, l: 96, c: 84 },
  { o: 84, h: 78, l: 112, c: 100 },
  { o: 100, h: 92, l: 116, c: 104 },
  { o: 104, h: 84, l: 124, c: 88 },
  { o: 88, h: 70, l: 100, c: 74 },
  { o: 74, h: 66, l: 86, c: 79 },
  { o: 79, h: 52, l: 84, c: 56 },
  { o: 56, h: 48, l: 72, c: 64 },
  { o: 64, h: 38, l: 70, c: 42 },
  { o: 42, h: 24, l: 52, c: 28 },
  { o: 28, h: 20, l: 42, c: 32 },
  { o: 32, h: 10, l: 38, c: 14 },
];

const SL_BOUNCE_CANDLES: CandleSpec[] = [
  { o: 38, h: 24, l: 52, c: 28 },
  { o: 28, h: 16, l: 44, c: 20 },
  { o: 20, h: 18, l: 58, c: 44 },
  { o: 44, h: 38, l: 78, c: 64 },
  { o: 64, h: 56, l: 98, c: 86 },
  { o: 86, h: 62, l: 96, c: 66 },
  { o: 66, h: 42, l: 76, c: 46 },
  { o: 46, h: 26, l: 56, c: 30 },
  { o: 30, h: 18, l: 44, c: 22 },
  { o: 22, h: 14, l: 36, c: 18 },
];

/* ═══════════════════════════════════════════════════════════════
   SCENE 1 — HOOK: 90% GAGAL KARENA PSIKOLOGIS + CRASH TERMINAL
   ═══════════════════════════════════════════════════════════════ */
export const Scene1Hook90Pct: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);

  const pctProgress = interpolate(frame, [6, 52], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const displayPct = Math.round(90 * pctProgress);

  const camZoom = interpolate(frame, [0, durationInFrames], [1, 1.045], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // SL hit at ~3560ms (frame ~107)
  const slImpact = interpolate(frame, [104, 118], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  // Robot solution badge appears at 4440ms (frame ~133)
  const solutionReveal = spring({
    frame: Math.max(0, frame - 130),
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
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale * camZoom})`,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Top 90% Stat Card */}
        <div
          style={{
            padding: "32px 36px",
            borderRadius: 34,
            background:
              "linear-gradient(145deg, rgba(153,27,27,0.42), rgba(14,6,9,0.92))",
            border: "1.5px solid rgba(248,113,113,0.42)",
            boxShadow:
              "0 28px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(254,202,202,0.22)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 18,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  letterSpacing: 2,
                }}
              >
                PENYEBAB KEGAGALAN
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                PSIKOLOGIS TRADER
              </div>
            </div>
            <div
              style={{
                fontSize: 82,
                fontWeight: 900,
                color: "#EF4444",
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
                textShadow: "0 8px 28px rgba(239,68,68,0.45)",
              }}
            >
              {displayPct}%
            </div>
          </div>

          {/* 90 vs 10 Split Bar */}
          <div
            style={{
              height: 18,
              background: "rgba(255,255,255,0.1)",
              borderRadius: 99,
              overflow: "hidden",
              display: "flex",
            }}
          >
            <div
              style={{
                width: `${90 * pctProgress}%`,
                background: "linear-gradient(90deg, #DC2626, #F87171)",
                borderRadius: 99,
              }}
            />
            <div
              style={{
                width: `${10 * pctProgress}%`,
                background: "#3B82F6",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 19,
              fontWeight: 800,
              marginTop: 12,
            }}
          >
            <span style={{ color: "#FCA5A5" }}>90% Emosi &amp; Panik</span>
            <span style={{ color: "#93C5FD" }}>10% Strategi</span>
          </div>
        </div>

        {/* Crash Terminal */}
        <div
          style={{
            padding: "26px 30px",
            borderRadius: 34,
            background:
              "linear-gradient(170deg, rgba(28,9,13,0.92), rgba(7,7,12,0.96))",
            border: "1.5px solid rgba(248,113,113,0.3)",
            boxShadow: "0 30px 64px rgba(0,0,0,0.68)",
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
            <span
              style={{
                fontSize: 21,
                fontWeight: 800,
                color: "#FCA5A5",
                letterSpacing: 1.2,
              }}
            >
              XAU/USD • M15
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: "#EF4444",
                opacity: 0.4 + 0.6 * slImpact,
              }}
            >
              -180 PIPS
            </span>
          </div>

          <svg width="100%" height="320" viewBox="0 0 280 175">
            <line
              x1="0"
              y1="30"
              x2="236"
              y2="30"
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 3"
            />
            <line
              x1="0"
              y1="82"
              x2="236"
              y2="82"
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 3"
            />
            <line
              x1="0"
              y1="136"
              x2="236"
              y2="136"
              stroke="rgba(239,68,68,0.65)"
              strokeDasharray="4 3"
              strokeWidth="1.4"
            />
            <text x="242" y="33" fill="#64748B" fontSize="8.5" fontWeight="700">
              2,650
            </text>
            <text x="242" y="85" fill="#64748B" fontSize="8.5" fontWeight="700">
              2,637
            </text>
            <text x="242" y="139" fill="#EF4444" fontSize="8.5" fontWeight="900">
              2,624
            </text>

            {CRASH_CANDLES.map((c, idx) => {
              const candleProgress = interpolate(
                frame,
                [8 + idx * 6.5, 18 + idx * 6.5],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 12 + idx * 14.5;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              const fill = isBull ? "#3B82F6" : idx >= 12 ? "#DC2626" : "#EF4444";
              const wickColor = isBull ? "#60A5FA" : "#F87171";

              return (
                <g
                  key={idx}
                  opacity={candleProgress}
                  transform={`translate(0, ${(1 - candleProgress) * 10})`}
                >
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={wickColor}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={x - 4.2}
                    y={bodyTop}
                    width={8.4}
                    height={bodyH}
                    rx="1.2"
                    fill={fill}
                  />
                </g>
              );
            })}

            {slImpact > 0 && (
              <g opacity={slImpact}>
                <circle
                  cx="186"
                  cy="136"
                  r={7 + pulse * 6}
                  fill="rgba(239,68,68,0.32)"
                />
                <circle cx="186" cy="136" r="4" fill="#FFFFFF" />
                <rect
                  x="8"
                  y="125"
                  width="74"
                  height="20"
                  rx="10"
                  fill="#991B1B"
                  stroke="#F87171"
                  strokeWidth="1"
                />
                <text
                  x="45"
                  y="138"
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

        {/* Solution Hook Appears at 4.4s */}
        <div
          style={{
            opacity: solutionReveal,
            transform: `translateY(${(1 - solutionReveal) * 18}px)`,
            padding: "18px 26px",
            borderRadius: 24,
            background:
              "linear-gradient(135deg, rgba(30,75,209,0.5), rgba(11,40,120,0.85))",
            border: "1px solid rgba(147,197,253,0.45)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 21, fontWeight: 800, color: "#BFDBFE" }}>
            SOLUSI OTOMATIS
          </span>
          <span style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
            ROBOT TRADING AI →
          </span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 2 — SPLIT: MANUSIA EMOSIONAL VS ROBOT AI 0% EMOSI
   ═══════════════════════════════════════════════════════════════ */
export const Scene2SplitPsychology: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  // Robot side activates strongly at 13420ms ("Beda dengan robot, nol emosi")
  const robotFocus = interpolate(absMs, [13200, 14100], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Living ECG scroll offset
  const ecgPhase = frame * 0.16;
  const ecgPoints = Array.from({ length: 14 }, (_, i) => {
    const x = i * 9.2;
    const spike =
      i % 2 === 0
        ? 16 + Math.sin(ecgPhase + i * 1.4) * 11
        : 16 - Math.cos(ecgPhase + i * 1.8) * 12;
    return `${x.toFixed(1)},${spike.toFixed(1)}`;
  }).join(" ");

  // Traveling steady pulse on robot line
  const pulseX = ((frame * 2.8) % 120);

  const humanTags = [
    { label: "• Takut Rugi", activeAt: 9100 },
    { label: "• Serakah", activeAt: 10120 },
    { label: "• Revenge Trade", activeAt: 11200 },
  ];
  const robotTags = [
    { label: "✓ Disiplin 24/7", activeAt: 15600 },
    { label: "✓ Tanpa Ragu", activeAt: 17750 },
    { label: "✓ Tanpa Panik", activeAt: 18680 },
  ];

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
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            alignItems: "stretch",
          }}
        >
          {/* Left: Human Chaos */}
          <div
            style={{
              padding: "28px 24px",
              borderRadius: 32,
              background:
                "linear-gradient(160deg, rgba(254,226,226,0.92), rgba(255,255,255,0.84))",
              border: "1.5px solid rgba(248,113,113,0.48)",
              boxShadow: "0 20px 44px rgba(220,38,38,0.14)",
              opacity: interpolate(robotFocus, [0, 1], [1, 0.72]),
              transform: `scale(${interpolate(robotFocus, [0, 1], [1, 0.97])})`,
            }}
          >
            <span
              style={{
                display: "inline-block",
                background: "#FEE2E2",
                color: "#DC2626",
                fontSize: 17,
                fontWeight: 900,
                padding: "6px 14px",
                borderRadius: 99,
              }}
            >
              MANUSIA
            </span>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: "#991B1B",
                margin: "12px 0 16px",
              }}
            >
              Emosional
            </div>
            <svg width="100%" height="68" viewBox="0 0 120 32" style={{ marginBottom: 18 }}>
              <polyline
                points={ecgPoints}
                fill="none"
                stroke="#EF4444"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {humanTags.map((t, idx) => {
                const active = absMs >= t.activeAt;
                return (
                  <div
                    key={idx}
                    style={{
                      background: active ? "#FFFFFF" : "rgba(255,255,255,0.72)",
                      padding: "13px 16px",
                      borderRadius: 16,
                      fontSize: 21,
                      fontWeight: 800,
                      color: active ? "#DC2626" : "#7F1D1D",
                      border: active
                        ? "1.5px solid rgba(239,68,68,0.5)"
                        : "1px solid transparent",
                      transform: `scale(${active ? 1.02 : 1})`,
                    }}
                  >
                    {t.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Robot 0% Emosi */}
          <div
            style={{
              padding: "28px 24px",
              borderRadius: 32,
              background: "linear-gradient(155deg, #1E4BD1 0%, #0B2878 100%)",
              border: `2px solid rgba(191,219,254,${0.5 + 0.45 * robotFocus})`,
              boxShadow: `0 ${22 + 10 * robotFocus}px ${48 + 18 * robotFocus}px rgba(15,58,194,${0.32 + 0.2 * robotFocus})`,
              color: "#FFFFFF",
              transform: `scale(${interpolate(robotFocus, [0, 1], [0.98, 1.03])})`,
            }}
          >
            <span
              style={{
                display: "inline-block",
                background: "rgba(255,255,255,0.22)",
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: 900,
                padding: "6px 14px",
                borderRadius: 99,
              }}
            >
              ROBOT AI
            </span>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                margin: "12px 0 16px",
              }}
            >
              0% Emosi
            </div>
            <svg width="100%" height="68" viewBox="0 0 120 32" style={{ marginBottom: 18 }}>
              <line
                x1="2"
                y1="16"
                x2="118"
                y2="16"
                stroke="#60A5FA"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx={pulseX} cy="16" r="4.5" fill="#FFFFFF" />
              <circle cx={pulseX} cy="16" r="8.5" fill="rgba(255,255,255,0.25)" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {robotTags.map((t, idx) => {
                const active = absMs >= t.activeAt;
                return (
                  <div
                    key={idx}
                    style={{
                      background: active
                        ? "rgba(255,255,255,0.28)"
                        : "rgba(255,255,255,0.14)",
                      padding: "13px 16px",
                      borderRadius: 16,
                      fontSize: 21,
                      fontWeight: 800,
                      border: active
                        ? "1.5px solid rgba(255,255,255,0.75)"
                        : "1px solid transparent",
                      transform: `scale(${active ? 1.03 : 1})`,
                    }}
                  >
                    {t.label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Attached Footer Dock */}
        <div
          style={{
            padding: "20px 28px",
            borderRadius: 24,
            background: "rgba(255,255,255,0.92)",
            border: "1.5px solid #FFFFFF",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 16px 34px rgba(15,58,194,0.14)",
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 800, color: "#475569" }}>
            EKSEKUSI NON-STOP
          </span>
          <span style={{ fontSize: 24, fontWeight: 900, color: "#1D4ED8" }}>
            24 JAM FULL DISIPLIN
          </span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 3 — NEURAL AI ADAPTIF REAL-TIME HUD (DARK)
   ═══════════════════════════════════════════════════════════════ */
export const Scene3AdaptiveAiHud: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const radarRot = frame * 0.55;
  const aiPivotGlow = 0.5 + 0.5 * Math.sin(frame * 0.2);

  const pill1Active = absMs >= 22400;
  const pill2Active = absMs >= 25500;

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
          position: "relative",
        }}
      >
        {/* Main HUD Card */}
        <div
          style={{
            padding: "30px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(155deg, rgba(15,58,194,0.48), rgba(5,14,44,0.92))",
            border: "1.5px solid rgba(147,197,253,0.38)",
            boxShadow: "0 30px 64px rgba(0,0,0,0.62)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle rotating HUD radar ring in background */}
          <svg
            width="420"
            height="420"
            viewBox="0 0 200 200"
            style={{
              position: "absolute",
              right: -90,
              top: -90,
              opacity: 0.16,
              transform: `rotate(${radarRot}deg)`,
              pointerEvents: "none",
            }}
          >
            <circle
              cx="100"
              cy="100"
              r="86"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="1.5"
              strokeDasharray="8 6"
            />
            <circle
              cx="100"
              cy="100"
              r="58"
              fill="none"
              stroke="#93C5FD"
              strokeWidth="1"
            />
          </svg>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#93C5FD",
                  letterSpacing: 1.5,
                }}
              >
                MACHINE LEARNING • XAU/USD
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                EA ADAPTIF REAL-TIME
              </div>
            </div>
            <span
              style={{
                background: "rgba(59,130,246,0.3)",
                border: "1.5px solid #60A5FA",
                color: "#FFFFFF",
                fontSize: 18,
                fontWeight: 900,
                padding: "8px 16px",
                borderRadius: 99,
              }}
            >
              ● LIVE
            </span>
          </div>

          <div
            style={{
              background: "rgba(2,6,23,0.72)",
              borderRadius: 24,
              padding: "18px 20px",
              border: "1px solid rgba(96,165,250,0.24)",
            }}
          >
            <svg width="100%" height="300" viewBox="0 0 260 135">
              <polygon
                points="8,44 108,108 250,24 250,6 108,86 8,24"
                fill="rgba(59,130,246,0.14)"
              />
              {V_REVERSAL_CANDLES.map((c, idx) => {
                const cp = interpolate(
                  frame,
                  [10 + idx * 8, 22 + idx * 8],
                  [0, 1],
                  { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
                const x = 14 + idx * 15.2;
                const isBull = c.c < c.o;
                const bodyTop = Math.min(c.o, c.c);
                const bodyH = Math.max(4, Math.abs(c.c - c.o));
                const fill = isBull ? (idx % 2 === 0 ? "#60A5FA" : "#3B82F6") : "#EF4444";
                const wick = isBull ? "#93C5FD" : "#F87171";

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
                      stroke={wick}
                      strokeWidth="1.4"
                    />
                    <rect
                      x={x - 3.8}
                      y={bodyTop}
                      width={7.6}
                      height={bodyH}
                      rx="1.2"
                      fill={fill}
                    />
                  </g>
                );
              })}

              {/* AI Buy Pivot Callout */}
              {frame >= 65 && (
                <g
                  opacity={interpolate(frame, [65, 82], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                >
                  <circle
                    cx="105"
                    cy="112"
                    r={6 + aiPivotGlow * 4}
                    fill="rgba(96,165,250,0.3)"
                  />
                  <rect x="82" y="114" width="46" height="17" rx="8.5" fill="#2563EB" />
                  <text
                    x="105"
                    y="125.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="900"
                  >
                    AI BUY
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Shimmer Pills */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ transform: `scale(${pill1Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="ADAPTIF 2 ARAH" width={440} height={76} />
          </div>
          <div style={{ transform: `scale(${pill2Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="SENTIMEN REAL-TIME" width={440} height={76} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 4 — AUTO SL LOCK + 3-LAYER SECURITY VAULT (LIGHT)
   ═══════════════════════════════════════════════════════════════ */
export const Scene4RiskVault: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  // SL Lock snaps at ~29120ms (frame ~20)
  const lockSnap = spring({
    frame: Math.max(0, frame - 18),
    fps: 30,
    config: { damping: 18, stiffness: 180 },
  });
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  const vaultRows = [
    { title: "01 • Enkripsi Transaksi", badge: "AES-256", activeAt: 31200 },
    { title: "02 • Monitoring Real-Time", badge: "24/7 LIVE", activeAt: 31860 },
    { title: "03 • Audit Transaksi", badge: "TERCATAT", activeAt: 33200 },
  ];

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
          gap: 18,
        }}
      >
        {/* Top SL Shield Card */}
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 32,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.94), rgba(219,234,254,0.84))",
            border: "1.5px solid #FFFFFF",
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
            <span style={{ fontSize: 22, fontWeight: 900, color: "#1E40AF" }}>
              AUTO RISK MANAGEMENT
            </span>
            <span
              style={{
                background: "#1D4ED8",
                color: "#FFFFFF",
                fontSize: 18,
                fontWeight: 900,
                padding: "7px 16px",
                borderRadius: 99,
                transform: `scale(${0.92 + 0.08 * lockSnap})`,
              }}
            >
              SL LOCKED • 0.00s
            </span>
          </div>

          <svg width="100%" height="230" viewBox="0 0 260 105">
            {SL_BOUNCE_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [4 + idx * 7, 14 + idx * 7],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 18 + idx * 24;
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
                    stroke={isBull ? "#3B82F6" : "#EF4444"}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={x - 4.5}
                    y={bodyTop}
                    width={9}
                    height={bodyH}
                    rx="1.4"
                    fill={isBull ? "#2563EB" : "#EF4444"}
                  />
                </g>
              );
            })}

            <line x1="4" y1="84" x2="256" y2="84" stroke="#2563EB" strokeWidth="2.6" />
            <circle cx="114" cy="84" r={6 + pulse * 4} fill="rgba(37,99,235,0.28)" />
            <circle cx="114" cy="84" r="3.8" fill="#2563EB" />
            <rect x="156" y="68" width="96" height="24" rx="12" fill="#0B1A42" />
            <text
              x="204"
              y="83"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="900"
            >
              SL TERKUNCI
            </text>
          </svg>
        </div>

        {/* 3-Layer Security Vault Rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {vaultRows.map((row, idx) => {
            const active = absMs >= row.activeAt;
            return (
              <div
                key={idx}
                style={{
                  background: active ? "#FFFFFF" : "rgba(255,255,255,0.88)",
                  borderRadius: 22,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: active
                    ? "0 18px 34px rgba(29,78,216,0.18)"
                    : "0 12px 24px rgba(15,58,194,0.1)",
                  border: active
                    ? "2px solid #3B82F6"
                    : "1.5px solid rgba(255,255,255,0.9)",
                  transform: `translateX(${active ? 6 : 0}px)`,
                }}
              >
                <span
                  style={{
                    fontSize: 23,
                    fontWeight: 800,
                    color: "#0B1A42",
                  }}
                >
                  {row.title}
                </span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: active ? "#FFFFFF" : "#1D4ED8",
                    background: active ? "#1D4ED8" : "#DBEAFE",
                    padding: "6px 16px",
                    borderRadius: 99,
                  }}
                >
                  {row.badge}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 5 — TAMENG AKUN ANTI-MC (DARK SHIELD FORCEFIELD)
   ═══════════════════════════════════════════════════════════════ */
export const Scene5ShieldTameng: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const curveDraw = interpolate(frame, [10, 95], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shieldPulse = 0.5 + 0.5 * Math.sin(frame * 0.14);
  const bounce1 = Math.sin(frame * 0.12) * 5;
  const bounce2 = Math.cos(frame * 0.14) * 5;

  const pill1Active = absMs >= 34600;
  const pill2Active = absMs >= 35860;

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
        <div
          style={{
            padding: "28px 24px",
            borderRadius: 34,
            background:
              "linear-gradient(155deg, rgba(15,58,194,0.44), rgba(5,14,44,0.9))",
            border: "1.5px solid rgba(147,197,253,0.34)",
            boxShadow: "0 30px 64px rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <svg width="100%" height="440" viewBox="0 0 260 205">
            <defs>
              <linearGradient id="shieldGrad10" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.44 + 0.14 * shieldPulse} />
                <stop offset="100%" stopColor="#0B2878" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Deflected Hazard Shards */}
            <g transform={`translate(${bounce1}, ${-bounce1 * 0.5})`}>
              <rect
                x="4"
                y="28"
                width="54"
                height="20"
                rx="10"
                fill="rgba(239,68,68,0.22)"
                stroke="#F87171"
                strokeWidth="1.2"
              />
              <text
                x="31"
                y="41"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="8.5"
                fontWeight="900"
              >
                PANIK ✕
              </text>
            </g>

            <g transform={`translate(${-bounce2}, ${bounce2 * 0.4})`}>
              <rect
                x="202"
                y="28"
                width="54"
                height="20"
                rx="10"
                fill="rgba(239,68,68,0.22)"
                stroke="#F87171"
                strokeWidth="1.2"
              />
              <text
                x="229"
                y="41"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="8.5"
                fontWeight="900"
              >
                MC ✕
              </text>
            </g>

            <g transform={`translate(${bounce2}, ${bounce1 * 0.6})`}>
              <rect
                x="194"
                y="142"
                width="62"
                height="20"
                rx="10"
                fill="rgba(239,68,68,0.22)"
                stroke="#F87171"
                strokeWidth="1.2"
              />
              <text
                x="225"
                y="155"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="8.5"
                fontWeight="900"
              >
                OVERLOT ✕
              </text>
            </g>

            {/* Shield Silhouette */}
            <path
              d="M 130 12 L 208 42 L 208 112 C 208 158 170 184 130 196 C 90 184 52 158 52 112 L 52 42 Z"
              fill="url(#shieldGrad10)"
              stroke="#93C5FD"
              strokeWidth="2.8"
            />

            {/* Equity Curve Drawing */}
            <path
              d="M 80 128 Q 108 118 130 98 T 184 64"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeDasharray="160"
              strokeDashoffset={160 * (1 - curveDraw)}
            />
            {curveDraw > 0.9 && (
              <circle
                cx="184"
                cy="64"
                r={4.5 + shieldPulse * 2}
                fill="#60A5FA"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}

            <text
              x="130"
              y="152"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="900"
            >
              EQUITY AMAN
            </text>
            <text
              x="130"
              y="167"
              textAnchor="middle"
              fill="#93C5FD"
              fontSize="8.5"
              fontWeight="800"
            >
              TAMENG ANTI-MC
            </text>
          </svg>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ transform: `scale(${pill1Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="PSIKOLOGIS AMAN" width={440} height={76} />
          </div>
          <div style={{ transform: `scale(${pill2Active ? 1.03 : 1})` }}>
            <ScalvexShimmerPill label="TEKNOLOGI CERDAS" width={440} height={76} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 6 — CTA UTAMA: LOCKED SCALVEX ORB + BIO LINK CARD
   ═══════════════════════════════════════════════════════════════ */
export const Scene6CtaBio: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const sway = Math.sin(frame * 0.08) * 2.5;
  const tapPulse = absMs >= 43800 ? 1 + 0.035 * Math.sin((absMs - 43800) * 0.012) : 1;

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
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ flexShrink: 0, transform: "translateY(28px)" }}>
          <ScalvexOrb size={340} expression="confident" />
        </div>

        <div
          style={{
            flex: 1,
            padding: "32px 30px",
            borderRadius: 32,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.95), rgba(219,234,254,0.86))",
            border: "2px solid #FFFFFF",
            boxShadow: "0 26px 54px rgba(15,58,194,0.22)",
            transform: `perspective(850px) rotateY(${-10 + sway}deg) scale(${tapPulse})`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: "#1D4ED8",
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 900,
              padding: "7px 18px",
              borderRadius: 99,
              marginBottom: 14,
            }}
          >
            MULAI AMAN
          </span>
          <div
            style={{
              fontSize: 38,
              fontWeight: 900,
              color: "#0B1A42",
              lineHeight: 1.15,
            }}
          >
            Cek Link di Bio
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#334155",
              marginTop: 12,
              lineHeight: 1.38,
            }}
          >
            Follow untuk edukasi trading cerdas setiap hari.
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 7 — CTA WAJIB: EA SCALVEX ANTI-MC
   ═══════════════════════════════════════════════════════════════ */
export const Scene7CtaMandatory: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const sheenX = interpolate(frame, [10, 95], [-120, 420], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 76px",
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div style={{ marginBottom: -32 }}>
        <ScalvexOrb size={420} withTie expression="confident" />
      </div>

      <div
        style={{
          width: "100%",
          padding: "32px 36px",
          borderRadius: 34,
          background: "linear-gradient(145deg, #0F3AC2, #1E4BD1)",
          border: "2px solid rgba(191,219,254,0.78)",
          boxShadow: "0 28px 60px rgba(15,58,194,0.34)",
          textAlign: "center",
          color: "#FFFFFF",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${sheenX}%`,
            width: "35%",
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)",
            transform: "skewX(-20deg)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#BFDBFE",
            letterSpacing: 2.5,
          }}
        >
          EA SCALVEX • WWW.EA925.COM
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, marginTop: 10 }}>
          Robot Trading Canggih Anti-MC
        </div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: "#DBEAFE",
            marginTop: 10,
          }}
        >
          XAU/USD • Eksekusi 3 Detik • 24/7 Non-Stop
        </div>
      </div>
    </div>
  );
};
