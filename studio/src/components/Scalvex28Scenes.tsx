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
import { ScalvexOrb, ScalvexShimmerPill } from "./ScalvexPrimitives";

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
    "linear-gradient(155deg, rgba(16, 46, 126, 0.82) 0%, rgba(7, 19, 54, 0.95) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.36)",
  borderTop: "2px solid rgba(219, 234, 254, 0.62)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.72)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.90) 0%, rgba(20, 6, 9, 0.97) 100%)",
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

function formatDollar(val: number): string {
  return Math.round(val)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

type OhlcBar = {
  x: number;
  wTop: number;
  wBot: number;
  bTop: number;
  bH: number;
  up: boolean;
};

// ============================================================================
// SCENE 1 (0ms - 7100ms): EDITORIAL QUOTE + EQUITY BLEED GAUGE (Dark)
// ============================================================================
export const Scene1EditorialQuoteBleed: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Bleeding equity meter strictly starts at 0, escalating on "posisi lagi minus besar" -> "balik lagi"
  const bleedProg = msProgress(absMs, 2660, 6480, EXPO_OUT);
  const bleedDollar = Math.round(2450 * bleedProg);
  const marginPct = Math.round(84 * bleedProg);

  // Quote highlight & underline synced to "tenang saja, harganya pasti balik lagi" (4240..6540ms)
  const quoteFocus = msProgress(absMs, 4240, 5200, EXPO_OUT);
  const underlineProg = msProgress(absMs, 5140, 6420, EXPO_OUT);
  const dangerPulse = 0.72 + 0.28 * Math.sin(frame / 4);

  const sheenOffset = interpolate(absMs, [0, 7100], [-35, 130], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });

  return (
    <SceneMotionWrapper
      durationInFrames={durationInFrames}
      floatAmplitude={0}
      immediateStart={true}
    >
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3200, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5600, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            {/* Top Editorial Quote Card */}
            <div
              style={{
                ...GLASS_DARK,
                position: "relative",
                padding: "38px 36px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                overflow: "hidden",
                borderColor: `rgba(248, 113, 113, ${(0.34 + 0.36 * quoteFocus).toFixed(2)})`,
                boxShadow: `0 28px 64px rgba(2, 6, 23, 0.72), 0 0 ${Math.round(32 * quoteFocus)}px rgba(96, 165, 250, ${(0.22 * quoteFocus).toFixed(2)})`,
                transform: `scale(${0.96 + 0.04 * entrySpring})`,
              }}
            >
              {/* Specular Sheen */}
              <div
                style={{
                  position: "absolute",
                  top: "-20%",
                  bottom: "-20%",
                  left: `${sheenOffset}%`,
                  width: "30%",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(191,219,254,0.16) 50%, transparent 100%)",
                  transform: "skewX(-20deg)",
                  pointerEvents: "none",
                }}
              />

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
                    letterSpacing: "0.08em",
                  }}
                >
                  PIKIRAN SAAT FLOATING MINUS
                </span>
                <span
                  style={{
                    background: "rgba(239, 68, 68, 0.20)",
                    border: "1px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "6px 14px",
                    borderRadius: 99,
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  TANPA STOP LOSS
                </span>
              </div>

              <div
                style={{
                  fontSize: 70,
                  fontWeight: 900,
                  color: "#60A5FA",
                  lineHeight: 0.55,
                  marginTop: 10,
                }}
              >
                “
              </div>

              {/* Quote headline visible at low emphasis first, then locking in sharply at 4240..6540ms */}
              <div
                style={{
                  fontSize: 47,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.18,
                  letterSpacing: "-0.02em",
                  opacity: 0.42 + 0.58 * quoteFocus,
                  transform: `translateY(${(1 - quoteFocus) * 8}px) scale(${0.97 + 0.03 * quoteFocus})`,
                }}
              >
                Tenang, Harganya
                <br />
                <span style={{ position: "relative", display: "inline-block", color: "#FCA5A5" }}>
                  Pasti Balik Lagi
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: -4,
                      height: 5,
                      width: `${underlineProg * 100}%`,
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F87171 0%, #EF4444 100%)",
                    }}
                  />
                </span>
              </div>

              <div style={{ height: 2, background: "rgba(147, 197, 253, 0.20)" }} />

              <div
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: "#CBD5E1",
                }}
              >
                Harapan kosong yang membiarkan kerugian terus membesar
              </div>
            </div>

            {/* Paired Red Equity Bleed Gauge (starts strictly from -$0 / 0%) */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "30px 32px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                transform: `scale(${0.96 + 0.04 * entrySpring})`,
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
                    EQUITY BLEED MONITOR
                  </div>
                  <div
                    style={{
                      fontSize: 50,
                      fontWeight: 900,
                      color: "#EF4444",
                      lineHeight: 1.1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    -${formatDollar(bleedDollar)}
                  </div>
                </div>
                <div
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "12px 22px",
                    borderRadius: 16,
                    fontSize: 21,
                    fontWeight: 900,
                    boxShadow: `0 0 ${Math.round(28 * dangerPulse)}px rgba(239, 68, 68, 0.60)`,
                    transform: `scale(${0.92 + 0.08 * bleedProg * dangerPulse})`,
                  }}
                >
                  BAHAYA MC
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div
                  style={{
                    width: "100%",
                    height: 26,
                    background: "rgba(0, 0, 0, 0.45)",
                    borderRadius: 99,
                    border: "1px solid rgba(254, 202, 202, 0.28)",
                    overflow: "hidden",
                    padding: 3,
                  }}
                >
                  <div
                    style={{
                      width: `${marginPct}%`,
                      height: "100%",
                      borderRadius: 99,
                      background:
                        "linear-gradient(90deg, #F59E0B 0%, #EF4444 55%, #991B1B 100%)",
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#FECACA",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <span>MARGIN TERPAKAI: {marginPct}%</span>
                  <span>
                    LEVEL: {marginPct >= 60 ? "KRITIS" : marginPct > 15 ? "TERTEKAN" : "SIAGA"}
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
// SCENE 2 (6633ms - 12333ms): UNSTOPPABLE 20-CANDLE CRASH OHLC (Danger)
// ============================================================================
const S2_CRASH_CANDLES: OhlcBar[] = [
  { x: 34, wTop: 74, wBot: 112, bTop: 84, bH: 18, up: true },
  { x: 72, wTop: 80, wBot: 122, bTop: 90, bH: 22, up: false },
  { x: 110, wTop: 104, wBot: 162, bTop: 112, bH: 38, up: false },
  { x: 148, wTop: 140, wBot: 198, bTop: 148, bH: 40, up: false },
  { x: 186, wTop: 176, wBot: 214, bTop: 186, bH: 18, up: true },
  { x: 224, wTop: 182, wBot: 256, bTop: 190, bH: 54, up: false },
  { x: 262, wTop: 234, wBot: 294, bTop: 244, bH: 38, up: false },
  { x: 300, wTop: 264, wBot: 302, bTop: 274, bH: 18, up: true },
  { x: 338, wTop: 268, wBot: 342, bTop: 278, bH: 52, up: false },
  { x: 376, wTop: 318, wBot: 374, bTop: 328, bH: 34, up: false },
  { x: 414, wTop: 348, wBot: 386, bTop: 358, bH: 18, up: false },
  { x: 452, wTop: 346, wBot: 388, bTop: 356, bH: 20, up: true },
  { x: 490, wTop: 350, wBot: 418, bTop: 358, bH: 48, up: false },
  { x: 528, wTop: 396, wBot: 438, bTop: 406, bH: 22, up: false },
  { x: 566, wTop: 412, wBot: 444, bTop: 422, bH: 14, up: true },
  { x: 604, wTop: 414, wBot: 462, bTop: 424, bH: 28, up: false },
  { x: 642, wTop: 442, wBot: 484, bTop: 452, bH: 22, up: false },
  { x: 680, wTop: 458, wBot: 494, bTop: 468, bH: 16, up: false },
  { x: 718, wTop: 466, wBot: 508, bTop: 476, bH: 20, up: false },
  { x: 756, wTop: 478, wBot: 520, bTop: 488, bH: 20, up: false },
];

export const Scene2UnstoppableCrashOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 6633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles draw strictly from 0 after 14-frame transition (6633 + 467 = 7100ms)
  const crashProg = msProgress(absMs, 7120, 11350, FLUID_EASE);
  const pipsLost = Math.round(710 * crashProg);
  const livePrice = (2670 - 72 * crashProg).toFixed(1);
  const livePriceY = interpolate(crashProg, [0, 1], [76, 482], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const buyLineP = msProgress(absMs, 7320, 7950, EXPO_OUT);
  const bleedLabelP = msProgress(absMs, 9300, 10050, EXPO_OUT);
  const mcSlamP = msProgress(absMs, 11200, 11700, EXPO_OUT);

  // Subtle camera shake as account hits Margin Call (11200..11760ms)
  const shakeEnv = interpolate(absMs, [11100, 11350, 11900], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.4) * 7 * shakeEnv;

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
            { ms: 4900, zoom: 1.028, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            {/* Unstoppable 20-Candle Downtrend Terminal */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 26px",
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
                    XAU/USD • TREN BERLAWANAN
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Turun Tanpa Ampun (2,670 → 2,598)
                  </div>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -{pipsLost} PIPS
                </span>
              </div>

              <svg
                width={880}
                height={560}
                viewBox="0 0 880 560"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Grid & Y-Axis Ticks at x=790 */}
                <line x1={16} y1={74} x2={778} y2={74} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={80} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,670
                </text>
                <line x1={16} y1={206} x2={778} y2={206} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={212} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,646
                </text>
                <line x1={16} y1={338} x2={778} y2={338} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={344} fill="#FCA5A5" fontSize={17} fontWeight={700}>
                  2,622
                </text>
                <line x1={16} y1={470} x2={778} y2={470} stroke="rgba(254,202,202,0.14)" />
                <text x={790} y={476} fill="#EF4444" fontSize={17} fontWeight={800}>
                  2,598
                </text>

                {/* Stranded BUY NO SL Dashed Line */}
                {buyLineP > 0.01 && (
                  <g opacity={buyLineP}>
                    <line
                      x1={16}
                      y1={92}
                      x2={16 + 762 * buyLineP}
                      y2={92}
                      stroke="#60A5FA"
                      strokeWidth={2.5}
                      strokeDasharray="8 6"
                    />
                    <rect
                      x={260}
                      y={42}
                      width={320}
                      height={40}
                      rx={10}
                      fill="#1E40AF"
                      stroke="#93C5FD"
                      strokeWidth={1.5}
                    />
                    <text
                      x={420}
                      y={68}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      POSISI BUY DITAHAN (NO SL)
                    </text>
                  </g>
                )}

                {/* 20 Tight Crash OHLC Candles */}
                {S2_CRASH_CANDLES.map((c, idx) => {
                  const threshold = idx / S2_CRASH_CANDLES.length;
                  const localP = interpolate(
                    crashProg,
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

                {/* Entry Dot on Candle 2 */}
                {buyLineP > 0.05 && (
                  <circle
                    cx={72}
                    cy={92}
                    r={10 * buyLineP}
                    fill="#3B82F6"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                )}

                {/* Vertical Distance Bleed Marker */}
                {bleedLabelP > 0.01 && (
                  <g opacity={bleedLabelP}>
                    <line
                      x1={718}
                      y1={98}
                      x2={718}
                      y2={98 + 362 * bleedLabelP}
                      stroke="rgba(239, 68, 68, 0.65)"
                      strokeWidth={2.5}
                      strokeDasharray="5 5"
                    />
                    <rect x={556} y={252} width={150} height={36} rx={9} fill="#991B1B" />
                    <text
                      x={631}
                      y={276}
                      textAnchor="middle"
                      fill="#FECACA"
                      fontSize={15}
                      fontWeight={900}
                    >
                      TERUS JATUH
                    </text>
                  </g>
                )}

                {/* Live Price Pill */}
                <g transform={`translate(780, ${livePriceY})`}>
                  <rect x={0} y={0} width={92} height={30} rx={7} fill="#EF4444" />
                  <text
                    x={46}
                    y={21}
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

            {/* Bottom Margin Call Footer */}
            <VoSyncedReveal
              triggerMs={8820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "22px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: mcSlamP > 0.1 ? "#EF4444" : "rgba(239, 68, 68, 0.48)",
                  boxShadow: `0 28px 64px rgba(0, 0, 0, 0.76), 0 0 ${Math.round(34 * mcSlamP)}px rgba(239, 68, 68, ${(0.5 * mcSlamP).toFixed(2)})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
                    SATU POSISI MENGAMBANG
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    Cukup Untuk Menghabiskan Akun
                  </div>
                </div>
                <div
                  style={{
                    background: "#EF4444",
                    color: "#FFFFFF",
                    padding: "10px 18px",
                    borderRadius: 12,
                    fontSize: 19,
                    fontWeight: 900,
                    transform: `scale(${0.75 + 0.25 * mcSlamP})`,
                    opacity: 0.25 + 0.75 * mcSlamP,
                  }}
                >
                  MARGIN CALL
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
// SCENE 3 (11867ms - 18300ms): WEIGHTED BALANCE SCALE (Light + Floor)
// ============================================================================
export const Scene3RiskScaleBalance: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 11867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Scale tips smoothly from 0 deg -> 11 deg after 14-frame transition (12334ms)
  const baseTiltP = msProgress(absMs, 12840, 16600, EXPO_OUT);
  const extraSlamP = msProgress(absMs, 16820, 17560, EXPO_OUT);
  const tiltDeg = baseTiltP * 8.5 + extraSlamP * 3.0;
  const tiltRad = (tiltDeg * Math.PI) / 180;

  // Pivot at (430, 130), half-beam length = 290px
  const leftEndX = 430 - 285 * Math.cos(tiltRad);
  const leftEndY = 130 - 285 * Math.sin(tiltRad);
  const rightEndX = 430 + 285 * Math.cos(tiltRad);
  const rightEndY = 130 + 285 * Math.sin(tiltRad);

  // Counters strictly start from 0
  const leftLossPct = Math.round(2 * msProgress(absMs, 12840, 14400, EXPO_OUT));
  const rightLossPct = Math.round(100 * msProgress(absMs, 13600, 17200, EXPO_OUT));
  const dangerPulse = 0.72 + 0.28 * Math.sin(frame / 4);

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
            {/* Main Scale Card */}
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "28px 28px",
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
                      color: "#1E6BFF",
                      letterSpacing: "0.06em",
                    }}
                  >
                    PERBANDINGAN KERUGIAN
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#0B1A42" }}>
                    Cut Loss Terukur vs Margin Call
                  </div>
                </div>
                <span
                  style={{
                    background: "#0B1A42",
                    color: "#FFFFFF",
                    padding: "8px 16px",
                    borderRadius: 12,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  MATEMATIKA RISIKO
                </span>
              </div>

              <svg
                width={860}
                height={430}
                viewBox="0 0 860 430"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Base & Pillar */}
                <rect x={330} y={384} width={200} height={24} rx={12} fill="#0B1A42" />
                <rect x={418} y={130} width={24} height={258} rx={8} fill="#1E3A8A" />

                {/* Tilting Beam */}
                <line
                  x1={leftEndX}
                  y1={leftEndY}
                  x2={rightEndX}
                  y2={rightEndY}
                  stroke="#0B1A42"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <circle
                  cx={430}
                  cy={130}
                  r={22}
                  fill="#0F3AC2"
                  stroke="#FFFFFF"
                  strokeWidth={5}
                />

                {/* Left Pan (-2% Cut Loss) */}
                <g transform={`translate(${leftEndX}, ${leftEndY})`}>
                  <line x1={0} y1={0} x2={-50} y2={128} stroke="#64748B" strokeWidth={3.5} />
                  <line x1={0} y1={0} x2={50} y2={128} stroke="#64748B" strokeWidth={3.5} />
                  <path d="M -80 128 Q 0 163 80 128 Z" fill="#1E6BFF" />
                  <rect
                    x={-91}
                    y={30}
                    width={182}
                    height={78}
                    rx={16}
                    fill="#0F3AC2"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                  <text
                    x={0}
                    y={65}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={25}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    -{leftLossPct}%
                  </text>
                  <text
                    x={0}
                    y={92}
                    textAnchor="middle"
                    fill="#BFDBFE"
                    fontSize={14}
                    fontWeight={800}
                  >
                    CUT LOSS TERUKUR
                  </text>
                </g>

                {/* Right Pan (-100% Margin Call) */}
                <g transform={`translate(${rightEndX}, ${rightEndY})`}>
                  <line x1={0} y1={0} x2={-65} y2={106} stroke="#64748B" strokeWidth={3.5} />
                  <line x1={0} y1={0} x2={65} y2={106} stroke="#64748B" strokeWidth={3.5} />
                  <path d="M -107 106 Q 0 150 107 106 Z" fill="#DC2626" />
                  <rect
                    x={-110}
                    y={16}
                    width={220}
                    height={84}
                    rx={18}
                    fill="#991B1B"
                    stroke="#FECACA"
                    strokeWidth={2.5 + 1.5 * extraSlamP}
                  />
                  <text
                    x={0}
                    y={54}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={30}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    -{rightLossPct}%
                  </text>
                  <text
                    x={0}
                    y={82}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={15}
                    fontWeight={900}
                  >
                    MARGIN CALL
                  </text>
                </g>
              </svg>
            </div>

            {/* Two Anchored Explanation Cards */}
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
              }}
            >
              <VoSyncedReveal
                triggerMs={12840}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    ...GLASS_LIGHT,
                    padding: "22px 24px",
                    border: "2px solid #3B82F6",
                    height: "100%",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#1E6BFF" }}>
                    DISIPLIN STOP LOSS
                  </div>
                  <div
                    style={{
                      fontSize: 23,
                      fontWeight: 900,
                      color: "#0B1A42",
                      marginTop: 4,
                    }}
                  >
                    -2% Cut Loss Terukur
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#334155",
                      marginTop: 6,
                    }}
                  >
                    98% modal utuh untuk peluang berikut
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal
                triggerMs={15800}
                sceneStartMs={sceneStartMs}
                floatAmplitude={0}
              >
                <div
                  style={{
                    background: "#7F1D1D",
                    border: "2px solid #EF4444",
                    borderRadius: 30,
                    padding: "22px 24px",
                    color: "#FFFFFF",
                    height: "100%",
                    boxShadow: `0 20px 44px rgba(239, 68, 68, ${(0.28 * extraSlamP * dangerPulse).toFixed(2)})`,
                    transform: `scale(${1 + 0.025 * extraSlamP})`,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
                    TAHAN TANPA BATAS
                  </div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
                    -100% Margin Call
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#FECACA", marginTop: 6 }}>
                    Menolak rugi kecil berujung habis total
                  </div>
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
// SCENE 4 (17833ms - 27467ms): CIRCULAR 4-NODE HOPE TRAP LOOP (Dark)
// ============================================================================
export const Scene4HopeTrapLoop: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17833 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Outer ring & core start strictly at 0 after 14-frame transition (18300ms)
  const orbitP = msProgress(absMs, 18320, 19800, EXPO_OUT);
  const coreP = msProgress(absMs, 18380, 19200, EXPO_OUT);

  // Node-by-node progression synced to VO
  const n1P = msProgress(absMs, 18880, 19650, EXPO_OUT);
  const a12P = msProgress(absMs, 20100, 21100, EXPO_OUT);
  const n2P = msProgress(absMs, 21340, 22250, EXPO_OUT);
  const a23P = msProgress(absMs, 22980, 23600, EXPO_OUT);
  const n3P = msProgress(absMs, 23560, 24450, EXPO_OUT);
  const a34P = msProgress(absMs, 24520, 25350, EXPO_OUT);
  const n4P = msProgress(absMs, 25520, 26350, EXPO_OUT);
  const a41P = msProgress(absMs, 26080, 26850, EXPO_OUT);

  const corePulse = 1 + Math.sin(frame / 5) * 0.04 * n4P;
  const orbitLen = 2 * Math.PI * 205;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 4400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 8400, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
                padding: "26px 26px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 17, fontWeight: 800, color: "#93C5FD" }}>
                  ANATOMI KEHANCURAN AKUN
                </span>
                <span
                  style={{
                    background: "rgba(239, 68, 68, 0.22)",
                    border: "1px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "6px 14px",
                    borderRadius: 99,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  HOPE TRAP LOOP
                </span>
              </div>

              <svg
                width={860}
                height={630}
                viewBox="0 0 860 630"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <marker
                    id="arrowBlue28"
                    markerWidth="10"
                    markerHeight="10"
                    refX="7"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3.5, 0 7" fill="#60A5FA" />
                  </marker>
                  <marker
                    id="arrowRed28"
                    markerWidth="10"
                    markerHeight="10"
                    refX="7"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3.5, 0 7" fill="#EF4444" />
                  </marker>
                </defs>

                {/* Outer Orbit Ring */}
                <circle
                  cx={430}
                  cy={315}
                  r={205}
                  fill="none"
                  stroke="rgba(96, 165, 250, 0.22)"
                  strokeWidth={3}
                  strokeDasharray="10 8"
                  strokeDashoffset={orbitLen * (1 - orbitP)}
                  opacity={orbitP}
                />

                {/* Curved Loop Arrows */}
                {a12P > 0.02 && (
                  <path
                    d="M 555 130 A 205 205 0 0 1 635 245"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth={5}
                    strokeDasharray={180}
                    strokeDashoffset={180 * (1 - a12P)}
                    markerEnd={a12P > 0.85 ? "url(#arrowBlue28)" : undefined}
                  />
                )}
                {a23P > 0.02 && (
                  <path
                    d="M 635 390 A 205 205 0 0 1 555 500"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth={5}
                    strokeDasharray={180}
                    strokeDashoffset={180 * (1 - a23P)}
                    markerEnd={a23P > 0.85 ? "url(#arrowBlue28)" : undefined}
                  />
                )}
                {a34P > 0.02 && (
                  <path
                    d="M 305 500 A 205 205 0 0 1 225 390"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={5}
                    strokeDasharray={180}
                    strokeDashoffset={180 * (1 - a34P)}
                    markerEnd={a34P > 0.85 ? "url(#arrowRed28)" : undefined}
                  />
                )}
                {a41P > 0.02 && (
                  <path
                    d="M 225 245 A 205 205 0 0 1 305 130"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={5}
                    strokeDasharray={180}
                    strokeDashoffset={180 * (1 - a41P)}
                    markerEnd={a41P > 0.85 ? "url(#arrowRed28)" : undefined}
                  />
                )}

                {/* Center Core */}
                <g
                  opacity={coreP}
                  transform={`translate(430, 315) scale(${coreP * corePulse}) translate(-430, -315)`}
                >
                  <circle
                    cx={430}
                    cy={315}
                    r={92}
                    fill="rgba(239, 68, 68, 0.16)"
                    stroke="#EF4444"
                    strokeWidth={3}
                  />
                  <text
                    x={430}
                    y={306}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={22}
                    fontWeight={900}
                  >
                    1 POSISI
                  </text>
                  <text
                    x={430}
                    y={334}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={18}
                    fontWeight={800}
                  >
                    TANPA SL
                  </text>
                </g>

                {/* Node 1 (Top): Entry Salah */}
                <g
                  opacity={n1P}
                  transform={`translate(430, 81) scale(${0.75 + 0.25 * n1P}) translate(-430, -81)`}
                >
                  <rect
                    x={295}
                    y={28}
                    width={270}
                    height={106}
                    rx={22}
                    fill="#0B2466"
                    stroke="#60A5FA"
                    strokeWidth={2.5}
                  />
                  <text
                    x={430}
                    y={68}
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize={14}
                    fontWeight={800}
                  >
                    TAHAP 01
                  </text>
                  <text
                    x={430}
                    y={102}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={24}
                    fontWeight={900}
                  >
                    Entry Salah
                  </text>
                </g>

                {/* Node 2 (Right): Tahan Tanpa SL */}
                <g
                  opacity={n2P}
                  transform={`translate(706, 315) scale(${0.75 + 0.25 * n2P}) translate(-706, -315)`}
                >
                  <rect
                    x={572}
                    y={260}
                    width={268}
                    height={110}
                    rx={22}
                    fill="#0B2466"
                    stroke="#60A5FA"
                    strokeWidth={2.5}
                  />
                  <text
                    x={706}
                    y={302}
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize={14}
                    fontWeight={800}
                  >
                    TAHAP 02
                  </text>
                  <text
                    x={706}
                    y={336}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={23}
                    fontWeight={900}
                  >
                    Tahan Tanpa SL
                  </text>
                </g>

                {/* Node 3 (Bottom): Berharap Balik */}
                <g
                  opacity={n3P}
                  transform={`translate(430, 549) scale(${0.75 + 0.25 * n3P}) translate(-430, -549)`}
                >
                  <rect
                    x={295}
                    y={496}
                    width={270}
                    height={106}
                    rx={22}
                    fill="#450A0F"
                    stroke="#F87171"
                    strokeWidth={2.5}
                  />
                  <text
                    x={430}
                    y={536}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={14}
                    fontWeight={800}
                  >
                    TAHAP 03
                  </text>
                  <text
                    x={430}
                    y={570}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={23}
                    fontWeight={900}
                  >
                    Berharap Balik
                  </text>
                </g>

                {/* Node 4 (Left): Akun Habis */}
                <g
                  opacity={n4P}
                  transform={`translate(154, 315) scale(${0.75 + 0.25 * n4P}) translate(-154, -315)`}
                >
                  <rect
                    x={20}
                    y={260}
                    width={268}
                    height={110}
                    rx={22}
                    fill="#7F1D1D"
                    stroke="#EF4444"
                    strokeWidth={3}
                  />
                  <text
                    x={154}
                    y={302}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={14}
                    fontWeight={800}
                  >
                    TAHAP 04
                  </text>
                  <text
                    x={154}
                    y={336}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={24}
                    fontWeight={900}
                  >
                    Akun Habis
                  </text>
                </g>
              </svg>
            </div>

            <VoSyncedReveal
              triggerMs={19100}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor:
                    n4P > 0.2 ? "#EF4444" : "rgba(147, 197, 253, 0.36)",
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 700, color: "#93C5FD" }}>
                  PASAR EMAS TIDAK PEDULI MODALMU
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#EF4444" }}>
                  HENTIKAN SIKLUS DENGAN SISTEM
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
// SCENE 5 (27000ms - 40100ms): PROTECTED 20-CANDLE AI OHLC (Light + Floor)
// ============================================================================
const S5_PROTECTED_CANDLES: OhlcBar[] = [
  { x: 34, wTop: 352, wBot: 404, bTop: 362, bH: 30, up: false },
  { x: 72, wTop: 372, wBot: 418, bTop: 382, bH: 24, up: false },
  { x: 110, wTop: 382, wBot: 420, bTop: 392, bH: 18, up: true },
  { x: 148, wTop: 344, wBot: 404, bTop: 354, bH: 40, up: true },
  { x: 186, wTop: 308, wBot: 366, bTop: 318, bH: 38, up: true },
  { x: 224, wTop: 278, wBot: 330, bTop: 290, bH: 28, up: true },
  { x: 262, wTop: 284, wBot: 318, bTop: 292, bH: 16, up: false },
  { x: 300, wTop: 242, wBot: 312, bTop: 254, bH: 46, up: true },
  { x: 338, wTop: 208, wBot: 266, bTop: 220, bH: 36, up: true },
  { x: 376, wTop: 214, wBot: 248, bTop: 222, bH: 16, up: false },
  { x: 414, wTop: 172, wBot: 240, bTop: 184, bH: 44, up: true },
  { x: 452, wTop: 146, wBot: 196, bTop: 156, bH: 30, up: true },
  { x: 490, wTop: 152, wBot: 188, bTop: 160, bH: 16, up: false },
  { x: 528, wTop: 118, wBot: 176, bTop: 128, bH: 36, up: true },
  { x: 566, wTop: 94, wBot: 138, bTop: 104, bH: 24, up: true },
  { x: 604, wTop: 76, wBot: 114, bTop: 86, bH: 18, up: true },
  { x: 642, wTop: 86, wBot: 132, bTop: 94, bH: 24, up: false },
  { x: 680, wTop: 106, wBot: 148, bTop: 116, bH: 20, up: false },
  { x: 718, wTop: 104, wBot: 142, bTop: 114, bH: 18, up: true },
  { x: 756, wTop: 96, wBot: 134, bTop: 106, bH: 18, up: true },
];

export const Scene5ProtectedAiOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 27000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles draw strictly from 0 after 14-frame transition (27467ms)
  const chartProg = msProgress(absMs, 27480, 38200, FLUID_EASE);

  // Synced protection milestones
  const buyLockP = msProgress(absMs, 33120, 33800, EXPO_OUT);
  const autoSlP = msProgress(absMs, 34220, 34820, EXPO_OUT);
  const autoTpP = msProgress(absMs, 35020, 35700, EXPO_OUT);
  const timerP = msProgress(absMs, 36520, 37320, EXPO_OUT);
  const timerSec = (3.0 * timerP).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 5600, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 10800, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_LIGHT,
                padding: "26px 26px",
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
                      color: "#1E6BFF",
                      letterSpacing: "0.06em",
                    }}
                  >
                    EA SCALVEX • XAU/USD PROTECTED
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#0B1A42" }}>
                    Auto SL &amp; Auto TP Dalam 3 Detik
                  </div>
                </div>
                <span
                  style={{
                    background: "#0F3AC2",
                    color: "#FFFFFF",
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  ANTI-MC
                </span>
              </div>

              <svg
                width={880}
                height={540}
                viewBox="0 0 880 540"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Mid Grids & Price Ticks */}
                <line x1={16} y1={205} x2={778} y2={205} stroke="rgba(15,58,194,0.10)" />
                <text x={790} y={211} fill="#475569" fontSize={17} fontWeight={700}>
                  2,648
                </text>
                <line x1={16} y1={322} x2={778} y2={322} stroke="rgba(15,58,194,0.10)" />
                <text x={790} y={328} fill="#475569" fontSize={17} fontWeight={700}>
                  2,638
                </text>

                {/* Auto TP Zone & Dashed Line (35020ms) */}
                {autoTpP > 0.01 && (
                  <g opacity={autoTpP}>
                    <rect
                      x={16}
                      y={44}
                      width={762 * autoTpP}
                      height={44}
                      fill="rgba(16, 185, 129, 0.12)"
                    />
                    <line
                      x1={16}
                      y1={88}
                      x2={16 + 762 * autoTpP}
                      y2={88}
                      stroke="#059669"
                      strokeWidth={3}
                      strokeDasharray="8 5"
                    />
                    <rect x={28} y={46} width={234} height={36} rx={9} fill="#059669" />
                    <text
                      x={145}
                      y={70}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      AUTO TAKE PROFIT
                    </text>
                    <text x={790} y={94} fill="#047857" fontSize={17} fontWeight={900}>
                      2,658
                    </text>
                  </g>
                )}

                {/* Auto SL Safety Floor (34220ms) */}
                {autoSlP > 0.01 && (
                  <g opacity={autoSlP}>
                    <rect
                      x={16}
                      y={436}
                      width={762 * autoSlP}
                      height={58}
                      fill="rgba(220, 38, 38, 0.10)"
                    />
                    <line
                      x1={16}
                      y1={436}
                      x2={16 + 762 * autoSlP}
                      y2={436}
                      stroke="#DC2626"
                      strokeWidth={3}
                      strokeDasharray="8 5"
                    />
                    <rect x={28} y={446} width={218} height={36} rx={9} fill="#DC2626" />
                    <text
                      x={137}
                      y={470}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      AUTO STOP LOSS
                    </text>
                    <text x={790} y={442} fill="#DC2626" fontSize={17} fontWeight={900}>
                      2,630
                    </text>
                  </g>
                )}

                {/* 20 Protected Candles */}
                {S5_PROTECTED_CANDLES.map((c, idx) => {
                  const threshold = idx / S5_PROTECTED_CANDLES.length;
                  const localP = interpolate(
                    chartProg,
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

                {/* BUY AI Marker (33120ms) */}
                {buyLockP > 0.01 && (
                  <g
                    opacity={buyLockP}
                    transform={`translate(148, 392) scale(${0.7 + 0.3 * buyLockP}) translate(-148, -392)`}
                  >
                    <circle
                      cx={148}
                      cy={392}
                      r={10}
                      fill="#0F3AC2"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect x={200} y={370} width={174} height={36} rx={9} fill="#0B1A42" />
                    <text
                      x={287}
                      y={393}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      BUY AI (3 DETIK)
                    </text>
                  </g>
                )}

                {/* TP Hit Circle & Live Price Pill */}
                {autoTpP > 0.2 && (
                  <g opacity={autoTpP}>
                    <circle
                      cx={604}
                      cy={88}
                      r={11 * autoTpP}
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth={3}
                    />
                    <rect x={780} y={72} width={92} height={30} rx={7} fill="#059669" />
                    <text
                      x={826}
                      y={93}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={16}
                      fontWeight={900}
                    >
                      2,658.0
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Bottom Security Telemetry Bar */}
            <VoSyncedReveal
              triggerMs={30320}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "#0B1A42",
                  color: "#FFFFFF",
                  borderRadius: 24,
                  padding: "22px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1.5px solid rgba(147, 197, 253, 0.45)",
                  boxShadow: "0 20px 44px rgba(15, 58, 194, 0.28)",
                }}
              >
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#93C5FD" }}>
                    PAGAR PENGAMAN SETIAP ENTRI
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    TIDAK PERNAH DITAWAR EMOSI
                  </div>
                </div>
                <div
                  style={{
                    background: timerP > 0.1 ? "#1E6BFF" : "rgba(30, 107, 255, 0.35)",
                    border: "1.5px solid #60A5FA",
                    padding: "10px 20px",
                    borderRadius: 14,
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {timerSec} DETIK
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
// SCENE 6 (39633ms - 45700ms): EXECUTIVE ORB + 3 GUARD CARDS (Dark)
// ============================================================================
export const Scene6OrbThreeGuards: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 39633 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const g1Highlight = msProgress(absMs, 40700, 41400, EXPO_OUT);
  const g2Highlight = msProgress(absMs, 41960, 42700, EXPO_OUT);
  const g3Highlight = msProgress(absMs, 43080, 44100, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3000, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5400, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 14 }}>
            <div
              style={{
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
                marginBottom: -14,
              }}
            >
              <ScalvexOrb
                size={212}
                expression="confident"
                withTie={true}
                withCard={false}
              />
            </div>

            {/* Guard 01: SISTEM ANTI-MC @ 40700ms */}
            <VoSyncedReveal
              triggerMs={40700}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "24px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: `rgba(96, 165, 250, ${(0.36 + 0.44 * g1Highlight).toFixed(2)})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    GUARD 01
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#FFFFFF" }}>
                    SISTEM ANTI-MC
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#BFDBFE" }}>
                    Kunci Stop Loss &amp; batas risiko otomatis 3 detik
                  </div>
                </div>
                <div
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "10px 18px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  ANTI-MC
                </div>
              </div>
            </VoSyncedReveal>

            {/* Guard 02: ADAPTIF 2 ARAH @ 41960ms */}
            <VoSyncedReveal
              triggerMs={41960}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "24px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: `rgba(96, 165, 250, ${(0.40 + 0.45 * g2Highlight).toFixed(2)})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    GUARD 02
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#FFFFFF" }}>
                    ADAPTIF 2 ARAH
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#BFDBFE" }}>
                    Peluang BUY &amp; SELL fleksibel sesuai tren pasar
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(59, 130, 246, 0.28)",
                    border: "1.5px solid #60A5FA",
                    color: "#FFFFFF",
                    padding: "10px 18px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  BUY / SELL
                </div>
              </div>
            </VoSyncedReveal>

            {/* Guard 03: SENTIMEN LANGSUNG @ 43080ms */}
            <VoSyncedReveal
              triggerMs={43080}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "24px 28px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor: `rgba(16, 185, 129, ${(0.35 + 0.50 * g3Highlight).toFixed(2)})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>
                    GUARD 03
                  </div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#FFFFFF" }}>
                    SENTIMEN LANGSUNG
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#BFDBFE" }}>
                    Membaca sentimen pasar emas secara real-time
                  </div>
                </div>
                <div
                  style={{
                    background: "#059669",
                    color: "#FFFFFF",
                    padding: "10px 18px",
                    borderRadius: 14,
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  AKTIF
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
// SCENE 7 (45233ms - 50067ms): 24/7 NON-STOP & DUAL SHIMMER PILLS (Dark)
// ============================================================================
export const Scene7ContinuousShimmer: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 45233 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Counters & pills start strictly at 0 after 14-frame transition (45700ms)
  const stat24P = msProgress(absMs, 45720, 46450, EXPO_OUT);
  const stat100P = msProgress(absMs, 46700, 48000, EXPO_OUT);
  const hoursVal = Math.round(24 * stat24P);
  const profitVal = Math.round(100 * stat100P);

  const pill1Prog = msProgress(absMs, 45820, 46550, EXPO_OUT);
  const pill2Prog = msProgress(absMs, 46820, 47650, EXPO_OUT);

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
            { ms: 4400, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            {/* Telemetry Header Panel */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "28px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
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
                      color: "#93C5FD",
                      letterSpacing: "0.06em",
                    }}
                  >
                    OPERASIONAL &amp; TRANSPARANSI
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
                    Sistem Berjalan Penuh Untukmu
                  </div>
                </div>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  EA 925
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    background: "rgba(7, 19, 54, 0.72)",
                    border: "1px solid rgba(147, 197, 253, 0.30)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: "#60A5FA",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {hoursVal}/7
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#DBEAFE",
                      marginTop: 4,
                    }}
                  >
                    NON-STOP
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(7, 19, 54, 0.72)",
                    border: "1px solid rgba(147, 197, 253, 0.30)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {profitVal}%
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#DBEAFE",
                      marginTop: 4,
                    }}
                  >
                    Profit Milikmu
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(7, 19, 54, 0.72)",
                    border: "1px solid rgba(147, 197, 253, 0.30)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#60A5FA" }}>
                    0%
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#DBEAFE",
                      marginTop: 4,
                    }}
                  >
                    Tanpa Emosi
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Metallic Shimmer Pills */}
            <VoSyncedReveal
              triggerMs={45820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <ScalvexShimmerPill
                label="BEKERJA 24 JAM NON-STOP"
                enterProgress={pill1Prog}
                width={860}
                height={108}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={46820}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <ScalvexShimmerPill
                label="RP 0 MEMBER & BAGI HASIL"
                enterProgress={pill2Prog}
                width={860}
                height={108}
              />
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (49600ms - 53700ms): FRAMED COBALT TELEMETRY CTA (Dark)
// ============================================================================
export const Scene8TelemetryCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 49600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });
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
            { ms: 2400, zoom: 1.0, y: 0, curve: "appleFluid" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                width: "100%",
                padding: 18,
                borderRadius: 38,
                border: "1.5px solid rgba(96, 165, 250, 0.42)",
                background: "rgba(11, 40, 120, 0.22)",
                boxShadow: `0 36px 80px rgba(0, 0, 0, 0.80), 0 0 ${Math.round(48 * glowPulse)}px rgba(30, 107, 255, 0.26)`,
                opacity: cardSpring,
                transform: `scale(${0.90 + 0.10 * cardSpring})`,
              }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "42px 36px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 20,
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
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    EA 925 SYSTEM
                  </span>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      padding: "8px 20px",
                      borderRadius: 99,
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    XAU/USD AI
                  </span>
                </div>

                <VoSyncedReveal
                  triggerMs={50060}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      fontSize: 74,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      letterSpacing: "-0.02em",
                      lineHeight: 1.05,
                    }}
                  >
                    EA SCALVEX
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={50980}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      fontSize: 26,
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
                    marginTop: 6,
                  }}
                >
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.75)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>
                      3 DETIK
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD" }}>
                      Kunci SL &amp; TP
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.75)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>
                      24/7 AI
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD" }}>
                      Adaptif 2 Arah
                    </div>
                  </div>
                  <div
                    style={{
                      background: "rgba(7, 19, 54, 0.75)",
                      border: "1px solid rgba(147, 197, 253, 0.32)",
                      borderRadius: 16,
                      padding: 16,
                    }}
                  >
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#60A5FA" }}>
                      RP 0
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#93C5FD" }}>
                      Member &amp; Bagi Hasil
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
                  triggerMs={52380}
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
