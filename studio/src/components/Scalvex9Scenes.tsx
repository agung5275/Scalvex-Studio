import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "./CameraRig";
import {
  OhlcCandle,
  ScalvexCandlestickChart,
  ScalvexDeskRig,
  ScalvexOrb,
  ScalvexTiltedCard,
} from "./ScalvexPrimitives";
import { STYLE_THEME } from "../theme";

const S1_CANDLES: OhlcCandle[] = [
  { open: 2635.2, high: 2637.4, low: 2634.1, close: 2636.8 },
  { open: 2636.8, high: 2638.9, low: 2636.0, close: 2638.2 },
  { open: 2638.2, high: 2640.5, low: 2637.5, close: 2639.9 },
  { open: 2639.9, high: 2640.4, low: 2637.2, close: 2638.1 },
  { open: 2638.1, high: 2638.8, low: 2635.8, close: 2636.9 },
  { open: 2636.9, high: 2640.2, low: 2636.4, close: 2639.6 },
  { open: 2639.6, high: 2642.1, low: 2639.0, close: 2641.5 },
  { open: 2641.5, high: 2642.0, low: 2639.4, close: 2640.3 },
  { open: 2640.3, high: 2643.2, low: 2639.8, close: 2642.5 },
  { open: 2642.5, high: 2643.8, low: 2641.2, close: 2643.1 },
];

const S3_CANDLES: OhlcCandle[] = [
  { open: 2640.4, high: 2641.6, low: 2639.8, close: 2641.1 },
  { open: 2641.1, high: 2642.4, low: 2640.7, close: 2642.0 },
  { open: 2642.0, high: 2643.4, low: 2641.6, close: 2643.0 },
  { open: 2643.0, high: 2643.8, low: 2642.1, close: 2642.5 },
  { open: 2642.5, high: 2642.9, low: 2641.0, close: 2641.4 },
  { open: 2641.4, high: 2641.8, low: 2639.9, close: 2640.3 },
  { open: 2640.3, high: 2640.9, low: 2639.5, close: 2639.8 },
  { open: 2639.8, high: 2641.5, low: 2639.6, close: 2641.2 },
  { open: 2641.2, high: 2642.8, low: 2640.9, close: 2642.4 },
  { open: 2642.4, high: 2643.6, low: 2642.0, close: 2643.3 },
  { open: 2643.3, high: 2643.5, low: 2641.6, close: 2641.9 },
  { open: 2641.9, high: 2642.2, low: 2640.6, close: 2641.0 },
  { open: 2641.0, high: 2642.5, low: 2640.8, close: 2642.1 },
  { open: 2642.1, high: 2643.1, low: 2641.7, close: 2642.8 },
];

const S5_PRE_CANDLES: OhlcCandle[] = [
  { open: 2627.0, high: 2628.8, low: 2626.4, close: 2628.2 },
  { open: 2628.2, high: 2629.9, low: 2627.8, close: 2629.4 },
  { open: 2629.4, high: 2631.1, low: 2629.0, close: 2630.6 },
  { open: 2630.6, high: 2630.9, low: 2628.8, close: 2629.3 },
  { open: 2629.3, high: 2629.7, low: 2627.6, close: 2628.1 },
  { open: 2628.1, high: 2630.2, low: 2627.9, close: 2629.7 },
  { open: 2629.7, high: 2631.8, low: 2629.4, close: 2631.3 },
  { open: 2631.3, high: 2631.6, low: 2629.9, close: 2630.4 },
  { open: 2630.4, high: 2632.3, low: 2630.1, close: 2631.8 },
  { open: 2631.8, high: 2632.0, low: 2630.5, close: 2630.9 },
];

const S5_SPIKE_CANDLE: OhlcCandle = {
  open: 2630.9,
  high: 2631.4,
  low: 2622.2,
  close: 2626.2,
  isSpike: true,
};

const S6_MINI_CANDLES: OhlcCandle[] = [
  { open: 2634.0, high: 2635.8, low: 2633.5, close: 2635.2 },
  { open: 2635.2, high: 2637.1, low: 2634.9, close: 2636.6 },
  { open: 2636.6, high: 2637.0, low: 2635.4, close: 2635.9 },
  { open: 2635.9, high: 2638.5, low: 2635.7, close: 2638.0 },
  { open: 2638.0, high: 2640.2, low: 2637.6, close: 2639.7 },
  { open: 2639.7, high: 2641.8, low: 2639.2, close: 2641.4 },
];

// Silky editorial spring (unhurried, weighted, zero snap-jerk)
const SILKY_SPRING = { damping: 28, stiffness: 105, mass: 1.05 };

const glassCardStyle: React.CSSProperties = {
  borderRadius: 28,
  background:
    "linear-gradient(155deg, rgba(255,255,255,0.88) 0%, rgba(226,238,255,0.78) 55%, rgba(164,198,255,0.68) 100%)",
  border: "2px solid rgba(255, 255, 255, 0.92)",
  boxShadow:
    "0 28px 64px rgba(15, 58, 194, 0.20), inset 0 2px 0 rgba(255, 255, 255, 0.96)",
  backdropFilter: STYLE_THEME.glass.backdropFilter,
  WebkitBackdropFilter: STYLE_THEME.glass.backdropFilter,
};

/**
 * Helper for silky element-level entrance + smooth exit (background never slides like a PPT).
 */
function useElementLifecycle(
  durationInFrames: number,
  enterDelay = 0,
  enterFrames = 26,
  exitFrames = 16
) {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [enterDelay, enterDelay + enterFrames], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitStart = Math.max(enterDelay + enterFrames, durationInFrames - exitFrames);
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.appleFluid),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { enter, exit, opacity: enter * exit };
}

/**
 * Scene 1 (0 - 213f): The Stakes — Foreground UI & Orb only (Canvas stays persistent!)
 */
export const Scene1TheStakes: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardLife = useElementLifecycle(durationInFrames, 0, 26, 16);
  const deskLife = useElementLifecycle(durationInFrames, 4, 28, 16);

  // Slow, deliberate chart draw across 0.4s - 4.5s
  const chartProgress = interpolate(frame, [12, 135], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const equityVal = interpolate(frame, [10, 125], [2612.4, 2642.5], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardFloatY = Math.sin(frame / 28) * 5;
  const shakeActive = frame >= 165 && frame <= 194;
  const shakeDecay = shakeActive
    ? interpolate(frame, [165, 194], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const shakeX = Math.sin(frame * 2.2) * 5 * shakeDecay;

  const orbEnter = spring({ frame, fps, config: SILKY_SPRING });
  const deskSlideY =
    (1 - deskLife.enter) * 54 + (1 - deskLife.exit) * 36;
  const cardSlideX =
    (1 - cardLife.enter) * -56 + (1 - cardLife.exit) * -42;

  return (
    <CameraRig
      autoMotionBlur={0.22}
      keyframes={[
        { frame: 0, zoom: 1.0, y: 0 },
        { frame: 110, zoom: 1.04, x: -8, y: -4, curve: "appleFluid" },
        { frame: durationInFrames, zoom: 1.06, x: 0, y: -8, curve: "quintOut" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${shakeX}px)`,
        }}
      >
        {/* Left 3D Position Card */}
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 520 + cardFloatY,
            zIndex: 14,
            transform: `translateX(${cardSlideX}px) scale(${0.94 + cardLife.enter * 0.06 - (1 - cardLife.exit) * 0.04})`,
            opacity: cardLife.opacity,
          }}
        >
          <ScalvexTiltedCard
            width={540}
            rotateY={11 + Math.sin(frame / 34) * 1.2}
            rotateX={3}
            style={{ ...glassCardStyle, padding: "26px 28px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 20,
                fontWeight: 700,
                color: "#1E6BFF",
                letterSpacing: 0.6,
              }}
            >
              <span>XAUUSD • DESEMBER</span>
              <span>0.50 LOT</span>
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: "#0B1A42",
                margin: "6px 0 14px",
                letterSpacing: -1,
              }}
            >
              ${equityVal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
            </div>
            <ScalvexCandlestickChart
              candles={S1_CANDLES}
              width={476}
              height={155}
              progress={chartProgress}
            />
            <div
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: "1.5px solid rgba(11, 26, 66, 0.10)",
                display: "flex",
                justifyContent: "space-between",
                fontSize: 19,
                fontWeight: 700,
                color: "#334155",
              }}
            >
              <span>VOLATILITAS</span>
              <span style={{ color: shakeActive ? "#DC2626" : "#1E6BFF" }}>
                {shakeActive ? "WASPADA" : "RENDAH"}
              </span>
            </div>
          </ScalvexTiltedCard>
        </div>

        {/* Right: ScalvexOrb behind 2-Tone Desk Rig */}
        <div
          style={{
            position: "absolute",
            right: 215,
            top: 725,
            zIndex: 9,
            transform: `translateY(${(1 - orbEnter) * 40 + (1 - deskLife.exit) * 30}px)`,
            opacity: deskLife.opacity,
          }}
        >
          <ScalvexOrb
            size={220}
            expression={shakeActive ? "alert" : "calm"}
          />
        </div>

        <div
          style={{
            position: "absolute",
            right: 54,
            top: 930,
            zIndex: 12,
            transform: `translateY(${deskSlideY}px)`,
            opacity: deskLife.opacity,
          }}
        >
          <ScalvexDeskRig
            width={430}
            screenContent={
              <div
                style={{
                  width: "76%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    height: 11,
                    width: `${Math.round(interpolate(frame, [12, 65], [18, 68], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}%`,
                    borderRadius: 99,
                    background: "#1E6BFF",
                  }}
                />
                <div
                  style={{
                    height: 9,
                    width: "92%",
                    borderRadius: 99,
                    background: "rgba(30, 107, 255, 0.35)",
                  }}
                />
                <div
                  style={{
                    height: 9,
                    width: "78%",
                    borderRadius: 99,
                    background: "rgba(30, 107, 255, 0.22)",
                  }}
                />
              </div>
            }
          />
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 2 (197f - 291f): Big Question — Silky Staggered Calendar
 */
export const Scene2BigQuestion: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topCard = useElementLifecycle(durationInFrames, 0, 24, 15);
  const botCard = useElementLifecycle(durationInFrames, 12, 24, 15);

  const volDrop = Math.round(
    interpolate(frame, [18, 68], [0, 68], {
      easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <CameraRig
      autoMotionBlur={0.20}
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8 },
        { frame: 45, zoom: 1.02, y: 0, curve: "expoOut" },
        { frame: durationInFrames, zoom: 1.04, y: -6, curve: "appleFluid" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 440,
          bottom: 390,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            ...glassCardStyle,
            padding: "34px 36px",
            transform: `translateY(${(1 - topCard.enter) * 34 - (1 - topCard.exit) * 28}px) scale(${0.95 + topCard.enter * 0.05})`,
            opacity: topCard.opacity,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 22,
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: "#0B1A42" }}>
              KALENDER MAKRO • DES
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#1E6BFF",
                background: "rgba(30, 107, 255, 0.12)",
                padding: "7px 16px",
                borderRadius: 99,
              }}
            >
              NO MAJOR NEWS
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 12,
              textAlign: "center",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {[21, 22, 23, 24, 25].map((day, idx) => {
              const active = day === 23;
              const tileP = spring({
                frame: Math.max(0, frame - (4 + idx * 6)),
                fps,
                config: SILKY_SPRING,
              });
              return (
                <div
                  key={day}
                  style={{
                    padding: "18px 6px",
                    borderRadius: 16,
                    background: active
                      ? "linear-gradient(150deg, #1E6BFF, #0F3AC2)"
                      : "rgba(255, 255, 255, 0.78)",
                    color: active ? "#FFFFFF" : "#64748B",
                    boxShadow: active
                      ? "0 14px 28px rgba(30, 107, 255, 0.35)"
                      : undefined,
                    transform: `scale(${0.92 + tileP * 0.08}) translateY(${(1 - tileP) * 16}px)`,
                    opacity: tileP,
                  }}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 24,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {[
              ["FOMC Rate", "Tidak Ada"],
              ["US CPI / NFP", "Libur Akhir Tahun"],
            ].map(([k, v], idx) => {
              const rowP = spring({
                frame: Math.max(0, frame - (20 + idx * 8)),
                fps,
                config: SILKY_SPRING,
              });
              return (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    background: "rgba(255, 255, 255, 0.72)",
                    padding: "16px 22px",
                    borderRadius: 16,
                    fontSize: 22,
                    fontWeight: 600,
                    color: "#0B1A42",
                    transform: `translateY(${(1 - rowP) * 16}px)`,
                    opacity: rowP,
                  }}
                >
                  <span>{k}</span>
                  <span style={{ color: "#64748B" }}>{v}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            ...glassCardStyle,
            padding: "26px 34px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `translateY(${(1 - botCard.enter) * 30 - (1 - botCard.exit) * 24}px)`,
            opacity: botCard.opacity,
          }}
        >
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#64748B" }}>
              VOLUME PASAR
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: "#0B1A42",
                marginTop: 2,
              }}
            >
              -{volDrop}%
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#64748B" }}>
              STATUS LAYAR
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#1E6BFF",
                marginTop: 4,
              }}
            >
              SEPI MENIPU
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 3 (275f - 423f): Head Fake A — Calm OHLC & Sub-cards
 */
export const Scene3HeadFakeCalm: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const mainLife = useElementLifecycle(durationInFrames, 0, 26, 16);
  const sub1Life = useElementLifecycle(durationInFrames, 14, 24, 16);
  const sub2Life = useElementLifecycle(durationInFrames, 22, 24, 16);

  const chartProgress = interpolate(frame, [10, 120], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floatY = Math.sin(frame / 28) * 4;

  return (
    <CameraRig
      autoMotionBlur={0.20}
      keyframes={[
        { frame: 0, zoom: 1.0, rotateY: 2 },
        { frame: 75, zoom: 1.035, rotateY: -1, curve: "appleFluid" },
        { frame: durationInFrames, zoom: 1.05, rotateY: 0, curve: "expoOut" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 440 + floatY,
          bottom: 390,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <div
          style={{
            ...glassCardStyle,
            padding: "32px 34px",
            transform: `translateY(${(1 - mainLife.enter) * 32 - (1 - mainLife.exit) * 28}px) scale(${0.95 + mainLife.enter * 0.05})`,
            opacity: mainLife.opacity,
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
              <div style={{ fontSize: 21, fontWeight: 700, color: "#1E6BFF" }}>
                XAUUSD • H1 STRUCTURE
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  color: "#0B1A42",
                  letterSpacing: -1,
                }}
              >
                CALM 0.24%
              </div>
            </div>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#0B1A42",
                background: "rgba(255, 255, 255, 0.88)",
                padding: "9px 18px",
                borderRadius: 99,
              }}
            >
              SIDEWAYS
            </span>
          </div>

          <div
            style={{
              position: "relative",
              borderRadius: 18,
              padding: "12px 10px",
              background: "rgba(255, 255, 255, 0.42)",
            }}
          >
            <ScalvexCandlestickChart
              candles={S3_CANDLES}
              width={840}
              height={280}
              progress={chartProgress}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                height: 44,
                padding: "0 18px",
                marginTop: 8,
              }}
            >
              {[28, 36, 30, 22, 32, 38, 24, 34, 36, 28, 24, 30, 26, 32].map(
                (h, i) => (
                  <div
                    key={i}
                    style={{
                      width: 18,
                      height: h * chartProgress,
                      borderRadius: 4,
                      background: "rgba(30, 107, 255, 0.30)",
                    }}
                  />
                )
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
          }}
        >
          <div
            style={{
              ...glassCardStyle,
              padding: "24px 28px",
              transform: `translateY(${(1 - sub1Life.enter) * 28 - (1 - sub1Life.exit) * 22}px)`,
              opacity: sub1Life.opacity,
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>
              RANGE HARIAN
            </div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: "#0B1A42",
                marginTop: 6,
              }}
            >
              4.4 PIPS
            </div>
          </div>
          <div
            style={{
              ...glassCardStyle,
              padding: "24px 28px",
              transform: `translateY(${(1 - sub2Life.enter) * 28 - (1 - sub2Life.exit) * 22}px)`,
              opacity: sub2Life.opacity,
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>
              KONDISI
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: "#1E6BFF",
                marginTop: 6,
              }}
            >
              TERLIHAT AMAN
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 4 (408f - 658f): Head Fake B — Unhurried Order Book + Smooth +320 PTS Curve
 */
export const Scene4HeadFakeThin: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topLife = useElementLifecycle(durationInFrames, 0, 26, 16);
  const botLife = useElementLifecycle(durationInFrames, 24, 28, 16);

  // Curve builds smoothly across 115..215f ("satu dorongan kecil... loncat ratusan poin")
  const curveP = interpolate(frame, [115, 215], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ptsCount = Math.round(curveP * 320);

  return (
    <CameraRig
      autoMotionBlur={0.22}
      keyframes={[
        { frame: 0, zoom: 1.03, y: 6 },
        { frame: 36, zoom: 1.0, y: 0, curve: "expoOut" },
        { frame: durationInFrames, zoom: 1.05, y: -6, curve: "appleFluid" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 440,
          bottom: 390,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            ...glassCardStyle,
            padding: "32px 34px",
            transform: `translateY(${(1 - topLife.enter) * 32 - (1 - topLife.exit) * 26}px) scale(${0.95 + topLife.enter * 0.05})`,
            opacity: topLife.opacity,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 800, color: "#0B1A42" }}>
              ORDER BOOK • AKHIR TAHUN
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: "#DC2626",
                background: "rgba(239, 68, 68, 0.14)",
                border: "1.5px solid rgba(239, 68, 68, 0.35)",
                padding: "6px 16px",
                borderRadius: 99,
              }}
            >
              THIN DEPTH
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              {
                label: "BID VOL",
                pct: 22,
                text: "22%",
                bg: "linear-gradient(90deg, #1E6BFF, #60A5FA)",
                txtColor: "#0B1A42",
                delay: 18,
              },
              {
                label: "ASK VOL",
                pct: 14,
                text: "14%",
                bg: "linear-gradient(90deg, #DC2626, #EF4444)",
                txtColor: "#DC2626",
                delay: 30,
              },
              {
                label: "GAP",
                pct: 86,
                text: "WIDE",
                bg: "linear-gradient(90deg, #1E6BFF, #EF4444)",
                txtColor: "#DC2626",
                delay: 42,
              },
            ].map((row) => {
              const rowP = spring({
                frame: Math.max(0, frame - row.delay),
                fps,
                config: SILKY_SPRING,
              });
              return (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    fontSize: 22,
                    fontWeight: 700,
                    opacity: rowP,
                    transform: `translateX(${(1 - rowP) * 20}px)`,
                  }}
                >
                  <span
                    style={{
                      width: 112,
                      color: row.label === "GAP" ? "#DC2626" : "#1E6BFF",
                    }}
                  >
                    {row.label}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: 18,
                      borderRadius: 99,
                      background: "rgba(15, 23, 42, 0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${row.pct * rowP}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: row.bg,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      width: 78,
                      textAlign: "right",
                      color: row.txtColor,
                    }}
                  >
                    {row.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            ...glassCardStyle,
            padding: "30px 34px",
            transform: `translateY(${(1 - botLife.enter) * 32 - (1 - botLife.exit) * 24}px)`,
            opacity: botLife.opacity,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <span style={{ fontSize: 21, fontWeight: 700, color: "#64748B" }}>
              DAMPAK LIKUIDITAS TIPIS
            </span>
            <span style={{ fontSize: 40, fontWeight: 800, color: "#0B1A42" }}>
              +{ptsCount}{" "}
              <span style={{ color: "#DC2626", fontSize: 26 }}>PTS</span>
            </span>
          </div>

          <svg
            width="100%"
            height={150}
            viewBox="0 0 840 150"
            style={{ marginTop: 14, overflow: "visible" }}
          >
            <defs>
              <linearGradient id="s4Line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1E6BFF" />
                <stop offset="65%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#DC2626" />
              </linearGradient>
            </defs>
            <path
              d="M 16 122 Q 240 118, 440 105 T 690 36 L 816 24"
              fill="none"
              stroke="url(#s4Line)"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={920}
              strokeDashoffset={920 * (1 - curveP)}
            />
            {curveP > 0.88 && (
              <circle
                cx={816}
                cy={24}
                r={12 + Math.sin(frame / 5) * 2}
                fill="#DC2626"
                stroke="#FFFFFF"
                strokeWidth={4}
              />
            )}
          </svg>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 20,
              fontWeight: 700,
              color: "#334155",
              borderTop: "1.5px solid rgba(11, 26, 66, 0.10)",
              paddingTop: 14,
            }}
          >
            <span>1 DORONGAN KECIL</span>
            <span style={{ color: "#DC2626" }}>HITUNGAN DETIK</span>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 5 (642f - 802f): The Spike — Silky Entry + Anticipation + Exact SL Hit
 */
export const Scene5TheSpike: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();

  const mainLife = useElementLifecycle(durationInFrames, 0, 24, 16);
  const dockLife = useElementLifecycle(durationInFrames, 24, 24, 16);

  const preProgress = interpolate(frame, [8, 62], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Spike drops cleanly at 23.9s (frame 74..98)
  const spikeProgress = interpolate(frame, [72, 98], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const windUpY = interpolate(frame, [62, 70, 78], [0, -7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const hitActive = frame >= 82 && frame <= 104;
  const hitDecay = hitActive
    ? interpolate(frame, [82, 104], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const hitShakeX = Math.sin(frame * 2.8) * 6 * hitDecay;
  const hitShakeY = Math.cos(frame * 2.4) * 3.5 * hitDecay;

  const candlesToRender = S5_PRE_CANDLES.map((c, idx) => ({
    ...c,
    _p: interpolate(preProgress, [idx / 10, idx / 10 + 0.2], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  }));

  const allCandles = [...S5_PRE_CANDLES, S5_SPIKE_CANDLE];
  const minP = Math.min(...allCandles.map((c) => c.low)) - 4;
  const maxP = Math.max(...allCandles.map((c) => c.high)) + 4;
  const range = Math.max(1, maxP - minP);
  const width = 840;
  const height = 400;
  const toY = (p: number) =>
    height - ((p - minP) / range) * (height - 40) - 20;
  const stepX = width / allCandles.length;
  const bodyW = Math.min(34, stepX * 0.52);
  const slY = toY(2624.0);
  const pulse = 1 + Math.sin(frame / 5) * 0.12;

  return (
    <CameraRig
      autoMotionBlur={0.24}
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: 70, zoom: 1.025, y: -4, curve: "appleFluid" },
        { frame: 90, zoom: 1.065, y: 10, curve: "expoOut" },
        { frame: durationInFrames, zoom: 1.03, y: 2, curve: "quintOut" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 440,
          bottom: 390,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
          transform: `translate(${hitShakeX}px, ${windUpY + hitShakeY}px)`,
        }}
      >
        <div
          style={{
            ...glassCardStyle,
            padding: "32px 34px",
            transform: `translateY(${(1 - mainLife.enter) * 32 - (1 - mainLife.exit) * 26}px) scale(${0.95 + mainLife.enter * 0.05})`,
            opacity: mainLife.opacity,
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
            <span style={{ fontSize: 22, fontWeight: 800, color: "#0B1A42" }}>
              XAUUSD • LIQUIDITY SWEEP
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#DC2626",
                background: "rgba(239, 68, 68, 0.14)",
                border: "1.5px solid rgba(239, 68, 68, 0.35)",
                padding: "6px 18px",
                borderRadius: 99,
              }}
            >
              ▼ LOSS
            </span>
          </div>

          <div style={{ position: "relative" }}>
            <svg width={width} height={height} style={{ overflow: "visible" }}>
              <line
                x1={0}
                y1={slY}
                x2={width}
                y2={slY}
                stroke="#EF4444"
                strokeWidth={2}
                strokeDasharray="8 8"
                strokeOpacity={0.82}
              />
              {candlesToRender.map((c, idx) => {
                if (c._p <= 0.01) return null;
                const cx = idx * stepX + stepX / 2;
                const bullish = c.close >= c.open;
                const color = bullish ? "#60A5FA" : "#3B82F6";
                const bodyTop = toY(Math.max(c.open, c.close));
                const bodyBot = toY(Math.min(c.open, c.close));
                const bodyH = Math.max(6, bodyBot - bodyTop);
                const midY = (bodyTop + bodyBot) / 2;
                return (
                  <g
                    key={idx}
                    transform={`translate(${cx}, ${midY}) scale(1, ${c._p}) translate(${-cx}, ${-midY})`}
                  >
                    <line
                      x1={cx}
                      y1={toY(c.high)}
                      x2={cx}
                      y2={toY(c.low)}
                      stroke="#BFDBFE"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                    <rect
                      x={cx - bodyW / 2}
                      y={bodyTop}
                      width={bodyW}
                      height={bodyH}
                      rx={5}
                      fill={color}
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth={1}
                    />
                  </g>
                );
              })}

              {spikeProgress > 0.01 &&
                (() => {
                  const idx = allCandles.length - 1;
                  const cx = idx * stepX + stepX / 2;
                  const openY = toY(S5_SPIKE_CANDLE.open);
                  const closeY = toY(S5_SPIKE_CANDLE.close);
                  const highY = toY(S5_SPIKE_CANDLE.high);
                  const lowY = toY(S5_SPIKE_CANDLE.low);
                  const curCloseY = openY + (closeY - openY) * spikeProgress;
                  const curLowY = openY + (lowY - openY) * spikeProgress;
                  return (
                    <g>
                      <line
                        x1={cx}
                        y1={highY}
                        x2={cx}
                        y2={curLowY}
                        stroke="#FCA5A5"
                        strokeWidth={3.8}
                        strokeLinecap="round"
                      />
                      <rect
                        x={cx - bodyW / 2}
                        y={openY}
                        width={bodyW}
                        height={Math.max(8, curCloseY - openY)}
                        rx={5}
                        fill="#EF4444"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth={1}
                      />
                      {curLowY >= slY && (
                        <g transform={`translate(${cx}, ${slY}) scale(${pulse})`}>
                          <circle r={20} fill="rgba(239, 68, 68, 0.30)" />
                          <circle
                            r={8}
                            fill="#FFFFFF"
                            stroke="#EF4444"
                            strokeWidth={3}
                          />
                        </g>
                      )}
                    </g>
                  );
                })()}
            </svg>

            <div
              style={{
                position: "absolute",
                left: 16,
                bottom: 62,
                padding: "8px 18px",
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.92)",
                border: "1.5px solid rgba(220, 38, 38, 0.45)",
                color: "#DC2626",
                fontSize: 20,
                fontWeight: 800,
                boxShadow: "0 10px 24px rgba(220, 38, 38, 0.16)",
              }}
            >
              SL $2,624.00
            </div>
          </div>
        </div>

        <div
          style={{
            ...glassCardStyle,
            padding: "26px 34px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `translateY(${(1 - dockLife.enter) * 28 - (1 - dockLife.exit) * 22}px)`,
            opacity: dockLife.opacity,
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>
              P/L IMPACT
            </div>
            <div
              style={{
                fontSize: 38,
                fontWeight: 800,
                color: "#DC2626",
                marginTop: 2,
              }}
            >
              -180 PIPS
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>
              STOP LOSS
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: "#0B1A42",
                marginTop: 4,
              }}
            >
              $2,624.00
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 6 (786f - 1600f): EA Scalvex Bento — Unhurried, Living, VO-Synced Highlights
 */
export const Scene6EaScalvexBento: React.FC<{
  durationInFrames: number;
  sceneStartMs: number;
}> = ({ durationInFrames, sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = sceneStartMs + (frame / fps) * 1000;

  const shellLife = useElementLifecycle(durationInFrames, 0, 28, 16);
  const botLife = useElementLifecycle(durationInFrames, 8, 28, 16);

  const miniChartP = interpolate(currentMs, [48500, 52400], [0.25, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const floatY = Math.sin(frame / 30) * 4;

  const specs = [
    {
      label: "OPERASIONAL",
      val: "24 JAM NON-STOP",
      sub: "Asia • London • NY",
      blue: false,
      startMs: 32360,
      endMs: 36600,
      stagger: 10,
    },
    {
      label: "EKSEKUSI AI",
      val: "3 DETIK",
      sub: "BUY • SELL • SL • TP",
      blue: true,
      startMs: 36700,
      endMs: 42000,
      stagger: 18,
    },
    {
      label: "STRATEGI",
      val: "ADAPTIF 2 ARAH",
      sub: "Baca Sentimen Real-Time",
      blue: false,
      startMs: 42080,
      endMs: 45550,
      stagger: 26,
    },
    {
      label: "BIAYA",
      val: "0 MEMBER & SHARE",
      sub: "Tanpa Bagi Hasil",
      blue: true,
      startMs: 45600,
      endMs: 49000,
      stagger: 34,
    },
  ];

  return (
    <CameraRig
      autoMotionBlur={0.20}
      keyframes={[
        { frame: 0, zoom: 0.99, y: 8 },
        { frame: 55, zoom: 1.02, y: 0, curve: "expoOut" },
        { frame: 420, zoom: 1.045, x: 5, curve: "appleFluid" },
        { frame: durationInFrames, zoom: 1.02, x: 0, curve: "quintOut" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 68,
          right: 68,
          top: 430 + floatY,
          bottom: 350,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            ...glassCardStyle,
            padding: "28px 30px",
            transform: `translateY(${(1 - shellLife.enter) * 34 - (1 - shellLife.exit) * 28}px) scale(${0.95 + shellLife.enter * 0.05})`,
            opacity: shellLife.opacity,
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
              <div style={{ fontSize: 20, fontWeight: 700, color: "#1E6BFF" }}>
                EA SCALVEX • GOLD AI
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#0B1A42",
                  letterSpacing: -0.6,
                }}
              >
                XAU/USD 24/7 SYSTEM
              </div>
            </div>
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "#FFFFFF",
                background: "linear-gradient(135deg, #1E6BFF, #0F3AC2)",
                padding: "8px 20px",
                borderRadius: 99,
                boxShadow: "0 10px 24px rgba(30, 107, 255, 0.35)",
              }}
            >
              ANTI-MC
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            {specs.map((item) => {
              const enterP = spring({
                frame: Math.max(0, frame - item.stagger),
                fps,
                config: SILKY_SPRING,
              });
              const isActive =
                currentMs >= item.startMs && currentMs <= item.endMs;
              return (
                <div
                  key={item.label}
                  style={{
                    background: isActive
                      ? "rgba(255, 255, 255, 0.96)"
                      : "rgba(255, 255, 255, 0.78)",
                    padding: "18px 20px",
                    borderRadius: 18,
                    border: isActive
                      ? "2px solid #1E6BFF"
                      : "1.5px solid rgba(255, 255, 255, 0.95)",
                    boxShadow: isActive
                      ? "0 14px 32px rgba(30, 107, 255, 0.22)"
                      : undefined,
                    transform: `scale(${(0.94 + enterP * 0.06) * (isActive ? 1.02 : 1)})`,
                    opacity: enterP,
                  }}
                >
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#64748B",
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 800,
                      color: item.blue || isActive ? "#1E6BFF" : "#0B1A42",
                      margin: "4px 0",
                    }}
                  >
                    {item.val}
                  </div>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: "#334155",
                    }}
                  >
                    {item.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            paddingLeft: 6,
            transform: `translateY(${(1 - botLife.enter) * 30 - (1 - botLife.exit) * 24}px)`,
            opacity: botLife.opacity,
          }}
        >
          <ScalvexOrb
            size={185}
            expression="confident"
            withTie
            style={{ flexShrink: 0 }}
          />
          <div
            style={{
              ...glassCardStyle,
              flex: 1,
              padding: "20px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#64748B" }}>
                STATUS EKSEKUSI
              </div>
              <div
                style={{
                  fontSize: 27,
                  fontWeight: 800,
                  color: "#0B1A42",
                  marginTop: 4,
                }}
              >
                DISIPLIN • NOL EMOSI
              </div>
            </div>
            <ScalvexCandlestickChart
              candles={S6_MINI_CANDLES}
              width={185}
              height={92}
              progress={miniChartP}
            />
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/**
 * Scene 7 (1586f - 1715f): Dedicated CTA Scene — Silky Arrival & Clean Fade to Outro
 */
export const Scene7CtaAntiMc: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const life = useElementLifecycle(durationInFrames, 0, 24, 14);
  const orbSpring = spring({ frame, fps, config: SILKY_SPRING });

  return (
    <CameraRig
      autoMotionBlur={0.20}
      keyframes={[
        { frame: 0, zoom: 1.03, y: 8 },
        { frame: 40, zoom: 1.0, y: 0, curve: "expoOut" },
        { frame: durationInFrames, zoom: 1.02, y: -4, curve: "appleFluid" },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 440,
          bottom: 370,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
          opacity: life.opacity,
        }}
      >
        <div
          style={{
            transform: `translateY(${(1 - orbSpring) * 32}px) scale(${0.92 + orbSpring * 0.08})`,
          }}
        >
          <ScalvexOrb size={235} expression="confident" withTie />
        </div>

        <div
          style={{
            ...glassCardStyle,
            width: "100%",
            padding: "32px 36px",
            textAlign: "center",
            transform: `translateY(${(1 - life.enter) * 34 - (1 - life.exit) * 20}px)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              fontSize: 20,
              fontWeight: 800,
              color: "#FFFFFF",
              background: "linear-gradient(135deg, #1E6BFF, #0F3AC2)",
              padding: "7px 22px",
              borderRadius: 99,
              marginBottom: 14,
              letterSpacing: 0.8,
            }}
          >
            EA SCALVEX • www.ea925.com
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              color: "#0B1A42",
              lineHeight: 1.18,
              letterSpacing: -0.8,
            }}
          >
            Robot Trading Canggih{" "}
            <span style={{ color: "#1E6BFF" }}>Anti-MC</span>
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 22,
              fontWeight: 600,
              color: "#334155",
            }}
          >
            XAU/USD • Eksekusi 3 Detik • 24/7 Non-Stop
          </div>
        </div>
      </div>
    </CameraRig>
  );
};
