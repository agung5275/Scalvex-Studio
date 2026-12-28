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
  ScalvexTiltedCard,
} from "./ScalvexPrimitives";

const STAGE_WRAP: React.CSSProperties = {
  position: "absolute",
  top: 460,
  left: 72,
  width: 936,
  height: 1220,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 16,
};

const FULL_CANVAS: React.CSSProperties = {
  width: 1080,
  height: 1920,
  position: "relative",
};

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(16, 46, 126, 0.76) 0%, rgba(7, 19, 54, 0.90) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.34)",
  borderTop: "2px solid rgba(219, 234, 254, 0.56)",
  borderRadius: 30,
  boxShadow:
    "0 26px 60px rgba(2, 6, 23, 0.65), inset 0 1px 0 rgba(255,255,255,0.22)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(64, 12, 18, 0.84) 0%, rgba(18, 6, 9, 0.94) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.44)",
  borderTop: "2px solid rgba(254, 202, 202, 0.36)",
  borderRadius: 30,
  boxShadow:
    "0 26px 60px rgba(0, 0, 0, 0.70), inset 0 1px 0 rgba(255,255,255,0.14)",
};

// 18 tight varied OHLC candles (consolidation, long-wick rejections, spike up, whipsaw crash)
const SCENE2_CANDLES: OhlcCandle[] = [
  { open: 3599, high: 3601, low: 3597.5, close: 3600.2 },
  { open: 3600.2, high: 3602.4, low: 3599.2, close: 3601.8 },
  { open: 3601.8, high: 3602.2, low: 3599.4, close: 3600.9 },
  { open: 3600.9, high: 3601.4, low: 3597.2, close: 3598.4 },
  { open: 3598.4, high: 3601.5, low: 3597.0, close: 3599.8 },
  { open: 3599.8, high: 3604.2, low: 3599.0, close: 3603.4 },
  { open: 3603.4, high: 3604.8, low: 3601.0, close: 3602.1 },
  { open: 3602.1, high: 3606.5, low: 3601.2, close: 3605.3 },
  { open: 3605.3, high: 3606.0, low: 3603.0, close: 3604.5 },
  { open: 3604.5, high: 3611.6, low: 3604.0, close: 3610.8, isSpike: true },
  { open: 3610.8, high: 3613.2, low: 3608.5, close: 3611.4 },
  { open: 3611.4, high: 3612.0, low: 3604.5, close: 3605.8 },
  { open: 3605.8, high: 3606.4, low: 3599.0, close: 3600.2 },
  { open: 3600.2, high: 3602.2, low: 3598.5, close: 3601.4 },
  { open: 3601.4, high: 3601.8, low: 3588.2, close: 3589.6, isSpike: true },
  { open: 3589.6, high: 3592.2, low: 3587.8, close: 3589.0 },
  { open: 3589.0, high: 3591.4, low: 3588.0, close: 3590.4 },
  { open: 3590.4, high: 3591.8, low: 3588.4, close: 3589.5 },
];

// 16 tight varied OHLC candles for AI controlled execution
const SCENE4_CANDLES: OhlcCandle[] = [
  { open: 3597, high: 3599.5, low: 3595.5, close: 3598.8 },
  { open: 3598.8, high: 3601.8, low: 3598.0, close: 3601.0 },
  { open: 3601.0, high: 3601.5, low: 3598.8, close: 3599.8 },
  { open: 3599.8, high: 3600.4, low: 3597.4, close: 3598.5 },
  { open: 3598.5, high: 3603.4, low: 3598.0, close: 3602.6 },
  { open: 3602.6, high: 3605.0, low: 3601.8, close: 3604.2 },
  { open: 3604.2, high: 3604.6, low: 3602.0, close: 3603.0 },
  { open: 3603.0, high: 3608.2, low: 3602.4, close: 3607.4 },
  { open: 3607.4, high: 3609.4, low: 3606.2, close: 3608.5 },
  { open: 3608.5, high: 3608.9, low: 3605.2, close: 3606.4 },
  { open: 3606.4, high: 3608.0, low: 3605.4, close: 3607.5 },
  { open: 3607.5, high: 3612.4, low: 3607.0, close: 3611.6 },
  { open: 3611.6, high: 3614.0, low: 3610.8, close: 3613.0 },
  { open: 3613.0, high: 3613.4, low: 3610.2, close: 3611.8 },
  { open: 3611.8, high: 3616.8, low: 3611.2, close: 3616.0 },
  { open: 3616.0, high: 3618.4, low: 3615.2, close: 3617.8 },
];

export const Scene1Shock4s: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Frame 0 immediate energetic entrance with spring overshoot
  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.72 },
  });

  // Coupled timeline driver from 0 -> 1 across 0s..4.0s
  const clockP = interpolate(frame, [0, Math.round(fps * 3.6)], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const timerValue = (clockP * 4.0).toFixed(1);
  const spreadPips = Math.round(18 + clockP * 47);
  const radarAngle = (frame / fps) * 68;
  const bidWidth = 48 - clockP * 8;
  const askWidth = 44 - clockP * 6;
  const gapWidth = 8 + clockP * 14;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.05 },
        { frame: Math.round(durationInFrames * 0.45), zoom: 1.01 },
        { frame: durationInFrames, zoom: 1.07 },
      ]}
      drift={2.5}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        immediateStart
        floatAmplitude={4}
        curve="expoOut"
      >
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
          <div
            style={{
              ...GLASS_DARK,
              padding: 40,
              display: "flex",
              flexDirection: "column",
              gap: 24,
              transform: `scale(${0.92 + cardSpring * 0.08})`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(30,107,255,0.22)",
                  border: "1px solid rgba(96,165,250,0.45)",
                  color: "#93C5FD",
                  padding: "10px 22px",
                  borderRadius: 999,
                  fontSize: 21,
                  fontWeight: 700,
                }}
              >
                XAUUSD • LIVE RACE
              </div>
              <div
                style={{
                  background: "rgba(239,68,68,0.22)",
                  border: "1px solid rgba(239,68,68,0.55)",
                  color: "#FCA5A5",
                  padding: "10px 22px",
                  borderRadius: 999,
                  fontSize: 21,
                  fontWeight: 700,
                }}
              >
                +100 PIPS SPIKE
              </div>
            </div>

            <div
              style={{
                position: "relative",
                height: 400,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(3,10,28,0.58)",
                borderRadius: 26,
                border: "1px solid rgba(96,165,250,0.22)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: 330,
                  height: 330,
                  borderRadius: "50%",
                  border: "2px dashed rgba(96,165,250,0.42)",
                  transform: `rotate(${radarAngle}deg)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  width: 250,
                  height: 250,
                  borderRadius: "50%",
                  border: "2px solid rgba(30,107,255,0.62)",
                  transform: `rotate(${-radarAngle * 0.65}deg) scale(${0.96 + Math.sin(frame / 6) * 0.04})`,
                }}
              />
              <div
                style={{
                  fontSize: 22,
                  color: "#93C5FD",
                  fontWeight: 700,
                  letterSpacing: 3,
                  zIndex: 2,
                }}
              >
                SHOCK TIMER
              </div>
              <div
                style={{
                  fontSize: 132,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.04,
                  letterSpacing: -3,
                  fontVariantNumeric: "tabular-nums",
                  zIndex: 2,
                }}
              >
                0{timerValue}s
              </div>
              <div
                style={{
                  fontSize: 24,
                  color: "#60A5FA",
                  fontWeight: 700,
                  zIndex: 2,
                }}
              >
                CUKUP HAPUS PROFIT SEMINGGU
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#DBEAFE",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <span>BID $3,601.40</span>
                <span style={{ color: "#F87171" }}>
                  SPREAD +{spreadPips} PIPS
                </span>
                <span>ASK $3,603.10</span>
              </div>
              <div
                style={{
                  height: 24,
                  background: "rgba(15,23,42,0.85)",
                  borderRadius: 999,
                  padding: 4,
                  display: "flex",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: `${bidWidth}%`,
                    background: "linear-gradient(90deg,#1E6BFF,#60A5FA)",
                    borderRadius: 999,
                  }}
                />
                <div
                  style={{
                    width: `${gapWidth}%`,
                    border: "1.5px dashed #F87171",
                    borderRadius: 999,
                  }}
                />
                <div
                  style={{
                    width: `${askWidth}%`,
                    background: "linear-gradient(90deg,#EF4444,#FCA5A5)",
                    borderRadius: 999,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene2Spike100Pips: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 4600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strictly start from 0 AFTER transition-in completes
  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);
  const activeDur = Math.max(30, durationInFrames - animStart - 8);

  const cardEnter = spring({
    frame: activeFrame,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.78 },
  });

  // Coupled timeline driver for candles + P/L + camera recoil
  const chartP = interpolate(activeFrame, [0, activeDur], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Candle #14 (threshold ~0.78) sweeps Stop Loss
  const impactP = interpolate(chartP, [0.74, 0.88], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const recoilShakeX =
    impactP > 0 && impactP < 1
      ? Math.sin(activeFrame * 2.4) * (1 - impactP) * 14
      : 0;
  const recoilShakeY =
    impactP > 0 && impactP < 1
      ? Math.cos(activeFrame * 2.9) * (1 - impactP) * 10
      : 0;

  const pnlPips = Math.round(
    interpolate(chartP, [0, 0.55, 0.76, 1], [0, 62, -140, -140], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: Math.round(durationInFrames * 0.65), zoom: 1.06 },
        { frame: durationInFrames, zoom: 1.03 },
      ]}
      drift={2.2}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        enterDirection="zoom"
        curve="backSoft"
      >
        <div style={FULL_CANVAS}>
          <div
            style={{
              ...STAGE_WRAP,
              transform: `translate(${recoilShakeX}px, ${recoilShakeY}px)`,
            }}
          >
          <div
            style={{
              ...GLASS_DANGER,
              padding: 36,
              display: "flex",
              flexDirection: "column",
              gap: 20,
              transform: `scale(${0.9 + cardEnter * 0.1})`,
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
                    fontSize: 20,
                    color: "#FCA5A5",
                    fontWeight: 700,
                    letterSpacing: 1.4,
                  }}
                >
                  VOLATILITY IMPULSE
                </div>
                <div style={{ fontSize: 48, color: "#FFFFFF", fontWeight: 900 }}>
                  +100 PIPS{" "}
                  <span style={{ fontSize: 26, color: "#F87171" }}>
                    / 4 DETIK
                  </span>
                </div>
              </div>
              <div
                style={{
                  background: "#EF4444",
                  color: "#FFF",
                  padding: "10px 22px",
                  borderRadius: 14,
                  fontSize: 22,
                  fontWeight: 800,
                  transform: `scale(${1 + impactP * 0.08})`,
                }}
              >
                WHIPSAW
              </div>
            </div>

            <div
              style={{
                width: "100%",
                height: 460,
                background: "rgba(12,4,8,0.68)",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 22,
                padding: "18px 20px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <ScalvexCandlestickChart
                candles={SCENE2_CANDLES}
                width={820}
                height={420}
                progress={chartP}
                stopLossPrice={3591.5}
                showImpactDotOnLast={impactP > 0.25}
              />
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  bottom: 62,
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  opacity: 0.4 + impactP * 0.6,
                }}
              >
                STOP LOSS TERSAPU $3,591
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                background: "rgba(0,0,0,0.42)",
                borderRadius: 20,
                padding: "20px 28px",
                border: "1px solid rgba(239,68,68,0.28)",
              }}
            >
              <div>
                <div
                  style={{ fontSize: 18, color: "#94A3B8", fontWeight: 700 }}
                >
                  DURASI SPIKE
                </div>
                <div
                  style={{
                    fontSize: 32,
                    color: "#FFF",
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {(chartP * 4.0).toFixed(1)} DETIK
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{ fontSize: 18, color: "#94A3B8", fontWeight: 700 }}
                >
                  DAMPAK AKUN
                </div>
                <div
                  style={{
                    fontSize: 32,
                    color: pnlPips >= 0 ? "#60A5FA" : "#EF4444",
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {pnlPips >= 0 ? `+${pnlPips}` : pnlPips} PIPS
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene3ManualRace3s: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 10267 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);

  // Coupled progress bars starting strictly from 0 as each step enters
  const p1 = interpolate(activeFrame, [0, 32], [0, 0.35], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2 = interpolate(activeFrame, [38, 78], [0, 0.68], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p3 = interpolate(activeFrame, [92, 136], [0, 1.0], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rows = [
    {
      num: "01",
      title: "Baru Sadar Candle Meledak",
      tag: "+250ms LAG",
      desc: "Reaksi mata manusia tertinggal dari lonjakan harga",
      barColor: "#60A5FA",
      tagColor: "#60A5FA",
      boxBg: "rgba(30,107,255,0.22)",
      boxBorder: "#60A5FA",
      prog: p1,
      triggerMs: 10300,
      danger: false,
    },
    {
      num: "02",
      title: "Baru Klik, Spread Melebar",
      tag: "SLIP +65 PIPS",
      desc: "Order masuk di pucuk sebelum sempat pasang proteksi",
      barColor: "#F59E0B",
      tagColor: "#FBBF24",
      boxBg: "rgba(245,158,11,0.18)",
      boxBorder: "#FBBF24",
      prog: p2,
      triggerMs: 11400,
      danger: false,
    },
    {
      num: "03",
      title: "Harga Berbalik, Akun Nyangkut",
      tag: "NO STOP LOSS",
      desc: "Posisi terbuka tanpa Stop Loss • Floating -140 Pips",
      barColor: "#EF4444",
      tagColor: "#EF4444",
      boxBg: "rgba(239,68,68,0.28)",
      boxBorder: "#EF4444",
      prog: p3,
      triggerMs: 13600,
      danger: true,
    },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.02, y: 14 },
        { frame: Math.round(durationInFrames * 0.55), zoom: 1.05, y: -8 },
        { frame: durationInFrames, zoom: 1.02, y: -18 },
      ]}
      drift={2.0}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        enterDirection="left"
        curve="expoOut"
      >
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
          {rows.map((r, idx) => (
            <VoSyncedReveal
              key={r.num}
              triggerMs={r.triggerMs}
              sceneStartMs={sceneStartMs}
              direction={idx % 2 === 0 ? "left" : "right"}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...(r.danger ? GLASS_DANGER : GLASS_DARK),
                  padding: "32px 36px",
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                }}
              >
                <div
                  style={{
                    width: 106,
                    height: 106,
                    borderRadius: 22,
                    background: r.boxBg,
                    border: `1.5px solid ${r.boxBorder}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{ fontSize: 17, color: "#DBEAFE", fontWeight: 700 }}
                  >
                    DETIK
                  </div>
                  <div
                    style={{
                      fontSize: 44,
                      color: "#FFF",
                      fontWeight: 900,
                      lineHeight: 1,
                    }}
                  >
                    {r.num}
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{ fontSize: 29, color: "#FFF", fontWeight: 800 }}
                    >
                      {r.title}
                    </div>
                    <span
                      style={{
                        fontSize: 19,
                        color: r.tagColor,
                        fontWeight: 800,
                      }}
                    >
                      {r.tag}
                    </span>
                  </div>
                  <div
                    style={{ fontSize: 20, color: "#CBD5E1", marginTop: 4 }}
                  >
                    {r.desc}
                  </div>
                  <div
                    style={{
                      height: 12,
                      background: "rgba(255,255,255,0.1)",
                      borderRadius: 999,
                      marginTop: 14,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${r.prog * 100}%`,
                        height: "100%",
                        background: r.barColor,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              </div>
            </VoSyncedReveal>
          ))}
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene4AiExecution3s: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);
  const activeDur = Math.max(40, durationInFrames - animStart - 10);

  // Coupled AI pipeline & OHLC rise from 0
  const aiProgress = interpolate(activeFrame, [0, activeDur], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const step1Done = aiProgress >= 0.2;
  const step2Done = aiProgress >= 0.48;
  const step3Done = aiProgress >= 0.72;

  const lockSpring = spring({
    frame: step3Done ? Math.max(0, activeFrame - Math.round(activeDur * 0.5)) : 0,
    fps,
    config: { damping: 11, stiffness: 220, mass: 0.7 },
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateY: -2 },
        { frame: Math.round(durationInFrames * 0.5), zoom: 1.05, rotateY: 0 },
        { frame: durationInFrames, zoom: 1.03, rotateY: 1.5 },
      ]}
      drift={1.8}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        enterDirection="right"
        curve="expoOut"
      >
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
          <ScalvexTiltedCard rotateY={-4} width={936} style={{ padding: 36 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{ fontSize: 25, fontWeight: 800, color: "#0B1A42" }}
                >
                  EA SCALVEX • {(aiProgress * 3.0).toFixed(1)}s EXECUTION
                </div>
                <div
                  style={{
                    background: step3Done ? "#1E6BFF" : "#93C5FD",
                    color: "#FFF",
                    padding: "10px 22px",
                    borderRadius: 999,
                    fontSize: 21,
                    fontWeight: 800,
                    transform: `scale(${0.92 + lockSpring * 0.08})`,
                  }}
                >
                  {step3Done ? "SL & TP LOCKED" : "ANALYSING..."}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 14,
                }}
              >
                {[
                  { t: "0.8s", l: "Baca Sentimen", active: step1Done },
                  { t: "1.9s", l: "Entry BUY/SELL", active: step2Done },
                  { t: "3.0s", l: "Lock SL & TP", active: step3Done },
                ].map((s) => (
                  <div
                    key={s.t}
                    style={{
                      background: s.active ? "#1E6BFF" : "#EFF6FF",
                      border: s.active
                        ? "1px solid #1E6BFF"
                        : "1px solid #BFDBFE",
                      borderRadius: 18,
                      padding: 16,
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 20,
                        color: s.active ? "#DBEAFE" : "#1E6BFF",
                        fontWeight: 800,
                      }}
                    >
                      {s.t}
                    </div>
                    <div
                      style={{
                        fontSize: 21,
                        color: s.active ? "#FFFFFF" : "#0B1A42",
                        fontWeight: 700,
                      }}
                    >
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  height: 370,
                  background: "#071436",
                  borderRadius: 22,
                  padding: "16px 20px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <ScalvexCandlestickChart
                  candles={SCENE4_CANDLES}
                  width={820}
                  height={338}
                  progress={aiProgress}
                  stopLossPrice={3595}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    top: 18,
                    fontSize: 19,
                    fontWeight: 700,
                    color: "#93C5FD",
                    opacity: step3Done ? 1 : 0.35,
                  }}
                >
                  TAKE PROFIT TERKUNCI • $3,618
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    bottom: 16,
                    fontSize: 19,
                    fontWeight: 700,
                    color: "#FCA5A5",
                    opacity: step3Done ? 1 : 0.35,
                  }}
                >
                  STOP LOSS ANTI-MC • $3,594
                </div>
              </div>
            </div>
          </ScalvexTiltedCard>
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene5NoMember247: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.8 },
  });

  const pills = [
    {
      left: "01 • KERJA OTOMATIS 24/7",
      right: "NON-STOP",
      triggerMs: 28380,
    },
    {
      left: "02 • TANPA BIAYA MEMBER",
      right: "RP 0 / BLN",
      triggerMs: 30560,
    },
    {
      left: "03 • TANPA BAGI HASIL",
      right: "100% MILIKMU",
      triggerMs: 31720,
    },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: Math.round(durationInFrames * 0.5), zoom: 1.04 },
        { frame: durationInFrames, zoom: 1.01 },
      ]}
      drift={2.0}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        enterDirection="up"
        curve="expoOut"
      >
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 340,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              marginBottom: -14,
              transform: `scale(${0.9 + orbSpring * 0.1})`,
            }}
          >
            <ScalvexOrb
              size={220}
              blurred
              style={{
                position: "absolute",
                left: 70,
                bottom: 12,
                opacity: 0.52,
              }}
            />
            <ScalvexOrb
              size={220}
              blurred
              style={{
                position: "absolute",
                right: 70,
                bottom: 12,
                opacity: 0.52,
              }}
            />
            <ScalvexOrb size={310} withTie expression="calm" />
          </div>

          {pills.map((p, idx) => (
            <VoSyncedReveal
              key={p.left}
              triggerMs={p.triggerMs}
              sceneStartMs={sceneStartMs}
              direction={idx % 2 === 0 ? "left" : "right"}
              style={{ width: "100%" }}
            >
              <ScalvexShimmerPill
                label={`${p.left}   •   ${p.right}`}
                width={936}
                height={106}
                enterProgress={1}
              />
            </VoSyncedReveal>
          ))}
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene6CtaMandatory17: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 32800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.75 },
  });

  const ringAngle = (frame / fps) * 32;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.04 },
        { frame: durationInFrames, zoom: 1.0 },
      ]}
      drift={1.5}
    >
      <SceneMotionWrapper
        durationInFrames={durationInFrames}
        enterDirection="zoom"
        curve="backSoft"
      >
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 440,
              height: 360,
              transform: `scale(${0.88 + orbPop * 0.12})`,
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 400,
                height: 400,
                borderRadius: "50%",
                border: "2px solid rgba(255,255,255,0.85)",
              }}
            />
            <div
              style={{
                position: "absolute",
                width: 325,
                height: 325,
                borderRadius: "50%",
                border: "2px dashed rgba(30,107,255,0.45)",
                transform: `rotate(${ringAngle}deg)`,
              }}
            />
            <ScalvexOrb size={280} expression="confident" />
          </div>

          <VoSyncedReveal
            triggerMs={33140}
            sceneStartMs={sceneStartMs}
            direction="up"
            style={{ width: "100%" }}
          >
            <div
              style={{
                width: "100%",
                background: "linear-gradient(145deg,#0E3494,#051034)",
                borderRadius: 30,
                padding: 36,
                textAlign: "center",
                border: "1.5px solid rgba(191,219,254,0.42)",
                boxShadow: "0 26px 54px rgba(11,40,120,0.35)",
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  color: "#93C5FD",
                  fontWeight: 700,
                  letterSpacing: 2,
                }}
              >
                XAUUSD SPECIALIST
              </div>
              <div
                style={{
                  fontSize: 64,
                  color: "#FFFFFF",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  margin: "8px 0",
                }}
              >
                EA SCALVEX
              </div>
              <div
                style={{ fontSize: 26, color: "#DBEAFE", fontWeight: 600 }}
              >
                www.ea925.com
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={34280}
            sceneStartMs={sceneStartMs}
            direction="up"
            style={{ width: "100%" }}
          >
            <ScalvexShimmerPill
              label="ROBOT TRADING CANGGIH ANTI-MC"
              width={936}
              height={104}
              enterProgress={1}
            />
          </VoSyncedReveal>
        </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};
