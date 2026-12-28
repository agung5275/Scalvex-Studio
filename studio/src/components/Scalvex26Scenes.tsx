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

function formatRupiah(val: number): string {
  return Math.round(val)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatDollar(val: number): string {
  return Math.round(val)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// ============================================================================
// SCENE 1 (0ms - 7020ms): TILTED 2.5D INVOICE STACK (Light + Floor)
// ============================================================================
export const Scene1InvoiceStack: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Counters strictly start at 0 synced to VO timestamps
  const memberFeeProg = msProgress(absMs, 1000, 1960, EXPO_OUT);
  const memberFeeVal = Math.round(1500000 * memberFeeProg);

  const profitCutProg = msProgress(absMs, 2760, 3840, EXPO_OUT);
  const profitCutVal = Math.round(30 * profitCutProg);

  const drainProg = msProgress(absMs, 5240, 6680, EXPO_OUT);
  const drainPct = Math.round(68 * drainProg);

  const badgePulse = 1 + Math.sin(frame / 5) * 0.04 * drainProg;
  const sheenOffset = interpolate(absMs, [0, 7000], [-35, 125], {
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
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2800, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 5400, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 20 }}>
            <div
              style={{
                width: "100%",
                transform: `perspective(1050px) rotateY(4.5deg) scale(${0.95 + 0.05 * entrySpring})`,
                position: "relative",
              }}
            >
              {/* Layered 2.5D Back Sheets */}
              <div
                style={{
                  position: "absolute",
                  inset: "-18px 18px 18px -18px",
                  borderRadius: 30,
                  background: "rgba(15, 58, 194, 0.16)",
                  border: "1.5px solid rgba(255, 255, 255, 0.65)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: "-9px 9px 9px -9px",
                  borderRadius: 30,
                  background: "rgba(255, 255, 255, 0.56)",
                  border: "1.5px solid rgba(255, 255, 255, 0.88)",
                }}
              />

              {/* Main Tilted Invoice Card */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  position: "relative",
                  padding: "36px 34px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                  overflow: "hidden",
                }}
              >
                {/* Moving Specular Sheen */}
                <div
                  style={{
                    position: "absolute",
                    top: "-20%",
                    bottom: "-20%",
                    left: `${sheenOffset}%`,
                    width: "30%",
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "2px dashed rgba(15, 58, 194, 0.22)",
                    paddingBottom: 18,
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
                      TAGIHAN ROBOT TRADING #042
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#0B1A42",
                      }}
                    >
                      Beban Rutin Akun Gold
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#DC2626",
                      color: "#FFFFFF",
                      fontSize: 15,
                      fontWeight: 900,
                      padding: "8px 18px",
                      borderRadius: 12,
                      transform: `scale(${badgePulse})`,
                      boxShadow: "0 8px 20px rgba(220, 38, 38, 0.28)",
                    }}
                  >
                    TERPOTONG
                  </span>
                </div>

                {/* Row 1: Biaya Member Bulanan (1000..2040ms) */}
                <VoSyncedReveal
                  triggerMs={1000}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="up"
                  distance={20}
                >
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.08)",
                      border: "1.5px solid rgba(239, 68, 68, 0.30)",
                      borderRadius: 20,
                      padding: "22px 26px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#64748B",
                        }}
                      >
                        TAGIHAN TETAP
                      </div>
                      <div
                        style={{
                          fontSize: 23,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Biaya Member Bulanan
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: "#DC2626",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      -Rp {formatRupiah(memberFeeVal)}
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Row 2: Potongan Profit Bagi Hasil (2760..3980ms) */}
                <VoSyncedReveal
                  triggerMs={2760}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="up"
                  distance={20}
                >
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.08)",
                      border: "1.5px solid rgba(239, 68, 68, 0.30)",
                      borderRadius: 20,
                      padding: "22px 26px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: "#64748B",
                        }}
                      >
                        POTONGAN PROFIT
                      </div>
                      <div
                        style={{
                          fontSize: 23,
                          fontWeight: 900,
                          color: "#0B1A42",
                        }}
                      >
                        Potongan Profit Bagi Hasil
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 36,
                        fontWeight: 900,
                        color: "#DC2626",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      -{profitCutVal}%
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Row 3: Modal Akun Tergerus -68% (5240..6780ms) */}
                <VoSyncedReveal
                  triggerMs={5240}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                  direction="scale"
                >
                  <div
                    style={{
                      background:
                        "linear-gradient(145deg, #3B0910 0%, #170408 100%)",
                      border: "2px solid #EF4444",
                      borderRadius: 22,
                      padding: "26px 28px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      boxShadow: "0 18px 38px rgba(220, 38, 38, 0.25)",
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
                            fontSize: 14,
                            fontWeight: 800,
                            color: "#FCA5A5",
                          }}
                        >
                          KONDISI AKHIR
                        </div>
                        <div
                          style={{
                            fontSize: 26,
                            fontWeight: 900,
                            color: "#FFFFFF",
                          }}
                        >
                          Modal Akun Tergerus
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 40,
                          fontWeight: 900,
                          color: "#EF4444",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        -{drainPct}%
                      </div>
                    </div>

                    {/* Equity Drain Progress Bar starting strictly from 0 */}
                    <div
                      style={{
                        width: "100%",
                        height: 10,
                        borderRadius: 99,
                        background: "rgba(255, 255, 255, 0.14)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${drainPct}%`,
                          height: "100%",
                          borderRadius: 99,
                          background:
                            "linear-gradient(90deg, #F87171 0%, #DC2626 100%)",
                        }}
                      />
                    </div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            {/* Anchored Status Footer */}
            <div
              style={{
                width: "100%",
                background: "#0B1A42",
                borderRadius: 22,
                padding: "20px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: "1.5px solid rgba(147, 197, 253, 0.42)",
                boxShadow: "0 18px 40px rgba(11, 26, 66, 0.28)",
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 700, color: "#BFDBFE" }}>
                BIAYA RUTIN + BAGI HASIL
              </span>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#F87171" }}>
                SALDO TERUS MENYUSUT
              </span>
            </div>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 2 (7000ms - 17500ms): DUAL METER CONTRAST 100% VS 0% (Dark)
// ============================================================================
export const Scene2DualMeterContrast: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 7000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Both gauges start strictly at 0 AFTER 14-frame transition (7000 + 480 = 7480ms)
  const costFillProg = msProgress(absMs, 7480, 8680, EXPO_OUT);
  const costPct = Math.round(100 * costFillProg);
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const costDashOffset = circumference * (1 - costFillProg);

  // Protection ring sweeps briefly from 0 then stalls at 0% KOSONG
  const protScanProg = msProgress(absMs, 7600, 9200, EXPO_OUT);

  // Active VO highlight windows:
  // 1) "robot berbiaya mahal" (7320..8540ms) + "makin mahal tarif langganan" (12620..14360ms)
  const costFocus1 = interpolate(absMs, [7320, 7650, 8540, 8880], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: FLUID_EASE,
  });
  const costFocus2 = interpolate(
    absMs,
    [12620, 12950, 14360, 14680],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: FLUID_EASE,
    }
  );
  const costHighlight = Math.max(costFocus1, costFocus2);

  // 2) "akun emas terkuras" (9360..10440ms) + "makin kuat pula perlindungan modal" (14680..17500ms)
  const protFocus1 = interpolate(
    absMs,
    [9360, 9660, 10440, 10900],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: FLUID_EASE,
    }
  );
  const protFocus2 = msProgress(absMs, 14680, 15400, EXPO_OUT);
  const protHighlight = Math.max(protFocus1, protFocus2);

  const warningPulse = 0.72 + 0.28 * Math.sin(frame / 4);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7680, zoom: 1.024, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Left Meter: Tarif Langganan 100% MAHAL */}
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "32px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                  textAlign: "center",
                  borderColor: `rgba(96, 165, 250, ${(0.36 + 0.64 * costHighlight).toFixed(2)})`,
                  boxShadow: `0 28px 64px rgba(2, 6, 23, 0.72), 0 0 ${Math.round(36 * costHighlight)}px rgba(59, 130, 246, ${(0.45 * costHighlight).toFixed(2)})`,
                  transform: `scale(${1 + 0.03 * costHighlight})`,
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#93C5FD",
                    letterSpacing: "0.05em",
                  }}
                >
                  TARIF LANGGANAN
                </div>
                <svg width={240} height={240} viewBox="0 0 240 240">
                  <circle
                    cx={120}
                    cy={120}
                    r={radius}
                    fill="none"
                    stroke="rgba(147, 197, 253, 0.16)"
                    strokeWidth={20}
                  />
                  <circle
                    cx={120}
                    cy={120}
                    r={radius}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={20}
                    strokeDasharray={circumference}
                    strokeDashoffset={costDashOffset}
                    strokeLinecap="round"
                    transform="rotate(-90 120 120)"
                  />
                  <text
                    x={120}
                    y={114}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={48}
                    fontWeight={900}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {costPct}%
                  </text>
                  <text
                    x={120}
                    y={148}
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize={18}
                    fontWeight={800}
                  >
                    MAHAL
                  </text>
                </svg>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#DBEAFE",
                  }}
                >
                  Tagihan Penuh Setiap Bulan
                </div>
              </div>

              {/* Right Meter: Perlindungan Modal 0% KOSONG */}
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "32px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                  textAlign: "center",
                  borderColor: `rgba(239, 68, 68, ${(0.48 + 0.52 * protHighlight).toFixed(2)})`,
                  boxShadow: `0 28px 64px rgba(0, 0, 0, 0.76), 0 0 ${Math.round(38 * protHighlight)}px rgba(239, 68, 68, ${(0.48 * protHighlight).toFixed(2)})`,
                  transform: `scale(${1 + 0.03 * protHighlight})`,
                }}
              >
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#FECACA",
                    letterSpacing: "0.05em",
                  }}
                >
                  PERLINDUNGAN MODAL
                </div>
                <svg width={240} height={240} viewBox="0 0 240 240">
                  <circle
                    cx={120}
                    cy={120}
                    r={radius}
                    fill="none"
                    stroke="rgba(239, 68, 68, 0.24)"
                    strokeWidth={20}
                    strokeDasharray="12 10"
                    transform={`rotate(${-90 + protScanProg * 45} 120 120)`}
                  />
                  <circle
                    cx={120}
                    cy={120}
                    r={64 * Math.max(0.01, protScanProg)}
                    fill="rgba(239, 68, 68, 0.14)"
                  />
                  <text
                    x={120}
                    y={114}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontSize={52}
                    fontWeight={900}
                  >
                    0%
                  </text>
                  <text
                    x={120}
                    y={148}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={18}
                    fontWeight={800}
                  >
                    KOSONG
                  </text>
                </svg>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#FECACA",
                  }}
                >
                  Tanpa Sistem Anti-MC
                </div>
              </div>
            </div>

            {/* Mid Telemetry Bar synced to "akun emas terkuras" (9360..10440ms) */}
            <VoSyncedReveal
              triggerMs={9360}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "20px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderColor:
                    protFocus1 > 0.2
                      ? "#EF4444"
                      : "rgba(147, 197, 253, 0.36)",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 800, color: "#DBEAFE" }}>
                  PASAR BERGEJOLAK TANPA PENGAMAN
                </span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: "#FCA5A5",
                    background: "rgba(239, 68, 68, 0.22)",
                    border: "1px solid rgba(239, 68, 68, 0.55)",
                    padding: "6px 16px",
                    borderRadius: 12,
                  }}
                >
                  AKUN EMAS TERKURAS
                </span>
              </div>
            </VoSyncedReveal>

            {/* Bottom Warning Strip highlighted on "makin kuat pula perlindungan modal" (14680..17500ms) */}
            <VoSyncedReveal
              triggerMs={14680}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              direction="scale"
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "rgba(239, 68, 68, 0.20)",
                  border: "2px solid #EF4444",
                  borderRadius: 24,
                  padding: "26px 32px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: `0 20px 44px rgba(239, 68, 68, ${(0.24 * warningPulse).toFixed(2)})`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#FCA5A5",
                    }}
                  >
                    PERINGATAN
                  </div>
                  <div
                    style={{
                      fontSize: 23,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    HARGA MAHAL BUKAN JAMINAN AMAN
                  </div>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    fontSize: 22,
                    fontWeight: 900,
                    padding: "10px 20px",
                    borderRadius: 14,
                  }}
                >
                  RISIKO TINGGI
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
// SCENE 3 (17467ms - 21880ms): UNHEDGED 5-LAYER CRASH OHLC (Danger)
// ============================================================================
type OhlcBar = {
  x: number;
  wTop: number;
  wBot: number;
  bTop: number;
  bH: number;
  up: boolean;
};

const S3_CRASH_CANDLES: OhlcBar[] = [
  { x: 34, wTop: 48, wBot: 88, bTop: 56, bH: 22, up: true },
  { x: 72, wTop: 54, wBot: 104, bTop: 64, bH: 28, up: false },
  { x: 110, wTop: 84, wBot: 136, bTop: 92, bH: 34, up: false },
  { x: 148, wTop: 108, wBot: 148, bTop: 116, bH: 18, up: true },
  { x: 186, wTop: 118, wBot: 176, bTop: 128, bH: 38, up: false },
  { x: 224, wTop: 158, wBot: 218, bTop: 168, bH: 36, up: false },
  { x: 262, wTop: 186, wBot: 224, bTop: 194, bH: 16, up: true },
  { x: 300, wTop: 196, wBot: 252, bTop: 206, bH: 34, up: false },
  { x: 338, wTop: 228, wBot: 278, bTop: 238, bH: 28, up: false },
  { x: 376, wTop: 238, wBot: 306, bTop: 246, bH: 46, up: false },
  { x: 414, wTop: 274, wBot: 316, bTop: 282, bH: 18, up: true },
  { x: 452, wTop: 284, wBot: 344, bTop: 294, bH: 38, up: false },
  { x: 490, wTop: 316, wBot: 362, bTop: 324, bH: 26, up: false },
  { x: 528, wTop: 316, wBot: 386, bTop: 322, bH: 48, up: false },
  { x: 566, wTop: 354, wBot: 394, bTop: 362, bH: 16, up: true },
  { x: 604, wTop: 364, wBot: 414, bTop: 372, bH: 30, up: false },
  { x: 642, wTop: 384, wBot: 444, bTop: 392, bH: 40, up: false },
  { x: 680, wTop: 416, wBot: 462, bTop: 424, bH: 28, up: false },
  { x: 718, wTop: 436, wBot: 482, bTop: 446, bH: 26, up: false },
  { x: 756, wTop: 454, wBot: 494, bTop: 462, bH: 22, up: false },
];

const S3_LAYERS = [
  { x: 110, y: 92, label: "BUY #1 (3,646)", threshold: 0.1 },
  { x: 224, y: 168, label: "BUY #2 (3,633)", threshold: 0.26 },
  { x: 376, y: 246, label: "BUY #3 (3,621)", threshold: 0.48 },
  { x: 528, y: 322, label: "BUY #4 (3,608)", threshold: 0.68 },
  { x: 642, y: 392, label: "BUY #5 (3,598)", threshold: 0.82 },
];

export const Scene3UnhedgedCrashOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 17467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles draw strictly from 0 after 14-frame transition (17467 + 480 = 17947ms)
  const crashProg = msProgress(absMs, 17950, 21450, FLUID_EASE);
  const tickerProg = msProgress(absMs, 18620, 21660, EXPO_OUT);
  const lossDollar = Math.round(1640 * tickerProg);
  const activeLayerCount = S3_LAYERS.filter((l) => crashProg >= l.threshold).length;
  const livePrice = (3650 - 58 * crashProg).toFixed(1);
  const livePriceY = interpolate(crashProg, [0, 1], [62, 460], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle camera shake as later BUY layers get trapped in steep drop
  const shakeEnv = interpolate(absMs, [20200, 20600, 21500], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = Math.sin(frame * 2.3) * 6 * shakeEnv;

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 2000, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 4000, zoom: 1.025, y: -4, curve: "expoOut" },
          ]}
        >
          <div
            style={{
              ...STAGE_WRAP,
              gap: 16,
              transform: `translateX(${shakeX}px)`,
            }}
          >
            {/* Main Unhedged 5-Layer Crash OHLC Terminal */}
            <div
              style={{
                ...GLASS_DANGER,
                padding: "26px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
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
                <span
                  style={{ fontSize: 19, fontWeight: 800, color: "#FECACA" }}
                >
                  XAU/USD • ROBOT TANPA SL &amp; SENTIMEN
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "6px 14px",
                    borderRadius: 10,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {activeLayerCount} LAYER NYANGKUT
                </span>
              </div>

              <svg
                width={880}
                height={510}
                viewBox="0 0 880 510"
                style={{ width: "100%", height: "auto" }}
              >
                {/* Grid & Y-Axis Ticks at x=790 */}
                <line
                  x1={20}
                  y1={60}
                  x2={778}
                  y2={60}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={66} fill="#FECACA" fontSize={17} fontWeight={700}>
                  3,650
                </text>
                <line
                  x1={20}
                  y1={185}
                  x2={778}
                  y2={185}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={191} fill="#FECACA" fontSize={17} fontWeight={700}>
                  3,630
                </text>
                <line
                  x1={20}
                  y1={310}
                  x2={778}
                  y2={310}
                  stroke="rgba(254, 202, 202, 0.14)"
                />
                <text x={790} y={316} fill="#FECACA" fontSize={17} fontWeight={700}>
                  3,610
                </text>
                <line
                  x1={20}
                  y1={435}
                  x2={778}
                  y2={435}
                  stroke="rgba(239, 68, 68, 0.28)"
                />
                <text x={790} y={441} fill="#EF4444" fontSize={17} fontWeight={900}>
                  3,592
                </text>

                {/* 5 Stacking Losing BUY Layer Dashed Lines */}
                {S3_LAYERS.map((layer, idx) => {
                  const lp = interpolate(
                    crashProg,
                    [layer.threshold, layer.threshold + 0.08],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  if (lp <= 0.01) return null;
                  const lineX2 = layer.x + (778 - layer.x) * lp;
                  return (
                    <g key={idx} opacity={lp}>
                      <line
                        x1={layer.x}
                        y1={layer.y}
                        x2={lineX2}
                        y2={layer.y}
                        stroke={idx >= 3 ? "#EF4444" : "#F87171"}
                        strokeWidth={idx >= 3 ? 2.5 : 2}
                        strokeDasharray="6 5"
                      />
                      <text
                        x={layer.x + 8}
                        y={layer.y - 8}
                        fill={idx >= 3 ? "#FCA5A5" : "#FECACA"}
                        fontSize={14}
                        fontWeight={800}
                      >
                        {layer.label}
                      </text>
                    </g>
                  );
                })}

                {/* 20 Tight Crash OHLC Candles (x=34..756) */}
                {S3_CRASH_CANDLES.map((c, idx) => {
                  const threshold = idx / S3_CRASH_CANDLES.length;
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
                        strokeWidth={2.6}
                        strokeLinecap="round"
                      />
                      <rect
                        x={c.x - 10}
                        y={c.bTop}
                        width={20}
                        height={c.bH}
                        rx={3}
                        fill={color}
                      />
                    </g>
                  );
                })}

                {/* Entry Dots */}
                {S3_LAYERS.map((layer, idx) => {
                  const lp = interpolate(
                    crashProg,
                    [layer.threshold, layer.threshold + 0.08],
                    [0, 1],
                    {
                      easing: EXPO_OUT,
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }
                  );
                  if (lp <= 0.05) return null;
                  return (
                    <circle
                      key={`dot-${idx}`}
                      cx={layer.x}
                      cy={layer.y}
                      r={7 * lp}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  );
                })}

                {/* Live Price Pill */}
                <g transform={`translate(780, ${livePriceY})`}>
                  <rect
                    x={0}
                    y={0}
                    width={92}
                    height={28}
                    rx={6}
                    fill="#EF4444"
                  />
                  <text
                    x={46}
                    y={19}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={15}
                    fontWeight={800}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {livePrice}
                  </text>
                </g>
              </svg>
            </div>

            {/* Active Ticker Synced to "potongan bulanan tetap berjalan walau akun sedang rugi" (18620..21660ms) */}
            <VoSyncedReveal
              triggerMs={18620}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "24px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    POTONGAN BULANAN TETAP JALAN
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#FCA5A5",
                      marginTop: 2,
                    }}
                  >
                    5 Layer BUY mengambang tanpa Stop Loss
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 42,
                    fontWeight: 900,
                    color: "#EF4444",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -${formatDollar(lossDollar)}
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
// SCENE 4 (21867ms - 26620ms): MONTHLY FEE WATERFALL (Dark)
// ============================================================================
export const Scene4FeeWaterfall: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 21867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Waterfall bars animate strictly from 0 after 14-frame transition (21867 + 480 = 22347ms)
  const b1 = msProgress(absMs, 22350, 22850, EXPO_OUT);
  const b2 = msProgress(absMs, 22900, 23500, EXPO_OUT);
  const b3 = msProgress(absMs, 23550, 24150, EXPO_OUT);
  const b4 = msProgress(absMs, 24200, 24800, EXPO_OUT);
  const b5 = msProgress(absMs, 24850, 25600, EXPO_OUT);

  const totalDeduction = (1.5 * (b2 + b3 + b4)).toFixed(1);
  const stripPulse = 0.72 + 0.28 * Math.sin(frame / 4);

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
            { ms: 4600, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            {/* Waterfall Kebocoran Modal Card */}
            <div
              style={{
                ...GLASS_DARK,
                padding: "30px 30px",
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
                      letterSpacing: "0.04em",
                    }}
                  >
                    KALKULASI 3 BULAN SAAT MARKET MERAH
                  </div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Waterfall Kebocoran Modal
                  </div>
                </div>
                <span
                  style={{
                    background: "#DC2626",
                    color: "#FFFFFF",
                    fontSize: 18,
                    fontWeight: 900,
                    padding: "8px 18px",
                    borderRadius: 12,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  -Rp {totalDeduction} JUTA
                </span>
              </div>

              <svg
                width={860}
                height={400}
                viewBox="0 0 860 400"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <linearGradient id="modalGrad26" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#1E40AF" />
                  </linearGradient>
                </defs>

                {/* Baseline Axis */}
                <line
                  x1={20}
                  y1={340}
                  x2={840}
                  y2={340}
                  stroke="rgba(147, 197, 253, 0.35)"
                  strokeWidth={2}
                />

                {/* Bar 1: Modal Awal grows upward from baseline y=340 */}
                <rect
                  x={34}
                  y={340 - 286 * b1}
                  width={134}
                  height={286 * b1}
                  rx={14}
                  fill="url(#modalGrad26)"
                />
                <g opacity={b1}>
                  <text
                    x={101}
                    y={40}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={18}
                    fontWeight={900}
                  >
                    MODAL AWAL
                  </text>
                  <text
                    x={101}
                    y={372}
                    textAnchor="middle"
                    fill="#93C5FD"
                    fontSize={16}
                    fontWeight={800}
                  >
                    START
                  </text>
                </g>

                {/* Connector 1 -> 2 */}
                {b2 > 0.02 && (
                  <line
                    x1={168}
                    y1={54}
                    x2={168 + 38 * b2}
                    y2={54}
                    stroke="#F87171"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}

                {/* Bar 2: BLN 1 -Rp 1.5jt */}
                <rect
                  x={206}
                  y={54}
                  width={134}
                  height={72 * b2}
                  rx={12}
                  fill="#EF4444"
                />
                <g opacity={b2}>
                  <text
                    x={273}
                    y={40}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={17}
                    fontWeight={900}
                  >
                    -Rp 1.5jt
                  </text>
                  <text
                    x={273}
                    y={96}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={14}
                    fontWeight={800}
                  >
                    MEMBER
                  </text>
                  <text
                    x={273}
                    y={372}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={16}
                    fontWeight={800}
                  >
                    BLN 1
                  </text>
                </g>

                {/* Connector 2 -> 3 */}
                {b3 > 0.02 && (
                  <line
                    x1={340}
                    y1={126}
                    x2={340 + 38 * b3}
                    y2={126}
                    stroke="#F87171"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}

                {/* Bar 3: BLN 2 -Rp 1.5jt */}
                <rect
                  x={378}
                  y={126}
                  width={134}
                  height={72 * b3}
                  rx={12}
                  fill="#EF4444"
                />
                <g opacity={b3}>
                  <text
                    x={445}
                    y={114}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={17}
                    fontWeight={900}
                  >
                    -Rp 1.5jt
                  </text>
                  <text
                    x={445}
                    y={168}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={14}
                    fontWeight={800}
                  >
                    MEMBER
                  </text>
                  <text
                    x={445}
                    y={372}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={16}
                    fontWeight={800}
                  >
                    BLN 2
                  </text>
                </g>

                {/* Connector 3 -> 4 */}
                {b4 > 0.02 && (
                  <line
                    x1={512}
                    y1={198}
                    x2={512 + 38 * b4}
                    y2={198}
                    stroke="#F87171"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}

                {/* Bar 4: BLN 3 -Rp 1.5jt */}
                <rect
                  x={550}
                  y={198}
                  width={134}
                  height={72 * b4}
                  rx={12}
                  fill="#EF4444"
                />
                <g opacity={b4}>
                  <text
                    x={617}
                    y={186}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize={17}
                    fontWeight={900}
                  >
                    -Rp 1.5jt
                  </text>
                  <text
                    x={617}
                    y={240}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={14}
                    fontWeight={800}
                  >
                    MEMBER
                  </text>
                  <text
                    x={617}
                    y={372}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize={16}
                    fontWeight={800}
                  >
                    BLN 3
                  </text>
                </g>

                {/* Connector 4 -> 5 */}
                {b5 > 0.02 && (
                  <line
                    x1={684}
                    y1={270}
                    x2={684 + 38 * b5}
                    y2={270}
                    stroke="#F87171"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                )}

                {/* Bar 5: Sisa Kritis */}
                <rect
                  x={722}
                  y={340 - 70 * b5}
                  width={110}
                  height={70 * b5}
                  rx={12}
                  fill="rgba(239, 68, 68, 0.28)"
                  stroke="#EF4444"
                  strokeWidth={3}
                />
                <g opacity={b5}>
                  <text
                    x={777}
                    y={256}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontSize={17}
                    fontWeight={900}
                  >
                    KRITIS
                  </text>
                  <text
                    x={777}
                    y={372}
                    textAnchor="middle"
                    fill="#EF4444"
                    fontSize={16}
                    fontWeight={900}
                  >
                    SISA
                  </text>
                </g>
              </svg>
            </div>

            {/* Telemetry Strip synced to "tidak membaca sentimen pasar dan tanpa pengaman per transaksi" (23300..26620ms) */}
            <VoSyncedReveal
              triggerMs={23300}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DANGER,
                  padding: "24px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: `0 20px 48px rgba(239, 68, 68, ${(0.22 * stripPulse).toFixed(2)})`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    NO SENTIMENT • TANPA PENGAMAN
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#FCA5A5",
                      marginTop: 2,
                    }}
                  >
                    Akun merah, biaya tetap jalan per transaksi
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    background: "#DC2626",
                    padding: "10px 18px",
                    borderRadius: 12,
                  }}
                >
                  TERKURAS 2X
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
// SCENE 5 (26600ms - 36660ms): SIDE-BY-SIDE SPEC TABLE (Light + Floor)
// ============================================================================
export const Scene5SideBySideSpec: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 26600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Left conventional rows appear after transition (27080ms)
  const leftP = msProgress(absMs, 27080, 28300, EXPO_OUT);
  // Highlight pulse on right card when "EA Scalvex" & "Rp 0" are spoken (32360..36660ms)
  const rightFocus = msProgress(absMs, 32360, 33600, EXPO_OUT);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={FLOOR_HORIZON} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 7200, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 18 }}>
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: "1fr 1.12fr",
                gap: 18,
                alignItems: "stretch",
                opacity: entrySpring,
                transform: `scale(${0.95 + 0.05 * entrySpring})`,
              }}
            >
              {/* Left: Robot Berbiaya (Dim Red X items) */}
              <div
                style={{
                  ...GLASS_LIGHT,
                  padding: "30px 24px",
                  opacity: 0.92,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    borderBottom: "2px solid #CBD5E1",
                    paddingBottom: 14,
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#64748B",
                    }}
                  >
                    KONVENSIONAL
                  </div>
                  <div
                    style={{
                      fontSize: 26,
                      fontWeight: 900,
                      color: "#334155",
                    }}
                  >
                    Robot Berbiaya
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    fontSize: 18,
                    fontWeight: 700,
                    opacity: leftP,
                    transform: `translateY(${(1 - leftP) * 14}px)`,
                  }}
                >
                  <div
                    style={{
                      background: "#F1F5F9",
                      color: "#475569",
                      padding: "16px 16px",
                      borderRadius: 14,
                    }}
                  >
                    ✕ Multi-pair tidak spesifik
                  </div>
                  <div
                    style={{
                      background: "#FEE2E2",
                      color: "#B91C1C",
                      padding: "16px 16px",
                      borderRadius: 14,
                    }}
                  >
                    ✕ Tanpa Sistem Anti-MC
                  </div>
                  <div
                    style={{
                      background: "#FEE2E2",
                      color: "#B91C1C",
                      padding: "16px 16px",
                      borderRadius: 14,
                    }}
                  >
                    ✕ Biaya Member Bulanan
                  </div>
                  <div
                    style={{
                      background: "#FEE2E2",
                      color: "#B91C1C",
                      padding: "16px 16px",
                      borderRadius: 14,
                    }}
                  >
                    ✕ Potongan Bagi Hasil
                  </div>
                </div>
              </div>

              {/* Right: EA Scalvex UNGGUL (Bright Cobalt Glass Card) */}
              <div
                style={{
                  background:
                    "linear-gradient(155deg, #0E3494 0%, #06143E 100%)",
                  border: "2.5px solid #FFFFFF",
                  borderRadius: 30,
                  padding: "30px 26px",
                  boxShadow: `0 30px 64px rgba(15, 58, 194, ${(0.34 + 0.16 * rightFocus).toFixed(2)})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  transform: `scale(${1 + 0.025 * rightFocus})`,
                }}
              >
                <div
                  style={{
                    borderBottom: "2px solid rgba(147, 197, 253, 0.28)",
                    paddingBottom: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#93C5FD",
                      }}
                    >
                      AI KHUSUS GOLD
                    </div>
                    <div
                      style={{
                        fontSize: 28,
                        fontWeight: 900,
                        color: "#FFFFFF",
                      }}
                    >
                      EA Scalvex
                    </div>
                  </div>
                  <span
                    style={{
                      background: "#1E6BFF",
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 900,
                      padding: "6px 14px",
                      borderRadius: 99,
                    }}
                  >
                    UNGGUL
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#FFFFFF",
                  }}
                >
                  <VoSyncedReveal
                    triggerMs={28620}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                    direction="right"
                    distance={18}
                  >
                    <div
                      style={{
                        background: "rgba(30, 107, 255, 0.28)",
                        border: "1px solid #60A5FA",
                        padding: "16px 16px",
                        borderRadius: 14,
                      }}
                    >
                      ✓ Khusus XAU/USD (Gold)
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal
                    triggerMs={29600}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                    direction="right"
                    distance={18}
                  >
                    <div
                      style={{
                        background: "rgba(30, 107, 255, 0.28)",
                        border: "1px solid #60A5FA",
                        padding: "16px 16px",
                        borderRadius: 14,
                      }}
                    >
                      ✓ Sistem Anti-MC Aktif
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal
                    triggerMs={32360}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                    direction="right"
                    distance={18}
                  >
                    <div
                      style={{
                        background: "#1E6BFF",
                        border: "1px solid rgba(255, 255, 255, 0.45)",
                        padding: "16px 16px",
                        borderRadius: 14,
                      }}
                    >
                      ✓ Rp 0 Biaya Member
                    </div>
                  </VoSyncedReveal>

                  <VoSyncedReveal
                    triggerMs={34440}
                    sceneStartMs={sceneStartMs}
                    floatAmplitude={0}
                    direction="right"
                    distance={18}
                  >
                    <div
                      style={{
                        background: "#1E6BFF",
                        border: "1px solid rgba(255, 255, 255, 0.45)",
                        padding: "16px 16px",
                        borderRadius: 14,
                      }}
                    >
                      ✓ Rp 0 Bagi Hasil
                    </div>
                  </VoSyncedReveal>
                </div>
              </div>
            </div>

            {/* Bottom Summary Pill synced to EA Scalvex */}
            <VoSyncedReveal
              triggerMs={32360}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  width: "100%",
                  background: "#0B1A42",
                  borderRadius: 22,
                  padding: "20px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1.5px solid rgba(255, 255, 255, 0.68)",
                  boxShadow: "0 20px 44px rgba(15, 58, 194, 0.28)",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#BFDBFE" }}>
                  FOKUS JAGA MODAL XAU/USD
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#60A5FA" }}>
                  ZERO TAGIHAN RUTIN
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
// SCENE 6 (36667ms - 44000ms): 2-WAY ADAPTIVE OHLC (Dark)
// ============================================================================
const S6_ADAPTIVE_CANDLES: OhlcBar[] = [
  { x: 34, wTop: 358, wBot: 408, bTop: 368, bH: 28, up: true },
  { x: 72, wTop: 322, wBot: 378, bTop: 334, bH: 32, up: true },
  { x: 110, wTop: 286, wBot: 342, bTop: 298, bH: 34, up: true },
  { x: 148, wTop: 276, wBot: 316, bTop: 286, bH: 18, up: false },
  { x: 186, wTop: 214, wBot: 292, bTop: 226, bH: 52, up: true },
  { x: 224, wTop: 162, wBot: 234, bTop: 174, bH: 44, up: true },
  { x: 262, wTop: 126, wBot: 184, bTop: 138, bH: 32, up: true },
  { x: 300, wTop: 88, wBot: 146, bTop: 100, bH: 34, up: true },
  { x: 338, wTop: 68, wBot: 118, bTop: 80, bH: 24, up: true },
  { x: 376, wTop: 74, wBot: 132, bTop: 86, bH: 34, up: false },
  { x: 414, wTop: 112, wBot: 184, bTop: 122, bH: 48, up: false },
  { x: 452, wTop: 158, wBot: 206, bTop: 168, bH: 20, up: true },
  { x: 490, wTop: 168, wBot: 244, bTop: 178, bH: 52, up: false },
  { x: 528, wTop: 222, wBot: 294, bTop: 232, bH: 46, up: false },
  { x: 566, wTop: 268, wBot: 332, bTop: 278, bH: 40, up: false },
  { x: 604, wTop: 306, wBot: 352, bTop: 316, bH: 18, up: true },
  { x: 642, wTop: 316, wBot: 394, bTop: 326, bH: 52, up: false },
  { x: 680, wTop: 368, wBot: 432, bTop: 378, bH: 40, up: false },
  { x: 718, wTop: 406, wBot: 458, bTop: 416, bH: 28, up: false },
  { x: 756, wTop: 428, wBot: 468, bTop: 438, bH: 20, up: false },
];

export const Scene6TwoWayOhlc: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 36667 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const entrySpring = spring({ frame, fps, config: SNAPPY_SPRING });

  // Candles & EMA start strictly from 0 after 14-frame transition (36667 + 480 = 37147ms)
  const chartProg = msProgress(absMs, 37150, 42600, FLUID_EASE);

  // Synced markers to exact VO cues
  const buyBadgeP = msProgress(absMs, 39980, 40420, EXPO_OUT);
  const sellBadgeP = msProgress(absMs, 40740, 41180, EXPO_OUT);
  const slLineP = msProgress(absMs, 41360, 41860, EXPO_OUT);
  const tpLineP = msProgress(absMs, 42140, 42680, EXPO_OUT);
  const execTimerP = msProgress(absMs, 43000, 43760, EXPO_OUT);
  const execSec = (3.0 * execTimerP).toFixed(1);

  return (
    <SceneMotionWrapper durationInFrames={durationInFrames} floatAmplitude={0}>
      <div style={FULL_CANVAS}>
        <div style={AMBIENT_GRID} />
        <CameraRig
          drift={0}
          continuousPush={0.015}
          keyframes={[
            { ms: 0, zoom: 1.02, y: 6, curve: "expoOut" },
            { ms: 3400, zoom: 1.0, y: 0, curve: "appleFluid" },
            { ms: 6300, zoom: 1.026, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 16 }}>
            <div
              style={{
                ...GLASS_DARK,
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
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#93C5FD",
                    }}
                  >
                    XAU/USD • AI BACA SENTIMEN 2 ARAH
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    PROFIT SAAT NAIK &amp; REVERSAL
                  </div>
                </div>
                <span
                  style={{
                    background: "#1E6BFF",
                    color: "#FFFFFF",
                    fontSize: 16,
                    fontWeight: 900,
                    padding: "8px 16px",
                    borderRadius: 12,
                  }}
                >
                  ANTI-MC
                </span>
              </div>

              <svg
                width={880}
                height={500}
                viewBox="0 0 880 500"
                style={{ width: "100%", height: "auto" }}
              >
                <defs>
                  <clipPath id="s26EmaClip">
                    <rect x={20} y={0} width={758 * chartProg} height={500} />
                  </clipPath>
                </defs>

                {/* Grid & Y-Axis Ticks */}
                <line
                  x1={20}
                  y1={65}
                  x2={778}
                  y2={65}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={71} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,648
                </text>
                <line
                  x1={20}
                  y1={185}
                  x2={778}
                  y2={185}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={191} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,632
                </text>
                <line
                  x1={20}
                  y1={305}
                  x2={778}
                  y2={305}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={311} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,616
                </text>
                <line
                  x1={20}
                  y1={425}
                  x2={778}
                  y2={425}
                  stroke="rgba(147, 197, 253, 0.14)"
                />
                <text x={790} y={431} fill="#93C5FD" fontSize={17} fontWeight={700}>
                  3,600
                </text>

                {/* Adaptive EMA Path */}
                <g clipPath="url(#s26EmaClip)">
                  <path
                    d="M 24 378 C 120 332, 220 205, 340 128 C 430 70, 505 162, 595 274 C 660 354, 718 408, 766 436"
                    fill="none"
                    stroke="rgba(96, 165, 250, 0.48)"
                    strokeWidth={4}
                  />
                </g>

                {/* 20 OHLC Candles */}
                {S6_ADAPTIVE_CANDLES.map((c, idx) => {
                  const threshold = idx / S6_ADAPTIVE_CANDLES.length;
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
                        strokeWidth={2.6}
                        strokeLinecap="round"
                      />
                      <rect
                        x={c.x - 10}
                        y={c.bTop}
                        width={20}
                        height={c.bH}
                        rx={3}
                        fill={color}
                      />
                    </g>
                  );
                })}

                {/* Protective SL Level synced to "Stop Loss" (41360ms) */}
                {slLineP > 0.01 && (
                  <g opacity={slLineP}>
                    <line
                      x1={380}
                      y1={64}
                      x2={380 + 398 * slLineP}
                      y2={64}
                      stroke="#F87171"
                      strokeWidth={2}
                      strokeDasharray="7 5"
                    />
                    <rect
                      x={646}
                      y={38}
                      width={126}
                      height={26}
                      rx={6}
                      fill="rgba(220, 38, 38, 0.90)"
                    />
                    <text
                      x={709}
                      y={56}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={13}
                      fontWeight={900}
                    >
                      SL TERKUNCI
                    </text>
                  </g>
                )}

                {/* Target TP Level synced to "Take Profit" (42140ms) */}
                {tpLineP > 0.01 && (
                  <g opacity={tpLineP}>
                    <line
                      x1={414}
                      y1={438}
                      x2={414 + 364 * tpLineP}
                      y2={438}
                      stroke="#60A5FA"
                      strokeWidth={2.5}
                      strokeDasharray="7 5"
                    />
                    <rect
                      x={624}
                      y={446}
                      width={148}
                      height={28}
                      rx={6}
                      fill="#1E6BFF"
                    />
                    <text
                      x={698}
                      y={465}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={13}
                      fontWeight={900}
                    >
                      TP TERCAPAI ✓
                    </text>
                  </g>
                )}

                {/* BUY / TP Marker synced to "BUY," (39980ms) */}
                {buyBadgeP > 0.01 && (
                  <g
                    opacity={buyBadgeP}
                    transform={`translate(110, 300) scale(${0.7 + 0.3 * buyBadgeP}) translate(-110, -300)`}
                  >
                    <circle
                      cx={110}
                      cy={300}
                      r={9}
                      fill="#3B82F6"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                    <rect
                      x={44}
                      y={232}
                      width={136}
                      height={34}
                      rx={8}
                      fill="#1E6BFF"
                    />
                    <text
                      x={112}
                      y={255}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      BUY / TP
                    </text>
                  </g>
                )}

                {/* SELL / TP Marker synced to "SELL," (40740ms) */}
                {sellBadgeP > 0.01 && (
                  <g
                    opacity={sellBadgeP}
                    transform={`translate(414, 122) scale(${0.7 + 0.3 * sellBadgeP}) translate(-414, -122)`}
                  >
                    <circle
                      cx={414}
                      cy={122}
                      r={9}
                      fill="#EF4444"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                    />
                    <rect
                      x={344}
                      y={52}
                      width={144}
                      height={34}
                      rx={8}
                      fill="#DC2626"
                    />
                    <text
                      x={416}
                      y={75}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={15}
                      fontWeight={900}
                    >
                      SELL / TP
                    </text>
                  </g>
                )}

                {/* Right Y-Axis Active Price Pill */}
                <rect x={780} y={436} width={92} height={28} rx={6} fill="#1E6BFF" />
                <text
                  x={826}
                  y={456}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={15}
                  fontWeight={800}
                >
                  3,598.4
                </text>
              </svg>
            </div>

            {/* Bottom Execution Strip synced to SL/TP/3.0 DETIK */}
            <VoSyncedReveal
              triggerMs={41360}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
              style={{ width: "100%" }}
            >
              <div
                style={{
                  ...GLASS_DARK,
                  padding: "22px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#BFDBFE" }}>
                  BUY • SELL • SL • TP OTOMATIS
                </span>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: "#60A5FA",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {execSec} DETIK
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
// SCENE 7 (44000ms - 49180ms): EXECUTIVE ORB + 3 SHIMMER PILLS (Dark)
// ============================================================================
export const Scene7ExecOrbThreePills: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 44000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const orbSpring = spring({ frame, fps, config: SNAPPY_SPRING });

  const pill1Prog = msProgress(absMs, 44500, 45120, EXPO_OUT);
  const pill2Prog = msProgress(absMs, 46080, 46720, EXPO_OUT);
  const pill3Prog = msProgress(absMs, 47640, 48320, EXPO_OUT);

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
            { ms: 4800, zoom: 1.022, y: -4, curve: "expoOut" },
          ]}
        >
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            {/* Large Executive ScalvexOrb with Tie (zero mini clutter) */}
            <div
              style={{
                opacity: orbSpring,
                transform: `scale(${0.86 + 0.14 * orbSpring})`,
                marginBottom: 4,
              }}
            >
              <ScalvexOrb size={214} expression="confident" withTie={true} />
            </div>

            {/* 3 Stacked Shimmer Pills synced to 24/7, Rp 0 Biaya Member, Rp 0 Bagi Hasil */}
            <VoSyncedReveal
              triggerMs={44500}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <ScalvexShimmerPill
                label="KERJA 24/7 NON-STOP"
                enterProgress={pill1Prog}
                width={860}
                height={104}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={46080}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <ScalvexShimmerPill
                label="RP 0 BIAYA MEMBER"
                enterProgress={pill2Prog}
                width={860}
                height={104}
              />
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={47640}
              sceneStartMs={sceneStartMs}
              floatAmplitude={0}
            >
              <ScalvexShimmerPill
                label="RP 0 BAGI HASIL"
                enterProgress={pill3Prog}
                width={860}
                height={104}
              />
            </VoSyncedReveal>
          </div>
        </CameraRig>
      </div>
    </SceneMotionWrapper>
  );
};

// ============================================================================
// SCENE 8 (49133ms - 52760ms): DIAMOND SHIELD CTA EMBLEM (Dark)
// ============================================================================
export const Scene8DiamondShieldCta: React.FC<{
  durationInFrames: number;
  sceneStartMs?: number;
}> = ({ durationInFrames, sceneStartMs = 49133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absMs = sceneStartMs + (frame / fps) * 1000;

  const shieldSpring = spring({ frame, fps, config: SNAPPY_SPRING });
  const rimTraceProg = msProgress(absMs, 49560, 50800, EXPO_OUT);
  const perimeterLen = 2120;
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
          <div style={{ ...STAGE_WRAP, gap: 22 }}>
            <div
              style={{
                position: "relative",
                width: 820,
                height: 640,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: shieldSpring,
                transform: `scale(${0.88 + 0.12 * shieldSpring})`,
                filter: `drop-shadow(0 28px 64px rgba(30, 107, 255, ${(0.38 * glowPulse).toFixed(2)}))`,
              }}
            >
              <svg
                width={820}
                height={640}
                viewBox="0 0 820 640"
                style={{ position: "absolute", inset: 0 }}
              >
                <defs>
                  <linearGradient id="shieldFill26" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1E6BFF" />
                    <stop offset="50%" stopColor="#0B2878" />
                    <stop offset="100%" stopColor="#040D2A" />
                  </linearGradient>
                </defs>
                <polygon
                  points="410,20 770,150 690,480 410,620 130,480 50,150"
                  fill="url(#shieldFill26)"
                  stroke="#93C5FD"
                  strokeWidth={4}
                />
                <polygon
                  points="410,48 738,166 666,464 410,590 154,464 82,166"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.58)"
                  strokeWidth={2.5}
                  strokeDasharray={perimeterLen}
                  strokeDashoffset={perimeterLen * (1 - rimTraceProg)}
                />
              </svg>

              <div
                style={{
                  position: "relative",
                  zIndex: 4,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 16,
                  padding: "0 90px",
                }}
              >
                <span
                  style={{
                    background: "rgba(255, 255, 255, 0.16)",
                    border: "1.5px solid #93C5FD",
                    color: "#DBEAFE",
                    padding: "8px 24px",
                    borderRadius: 99,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                  }}
                >
                  EA 925 • ANTI-MC AI
                </span>

                <VoSyncedReveal
                  triggerMs={49440}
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
                  triggerMs={50200}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#BFDBFE",
                    }}
                  >
                    Robot Trading Canggih Anti-MC
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal
                  triggerMs={51780}
                  sceneStartMs={sceneStartMs}
                  floatAmplitude={0}
                >
                  <div
                    style={{
                      marginTop: 8,
                      background: "#FFFFFF",
                      color: "#0B1A42",
                      padding: "12px 34px",
                      borderRadius: 99,
                      fontSize: 23,
                      fontWeight: 900,
                      boxShadow: "0 12px 32px rgba(30, 107, 255, 0.45)",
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
