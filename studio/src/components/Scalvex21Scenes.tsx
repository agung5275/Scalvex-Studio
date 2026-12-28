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
import {
  OhlcCandle,
  ScalvexCandlestickChart,
  ScalvexOrb,
  ScalvexShimmerPill,
} from "./ScalvexPrimitives";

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
  height: 1280,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 18,
};

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(16, 46, 126, 0.80) 0%, rgba(7, 19, 54, 0.94) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.36)",
  borderTop: "2px solid rgba(219, 234, 254, 0.60)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.70)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.88) 0%, rgba(20, 6, 9, 0.96) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.48)",
  borderTop: "2px solid rgba(254, 202, 202, 0.42)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(0, 0, 0, 0.74)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(226, 238, 255, 0.91) 100%)",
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
// SCENE 1 (0ms - 8000ms): BEGADANG 18.5 JAM & SALDO MENIPIS (Dark)
// ============================================================================
export const Scene1BegadangTimeline: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Chrono arc sweeps 0 -> 18.5j directly synced to "pagi sampai tengah malam" (1940ms - 4300ms)
  const clockProg = msProgress(absMs, 1600, 4400, EXPO_OUT);
  const hoursVal = (18.5 * clockProg).toFixed(1);
  const arcLen = clockProg * 212;

  // Equity curve starts from 0 (600ms -> 5800ms early plateau, 5900ms -> 7800ms drop on "saldo akun justru makin menipis")
  const earlyEq = msProgress(absMs, 700, 5800, FLUID_EASE);
  const dropEq = msProgress(absMs, 5900, 7800, EXPO_OUT);
  const eqReveal = earlyEq * 0.45 + dropEq * 0.55;
  const lossVal = Math.round(dropEq * 620);
  const equityVal = (4200 - dropEq * 620).toLocaleString("en-US");
  const lossPct = (14.8 * dropEq).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 12, curve: "expoOut" },
            { ms: 2600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6000, zoom: 1.03, y: -8, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            {/* Top: 18.5H Chrono Dial */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(12,35,96,0.74)",
                border: "1.5px solid rgba(147,197,253,0.34)",
                borderRadius: 26,
                padding: "22px 30px",
                boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
                opacity: entrySpring,
                transform: `translateY(${(1 - entrySpring) * 32}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <svg width={110} height={110} viewBox="0 0 110 110">
                  <circle
                    cx={55}
                    cy={55}
                    r={44}
                    fill="rgba(5,14,38,0.8)"
                    stroke="rgba(147,197,253,0.22)"
                    strokeWidth={10}
                  />
                  <circle
                    cx={55}
                    cy={55}
                    r={44}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={10}
                    strokeDasharray={`${arcLen} 276`}
                    strokeLinecap="round"
                    transform="rotate(-90 55 55)"
                  />
                  <text
                    x={55}
                    y={61}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={22}
                    fontWeight={900}
                  >
                    {hoursVal}j
                  </text>
                </svg>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#93C5FD" }}>
                    DURASI PANTAU MANUAL
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    06:00 → 00:30 WIB
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#FCA5A5" }}>
                    ASIA • LONDON • NEW YORK
                  </div>
                </div>
              </div>
              <VoSyncedReveal
                triggerMs={4800}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="scale"
              >
                <div
                  style={{
                    background: "rgba(239,68,68,0.18)",
                    border: "1.5px solid rgba(239,68,68,0.5)",
                    color: "#FCA5A5",
                    padding: "10px 18px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  MATA LELAH
                </div>
              </VoSyncedReveal>
            </div>

            {/* Tilted 3D Trading Terminal */}
            <div
              style={{
                width: "100%",
                position: "relative",
                transform: `perspective(1000px) rotateY(${-6 * entrySpring}deg) rotateX(2deg) scale(${0.92 + 0.08 * entrySpring})`,
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "16px 14px -16px -14px",
                  borderRadius: 30,
                  background: "rgba(30,107,255,0.14)",
                  border: "1.5px solid rgba(147,197,253,0.24)",
                }}
              />
              <div
                style={{
                  ...GLASS_DARK,
                  position: "relative",
                  padding: 28,
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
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
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#93C5FD" }}>
                      EKUITAS AKUN • XAU/USD
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
                      ${equityVal}.00{" "}
                      <span style={{ fontSize: 22, color: "#EF4444" }}>
                        (-{lossPct}%)
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#94A3B8" }}>
                      NET P/L HARIAN
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#EF4444" }}>
                      -${lossVal}.00
                    </div>
                  </div>
                </div>

                <svg
                  width={880}
                  height={320}
                  viewBox="0 0 880 320"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <linearGradient id="s1Loss21" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(239,68,68,0.36)" />
                      <stop offset="100%" stopColor="rgba(239,68,68,0.02)" />
                    </linearGradient>
                    <clipPath id="s1Clip21">
                      <rect x={0} y={0} width={12 + 776 * eqReveal} height={320} />
                    </clipPath>
                  </defs>
                  <line x1={12} y1={50} x2={780} y2={50} stroke="rgba(147,197,253,0.12)" />
                  <text x={794} y={56} fill="#93C5FD" fontSize={18} fontWeight={700}>
                    $4,200
                  </text>
                  <line x1={12} y1={150} x2={780} y2={150} stroke="rgba(147,197,253,0.12)" />
                  <text x={794} y={156} fill="#93C5FD" fontSize={18} fontWeight={700}>
                    $3,900
                  </text>
                  <line x1={12} y1={250} x2={780} y2={250} stroke="rgba(147,197,253,0.12)" />
                  <text x={794} y={256} fill="#FCA5A5" fontSize={18} fontWeight={800}>
                    $3,580
                  </text>

                  <path
                    d="M 12 62 L 108 54 L 204 82 L 300 74 L 396 118 L 492 146 L 588 192 L 684 226 L 780 254 L 780 288 L 12 288 Z"
                    fill="url(#s1Loss21)"
                    clipPath="url(#s1Clip21)"
                  />
                  <path
                    d="M 12 62 L 108 54 L 204 82 L 300 74 L 396 118 L 492 146 L 588 192 L 684 226 L 780 254"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                    clipPath="url(#s1Clip21)"
                  />
                  {eqReveal > 0.96 && (
                    <circle
                      cx={780}
                      cy={254}
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}
                  <text x={16} y={308} fill="#60A5FA" fontSize={16} fontWeight={700}>
                    06:00 ASIA
                  </text>
                  <text x={340} y={308} fill="#93C5FD" fontSize={16} fontWeight={700}>
                    14:00 LONDON
                  </text>
                  <text x={670} y={308} fill="#FCA5A5" fontSize={16} fontWeight={800}>
                    00:30 NY
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (8000ms - 18067ms): KURVA AKURASI ANJLOK (Light)
// ============================================================================
export const Scene2FatigueDecay: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 8000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Decay curve synced strictly from 0:
  // Early sharp phase 8400ms->10600ms (0 -> 0.5), plunge on "hasil trading malah sering makin berantakan" 10720ms->12600ms (0.5 -> 1.0)
  const p1 = msProgress(absMs, 8400, 10600, EXPO_OUT);
  const p2 = msProgress(absMs, 10720, 12600, FLUID_EASE);
  const curveProg = p1 * 0.5 + p2 * 0.5;
  const accuracyDrop = Math.round(58 * curveProg);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 10, curve: "expoOut" },
            { ms: 3500, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8500, zoom: 1.02, y: -6, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                width: "100%",
                position: "relative",
                transform: `perspective(1000px) rotateY(${7 * cardSpring}deg) rotateX(2deg) scale(${0.92 + 0.08 * cardSpring})`,
                opacity: cardSpring,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "18px -16px -18px 16px",
                  borderRadius: 30,
                  background: "rgba(15,58,194,0.18)",
                  border: "1.5px solid rgba(255,255,255,0.65)",
                }}
              />

              {/* Floating Myth-Bust Tag synced to "begadang" (14340ms) */}
              <VoSyncedReveal
                triggerMs={13400}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
                direction="down"
                style={{
                  position: "absolute",
                  top: -26,
                  right: 24,
                  zIndex: 12,
                }}
              >
                <div
                  style={{
                    background: "#0B1A42",
                    color: "#FFFFFF",
                    padding: "12px 24px",
                    borderRadius: 16,
                    border: "2px solid #FFFFFF",
                    boxShadow: "0 16px 32px rgba(11,26,66,0.28)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#93C5FD",
                      textDecoration: "line-through",
                    }}
                  >
                    BEGADANG = PROFIT
                  </span>
                  <span style={{ fontSize: 18, fontWeight: 900, color: "#FCA5A5" }}>
                    MITOS!
                  </span>
                </div>
              </VoSyncedReveal>

              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: "34px 30px 28px",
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
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#1E6BFF" }}>
                      ANALISA KUALITAS EKSEKUSI
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#0B1A42" }}>
                      Fokus &amp; Akurasi Entri
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: 900,
                      color: "#EF4444",
                      lineHeight: 1,
                    }}
                  >
                    -{accuracyDrop}%
                  </div>
                </div>

                <svg
                  width={860}
                  height={340}
                  viewBox="0 0 860 340"
                  style={{ width: "100%", height: "auto" }}
                >
                  <defs>
                    <clipPath id="s2Clip21">
                      <rect x={0} y={0} width={16 + 764 * curveProg} height={340} />
                    </clipPath>
                  </defs>
                  <line x1={16} y1={45} x2={770} y2={45} stroke="rgba(11,26,66,0.10)" />
                  <text x={784} y={51} fill="#0F3AC2" fontSize={18} fontWeight={800}>
                    85%
                  </text>
                  <line x1={16} y1={155} x2={770} y2={155} stroke="rgba(11,26,66,0.10)" />
                  <text x={784} y={161} fill="#475569" fontSize={18} fontWeight={700}>
                    55%
                  </text>
                  <line x1={16} y1={265} x2={770} y2={265} stroke="rgba(11,26,66,0.10)" />
                  <text x={784} y={271} fill="#DC2626" fontSize={18} fontWeight={800}>
                    25%
                  </text>

                  <rect
                    x={405}
                    y={28}
                    width={365}
                    height={252}
                    fill="rgba(239,68,68,0.10)"
                    stroke="rgba(239,68,68,0.35)"
                    strokeDasharray="6 5"
                    rx={10}
                  />
                  <text x={424} y={58} fill="#DC2626" fontSize={17} fontWeight={800}>
                    ZONA KELELAHAN (&gt; 8 JAM)
                  </text>

                  <path
                    d="M 16 56 C 155 50, 275 72, 405 136"
                    fill="none"
                    stroke="#1E6BFF"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    clipPath="url(#s2Clip21)"
                  />
                  <path
                    d="M 405 136 C 530 196, 645 248, 770 268"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    clipPath="url(#s2Clip21)"
                  />
                  {curveProg > 0.05 && (
                    <circle
                      cx={16}
                      cy={56}
                      r={8}
                      fill="#1E6BFF"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}
                  {curveProg > 0.5 && (
                    <circle
                      cx={405}
                      cy={136}
                      r={9}
                      fill="#0F3AC2"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}
                  {curveProg > 0.96 && (
                    <circle
                      cx={770}
                      cy={268}
                      r={10}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                  )}

                  <text x={16} y={318} fill="#0F3AC2" fontSize={16} fontWeight={800}>
                    2 JAM • TAJAM
                  </text>
                  <text x={355} y={318} fill="#475569" fontSize={16} fontWeight={800}>
                    8 JAM • RAGU
                  </text>
                  <text x={655} y={318} fill="#DC2626" fontSize={16} fontWeight={800}>
                    18 JAM • EMOSI
                  </text>
                </svg>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 12,
                  }}
                >
                  <VoSyncedReveal
                    triggerMs={11400}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "rgba(15,58,194,0.08)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#475569" }}>
                        KONDISI MATA
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#0B1A42" }}>
                        Lelah Berat
                      </div>
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal
                    triggerMs={14800}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "rgba(239,68,68,0.10)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#DC2626" }}>
                        RESPON HARGA
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#DC2626" }}>
                        Terlambat
                      </div>
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal
                    triggerMs={16800}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                  >
                    <div
                      style={{
                        background: "rgba(239,68,68,0.10)",
                        borderRadius: 16,
                        padding: 14,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#DC2626" }}>
                        KEPUTUSAN
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#DC2626" }}>
                        Impulsif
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
// SCENE 3 (18067ms - 23133ms): PRO CHOP OHLC + VOLUME + 14 ENTRI (Danger)
// ============================================================================
const SCENE3_CANDLES: OhlcCandle[] = [
  { open: 2642.0, high: 2644.8, low: 2640.5, close: 2644.0 },
  { open: 2644.0, high: 2648.2, low: 2643.2, close: 2647.4 },
  { open: 2647.4, high: 2648.0, low: 2643.0, close: 2643.8 },
  { open: 2643.8, high: 2644.4, low: 2639.2, close: 2640.2 },
  { open: 2640.2, high: 2646.0, low: 2639.6, close: 2645.2 },
  { open: 2645.2, high: 2645.8, low: 2641.2, close: 2642.0 },
  { open: 2642.0, high: 2650.4, low: 2641.4, close: 2649.6 },
  { open: 2649.6, high: 2650.0, low: 2644.0, close: 2644.8 },
  { open: 2644.8, high: 2645.2, low: 2639.6, close: 2640.6 },
  { open: 2640.6, high: 2646.2, low: 2640.0, close: 2645.4 },
  { open: 2645.4, high: 2651.2, low: 2644.8, close: 2650.2 },
  { open: 2650.2, high: 2650.8, low: 2644.2, close: 2645.0 },
  { open: 2645.0, high: 2645.6, low: 2638.2, close: 2639.0, isSpike: true },
  { open: 2639.0, high: 2642.2, low: 2638.4, close: 2641.4 },
  { open: 2641.4, high: 2641.8, low: 2636.2, close: 2637.0 },
  { open: 2637.0, high: 2640.6, low: 2636.6, close: 2639.8 },
  { open: 2639.8, high: 2640.2, low: 2634.0, close: 2635.0, isSpike: true },
  { open: 2635.0, high: 2637.8, low: 2634.4, close: 2637.0 },
  { open: 2637.0, high: 2637.4, low: 2632.8, close: 2633.6 },
  { open: 2633.6, high: 2634.2, low: 2630.8, close: 2631.6, isSpike: true },
];

export const Scene3OvertradingChop: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 18067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled VO driver starting strictly from 0:
  // 18300ms -> 21400ms ("mata lelah + takut ketinggalan momen"): choppy swings (0 -> 0.65)
  // 21460ms -> 22940ms ("justru memicu overtrading"): sharp bleed out (0.65 -> 1.0)
  const pChop = msProgress(absMs, 18300, 21400, EXPO_OUT);
  const pBleed = msProgress(absMs, 21460, 22940, FLUID_EASE);
  const chartProg = pChop * 0.65 + pBleed * 0.35;
  const entriCount = Math.round(chartProg * 14);
  const lossUsd = Math.round(chartProg * 490);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.025}
          keyframes={[
            { ms: 0, zoom: 1.03, y: 8, curve: "expoOut" },
            { ms: 2500, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DANGER,
                padding: 26,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                opacity: cardSpring,
                transform: `scale(${0.93 + 0.07 * cardSpring})`,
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
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#FCA5A5" }}>
                    XAU/USD • M5 WHIPSAW
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    {entriCount} ENTRI IMPULSIF BERTURUT
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "8px 16px",
                    borderRadius: 12,
                  }}
                >
                  OVERTRADING
                </span>
              </div>

              <ScalvexCandlestickChart
                candles={SCENE3_CANDLES}
                progress={chartProg}
                width={880}
                height={470}
                stopLossPrice={2634}
                showImpactDotOnLast={true}
              />
            </div>

            <div
              style={{
                ...GLASS_DANGER,
                padding: "20px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: cardSpring,
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 700, color: "#FECACA" }}>
                SPREAD &amp; KOMISI TERGERUS
              </span>
              <span style={{ fontSize: 26, fontWeight: 900, color: "#EF4444" }}>
                WIN 21% • -${lossUsd}.00
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 4 (23133ms - 26633ms): ORDER TICKET ASAL-ASALAN & TANPA SL (Dark)
// ============================================================================
export const Scene4OrderTicketNoRisk: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 23133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Margin pressure sweeps 0 -> 86% synced to "tanpa perhitungan risiko yang matang" (24500ms -> 26500ms)
  const marginProg = msProgress(absMs, 24400, 26500, EXPO_OUT);
  const barWidth = Math.round(marginProg * 86);
  const marginVal = Math.round(100 - marginProg * 32);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 2200, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                width: "100%",
                transform: `perspective(1000px) rotateY(${5 * entrySpring}deg) scale(${0.93 + 0.07 * entrySpring})`,
                opacity: entrySpring,
              }}
            >
              <div
                style={{
                  ...GLASS_DARK,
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
                  <span style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                    NEW ORDER • XAU/USD
                  </span>
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: "#FCA5A5",
                      background: "rgba(239,68,68,0.22)",
                      border: "1px solid rgba(239,68,68,0.5)",
                      padding: "6px 16px",
                      borderRadius: 10,
                    }}
                  >
                    LOT 0.50 (FOMO)
                  </span>
                </div>

                {/* Empty SL / TP fields synced to "asal-asalan" (23960ms) */}
                <VoSyncedReveal
                  triggerMs={23700}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        background: "rgba(239,68,68,0.12)",
                        border: "2px dashed rgba(239,68,68,0.65)",
                        borderRadius: 18,
                        padding: "18px 22px",
                      }}
                    >
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#FCA5A5" }}>
                        STOP LOSS
                      </div>
                      <div
                        style={{
                          fontSize: 26,
                          fontWeight: 900,
                          color: "#EF4444",
                          marginTop: 4,
                        }}
                      >
                        [ TIDAK DIISI ]
                      </div>
                    </div>
                    <div
                      style={{
                        background: "rgba(147,197,253,0.08)",
                        border: "2px dashed rgba(147,197,253,0.35)",
                        borderRadius: 18,
                        padding: "18px 22px",
                      }}
                    >
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#93C5FD" }}>
                        TAKE PROFIT
                      </div>
                      <div
                        style={{
                          fontSize: 26,
                          fontWeight: 900,
                          color: "#94A3B8",
                          marginTop: 4,
                        }}
                      >
                        [ KOSONG ]
                      </div>
                    </div>
                  </div>
                </VoSyncedReveal>

                <div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#93C5FD",
                      marginBottom: 10,
                    }}
                  >
                    POSISI MENUMPUK TANPA BATAS (6 LAYER):
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 10,
                    }}
                  >
                    <VoSyncedReveal
                      triggerMs={24500}
                      sceneStartMs={sceneStartMs}
                      floatAmplitude={0}
                    >
                      <div
                        style={{
                          background: "rgba(239,68,68,0.18)",
                          border: "1px solid rgba(239,68,68,0.4)",
                          borderRadius: 12,
                          padding: 12,
                          textAlign: "center",
                          fontSize: 18,
                          fontWeight: 800,
                          color: "#FECACA",
                        }}
                      >
                        #1 -$120
                      </div>
                    </VoSyncedReveal>
                    <VoSyncedReveal
                      triggerMs={24950}
                      sceneStartMs={sceneStartMs}
                      floatAmplitude={0}
                    >
                      <div
                        style={{
                          background: "rgba(239,68,68,0.22)",
                          border: "1px solid rgba(239,68,68,0.45)",
                          borderRadius: 12,
                          padding: 12,
                          textAlign: "center",
                          fontSize: 18,
                          fontWeight: 800,
                          color: "#FECACA",
                        }}
                      >
                        #2 -$185
                      </div>
                    </VoSyncedReveal>
                    <VoSyncedReveal
                      triggerMs={25400}
                      sceneStartMs={sceneStartMs}
                      floatAmplitude={0}
                    >
                      <div
                        style={{
                          background: "rgba(239,68,68,0.28)",
                          border: "1px solid rgba(239,68,68,0.5)",
                          borderRadius: 12,
                          padding: 12,
                          textAlign: "center",
                          fontSize: 18,
                          fontWeight: 800,
                          color: "#FFFFFF",
                        }}
                      >
                        #3 -$310
                      </div>
                    </VoSyncedReveal>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                ...GLASS_DANGER,
                padding: "24px 30px",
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
                <span style={{ fontSize: 20, fontWeight: 800, color: "#FECACA" }}>
                  TEKANAN MARGIN AKUN
                </span>
                <span style={{ fontSize: 26, fontWeight: 900, color: "#EF4444" }}>
                  {marginVal}% • BAHAYA MC
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 22,
                  borderRadius: 99,
                  background: "rgba(0,0,0,0.6)",
                  overflow: "hidden",
                  border: "1px solid rgba(239,68,68,0.4)",
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #F59E0B, #EF4444)",
                  }}
                />
              </div>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 5 (26633ms - 37667ms): OTOMATIS 3 SESI + ORB + 24/7 CONSOLE (Light)
// ============================================================================
export const Scene5ThreeSessionsOrb: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Sparkline curves for Asia (29120ms), London (30100ms), New York (30900ms) starting strictly from 0!
  const asiaLine = msProgress(absMs, 29000, 30000, EXPO_OUT);
  const londonLine = msProgress(absMs, 30000, 31000, EXPO_OUT);
  const nyLine = msProgress(absMs, 30900, 32000, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div
          style={{
            position: "absolute",
            top: "66%",
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(15,58,194,0.30) 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.62)",
            zIndex: 1,
          }}
        />
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 4000, zoom: 1.0, curve: "appleFluid" },
            { ms: 8500, zoom: 1.03, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
              }}
            >
              {/* ASIA Card synced to "Asia," (29120ms) */}
              <VoSyncedReveal
                triggerMs={28900}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: 18,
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
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#0F3AC2" }}>
                      ASIA
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#1E6BFF" }}>
                      ● 07:00
                    </span>
                  </div>
                  <svg
                    width={240}
                    height={64}
                    viewBox="0 0 240 64"
                    style={{ width: "100%", height: "auto" }}
                  >
                    <path
                      d="M 4 50 L 52 40 L 100 44 L 148 26 L 196 30 L 236 14"
                      fill="none"
                      stroke="#1E6BFF"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray={300}
                      strokeDashoffset={300 * (1 - asiaLine)}
                    />
                  </svg>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#334155" }}>
                    Auto-Scan Aktif
                  </div>
                </div>
              </VoSyncedReveal>

              {/* LONDON Card synced to "London," (30100ms) */}
              <VoSyncedReveal
                triggerMs={29900}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    transform: "translateY(-14px)",
                    borderColor: "#3B82F6",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#0F3AC2" }}>
                      LONDON
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#1E6BFF" }}>
                      ● 14:00
                    </span>
                  </div>
                  <svg
                    width={240}
                    height={64}
                    viewBox="0 0 240 64"
                    style={{ width: "100%", height: "auto" }}
                  >
                    <path
                      d="M 4 48 L 48 52 L 96 34 L 144 38 L 192 18 L 236 10"
                      fill="none"
                      stroke="#0F3AC2"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray={300}
                      strokeDashoffset={300 * (1 - londonLine)}
                    />
                  </svg>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0F3AC2" }}>
                    Volatilitas Tinggi
                  </div>
                </div>
              </VoSyncedReveal>

              {/* NEW YORK Card synced to "New York" (30900ms) */}
              <VoSyncedReveal
                triggerMs={30750}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: 18,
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
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#0F3AC2" }}>
                      NEW YORK
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#1E6BFF" }}>
                      ● 19:00
                    </span>
                  </div>
                  <svg
                    width={240}
                    height={64}
                    viewBox="0 0 240 64"
                    style={{ width: "100%", height: "auto" }}
                  >
                    <path
                      d="M 4 44 L 52 32 L 100 38 L 148 22 L 196 24 L 236 12"
                      fill="none"
                      stroke="#1E6BFF"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray={300}
                      strokeDashoffset={300 * (1 - nyLine)}
                    />
                  </svg>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#334155" }}>
                    Eksekusi Presisi
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Center Orb + 24/7 Console synced to "EA Scalvex bekerja otomatis 24 jam 7 hari" (33820ms) */}
            <VoSyncedReveal
              triggerMs={33600}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <ScalvexOrb size={136} expression="confident" />
                <div
                  style={{
                    width: 860,
                    background: "linear-gradient(135deg, #0F3AC2, #1E6BFF)",
                    color: "#FFFFFF",
                    borderRadius: 24,
                    padding: "22px 32px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    boxShadow: "0 24px 48px rgba(15,58,194,0.32)",
                    borderTop: "2px solid rgba(255,255,255,0.65)",
                    marginTop: -20,
                    zIndex: 5,
                  }}
                >
                  <div>
                    <div
                      style={{ fontSize: 16, fontWeight: 700, color: "#BFDBFE" }}
                    >
                      SENTIMEN &amp; CHART XAU/USD
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>
                      Berjalan Non-Stop Tanpa Lelah
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FFFFFF",
                      color: "#0F3AC2",
                      padding: "10px 22px",
                      borderRadius: 14,
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    24 / 7
                  </div>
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
// SCENE 6 (37667ms - 52200ms): 3.0s CHRONO PIPELINE + SHIMMER PILLS (Dark)
// ============================================================================
export const Scene6ChronoPipeline: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 37667 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Chrono sweeps strictly from 0.0s -> 3.0s synced to "selesai dalam 3 detik" (45860ms - 47380ms)
  const chronoProg = msProgress(absMs, 42500, 47300, EXPO_OUT);
  const chronoSec = (3.0 * chronoProg).toFixed(1);
  const arcFill = chronoProg * 360;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <CameraRig
          drift={0}
          continuousPush={0.02}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 5000, zoom: 1.0, curve: "appleFluid" },
            { ms: 12000, zoom: 1.02, curve: "appleFluid" },
          ]}
        >
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 22,
                opacity: entrySpring,
                transform: `scale(${0.93 + 0.07 * entrySpring})`,
              }}
            >
              <svg width={160} height={160} viewBox="0 0 160 160" style={{ flexShrink: 0 }}>
                <circle
                  cx={80}
                  cy={80}
                  r={66}
                  fill="rgba(15,58,194,0.22)"
                  stroke="rgba(96,165,250,0.25)"
                  strokeWidth={12}
                />
                <circle
                  cx={80}
                  cy={80}
                  r={66}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={12}
                  strokeDasharray={`${arcFill} 415`}
                  strokeLinecap="round"
                  transform="rotate(-90 80 80)"
                />
                <text
                  x={80}
                  y={84}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={40}
                  fontWeight={900}
                >
                  {chronoSec}s
                </text>
                <text
                  x={80}
                  y={108}
                  textAnchor="middle"
                  fill="#93C5FD"
                  fontSize={15}
                  fontWeight={800}
                >
                  REAL-TIME
                </text>
              </svg>

              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                <VoSyncedReveal
                  triggerMs={37800}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      background: "rgba(30,107,255,0.20)",
                      borderRadius: 14,
                      padding: "12px 18px",
                    }}
                  >
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#DBEAFE" }}>
                      1. Analisa Sentimen &amp; Chart
                    </span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: "#60A5FA" }}>
                      1.1s
                    </span>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={42500}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      background: "rgba(30,107,255,0.20)",
                      borderRadius: 14,
                      padding: "12px 18px",
                    }}
                  >
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#DBEAFE" }}>
                      2. Eksekusi BUY / SELL
                    </span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: "#60A5FA" }}>
                      1.0s
                    </span>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={44460}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      background: "rgba(30,107,255,0.34)",
                      border: "1px solid #60A5FA",
                      borderRadius: 14,
                      padding: "12px 18px",
                    }}
                  >
                    <span style={{ fontSize: 18, fontWeight: 800, color: "#FFFFFF" }}>
                      3. Kunci Stop Loss &amp; Take Profit
                    </span>
                    <span style={{ fontSize: 18, fontWeight: 900, color: "#FFFFFF" }}>
                      0.9s
                    </span>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={47600}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <ScalvexShimmerPill
                label="PERLINDUNGAN RISIKO • ANTI-MC"
                width={920}
                height={96}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={49220}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <ScalvexShimmerPill
                label="BIAYA MEMBER & BAGI HASIL • RP 0"
                width={920}
                height={96}
              />
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 7A (52200ms - 56200ms): CTA LAYERED 2.5D HERO (Light)
// ============================================================================
export const Scene7CtaLayeredHero: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 52200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div
          style={{
            position: "absolute",
            top: "66%",
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(15,58,194,0.30) 100%)",
            borderTop: "1.5px solid rgba(255,255,255,0.62)",
            zIndex: 1,
          }}
        />
        <CameraRig
          drift={0}
          continuousPush={0.025}
          keyframes={[
            { ms: 0, zoom: 1.03, curve: "expoOut" },
            { ms: 3500, zoom: 1.0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            <div
              style={{
                position: "relative",
                width: 820,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: ctaSpring,
                transform: `scale(${0.90 + 0.10 * ctaSpring})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "-18px 24px 18px -24px",
                  borderRadius: 38,
                  background: "rgba(15,58,194,0.16)",
                  border: "1.5px solid rgba(255,255,255,0.65)",
                }}
              />
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: "48px 40px",
                  borderRadius: 38,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  textAlign: "center",
                }}
              >
                <div style={{ display: "flex", gap: 12 }}>
                  <span
                    style={{
                      background: "#0F3AC2",
                      color: "#FFFFFF",
                      padding: "8px 22px",
                      borderRadius: 99,
                      fontSize: 18,
                      fontWeight: 800,
                    }}
                  >
                    EA 925 SYSTEM
                  </span>
                  <span
                    style={{
                      background: "rgba(30,107,255,0.14)",
                      color: "#0F3AC2",
                      padding: "8px 22px",
                      borderRadius: 99,
                      fontSize: 18,
                      fontWeight: 800,
                    }}
                  >
                    XAU/USD AI
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 68,
                    fontWeight: 900,
                    color: "#0B1A42",
                    lineHeight: 1.02,
                    letterSpacing: "-0.02em",
                  }}
                >
                  EA SCALVEX
                </div>
                <div style={{ fontSize: 27, fontWeight: 700, color: "#334155" }}>
                  Robot Trading Canggih Anti-MC
                </div>
              </div>
            </div>

            <VoSyncedReveal
              triggerMs={53500}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%", display: "flex", justifyContent: "center" }}
            >
              <ScalvexShimmerPill
                label="KUNJUNGI RESMI • www.ea925.com"
                width={760}
                height={94}
              />
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
