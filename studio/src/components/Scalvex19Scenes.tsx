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

const FLUID_SPRING = { damping: 16, stiffness: 150, mass: 0.9 };
const FLUID_EASE = Easing.bezier(...STYLE_THEME.easings.appleFluid);
const WHIP_EASE = Easing.bezier(0.82, 0, 0.18, 1);

const SCENE2_CANDLES: OhlcCandle[] = [
  { open: 3598, high: 3600.2, low: 3596.8, close: 3599.4 },
  { open: 3599.4, high: 3602.0, low: 3598.8, close: 3601.2 },
  { open: 3601.2, high: 3601.8, low: 3599.5, close: 3600.2 },
  { open: 3600.2, high: 3604.2, low: 3599.6, close: 3603.4 },
  { open: 3603.4, high: 3605.8, low: 3602.6, close: 3604.8 },
  { open: 3604.8, high: 3607.2, low: 3604.0, close: 3606.4 },
  { open: 3606.4, high: 3606.8, low: 3604.2, close: 3605.2 },
  { open: 3605.2, high: 3609.4, low: 3604.6, close: 3608.6 },
  { open: 3608.6, high: 3610.6, low: 3607.4, close: 3609.4 },
  { open: 3609.4, high: 3609.8, low: 3603.2, close: 3604.2 },
  { open: 3604.2, high: 3604.8, low: 3597.0, close: 3598.0, isSpike: true },
  { open: 3598.0, high: 3599.4, low: 3596.2, close: 3598.8 },
  { open: 3598.8, high: 3599.2, low: 3592.4, close: 3593.2, isSpike: true },
  { open: 3593.2, high: 3594.8, low: 3591.2, close: 3592.0 },
  { open: 3592.0, high: 3593.5, low: 3590.8, close: 3592.6 },
  { open: 3592.6, high: 3593.0, low: 3589.6, close: 3590.4 },
  { open: 3590.4, high: 3591.8, low: 3589.0, close: 3589.8 },
  { open: 3589.8, high: 3591.4, low: 3589.2, close: 3590.8 },
  { open: 3590.8, high: 3591.2, low: 3588.6, close: 3589.2 },
];

const SCENE5_CANDLES: OhlcCandle[] = [
  { open: 3596, high: 3598.2, low: 3594.8, close: 3597.4 },
  { open: 3597.4, high: 3600.2, low: 3596.8, close: 3599.4 },
  { open: 3599.4, high: 3600.0, low: 3597.6, close: 3598.4 },
  { open: 3598.4, high: 3602.2, low: 3597.8, close: 3601.4 },
  { open: 3601.4, high: 3603.6, low: 3600.6, close: 3602.8 },
  { open: 3602.8, high: 3603.2, low: 3600.0, close: 3601.0 },
  { open: 3601.0, high: 3605.4, low: 3600.4, close: 3604.6 },
  { open: 3604.6, high: 3607.0, low: 3603.8, close: 3606.0 },
  { open: 3606.0, high: 3606.4, low: 3603.6, close: 3604.6 },
  { open: 3604.6, high: 3609.4, low: 3604.0, close: 3608.6 },
  { open: 3608.6, high: 3610.8, low: 3607.8, close: 3609.8 },
  { open: 3609.8, high: 3610.2, low: 3607.4, close: 3608.4 },
  { open: 3608.4, high: 3613.0, low: 3608.0, close: 3612.2 },
  { open: 3612.2, high: 3614.6, low: 3611.4, close: 3613.6 },
  { open: 3613.6, high: 3616.0, low: 3612.6, close: 3615.0 },
  { open: 3615.0, high: 3616.0, low: 3613.2, close: 3614.2 },
  { open: 3614.2, high: 3618.2, low: 3613.8, close: 3617.6 },
];

export const Scene1WeeklyScoreboard: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const days = [
    { label: "SENIN", val: "+2.4%", loss: false },
    { label: "SELASA", val: "+1.8%", loss: false },
    { label: "RABU", val: "+3.1%", loss: false },
    { label: "KAMIS", val: "+1.5%", loss: false },
    { label: "JUMAT PAGI", val: "+2.0%", loss: false },
    { label: "1 KESALAHAN", val: "-12.8%", loss: true },
  ];

  // Synced to "hancur" @ 3420ms
  const wipeFrame = Math.max(0, Math.round(((absMs - 3420) / 1000) * fps));
  const wipePop = spring({
    frame: wipeFrame,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.78 },
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.03 },
        { frame: durationInFrames, zoom: 1.0 },
      ]}
      drift={0.65}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} immediateStart floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_LIGHT, padding: 36, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, color: "#0B1A42", fontWeight: 800 }}>REKAP MINGGUAN TRADER</span>
                <span style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", color: "#1E6BFF", padding: "8px 18px", borderRadius: 999, fontSize: 20, fontWeight: 800 }}>
                  WIN RATE 83%
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
                {days.map((d, idx) => {
                  const pop = d.loss
                    ? wipePop
                    : spring({
                        frame: Math.max(0, frame - idx * 6),
                        fps,
                        config: FLUID_SPRING,
                      });
                  return (
                    <div
                      key={d.label}
                      style={{
                        background: d.loss
                          ? "linear-gradient(135deg,#EF4444,#B91C1C)"
                          : "#EFF6FF",
                        border: d.loss ? "none" : "1px solid #BFDBFE",
                        borderRadius: 18,
                        padding: 18,
                        textAlign: "center",
                        transform: `scale(${0.86 + pop * 0.14})`,
                        opacity: Math.min(1, pop * 1.4),
                      }}
                    >
                      <div style={{ fontSize: 18, color: d.loss ? "#FECACA" : "#64748B" }}>{d.label}</div>
                      <div style={{ fontSize: 28, color: d.loss ? "#FFF" : "#1E6BFF", fontWeight: 900 }}>{d.val}</div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  background: "#EFF6FF",
                  border: "1px solid #BFDBFE",
                  borderRadius: 18,
                  padding: "18px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  opacity: Math.min(1, 0.35 + wipePop * 0.65),
                }}
              >
                <span style={{ fontSize: 20, color: "#0B1A42", fontWeight: 800 }}>5 HARI PROFIT (+10.8%) TERHAPUS</span>
                <span style={{ fontSize: 26, color: "#EF4444", fontWeight: 900 }}>NET: -2.0%</span>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene2ReversalChart: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7533 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Strictly start at 0 after transition-in (~7950ms), then sync to VO phrases:
  // "analisa yang sudah benar" (8660..9820ms) -> Blue candles (0 -> 0.48)
  // "sering berakhir minus hanya dalam beberapa menit" (9900..11850ms) -> Red reversal candles (0.48 -> 1.0)
  const chartP = interpolate(
    absMs,
    [7950, 9750, 10050, 11850],
    [0, 0.48, 0.50, 1.0],
    { easing: WHIP_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const isReversal = absMs >= 10050;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: durationInFrames, zoom: 1.03 },
      ]}
      drift={0.65}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="up" floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_DARK, padding: 36, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 24, color: "#FFF", fontWeight: 800 }}>XAUUSD • ANALISA AWAL BENAR</span>
                <span style={{ color: isReversal ? "#EF4444" : "#60A5FA", fontSize: 22, fontWeight: 800 }}>
                  {isReversal ? "REVERSAL" : "IN PROFIT"}
                </span>
              </div>

              <div
                style={{
                  height: 430,
                  background: "rgba(3,10,28,0.65)",
                  border: "1px solid rgba(96,165,250,0.25)",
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
                  stopLossPrice={3604}
                />
                <div style={{ position: "absolute", left: 28, top: 18, fontSize: 18, fontWeight: 700, color: "#93C5FD" }}>
                  ENTRY BUY • $3,604
                </div>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene3SlDrag3x: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 11967 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Synced 1:1 to "menggeser Stop Loss" (15040ms) and "lebih jauh sambil berharap" (16100ms)
  const step2P = spring({
    frame: Math.max(0, Math.round(((absMs - 14800) / 1000) * fps)),
    fps,
    config: FLUID_SPRING,
  });
  const step3P = spring({
    frame: Math.max(0, Math.round(((absMs - 16100) / 1000) * fps)),
    fps,
    config: FLUID_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: durationInFrames, zoom: 1.04 },
      ]}
      drift={0.65}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="zoom" floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_DANGER, padding: 36, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ fontSize: 22, color: "#FCA5A5", fontWeight: 700 }}>KEBIASAAN FATAL SAAT MINUS</div>

              <div style={{ background: "rgba(0,0,0,0.35)", border: "1px dashed rgba(147,197,253,0.4)", borderRadius: 18, padding: "20px 26px", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 24, color: "#93C5FD", fontWeight: 700 }}>SL AWAL: $3,602</span>
                <span style={{ fontSize: 24, color: "#60A5FA", fontWeight: 800 }}>-$120</span>
              </div>

              <div style={{ textAlign: "center", fontSize: 24, color: "#FBBF24", fontWeight: 900, opacity: step2P }}>
                ↓ DIGESER TURUN
              </div>

              <div
                style={{
                  background: "rgba(245,158,11,0.16)",
                  border: "1px dashed #FBBF24",
                  borderRadius: 18,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  transform: `translateY(${(1 - step2P) * -18}px)`,
                  opacity: step2P,
                }}
              >
                <span style={{ fontSize: 24, color: "#FDE68A", fontWeight: 700 }}>SL GESER 1: $3,596</span>
                <span style={{ fontSize: 24, color: "#FBBF24", fontWeight: 800 }}>-$680</span>
              </div>

              <div style={{ textAlign: "center", fontSize: 24, color: "#EF4444", fontWeight: 900, opacity: step3P }}>
                ↓ DIGESER LAGI
              </div>

              <div
                style={{
                  background: "rgba(239,68,68,0.28)",
                  border: "1.5px solid #EF4444",
                  borderRadius: 18,
                  padding: "22px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  transform: `translateY(${(1 - step3P) * -18}px)`,
                  opacity: step3P,
                }}
              >
                <span style={{ fontSize: 24, color: "#FFF", fontWeight: 800 }}>SL GESER 2: $3,588</span>
                <span style={{ fontSize: 28, color: "#EF4444", fontWeight: 900 }}>-$1,450</span>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene4EquityDrop: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 18367 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Synced 1:1 to VO:
  // 18750..20900ms ("Satu kebiasaan kecil itu cukup untuk") -> Blue climb (0 -> 0.70)
  // 20900..23340ms ("menghapus hasil profit berhari-hari dalam sekejap") -> Vertical plunge (0.70 -> 1.0)
  const curveP = interpolate(
    absMs,
    [18750, 20850, 21150, 23250],
    [0, 0.70, 0.72, 1.0],
    { easing: WHIP_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const balanceNow = Math.round(
    interpolate(curveP, [0, 0.7, 1], [10000, 11240, 9790], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const dashOffset = 920 * (1 - curveP);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0 },
        { frame: durationInFrames, zoom: 1.03 },
      ]}
      drift={0.65}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="left" floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <div style={{ ...GLASS_DARK, padding: 36, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 20, color: "#93C5FD" }}>SALDO AKUN</div>
                  <div style={{ fontSize: 48, color: curveP > 0.72 ? "#EF4444" : "#60A5FA", fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                    $11,240 → ${balanceNow.toLocaleString()}
                  </div>
                </div>
                <div style={{ background: "rgba(239,68,68,0.22)", color: "#FCA5A5", padding: "10px 20px", borderRadius: 14, fontSize: 22, fontWeight: 800 }}>
                  -12.8%
                </div>
              </div>

              <div style={{ height: 360, background: "rgba(3,10,28,0.62)", borderRadius: 22, overflow: "hidden" }}>
                <svg width="864" height="360" viewBox="0 0 864 360">
                  <defs>
                    <linearGradient id="eqBlue19" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(59,130,246,0.32)" />
                      <stop offset="100%" stopColor="rgba(59,130,246,0)" />
                    </linearGradient>
                  </defs>
                  <line x1="24" y1="90" x2="770" y2="90" stroke="rgba(255,255,255,0.08)" />
                  <text x="780" y="96" fill="#64748B" fontSize="16" fontWeight="700">$11.2k</text>
                  <line x1="24" y1="190" x2="770" y2="190" stroke="rgba(255,255,255,0.08)" />
                  <text x="780" y="196" fill="#64748B" fontSize="16" fontWeight="700">$10.5k</text>
                  <line x1="24" y1="290" x2="770" y2="290" stroke="rgba(255,255,255,0.08)" />
                  <text x="780" y="296" fill="#EF4444" fontSize="16" fontWeight="700">$9.8k</text>

                  <path d="M 40 280 L 160 245 L 280 210 L 400 165 L 520 115 L 620 80 L 620 340 L 40 340 Z" fill="url(#eqBlue19)" opacity={Math.min(1, curveP * 1.4)} />
                  <path
                    d="M 40 280 L 160 245 L 280 210 L 400 165 L 520 115 L 620 80 L 700 310 L 770 325"
                    fill="none"
                    stroke={curveP > 0.72 ? "#EF4444" : "#60A5FA"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="920"
                    strokeDashoffset={dashOffset}
                  />
                  {curveP > 0.65 && <circle cx="620" cy="80" r="10" fill="#60A5FA" />}
                  {curveP > 0.85 && <circle cx="700" cy="310" r="14" fill="#EF4444" />}
                </svg>
              </div>
            </div>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};

export const Scene5LockedTerminal: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 28200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  // Segmented VO-synced bursts (non-monotonic!):
  // 28600..33280ms ("EA Scalvex mengeksekusi aturan XAUUSD dalam 3 detik") -> 0..0.52
  // 33300..36800ms ("Stop Loss dan Take Profit otomatis") -> 0.52..0.85
  // 37060..42500ms ("Bekerja 24 jam 7 hari... adaptif 2 arah") -> 0.85..1.0
  const aiP = interpolate(
    absMs,
    [28600, 33000, 33400, 36800, 37200, 42200],
    [0, 0.52, 0.55, 0.85, 0.87, 1.0],
    { easing: FLUID_EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const b1 = absMs >= 37060;
  const b2 = absMs >= 39460;
  const b3 = absMs >= 42000;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, rotateY: -1.5 },
        { frame: durationInFrames, zoom: 1.03, rotateY: 1.0 },
      ]}
      drift={0.65}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="right" floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={STAGE_WRAP}>
            <ScalvexTiltedCard rotateY={-4} width={936} style={{ padding: 36 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 26, color: "#0B1A42", fontWeight: 900 }}>EA SCALVEX • ZERO EMOSI</div>
                  <div style={{ background: "#1E6BFF", color: "#FFF", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 800 }}>
                    SL LOCKED
                  </div>
                </div>

                <div
                  style={{
                    height: 340,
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
                    height={308}
                    progress={aiP}
                    stopLossPrice={3595}
                  />
                  <div style={{ position: "absolute", left: 28, top: 18, fontSize: 18, fontWeight: 700, color: "#93C5FD" }}>
                    TP OTOMATIS • 3 DETIK
                  </div>
                  <div style={{ position: "absolute", left: 28, bottom: 16, fontSize: 18, fontWeight: 700, color: "#FCA5A5" }}>
                    SL TERKUNCI (TIDAK DIGESER)
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  <div style={{ background: b1 ? "#1E6BFF" : "#EFF6FF", borderRadius: 14, padding: 14, textAlign: "center", fontSize: 19, fontWeight: 800, color: b1 ? "#FFF" : "#0B1A42" }}>
                    24 JAM / 7 HARI
                  </div>
                  <div style={{ background: b2 ? "#1E6BFF" : "#EFF6FF", borderRadius: 14, padding: 14, textAlign: "center", fontSize: 19, fontWeight: 800, color: b2 ? "#FFF" : "#0B1A42" }}>
                    DATA HISTORIS
                  </div>
                  <div style={{ background: b3 ? "#1E6BFF" : "#EFF6FF", borderRadius: 14, padding: 14, textAlign: "center", fontSize: 19, fontWeight: 800, color: b3 ? "#FFF" : "#0B1A42" }}>
                    RP 0 MEMBER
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

export const Scene6CtaMandatory19: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const orbPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: FLUID_SPRING,
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.03 },
        { frame: durationInFrames, zoom: 1.0 },
      ]}
      drift={0.6}
    >
      <SceneMotionWrapper durationInFrames={durationInFrames} enterDirection="zoom" floatAmplitude={1.5} curve="expoOut">
        <div style={FULL_CANVAS}>
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 340,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                marginBottom: -14,
                transform: `scale(${0.92 + orbPop * 0.08})`,
              }}
            >
              <ScalvexOrb size={215} blurred style={{ position: "absolute", left: 70, bottom: 12, opacity: 0.52 }} />
              <ScalvexOrb size={215} blurred style={{ position: "absolute", right: 70, bottom: 12, opacity: 0.52 }} />
              <ScalvexOrb size={300} withTie expression="confident" />
            </div>

            <VoSyncedReveal triggerMs={44860} sceneStartMs={sceneStartMs} direction="up" style={{ width: "100%" }}>
              <div style={{ ...GLASS_DARK, padding: 32, textAlign: "center" }}>
                <div style={{ fontSize: 20, color: "#93C5FD", fontWeight: 700 }}>XAUUSD SPECIALIST</div>
                <div style={{ fontSize: 58, color: "#FFF", fontWeight: 900 }}>EA SCALVEX</div>
                <div style={{ fontSize: 22, color: "#DBEAFE", fontWeight: 600 }}>www.ea925.com</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={46000} sceneStartMs={sceneStartMs} direction="up" style={{ width: "100%" }}>
              <ScalvexShimmerPill label="ROBOT TRADING CANGGIH ANTI-MC" width={936} height={106} enterProgress={1} />
            </VoSyncedReveal>
          </div>
        </div>
      </SceneMotionWrapper>
    </CameraRig>
  );
};
