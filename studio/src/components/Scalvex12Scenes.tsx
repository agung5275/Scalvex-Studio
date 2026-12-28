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

const BREAKOUT_CANDLES: CandleSpec[] = [
  { o: 114, h: 98, l: 120, c: 102 },
  { o: 102, h: 94, l: 114, c: 98 },
  { o: 98, h: 100, l: 120, c: 114 },
  { o: 114, h: 92, l: 112, c: 96 },
  { o: 96, h: 74, l: 100, c: 78 },
  { o: 78, h: 58, l: 84, c: 62 },
  { o: 62, h: 62, l: 82, c: 76 },
  { o: 76, h: 46, l: 72, c: 50 },
  { o: 50, h: 34, l: 58, c: 38 },
  { o: 38, h: 24, l: 46, c: 28 },
  { o: 28, h: 28, l: 46, c: 40 },
  { o: 40, h: 18, l: 38, c: 22 },
  { o: 22, h: 10, l: 30, c: 14 },
  { o: 14, h: 6, l: 24, c: 10 },
];

const TRAP_CANDLES: CandleSpec[] = [
  { o: 38, h: 24, l: 44, c: 28 },
  { o: 28, h: 16, l: 36, c: 20 },
  { o: 20, h: 14, l: 34, c: 27 },
  { o: 27, h: 22, l: 48, c: 42 },
  { o: 42, h: 38, l: 66, c: 60 },
  { o: 60, h: 54, l: 80, c: 74 },
  { o: 74, h: 58, l: 78, c: 62 },
  { o: 62, h: 64, l: 92, c: 86 },
  { o: 86, h: 78, l: 104, c: 98 },
  { o: 98, h: 88, l: 114, c: 106 },
  { o: 106, h: 94, l: 118, c: 111 },
  { o: 111, h: 98, l: 120, c: 114 },
  { o: 114, h: 102, l: 124, c: 118 },
];

const EXEC_CANDLES: CandleSpec[] = [
  { o: 72, h: 62, l: 88, c: 82 },
  { o: 82, h: 74, l: 92, c: 78 },
  { o: 78, h: 60, l: 82, c: 64 },
  { o: 64, h: 50, l: 70, c: 54 },
  { o: 54, h: 54, l: 72, c: 66 },
  { o: 66, h: 42, l: 64, c: 46 },
  { o: 46, h: 32, l: 52, c: 36 },
  { o: 36, h: 26, l: 46, c: 30 },
  { o: 30, h: 30, l: 48, c: 42 },
  { o: 42, h: 20, l: 40, c: 24 },
  { o: 24, h: 12, l: 30, c: 16 },
];

const MWAVE_CANDLES: CandleSpec[] = [
  { o: 84, h: 70, l: 90, c: 74 },
  { o: 74, h: 54, l: 76, c: 58 },
  { o: 58, h: 36, l: 58, c: 40 },
  { o: 40, h: 22, l: 44, c: 26 },
  { o: 26, h: 26, l: 50, c: 44 },
  { o: 44, h: 44, l: 70, c: 63 },
  { o: 63, h: 62, l: 88, c: 81 },
  { o: 81, h: 74, l: 94, c: 88 },
  { o: 88, h: 64, l: 86, c: 68 },
  { o: 68, h: 48, l: 70, c: 52 },
  { o: 52, h: 32, l: 54, c: 36 },
  { o: 36, h: 20, l: 40, c: 24 },
  { o: 24, h: 12, l: 32, c: 16 },
  { o: 16, h: 6, l: 24, c: 10 },
];

/* ═══════════════════════════════════════════════════════════════
   SCENE 1 — MISSED ENTRY SLIPPAGE SHOCKWAVE (LIGHT)
   ═══════════════════════════════════════════════════════════════ */
export const Scene1PriceEscape: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const lagMs = Math.min(265, Math.round(interpolate(frame, [10, 95], [30, 265], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  })));
  const entryPin = absMs >= 2900;
  const escapeCallout = absMs >= 4400;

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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Latency Header */}
        <div
          style={{
            padding: "24px 30px",
            borderRadius: 30,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.95), rgba(219,234,254,0.85))",
            border: "2px solid #FFFFFF",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 20px 44px rgba(15,58,194,0.14)",
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#64748B", letterSpacing: 1 }}>
              REAKSI TANGAN MANUSIA
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: "#DC2626", marginTop: 4 }}>
              {lagMs}ms+ SLIPPAGE
            </div>
          </div>
          <span
            style={{
              background: "#FEE2E2",
              border: "1.5px solid rgba(239,68,68,0.4)",
              color: "#DC2626",
              fontSize: 18,
              fontWeight: 900,
              padding: "8px 18px",
              borderRadius: 99,
            }}
          >
            TERTINGGAL
          </span>
        </div>

        {/* Full-Width Breakout Terminal */}
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.95), rgba(219,234,254,0.84))",
            border: "2px solid #FFFFFF",
            boxShadow: "0 26px 56px rgba(15,58,194,0.18)",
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
              XAU/USD • BREAKOUT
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
              +48 PIPS MELESAT
            </span>
          </div>

          <svg width="100%" height="320" viewBox="0 0 260 145">
            <line
              x1="0"
              y1="30"
              x2="260"
              y2="30"
              stroke="rgba(15,58,194,0.08)"
              strokeDasharray="3 3"
            />
            <line
              x1="0"
              y1="106"
              x2="260"
              y2="106"
              stroke="#EF4444"
              strokeDasharray="4 3"
              strokeWidth="1.4"
            />

            {BREAKOUT_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [8 + idx * 10, 20 + idx * 10],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 17;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g key={idx} opacity={cp} transform={`translate(0, ${(1 - cp) * 7})`}>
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

            {entryPin && (
              <g>
                <circle cx="65" cy="106" r="4.5" fill="#DC2626" />
                <rect x="116" y="114" width="134" height="22" rx="11" fill="#DC2626" />
                <text
                  x="183"
                  y="128"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="900"
                >
                  ENTRY TELAT DI SINI
                </text>
              </g>
            )}

            {escapeCallout && (
              <g>
                <rect x="14" y="10" width="88" height="22" rx="11" fill="#0B1A42" />
                <text
                  x="58"
                  y="24"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="900"
                >
                  HARGA LARI ↑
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
   SCENE 2 — GLOBAL 24/7 SESSION COMMAND CENTER (DARK)
   ═══════════════════════════════════════════════════════════════ */
export const Scene2Global247: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);

  const sessions = [
    { name: "SESI ASIA", time: "07:00 – 15:00 WIB", delay: 8 },
    { name: "SESI LONDON", time: "14:00 – 22:00 WIB", delay: 18 },
    { name: "SESI NEW YORK", time: "19:00 – 04:00 WIB", delay: 28 },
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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            padding: "28px 32px",
            borderRadius: 34,
            background:
              "linear-gradient(145deg, rgba(15,58,194,0.48), rgba(5,14,44,0.92))",
            border: "1.5px solid rgba(147,197,253,0.38)",
            display: "flex",
            alignItems: "center",
            gap: 28,
            boxShadow: "0 28px 60px rgba(0,0,0,0.6)",
          }}
        >
          <div
            style={{
              width: 144,
              height: 144,
              borderRadius: "50%",
              background: "radial-gradient(circle, #3B82F6, #0B2878)",
              border: "4px solid #93C5FD",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: `0 0 ${24 + 14 * pulse}px rgba(59,130,246,0.55)`,
            }}
          >
            <span style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
              24/7
            </span>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#BFDBFE", marginTop: 4 }}>
              AUTO
            </span>
          </div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, color: "#93C5FD", letterSpacing: 1.5 }}>
              EKSEKUSI OTOMATIS
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", margin: "4px 0" }}>
              TANPA BEGADANG
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#BFDBFE" }}>
              Pantau 3 sesi pasar dunia
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {sessions.map((s, idx) => {
            const p = spring({
              frame: Math.max(0, frame - s.delay),
              fps: 30,
              config: SILKY_SPRING,
            });
            return (
              <div
                key={idx}
                style={{
                  padding: "22px 28px",
                  borderRadius: 24,
                  background: `rgba(15,58,194,${0.24 + idx * 0.08})`,
                  border: "1.5px solid rgba(147,197,253,0.38)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                }}
              >
                <div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
                    {s.name}
                  </div>
                  <div style={{ fontSize: 19, color: "#93C5FD", marginTop: 4 }}>
                    {s.time}
                  </div>
                </div>
                <span
                  style={{
                    background: idx === 2 ? "#2563EB" : "rgba(59,130,246,0.3)",
                    border: "1.5px solid #60A5FA",
                    color: "#FFFFFF",
                    fontSize: 17,
                    fontWeight: 900,
                    padding: "7px 16px",
                    borderRadius: 99,
                  }}
                >
                  ● PRESISI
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
   SCENE 3 — RIGID ROBOT ONE-WAY TRAP (CRIMSON DANGER)
   ═══════════════════════════════════════════════════════════════ */
export const Scene3RigidTrap: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;
  const trapped = absMs >= 19800;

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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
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
              ROBOT LAMA • KAKU 1 ARAH
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
              TERKUNCI BUY ONLY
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
            NYANGKUT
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
            <span>REVERSAL TAJAM</span>
            <span style={{ color: "#EF4444" }}>FLOATING -64%</span>
          </div>

          <svg width="100%" height="295" viewBox="0 0 260 130">
            <line
              x1="0"
              y1="26"
              x2="260"
              y2="26"
              stroke="#3B82F6"
              strokeDasharray="4 3"
              strokeWidth="1.4"
            />

            {TRAP_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [6 + idx * 8, 16 + idx * 8],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 17.5;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g key={idx} opacity={cp} transform={`translate(0, ${(1 - cp) * 8})`}>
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

            <rect x="150" y="8" width="100" height="22" rx="11" fill="#1E40AF" />
            <text
              x="200"
              y="22"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="900"
            >
              LOCKED BUY
            </text>

            {trapped && (
              <g>
                <rect
                  x="12"
                  y="98"
                  width="104"
                  height="22"
                  rx="11"
                  fill="#991B1B"
                  stroke="#F87171"
                  strokeWidth="1"
                />
                <text
                  x="64"
                  y="112"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="900"
                >
                  AKUN NYANGKUT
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
   SCENE 4 — 3.0s QUANTUM CHRONOMETER (DARK)
   ═══════════════════════════════════════════════════════════════ */
export const Scene4Chronometer3s: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const ringProgress = interpolate(frame, [10, 95], [0, 1], {
    easing: SILKY_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dashLen = Math.round(205 * ringProgress);

  const steps = [
    { label: "1. ANALISA", activeAt: 23600 },
    { label: "2. ENTRY", activeAt: 26260 },
    { label: "3. LOCK SL", activeAt: 27120 },
    { label: "4. SET TP", activeAt: 27920 },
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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            padding: "28px 30px",
            borderRadius: 32,
            background:
              "linear-gradient(145deg, rgba(15,58,194,0.48), rgba(5,14,44,0.92))",
            border: "1.5px solid rgba(147,197,253,0.38)",
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <svg width="168" height="168" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="9"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${dashLen} 240`}
              transform="rotate(-90 50 50)"
            />
            <text
              x="50"
              y="56"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="22"
              fontWeight="900"
            >
              3.0s
            </text>
          </svg>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              flex: 1,
            }}
          >
            {steps.map((st, idx) => {
              const active = absMs >= st.activeAt;
              return (
                <div
                  key={idx}
                  style={{
                    background: active ? "#2563EB" : "rgba(59,130,246,0.22)",
                    border: active ? "2px solid #FFFFFF" : "1.5px solid #60A5FA",
                    color: "#FFFFFF",
                    padding: "14px 10px",
                    borderRadius: 16,
                    fontSize: 18,
                    fontWeight: 900,
                    textAlign: "center",
                    transform: `scale(${active ? 1.04 : 1})`,
                  }}
                >
                  {st.label}
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: "26px 30px",
            borderRadius: 32,
            background: "rgba(2,6,23,0.88)",
            border: "1.5px solid rgba(96,165,250,0.32)",
          }}
        >
          <svg width="100%" height="265" viewBox="0 0 260 115">
            <line
              x1="4"
              y1="96"
              x2="256"
              y2="96"
              stroke="#3B82F6"
              strokeDasharray="3 3"
              strokeWidth="1.3"
            />
            <line
              x1="4"
              y1="14"
              x2="256"
              y2="14"
              stroke="#60A5FA"
              strokeDasharray="3 3"
              strokeWidth="1.3"
            />

            {EXEC_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [10 + idx * 14, 24 + idx * 14],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 16;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g key={idx} opacity={cp} transform={`translate(0, ${(1 - cp) * 7})`}>
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#60A5FA" : "#F87171"}
                    strokeWidth="1.4"
                  />
                  <rect
                    x={x - 3.8}
                    y={bodyTop}
                    width={7.6}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#3B82F6" : "#EF4444"}
                  />
                </g>
              );
            })}

            <rect x="176" y="4" width="78" height="20" rx="10" fill="#2563EB" />
            <text
              x="215"
              y="17"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="900"
            >
              TP HIT
            </text>
            <rect
              x="162"
              y="86"
              width="92"
              height="20"
              rx="10"
              fill="#0B2878"
              stroke="#60A5FA"
              strokeWidth="1"
            />
            <text
              x="208"
              y="99"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="900"
            >
              SL TERKUNCI
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 5 — BI-DIRECTIONAL M-WAVE + 0% FEE (LIGHT)
   ═══════════════════════════════════════════════════════════════ */
export const Scene5AdaptiveFee: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const { frame, opacity, translateY, scale } = useSceneLifecycle(durationInFrames);
  const absMs = sceneStartMs + (frame / 30) * 1000;

  const pill1Active = absMs >= 41300;
  const pill2Active = absMs >= 42760;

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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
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
              fontSize: 20,
              fontWeight: 900,
              color: "#1E40AF",
              marginBottom: 14,
            }}
          >
            <span>ADAPTIF 2 ARAH</span>
            <span style={{ color: "#2563EB" }}>BUY &amp; SELL PRESISI</span>
          </div>

          <svg width="100%" height="260" viewBox="0 0 260 118">
            {MWAVE_CANDLES.map((c, idx) => {
              const cp = interpolate(
                frame,
                [10 + idx * 16, 24 + idx * 16],
                [0, 1],
                { easing: SILKY_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const x = 14 + idx * 17;
              const isBull = c.c < c.o;
              const bodyTop = Math.min(c.o, c.c);
              const bodyH = Math.max(4, Math.abs(c.c - c.o));
              return (
                <g key={idx} opacity={cp} transform={`translate(0, ${(1 - cp) * 7})`}>
                  <line
                    x1={x}
                    y1={c.h}
                    x2={x}
                    y2={c.l}
                    stroke={isBull ? "#3B82F6" : "#EF4444"}
                    strokeWidth="1.4"
                  />
                  <rect
                    x={x - 3.8}
                    y={bodyTop}
                    width={7.6}
                    height={bodyH}
                    rx="1.2"
                    fill={isBull ? "#2563EB" : "#EF4444"}
                  />
                </g>
              );
            })}

            <rect x="42" y="4" width="52" height="17" rx="8.5" fill="#1D4ED8" />
            <text
              x="68"
              y="15.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="900"
            >
              BUY
            </text>
            <rect x="108" y="98" width="52" height="17" rx="8.5" fill="#DC2626" />
            <text
              x="134"
              y="109.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8"
              fontWeight="900"
            >
              SELL
            </text>
          </svg>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ transform: `scale(${pill1Active ? 1.04 : 1})` }}>
            <ScalvexShimmerPill label="0 BIAYA MEMBER" width={440} height={78} />
          </div>
          <div style={{ transform: `scale(${pill2Active ? 1.04 : 1})` }}>
            <ScalvexShimmerPill label="0% BAGI HASIL" width={440} height={78} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   SCENE 6 — CTA WAJIB (LOCKED MASCOT + FLAGSHIP CARD)
   ═══════════════════════════════════════════════════════════════ */
export const Scene6CtaMandatory12: React.FC<{ durationInFrames: number }> = ({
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
      <div style={{ marginBottom: -30 }}>
        <ScalvexOrb size={410} withTie expression="confident" />
      </div>

      <div
        style={{
          width: "100%",
          padding: "30px 34px",
          borderRadius: 34,
          background: "linear-gradient(145deg, #0F3AC2, #1E4BD1)",
          border: "2px solid rgba(191,219,254,0.8)",
          boxShadow: "0 28px 60px rgba(15,58,194,0.36)",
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
            fontSize: 19,
            fontWeight: 800,
            color: "#BFDBFE",
            letterSpacing: 2.2,
          }}
        >
          EA SCALVEX • WWW.EA925.COM
        </div>
        <div style={{ fontSize: 34, fontWeight: 900, marginTop: 10 }}>
          Robot Trading Canggih Anti-MC
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
            marginTop: 16,
            fontSize: 18,
            fontWeight: 900,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            3 DETIK AI
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            24/7 GLOBAL
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.16)",
              padding: "10px",
              borderRadius: 14,
            }}
          >
            0% FEE
          </div>
        </div>
      </div>
    </div>
  );
};
