import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
  top: 460,
  left: 72,
  width: 936,
  height: 1220,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: 18,
};

const GLASS_DARK: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(16, 46, 126, 0.76) 0%, rgba(7, 19, 54, 0.90) 100%)",
  border: "1.5px solid rgba(147, 197, 253, 0.34)",
  borderTop: "2px solid rgba(219, 234, 254, 0.56)",
  borderRadius: 30,
  boxShadow: "0 26px 60px rgba(2, 6, 23, 0.65)",
};

const GLASS_DANGER: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(64, 12, 18, 0.84) 0%, rgba(18, 6, 9, 0.94) 100%)",
  border: "1.5px solid rgba(239, 68, 68, 0.44)",
  borderTop: "2px solid rgba(254, 202, 202, 0.36)",
  borderRadius: 30,
  boxShadow: "0 26px 60px rgba(0, 0, 0, 0.70)",
};

const GLASS_LIGHT: React.CSSProperties = {
  width: "100%",
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.95) 0%, rgba(226, 238, 255, 0.89) 100%)",
  border: "1.5px solid rgba(255, 255, 255, 0.98)",
  borderRadius: 30,
  boxShadow: "0 26px 60px rgba(15, 58, 194, 0.22)",
};

// AE Speed-Graph curves (sharp acceleration + crisp overshoot/settle, zero flat drift)
const SNAP_SPRING = { damping: 9, stiffness: 260, mass: 0.62 };
const AE_WHIP = Easing.bezier(0.85, 0, 0.15, 1);
const AE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const SCENE2_CANDLES: OhlcCandle[] = [
  { open: 3604, high: 3606.2, low: 3602.5, close: 3605.4 },
  { open: 3605.4, high: 3607.4, low: 3604.2, close: 3606.8 },
  { open: 3606.8, high: 3607.2, low: 3604.8, close: 3605.6 },
  { open: 3605.6, high: 3608.0, low: 3605.0, close: 3607.4 },
  { open: 3607.4, high: 3608.4, low: 3605.8, close: 3606.6 },
  { open: 3606.6, high: 3607.0, low: 3601.5, close: 3602.4 },
  { open: 3602.4, high: 3603.8, low: 3600.2, close: 3603.0 },
  { open: 3603.0, high: 3603.5, low: 3597.4, close: 3598.2 },
  { open: 3598.2, high: 3599.4, low: 3596.0, close: 3596.8 },
  { open: 3596.8, high: 3599.0, low: 3596.2, close: 3598.1 },
  { open: 3598.1, high: 3598.6, low: 3585.8, close: 3587.0, isSpike: true },
  { open: 3587.0, high: 3589.2, low: 3584.5, close: 3585.4 },
  { open: 3585.4, high: 3587.8, low: 3584.0, close: 3586.6 },
  { open: 3586.6, high: 3587.2, low: 3583.4, close: 3584.2 },
  { open: 3584.2, high: 3586.0, low: 3582.8, close: 3583.6 },
  { open: 3583.6, high: 3585.5, low: 3582.4, close: 3584.8 },
  { open: 3584.8, high: 3586.4, low: 3583.8, close: 3585.6 },
  { open: 3585.6, high: 3586.2, low: 3582.8, close: 3583.8 },
  { open: 3583.8, high: 3585.0, low: 3581.8, close: 3582.8 },
];

const SCENE5_CANDLES: OhlcCandle[] = [
  { open: 3596, high: 3598.0, low: 3594.8, close: 3597.4 },
  { open: 3597.4, high: 3600.2, low: 3596.8, close: 3599.4 },
  { open: 3599.4, high: 3600.0, low: 3597.6, close: 3598.4 },
  { open: 3598.4, high: 3602.0, low: 3597.8, close: 3601.2 },
  { open: 3601.2, high: 3603.4, low: 3600.4, close: 3602.6 },
  { open: 3602.6, high: 3603.0, low: 3599.8, close: 3600.8 },
  { open: 3600.8, high: 3605.4, low: 3600.2, close: 3604.6 },
  { open: 3604.6, high: 3606.8, low: 3603.8, close: 3605.8 },
  { open: 3605.8, high: 3606.2, low: 3603.4, close: 3604.2 },
  { open: 3604.2, high: 3609.4, low: 3603.6, close: 3608.6 },
  { open: 3608.6, high: 3610.8, low: 3607.8, close: 3609.8 },
  { open: 3609.8, high: 3610.2, low: 3607.4, close: 3608.4 },
  { open: 3608.4, high: 3613.2, low: 3608.0, close: 3612.4 },
  { open: 3612.4, high: 3614.8, low: 3611.6, close: 3613.8 },
  { open: 3613.8, high: 3616.0, low: 3612.8, close: 3615.2 },
  { open: 3615.2, high: 3616.2, low: 3613.4, close: 3614.2 },
  { open: 3614.2, high: 3618.2, low: 3613.8, close: 3617.6 },
];

export const Scene1HolidayGate: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy AE burst for the 4 session blocks (staggered with fast spring overshoot)
  const sessions = [
    { name: "ASIA", state: "SELESAI", bg: "rgba(30,107,255,0.16)", border: "rgba(96,165,250,0.35)", labelColor: "#93C5FD" },
    { name: "LONDON", state: "MENIPIS", bg: "rgba(30,107,255,0.22)", border: "#60A5FA", labelColor: "#DBEAFE" },
    { name: "NY CLOSE", state: "PENDEK", bg: "rgba(245,158,11,0.18)", border: "#FBBF24", labelColor: "#FDE68A" },
    { name: "25–26 DES", state: "LIBUR", bg: "rgba(239,68,68,0.28)", border: "#EF4444", labelColor: "#FCA5A5" },
  ];

  // Coupled 48H lock slam at frame 24
  const lockSnap = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: SNAP_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.07 },
        { frame: 24, zoom: 1.01 },
        { frame: durationInFrames, zoom: 1.05 },
      ]}
      drift={2.2}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} immediateStart curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_DARK, padding: 36, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, color: "#93C5FD", fontWeight: 700 }}>SESI GOLD GLOBAL</span>
                <span
                  style={{
                    background: "rgba(239,68,68,0.22)",
                    border: "1px solid #EF4444",
                    color: "#FCA5A5",
                    padding: "8px 20px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 800,
                    transform: `scale(${0.8 + lockSnap * 0.2})`,
                  }}
                >
                  TUTUP 48 JAM
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
                {sessions.map((s, idx) => {
                  const sPop = spring({
                    frame: Math.max(0, frame - idx * 5),
                    fps,
                    config: SNAP_SPRING,
                  });
                  return (
                    <div
                      key={s.name}
                      style={{
                        background: s.bg,
                        border: `1.5px solid ${s.border}`,
                        borderRadius: 18,
                        padding: 18,
                        textAlign: "center",
                        transform: `translateY(${(1 - sPop) * 34}px) scale(${0.85 + sPop * 0.15})`,
                        opacity: Math.min(1, sPop * 1.4),
                      }}
                    >
                      <div style={{ fontSize: 18, color: s.labelColor }}>{s.name}</div>
                      <div style={{ fontSize: 22, color: "#FFF", fontWeight: 800, marginTop: 4 }}>{s.state}</div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  background: "rgba(239,68,68,0.14)",
                  border: "1px solid rgba(239,68,68,0.38)",
                  borderRadius: 20,
                  padding: 24,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${0.92 + lockSnap * 0.08})`,
                }}
              >
                <div>
                  <div style={{ fontSize: 20, color: "#FCA5A5", fontWeight: 700 }}>RISIKO MENGEJAR TARGET</div>
                  <div style={{ fontSize: 32, color: "#FFF", fontWeight: 900 }}>AKUN TERJEBAK LIBUR</div>
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#EF4444", fontVariantNumeric: "tabular-nums" }}>
                  {Math.round(lockSnap * 48)}H
                </div>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene2GapDrop: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strictly start from 0 AFTER transition-in completes
  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);

  // Segmented AE Speed-Graph chart momentum (burst -> tension -> WHIP CRASH -> settle)
  const chartP = interpolate(
    activeFrame,
    [0, 26, 42, 68, 108],
    [0, 0.34, 0.40, 0.80, 1.0],
    { easing: AE_WHIP, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Impact recoil coupled directly to candle #11 MC sweep (chartP 0.54..0.68)
  const impactP = interpolate(chartP, [0.54, 0.70], [0, 1], {
    easing: AE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = impactP > 0 && impactP < 1 ? Math.sin(activeFrame * 2.5) * (1 - impactP) * 16 : 0;
  const shakeY = impactP > 0 && impactP < 1 ? Math.cos(activeFrame * 3.1) * (1 - impactP) * 11 : 0;

  const liqPct = Math.round(interpolate(chartP, [0, 0.65], [0, 72], { easing: AE_WHIP, extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: 58, zoom: 1.06 },
        { frame: durationInFrames, zoom: 1.02 },
      ]}
      drift={2.0}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="zoom" curve="backSoft">
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
            <div style={{ ...GLASS_DANGER, padding: 36, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 20, color: "#FCA5A5", fontWeight: 700 }}>PRE-HOLIDAY GAP</div>
                  <div style={{ fontSize: 44, color: "#FFF", fontWeight: 900 }}>XAUUSD DROP</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 18, color: "#94A3B8" }}>LIKUIDITAS</div>
                  <div style={{ fontSize: 28, color: "#EF4444", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                    -{liqPct}% TIPIS
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: 430,
                  background: "rgba(12,4,8,0.68)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: 22,
                  padding: "16px 18px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <ScalvexCandlestickChart
                  candles={SCENE2_CANDLES}
                  width={828}
                  height={395}
                  progress={chartP}
                  stopLossPrice={3586}
                  showImpactDotOnLast={impactP > 0.25}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    bottom: 66,
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#FCA5A5",
                    opacity: 0.4 + impactP * 0.6,
                  }}
                >
                  MARGIN CALL ZONE • $3,586
                </div>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene3OrbTemptation: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 9467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: SNAP_SPRING,
  });

  const btnPulse = 1 + Math.sin((frame / fps) * 6) * 0.025;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.03 },
        { frame: durationInFrames, zoom: 1.0 },
      ]}
      drift={1.8}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="up" curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            <div style={{ transform: `scale(${0.86 + orbPop * 0.14})` }}>
              <ScalvexOrb size={290} expression="shocked" />
            </div>

            <VoSyncedReveal triggerMs={11180} sceneStartMs={sceneStartMs} direction="up" style={{ width: "100%" }}>
              <div style={{ ...GLASS_LIGHT, padding: 36, display: "flex", flexDirection: "column", gap: 18, textAlign: "center" }}>
                <div style={{ fontSize: 20, color: "#1E6BFF", fontWeight: 800, letterSpacing: 1 }}>PIKIRAN TREDER MANUAL</div>
                <div style={{ fontSize: 34, color: "#0B1A42", fontWeight: 900 }}>"Mumpung Masih Sempat..."</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  <div style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 14, padding: 12 }}>
                    <div style={{ fontSize: 15, color: "#64748B" }}>LOT</div>
                    <div style={{ fontSize: 22, color: "#0B1A42", fontWeight: 900 }}>0.50</div>
                  </div>
                  <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 14, padding: 12 }}>
                    <div style={{ fontSize: 15, color: "#EF4444" }}>STOP LOSS</div>
                    <div style={{ fontSize: 22, color: "#EF4444", fontWeight: 900 }}>KOSONG</div>
                  </div>
                  <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 14, padding: 12 }}>
                    <div style={{ fontSize: 15, color: "#EF4444" }}>LIBUR</div>
                    <div style={{ fontSize: 22, color: "#EF4444", fontWeight: 900 }}>48 JAM</div>
                  </div>
                </div>
                <div
                  style={{
                    background: "linear-gradient(135deg,#EF4444,#B91C1C)",
                    color: "#FFF",
                    padding: 22,
                    borderRadius: 20,
                    fontSize: 28,
                    fontWeight: 900,
                    boxShadow: "0 16px 32px rgba(239,68,68,0.32)",
                    transform: `scale(${btnPulse})`,
                  }}
                >
                  ENTRI PAKAI PERASAAN
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene4SpreadTicket: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);

  // Coupled spread widening burst synced to "spread bisa melebar tiba-tiba" (~17100ms -> ~95f into scene)
  const widenP = interpolate(activeFrame, [0, 35, 75, 118], [0, 0.25, 0.25, 1.0], {
    easing: AE_WHIP,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const spreadPips = Math.round(18 + widenP * 54);
  const minusUsd = Math.round(105 + widenP * 315);
  const gapW = 10 + widenP * 26;
  const sideW = (100 - gapW) / 2;

  const ticketSnap = spring({
    frame: activeFrame,
    fps,
    config: SNAP_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: 110, zoom: 1.06 },
        { frame: durationInFrames, zoom: 1.02 },
      ]}
      drift={2.0}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="right" curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div
              style={{
                ...GLASS_DARK,
                padding: 38,
                display: "flex",
                flexDirection: "column",
                gap: 22,
                transform: `scale(${0.92 + ticketSnap * 0.08})`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 24, color: "#FFF", fontWeight: 800 }}>ORDER TICKET • XAUUSD</span>
                <span
                  style={{
                    background: "rgba(239,68,68,0.22)",
                    color: "#FCA5A5",
                    padding: "8px 18px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  HIGH SLIPPAGE
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <div style={{ background: "rgba(30,107,255,0.2)", border: "1.5px solid #3B82F6", borderRadius: 22, padding: 28, textAlign: "center" }}>
                  <div style={{ fontSize: 20, color: "#93C5FD", fontWeight: 700 }}>SELL BID</div>
                  <div style={{ fontSize: 48, color: "#FFF", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                    ${Math.round(3600 - widenP * 4).toLocaleString()}
                  </div>
                </div>
                <div style={{ background: "rgba(239,68,68,0.22)", border: "1.5px solid #EF4444", borderRadius: 22, padding: 28, textAlign: "center" }}>
                  <div style={{ fontSize: 20, color: "#FCA5A5", fontWeight: 700 }}>BUY ASK</div>
                  <div style={{ fontSize: 48, color: "#FFF", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                    ${Math.round(3601 + widenP * 2).toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: "#93C5FD", fontWeight: 700 }}>
                  <span>DEPTH TIPIS</span>
                  <span style={{ color: "#F87171" }}>GAP SPRED MELEBAR</span>
                  <span>ASK TIPIS</span>
                </div>
                <div style={{ height: 22, background: "rgba(0,0,0,0.5)", borderRadius: 999, padding: 4, display: "flex", gap: 8 }}>
                  <div style={{ width: `${sideW}%`, background: "#3B82F6", borderRadius: 999 }} />
                  <div style={{ width: `${gapW}%`, border: "1.5px dashed #EF4444", borderRadius: 999 }} />
                  <div style={{ width: `${sideW}%`, background: "#EF4444", borderRadius: 999 }} />
                </div>
              </div>

              <div
                style={{
                  background: "rgba(0,0,0,0.42)",
                  border: "1px solid rgba(239,68,68,0.38)",
                  borderRadius: 20,
                  padding: 24,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 18, color: "#FCA5A5", fontWeight: 700 }}>SELISIH SPRED MELEDAK</div>
                  <div style={{ fontSize: 22, color: "#94A3B8", fontVariantNumeric: "tabular-nums" }}>
                    Langsung minus -${minusUsd} saat klik
                  </div>
                </div>
                <span style={{ fontSize: 36, color: "#EF4444", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                  18 → {spreadPips} PIPS
                </span>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene5Ai3sPipeline: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const animStart = 12;
  const activeFrame = Math.max(0, frame - animStart);

  // Segmented AE bursts matching VO ("membaca sentimen -> mengeksekusi 3 detik -> kontrol risiko Anti-MC")
  const aiProgress = interpolate(
    activeFrame,
    [0, 70, 140, 210, 320],
    [0, 0.30, 0.55, 0.85, 1.0],
    { easing: AE_WHIP, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const n1 = aiProgress >= 0.15;
  const n2 = aiProgress >= 0.45;
  const n3 = aiProgress >= 0.75;

  const lockSnap = spring({
    frame: n3 ? Math.max(0, activeFrame - 165) : 0,
    fps,
    config: SNAP_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateY: -2 },
        { frame: Math.round(durationInFrames * 0.5), zoom: 1.05, rotateY: 0 },
        { frame: durationInFrames, zoom: 1.02, rotateY: 1.5 },
      ]}
      drift={1.8}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="left" curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_LIGHT, padding: 34, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                {[
                  { t: "01 • SENTIMEN", s: "Baca Real-Time", active: n1 },
                  { t: "02 • EKSEKUSI", s: "3 Detik Tuntas", active: n2 },
                  { t: "03 • ANTI-MC", s: "Rp 0 Member", active: n3 },
                ].map((node, idx) => (
                  <div
                    key={node.t}
                    style={{
                      background: node.active ? "#1E6BFF" : "#EFF6FF",
                      border: node.active ? "1px solid #1E6BFF" : "1px solid #BFDBFE",
                      borderRadius: 18,
                      padding: 16,
                      textAlign: "center",
                      transform: idx === 2 && n3 ? `scale(${0.95 + lockSnap * 0.05})` : undefined,
                    }}
                  >
                    <div style={{ fontSize: 19, color: node.active ? "#DBEAFE" : "#1E6BFF", fontWeight: 900 }}>{node.t}</div>
                    <div style={{ fontSize: 18, color: node.active ? "#FFF" : "#0B1A42", fontWeight: 700 }}>{node.s}</div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  height: 360,
                  background: "#071436",
                  borderRadius: 22,
                  padding: "16px 20px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <ScalvexCandlestickChart
                  candles={SCENE5_CANDLES}
                  width={828}
                  height={328}
                  progress={aiProgress}
                  stopLossPrice={3594}
                />
                <div style={{ position: "absolute", left: 28, top: 18, fontSize: 18, fontWeight: 700, color: "#93C5FD" }}>
                  TP LOCKED • TANPA BAGI HASIL
                </div>
                <div style={{ position: "absolute", left: 28, bottom: 16, fontSize: 18, fontWeight: 700, color: "#FCA5A5" }}>
                  SL KETAT ANTI-MC
                </div>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene6CtaMandatory18: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 40800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: SNAP_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.04 },
        { frame: durationInFrames, zoom: 1.0 },
      ]}
      drift={1.5}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="zoom" curve="backSoft">
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div style={{ transform: `scale(${0.86 + orbPop * 0.14})` }}>
              <ScalvexOrb size={290} expression="confident" />
            </div>

            <VoSyncedReveal triggerMs={41000} sceneStartMs={sceneStartMs} direction="up" style={{ width: "100%" }}>
              <div style={{ ...GLASS_DARK, padding: 36, textAlign: "center" }}>
                <div style={{ fontSize: 22, color: "#93C5FD", fontWeight: 700 }}>XAUUSD SPECIALIST</div>
                <div style={{ fontSize: 62, color: "#FFF", fontWeight: 900, margin: "6px 0" }}>EA SCALVEX</div>
                <div style={{ fontSize: 24, color: "#DBEAFE", fontWeight: 600 }}>www.ea925.com</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={42100} sceneStartMs={sceneStartMs} direction="up" style={{ width: "100%" }}>
              <ScalvexShimmerPill label="ROBOT TRADING CANGGIH ANTI-MC" width={936} height={106} enterProgress={1} />
            </VoSyncedReveal>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};
