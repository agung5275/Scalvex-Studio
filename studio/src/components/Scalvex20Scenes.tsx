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
  top: 430,
  left: 72,
  width: 936,
  height: 1240,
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
  border: "1.5px solid rgba(147, 197, 253, 0.34)",
  borderTop: "2px solid rgba(219, 234, 254, 0.58)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(2, 6, 23, 0.68)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(72, 13, 20, 0.88) 0%, rgba(20, 6, 9, 0.96) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.46)",
  borderTop: "2px solid rgba(254, 202, 202, 0.40)",
  borderRadius: 30,
  boxShadow: "0 28px 64px rgba(0, 0, 0, 0.72)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(226, 238, 255, 0.90) 100%)",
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
// SCENE 1 (0ms - 8933ms): 25 DESEMBER TUTUP & TRADER MANUAL CEMAS (Light)
// ============================================================================
export const Scene1HolidayDesk: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const chipSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const deskSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: SNAPPY_SPRING,
  });
  const orbSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 15, stiffness: 130, mass: 1 },
  });

  // Coupled VO beat: "cemas memikirkan posisi terbuka" around 6600ms - 8800ms
  const floatLossProgress = msProgress(absMs, 5600, 8400, EXPO_OUT);
  const floatLoss = Math.round(floatLossProgress * 145);

  const floorOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EXPO_OUT,
  });

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      {/* Reflective Floor Horizon at y = 66% */}
      <div
        style={{
          position: "absolute",
          top: "66%",
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(15,58,194,0.28) 100%)",
          borderTop: "1.5px solid rgba(255,255,255,0.58)",
          opacity: floorOpacity,
          zIndex: 1,
        }}
      />

      <CameraRig
        drift={0.35}
        continuousPush={0.025}
        keyframes={[
          { ms: 0, zoom: 1.04, y: 20, rotateY: 2, curve: "expoOut" },
          { ms: 2400, zoom: 1.0, y: 0, rotateY: 0, curve: "appleFluid" },
          { ms: 6600, zoom: 1.03, y: -10, rotateY: -2, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_WRAP}>
          {/* 1. Holiday Date Chip */}
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "rgba(255,255,255,0.90)",
              border: "1.5px solid #FFFFFF",
              borderRadius: 22,
              padding: "18px 28px",
              boxShadow: "0 16px 36px rgba(15,58,194,0.14)",
              opacity: chipSpring,
              transform: `translateY(${(1 - chipSpring) * 40}px) scale(${0.94 + 0.06 * chipSpring})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "#0F3AC2",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 21,
                  fontWeight: 900,
                }}
              >
                25
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0B1A42" }}>
                  DESEMBER 2026 • HARI NATAL
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#475569" }}>
                  COMEX / LBMA XAU/USD EXCHANGE
                </div>
              </div>
            </div>
            <div
              style={{
                background: "rgba(239,68,68,0.12)",
                border: "1.5px solid rgba(239,68,68,0.45)",
                color: "#DC2626",
                padding: "8px 18px",
                borderRadius: 14,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              ● MARKET CLOSED
            </div>
          </div>

          {/* 2. Orb + 2.5D Angled Monitor + Desk */}
          <div
            style={{
              width: "100%",
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 8,
            }}
          >
            <div
              style={{
                transform: `translateX(-160px) translateY(${36 + (1 - orbSpring) * 50}px) scale(${0.88 + 0.12 * orbSpring})`,
                opacity: orbSpring,
                zIndex: 2,
              }}
            >
              <ScalvexOrb size={132} expression="alert" />
            </div>

            <div
              style={{
                width: 680,
                height: 360,
                transform: `perspective(900px) rotateY(${-12 * deskSpring}deg) translateX(70px) translateY(${(1 - deskSpring) * 45}px)`,
                opacity: deskSpring,
                background: "linear-gradient(150deg, #0E3494 0%, #051136 100%)",
                border: "3px solid rgba(255,255,255,0.85)",
                borderRadius: 26,
                padding: 26,
                boxShadow: "0 30px 60px rgba(11,40,120,0.34)",
                zIndex: 4,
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
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 800, color: "#93C5FD" }}>
                  XAU/USD • H1
                </span>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#FCA5A5" }}>
                  LOCKED 24H
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  border: "1px dashed rgba(147,197,253,0.35)",
                  borderRadius: 16,
                  margin: "14px 0",
                  background: "rgba(3,10,30,0.45)",
                }}
              >
                <div
                  style={{
                    fontSize: 46,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.04em",
                  }}
                >
                  $2,642.50
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#FCA5A5" }}>
                  1 POSISI TERBUKA • MENUNGGU SESI
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#DBEAFE",
                }}
              >
                <span>SPREAD: FROZEN</span>
                <span style={{ color: "#FCA5A5" }}>
                  FLOATING: -${floatLoss}.00
                </span>
              </div>
            </div>

            <div
              style={{
                width: 900,
                height: 94,
                marginTop: -12,
                background:
                  "linear-gradient(95deg, #2558D9 0%, #6096FA 48%, #F8FBFF 100%)",
                borderRadius: 20,
                borderTop: "2px solid #FFFFFF",
                boxShadow: "0 36px 50px rgba(15,58,194,0.28)",
                opacity: deskSpring,
                transform: `translateY(${(1 - deskSpring) * 30}px)`,
                zIndex: 3,
              }}
            />
          </div>

          {/* 3. Warning Strip synced to VO "cemas memikirkan posisi terbuka" */}
          <VoSyncedReveal
            triggerMs={5200}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
            style={{ width: "100%" }}
          >
            <div
              style={{
                width: "100%",
                background:
                  "linear-gradient(135deg, rgba(15,58,194,0.92), rgba(7,23,74,0.95))",
                border: "1.5px solid rgba(191,219,254,0.5)",
                borderRadius: 22,
                padding: "20px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                color: "#FFFFFF",
                boxShadow: "0 18px 40px rgba(15,58,194,0.24)",
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 700, color: "#BFDBFE" }}>
                Trader Manual Saat Libur:
              </span>
              <span style={{ fontSize: 23, fontWeight: 800, color: "#FCA5A5" }}>
                CEMAS POSISI TERBUKA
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
// SCENE 2 (8933ms - 21400ms): PARADOKS BUKA SESI — ASUMSI VS REALITA (Dark)
// ============================================================================
export const Scene2HolidayParadox: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 8933 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Liquidity bar starts at 0% and settles to 28% with momentum when "kembali dibuka" / "pembukaan nanti" hits
  const liqProgress = msProgress(absMs, 11800, 15200, EXPO_OUT);
  const liqPct = Math.round(liqProgress * 28);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.35}
        continuousPush={0.025}
        keyframes={[
          { ms: 0, zoom: 1.03, rotateY: -3, curve: "expoOut" },
          { ms: 3000, zoom: 1.0, rotateY: 0, curve: "appleFluid" },
          { ms: 9000, zoom: 1.04, rotateY: 2, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_WRAP}>
          <div
            style={{
              width: "100%",
              display: "flex",
              gap: 20,
              alignItems: "stretch",
            }}
          >
            {/* Left Tilted Card: Asumsi Trader */}
            <VoSyncedReveal
              triggerMs={14800}
              sceneStartMs={sceneStartMs}
              direction="left"
              distance={44}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  height: "100%",
                  padding: "32px 26px",
                  transform: "perspective(900px) rotateY(8deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  borderColor: "rgba(147,197,253,0.28)",
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.06em",
                  }}
                >
                  ASUMSI TRADER
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    lineHeight: 1.25,
                  }}
                >
                  Jeda Libur = Siap Kejar Profit
                </div>
                <div
                  style={{ height: 2, background: "rgba(147,197,253,0.22)" }}
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#BFDBFE",
                  }}
                >
                  <div>• Merasa pikiran segar</div>
                  <div>• Langsung siap entri</div>
                  <div>• Target balas loss cepat</div>
                </div>
              </div>
            </VoSyncedReveal>

            {/* Right Tilted Card: Realita Pembukaan */}
            <VoSyncedReveal
              triggerMs={9400}
              sceneStartMs={sceneStartMs}
              direction="right"
              distance={44}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  height: "100%",
                  padding: "32px 26px",
                  transform: "perspective(900px) rotateY(-8deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#FCA5A5",
                    letterSpacing: "0.06em",
                  }}
                >
                  REALITA PEMBUKAAN
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    lineHeight: 1.25,
                  }}
                >
                  Likuiditas Tipis &amp; Spread Lebar
                </div>
                <div style={{ height: 2, background: "rgba(239,68,68,0.28)" }} />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#FECACA",
                  }}
                >
                  <div>• Lonjakan spread awal</div>
                  <div>• Order book belum penuh</div>
                  <div>• Rawan loncatan harga</div>
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          {/* Liquidity Depth Bar */}
          <VoSyncedReveal
            triggerMs={11400}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={30}
            style={{ width: "100%" }}
          >
            <div
              style={{
                ...GLASS_DARK,
                padding: "26px 32px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 20, fontWeight: 700, color: "#93C5FD" }}>
                  KEDALAMAN LIKUIDITAS PEMBUKAAN
                </span>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#EF4444" }}>
                  {liqPct}% (TIPIS)
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 22,
                  borderRadius: 99,
                  background: "rgba(15,23,42,0.85)",
                  overflow: "hidden",
                  border: "1px solid rgba(147,197,253,0.25)",
                }}
              >
                <div
                  style={{
                    width: `${liqPct}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #EF4444, #F87171)",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "#CBD5E1",
                }}
              >
                <span>Normal Session: 100%</span>
                <span style={{ color: "#FCA5A5" }}>Risiko Slippage Tinggi</span>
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
// SCENE 3 (21400ms - 26800ms): LOT KEBESARAN RADIAL GAUGE (Danger)
// ============================================================================
export const Scene3RevengeLotGauge: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21400 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Coupled Timeline Driver: starts at 0.00 LOT at 22000ms -> surges to 0.50 LOT at "lot kebesaran" (26080ms)
  const lotProgress = msProgress(absMs, 22200, 26400, EXPO_OUT);
  const currentLot = (0.5 * lotProgress).toFixed(2);
  // Arc length ~ 785; 88% full = 690
  const arcTotal = 785;
  const arcVisible = lotProgress * 690;
  // Margin drops from 420% -> 68%
  const marginLevel = Math.round(420 - lotProgress * 352);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.35}
        continuousPush={0.03}
        keyframes={[
          { ms: 0, zoom: 1.04, y: 12, curve: "expoOut" },
          { ms: 3500, zoom: 1.0, y: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_WRAP}>
          {/* Radial Arc Gauge Card */}
          <div
            style={{
              ...GLASS_DANGER,
              padding: 32,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              opacity: entrySpring,
              transform: `scale(${0.92 + 0.08 * entrySpring})`,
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
              <span style={{ fontSize: 20, fontWeight: 700, color: "#FCA5A5" }}>
                UKURAN LOT EMOSIONAL
              </span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  background: "#DC2626",
                  padding: "6px 14px",
                  borderRadius: 10,
                }}
              >
                OVER-LEVERAGE
              </span>
            </div>

            <svg width={680} height={280} viewBox="0 0 680 280">
              <defs>
                <linearGradient id="lotArc20" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#EF4444" />
                </linearGradient>
              </defs>
              <path
                d="M 90 250 A 250 250 0 0 1 590 250"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth={34}
                strokeLinecap="round"
              />
              <path
                d="M 90 250 A 250 250 0 0 1 590 250"
                fill="none"
                stroke="url(#lotArc20)"
                strokeWidth={34}
                strokeLinecap="round"
                strokeDasharray={`${arcVisible} ${arcTotal}`}
              />
              <text
                x={340}
                y={195}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={68}
                fontWeight={900}
              >
                {currentLot} LOT
              </text>
              <text
                x={340}
                y={238}
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize={22}
                fontWeight={700}
              >
                10x LEBIH BESAR DARI ATURAN (0.05)
              </text>
            </svg>
          </div>

          {/* Margin Stress Strip */}
          <div
            style={{
              ...GLASS_DANGER,
              padding: "26px 32px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: entrySpring,
              transform: `translateY(${(1 - entrySpring) * 28}px)`,
            }}
          >
            <div>
              <div style={{ fontSize: 19, fontWeight: 700, color: "#FECACA" }}>
                MARGIN LEVEL AKUN
              </div>
              <div style={{ fontSize: 17, fontWeight: 600, color: "#94A3B8", marginTop: 4 }}>
                Ketahanan turun drastis saat volatil
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: marginLevel < 120 ? "#EF4444" : "#F59E0B",
                }}
              >
                {marginLevel}%
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5" }}>
                ZONA BAHAYA MC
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
// SCENE 4 (26800ms - 34133ms): OPENING GAP DOWN OHLC (Dark)
// ============================================================================
const SCENE4_CANDLES: OhlcCandle[] = [
  { open: 2639.0, high: 2641.2, low: 2638.0, close: 2640.5 },
  { open: 2640.5, high: 2642.0, low: 2639.2, close: 2639.8 },
  { open: 2639.8, high: 2643.6, low: 2639.4, close: 2642.8 },
  { open: 2642.8, high: 2645.2, low: 2642.0, close: 2644.4 },
  { open: 2644.4, high: 2645.0, low: 2641.0, close: 2641.8 },
  { open: 2641.8, high: 2643.8, low: 2641.2, close: 2643.0 },
  { open: 2643.0, high: 2643.4, low: 2639.4, close: 2640.0 },
  { open: 2640.0, high: 2640.6, low: 2637.6, close: 2638.2 },
  { open: 2638.2, high: 2642.0, low: 2637.8, close: 2641.4 },
  { open: 2641.4, high: 2644.2, low: 2640.8, close: 2643.4 },
  { open: 2643.4, high: 2643.8, low: 2639.8, close: 2640.6 },
  { open: 2640.6, high: 2641.2, low: 2638.4, close: 2639.0 },
  // Opening Gap Down (candles 13..20)
  { open: 2627.5, high: 2628.2, low: 2621.0, close: 2622.2, isSpike: true },
  { open: 2622.2, high: 2623.0, low: 2617.2, close: 2618.0 },
  { open: 2618.0, high: 2620.8, low: 2617.4, close: 2619.8 },
  { open: 2619.8, high: 2620.2, low: 2613.2, close: 2614.0, isSpike: true },
  { open: 2614.0, high: 2614.8, low: 2610.2, close: 2611.2 },
  { open: 2611.2, high: 2613.4, low: 2610.6, close: 2612.6 },
  { open: 2612.6, high: 2613.0, low: 2608.8, close: 2609.6 },
  { open: 2609.6, high: 2610.4, low: 2607.2, close: 2608.2 },
];

export const Scene4GapDownOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Non-linear VO-synced chart progression starting strictly from 0!
  // Phase 1 (27000ms-28100ms): Pre-holiday candles 0..12 draw smoothly with easeOut (0 -> 0.6)
  const preProgress = msProgress(absMs, 27000, 28100, EXPO_OUT);
  // Phase 2 (28100ms-30200ms): Gap down & SL sweep candles 12..20 drop sharply with momentum (0.6 -> 1.0)
  const dropProgress = msProgress(absMs, 28100, 30200, FLUID_EASE);
  const chartProgress = preProgress * 0.6 + dropProgress * 0.4;

  const lossDollars = Math.round(dropProgress * 840);
  const gapBadgeOpacity = msProgress(absMs, 28000, 28500, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.35}
        continuousPush={0.025}
        keyframes={[
          { ms: 0, zoom: 1.03, y: 10, curve: "expoOut" },
          { ms: 2000, zoom: 1.0, y: 0, curve: "appleFluid" },
          { ms: 5500, zoom: 1.03, y: -8, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_WRAP}>
          <div
            style={{
              ...GLASS_DARK,
              padding: 28,
              display: "flex",
              flexDirection: "column",
              gap: 16,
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
              <span style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                XAU/USD • M15 PEMBUKAAN SESI
              </span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#FCA5A5",
                  background: "rgba(239,68,68,0.18)",
                  border: "1px solid rgba(239,68,68,0.45)",
                  padding: "6px 14px",
                  borderRadius: 10,
                  opacity: gapBadgeOpacity,
                }}
              >
                GAP -185 PIPS
              </span>
            </div>

            {/* Full-Width 20-Candle OHLC Chart with SL Line & Impact Dot */}
            <div style={{ position: "relative", width: "100%" }}>
              <ScalvexCandlestickChart
                candles={SCENE4_CANDLES}
                progress={chartProgress}
                width={880}
                height={500}
                stopLossPrice={2614}
                showImpactDotOnLast={true}
              />
              {/* Gap Zone Callout */}
              <div
                style={{
                  position: "absolute",
                  top: 155,
                  right: 112,
                  padding: "6px 14px",
                  borderRadius: 8,
                  background: "rgba(239,68,68,0.18)",
                  border: "1px dashed rgba(239,68,68,0.65)",
                  color: "#FCA5A5",
                  fontSize: 15,
                  fontWeight: 800,
                  opacity: gapBadgeOpacity,
                }}
              >
                OPENING GAP DOWN (-185 PIPS)
              </div>
            </div>
          </div>

          <div
            style={{
              ...GLASS_DARK,
              padding: "22px 32px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: cardSpring,
            }}
          >
            <span style={{ fontSize: 20, fontWeight: 700, color: "#93C5FD" }}>
              AKIBAT EMOSI PASCA LIBUR
            </span>
            <span style={{ fontSize: 26, fontWeight: 900, color: "#EF4444" }}>
              P/L: -${lossDollars}.00
            </span>
          </div>
        </div>
      </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 5 (34133ms - 38500ms): BACKTEST DATA HISTORIS (Light)
// ============================================================================
export const Scene5BacktestCard: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 34133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const cardSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  // Starts strictly from 0 at 34400ms -> finishes by 38000ms with expoOut momentum
  const curveProgress = msProgress(absMs, 34400, 38000, EXPO_OUT);
  const pathLength = 900;
  const dashOffset = pathLength * (1 - curveProgress);

  const gainPct = (84.2 * curveProgress).toFixed(1);
  const winRate = (74.2 * curveProgress).toFixed(1);
  const profitFactor = (2.38 * curveProgress).toFixed(2);
  const maxDd = (4.1 * curveProgress).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.3}
        continuousPush={0.025}
        keyframes={[
          { ms: 0, zoom: 1.04, rotateY: -2, curve: "expoOut" },
          { ms: 3600, zoom: 1.0, rotateY: 1, curve: "appleFluid" },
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
                inset: "16px -14px -16px 14px",
                borderRadius: 30,
                background: "rgba(15,58,194,0.18)",
                border: "1.5px solid rgba(255,255,255,0.6)",
              }}
            />

            <div
              style={{
                ...GLASS_LIGHT,
                position: "relative",
                padding: 32,
                display: "flex",
                flexDirection: "column",
                gap: 20,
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
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#1E6BFF" }}>
                    BACKTEST XAU/USD • 12 BULAN
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#0B1A42" }}>
                    Kurva Pertumbuhan Terukur
                  </div>
                </div>
                <div
                  style={{
                    background: "#0F3AC2",
                    color: "#FFFFFF",
                    padding: "10px 20px",
                    borderRadius: 14,
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  +{gainPct}%
                </div>
              </div>

              <svg
                width={860}
                height={320}
                viewBox="0 0 860 320"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="eqFill20" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(30,107,255,0.34)" />
                    <stop offset="100%" stopColor="rgba(30,107,255,0.02)" />
                  </linearGradient>
                  <clipPath id="eqClip20">
                    <rect x={0} y={0} width={12 + 766 * curveProgress} height={320} />
                  </clipPath>
                </defs>

                <line x1={12} y1={60} x2={770} y2={60} stroke="rgba(11,26,66,0.10)" />
                <text x={782} y={66} fill="#334155" fontSize={17} fontWeight={700}>
                  $18.4k
                </text>
                <line x1={12} y1={150} x2={770} y2={150} stroke="rgba(11,26,66,0.10)" />
                <text x={782} y={156} fill="#334155" fontSize={17} fontWeight={700}>
                  $14.2k
                </text>
                <line x1={12} y1={240} x2={770} y2={240} stroke="rgba(11,26,66,0.10)" />
                <text x={782} y={246} fill="#334155" fontSize={17} fontWeight={700}>
                  $10.0k
                </text>

                <path
                  d="M 12 248 L 96 232 L 180 238 L 264 202 L 348 186 L 432 192 L 516 146 L 600 124 L 684 96 L 770 62 L 770 280 L 12 280 Z"
                  fill="url(#eqFill20)"
                  clipPath="url(#eqClip20)"
                />
                <path
                  d="M 12 248 L 96 232 L 180 238 L 264 202 L 348 186 L 432 192 L 516 146 L 600 124 L 684 96 L 770 62"
                  fill="none"
                  stroke="#1E6BFF"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={pathLength}
                  strokeDashoffset={dashOffset}
                />
                {curveProgress > 0.96 && (
                  <circle
                    cx={770}
                    cy={62}
                    r={9}
                    fill="#0F3AC2"
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  />
                )}
              </svg>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    background: "rgba(15,58,194,0.08)",
                    border: "1px solid rgba(15,58,194,0.18)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}>
                    WIN RATE
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#0F3AC2" }}>
                    {winRate}%
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(15,58,194,0.08)",
                    border: "1px solid rgba(15,58,194,0.18)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}>
                    PROFIT FACTOR
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#0F3AC2" }}>
                    {profitFactor}
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(15,58,194,0.08)",
                    border: "1px solid rgba(15,58,194,0.18)",
                    borderRadius: 18,
                    padding: 18,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#475569" }}>
                    MAX DRAWDOWN
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#0B1A42" }}>
                    {maxDd}%
                  </div>
                </div>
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
// SCENE 6 (38500ms - 52500ms): ORB EXECUTIVE + 3 SHIMMER PILLS (Dark)
// ============================================================================
export const Scene6ScalvexSystem: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 38500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const ringRotate = (frame / fps) * 18;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.35}
        continuousPush={0.025}
        keyframes={[
          { ms: 0, zoom: 1.03, y: 12, curve: "expoOut" },
          { ms: 5000, zoom: 1.0, y: 0, curve: "appleFluid" },
          { ms: 12000, zoom: 1.03, y: -8, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE_WRAP}>
          {/* Orb with Tie + Orbital Ring */}
          <div
            style={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 8,
              opacity: orbSpring,
              transform: `scale(${0.86 + 0.14 * orbSpring})`,
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 360,
                height: 360,
                borderRadius: "50%",
                border: "1.5px dashed rgba(96,165,250,0.36)",
                transform: `rotate(${ringRotate}deg)`,
              }}
            />
            <ScalvexOrb size={146} expression="confident" withTie={true} />
          </div>

          <VoSyncedReveal
            triggerMs={42200}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          >
            <ScalvexShimmerPill
              label="ANALISA & EKSEKUSI • 3 DETIK"
              width={880}
              height={100}
            />
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={47800}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          >
            <ScalvexShimmerPill
              label="KERJA OTOMATIS • 24 JAM / 7 HARI"
              width={880}
              height={100}
            />
          </VoSyncedReveal>

          <VoSyncedReveal
            triggerMs={50000}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={28}
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          >
            <ScalvexShimmerPill
              label="BIAYA MEMBER & BAGI HASIL • RP 0"
              width={880}
              height={100}
            />
          </VoSyncedReveal>
        </div>
      </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 7A (52500ms - 56500ms): CTA RESMI RADAR RING CLUSTER (Light)
// ============================================================================
export const Scene7CtaRadar: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 52500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const outerRotate = (frame / fps) * 20;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames}>
      <div style={FULL_CANVAS}>
      <CameraRig
        drift={0.3}
        continuousPush={0.03}
        keyframes={[
          { ms: 0, zoom: 1.04, curve: "expoOut" },
          { ms: 3500, zoom: 1.0, curve: "appleFluid" },
        ]}
      >
        <div style={{ ...STAGE_WRAP, gap: 24 }}>
          <div
            style={{
              position: "relative",
              width: 520,
              height: 520,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: ctaSpring,
              transform: `scale(${0.86 + 0.14 * ctaSpring})`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "2px dashed rgba(15,58,194,0.30)",
                transform: `rotate(${outerRotate}deg)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 56,
                borderRadius: "50%",
                border: "2px solid rgba(30,107,255,0.36)",
                transform: `rotate(${-outerRotate * 0.7}deg)`,
              }}
            />
            <div
              style={{
                ...GLASS_LIGHT,
                width: 360,
                height: 360,
                borderRadius: "50%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#1E6BFF",
                  letterSpacing: "0.12em",
                }}
              >
                EA 925 SYSTEM
              </div>
              <div style={{ fontSize: 48, fontWeight: 900, color: "#0B1A42" }}>
                SCALVEX
              </div>
              <div
                style={{
                  background: "#0F3AC2",
                  color: "#FFFFFF",
                  padding: "8px 22px",
                  borderRadius: 99,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                ANTI-MC AI
              </div>
            </div>
          </div>

          <VoSyncedReveal
            triggerMs={53800}
            sceneStartMs={sceneStartMs}
            direction="up"
            distance={24}
          >
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#0B1A42",
                background: "rgba(255,255,255,0.90)",
                padding: "16px 38px",
                borderRadius: 99,
                border: "1.5px solid #FFFFFF",
                boxShadow: "0 16px 36px rgba(15,58,194,0.18)",
              }}
            >
              www.ea925.com
            </div>
          </VoSyncedReveal>
        </div>
      </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};
