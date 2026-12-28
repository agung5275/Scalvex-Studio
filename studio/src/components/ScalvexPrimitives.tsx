import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";
import { FontLoader } from "./FontLoader";

export type ScalvexCanvasVariant = "light" | "dark" | "danger";

/**
 * Full-canvas atmospheric background matching references/1.mp4 & 2.mp4.
 * Alternates between Luminous Airy Cobalt-White (`light`), Deep Obsidian-Cobalt (`dark`),
 * and Crimson-Noir (`danger` for SL sweep / loss beats).
 */
export const ScalvexCanvas: React.FC<{
  variant?: ScalvexCanvasVariant;
  withFloor?: boolean;
  floorTopPct?: number;
  children?: React.ReactNode;
}> = ({
  variant = "light",
  withFloor = false,
  floorTopPct = 66,
  children,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 42) * 18;
  const driftY = Math.cos(frame / 54) * 14;

  const bg =
    variant === "danger"
      ? STYLE_THEME.colors.dangerNoirBg
      : variant === "dark"
        ? STYLE_THEME.colors.darkObsidianBg
        : STYLE_THEME.colors.lightSkyBg;

  return (
    <AbsoluteFill
      style={{
        background: bg,
        overflow: "hidden",
        fontFamily: `${STYLE_THEME.fonts.family}, sans-serif`,
      }}
    >
      <FontLoader />
      {/* Top-right sunlit volumetric glow for airy light scenes */}
      {variant === "light" && (
        <div
          style={{
            position: "absolute",
            right: -180 + driftX,
            top: -180 + driftY,
            width: 820,
            height: 820,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0) 74%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle top-edge cobalt rim glow on dark scenes */}
      {variant === "dark" && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -260 + driftY,
            width: 980,
            height: 520,
            transform: "translateX(-50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(37, 99, 235, 0.36) 0%, rgba(14, 52, 148, 0.14) 55%, rgba(0,0,0,0) 78%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Reflective horizon floor (Ref 1_1s.jpg & 2_1s.jpg) */}
      {variant === "light" && withFloor && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${floorTopPct}%`,
            bottom: 0,
            background: STYLE_THEME.colors.lightFloorBg,
            borderTop: "1.5px solid rgba(255, 255, 255, 0.72)",
            boxShadow: "inset 0 28px 60px rgba(30, 84, 214, 0.18)",
            pointerEvents: "none",
          }}
        />
      )}

      {children}
    </AbsoluteFill>
  );
};

export type OrbExpression = "calm" | "alert" | "shocked" | "confident";

/**
 * Patent Scalvex 2.5D Orb Character matching references/1.mp4 & 2.mp4:
 * - Soft luminous inner-white rim glow on spherical head (`inset 0 0 22px 4px`)
 * - Smooth dissolving dome shoulders via vertical alpha mask (NEVER sharp cut edges)
 * - Optional executive necktie (`withTie`), floating hand + analysis card (`withCard`),
 *   or background bokeh peer (`blurred`).
 */
export const ScalvexOrb: React.FC<{
  size?: number;
  expression?: OrbExpression;
  withTie?: boolean;
  withCard?: boolean;
  blurred?: boolean;
  lookOffsetX?: number;
  lookOffsetY?: number;
  anticipationScaleX?: number;
  anticipationScaleY?: number;
  style?: React.CSSProperties;
}> = ({
  size = 220,
  expression = "calm",
  withTie = false,
  withCard = false,
  blurred = false,
  lookOffsetX = 0,
  lookOffsetY = 0,
  anticipationScaleX = 1,
  anticipationScaleY = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const breathY = Math.sin(frame / 19) * 3.5;

  // Natural rhythmic eye blink every ~115 frames
  const blinkPhase = frame % 115;
  const blinkScaleY =
    blinkPhase >= 110 && blinkPhase <= 113
      ? interpolate(blinkPhase, [110, 111.5, 113], [1, 0.12, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const headSize = size * 0.42;
  const torsoWidth = size;
  const torsoHeight = size * 0.88;
  const eyeW = expression === "shocked" ? headSize * 0.11 : headSize * 0.085;
  const eyeH =
    expression === "shocked"
      ? headSize * 0.16
      : expression === "alert"
        ? headSize * 0.13
        : headSize * 0.11;
  const eyeSpread = headSize * 0.22;

  return (
    <div
      style={{
        position: "relative",
        width: torsoWidth,
        height: headSize + torsoHeight * 0.92,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${breathY}px) scale(${anticipationScaleX}, ${anticipationScaleY})`,
        filter: blurred ? "blur(8px)" : undefined,
        opacity: blurred ? 0.58 : 1,
        ...style,
      }}
    >
      {/* Head sphere with soft white inner-rim glow */}
      <div
        style={{
          width: headSize,
          height: headSize,
          borderRadius: "50%",
          position: "relative",
          background:
            "radial-gradient(circle at 38% 36%, rgba(116, 174, 255, 0.92) 0%, rgba(36, 98, 232, 0.96) 52%, rgba(14, 52, 152, 0.98) 100%)",
          boxShadow: [
            `inset 0 0 ${Math.round(headSize * 0.18)}px ${Math.round(headSize * 0.04)}px rgba(255, 255, 255, 0.96)`,
            "0 12px 30px rgba(15, 58, 194, 0.30)",
          ].join(", "),
          marginBottom: headSize * 0.08,
          zIndex: 3,
        }}
      >
        {/* Left & Right Glowing Oval Eyes */}
        {[-1, 1].map((side) => (
          <div
            key={side}
            style={{
              position: "absolute",
              left: `calc(50% + ${side * eyeSpread + lookOffsetX}px - ${eyeW / 2}px)`,
              top: `calc(52% + ${lookOffsetY}px - ${eyeH / 2}px)`,
              width: eyeW,
              height: eyeH,
              borderRadius: 99,
              backgroundColor: "#FFFFFF",
              boxShadow: "0 0 10px rgba(255, 255, 255, 0.92)",
              transform: `scaleY(${blinkScaleY})`,
            }}
          />
        ))}
      </div>

      {/* Wide dissolving dome shoulders — bottom ALWAYS fades cleanly into atmosphere */}
      <div
        style={{
          position: "relative",
          width: torsoWidth,
          height: torsoHeight,
          borderTopLeftRadius: torsoWidth * 0.5,
          borderTopRightRadius: torsoWidth * 0.5,
          background:
            "radial-gradient(ellipse 92% 96% at 50% 8%, rgba(255,255,255,0.92) 0%, rgba(147,191,255,0.88) 38%, rgba(30,86,216,0.95) 78%, rgba(10,36,114,0.98) 100%)",
          boxShadow: `inset 0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.14)}px rgba(255,255,255,0.95)`,
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 38%, rgba(0,0,0,0.22) 76%, rgba(0,0,0,0) 98%)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 38%, rgba(0,0,0,0.22) 76%, rgba(0,0,0,0) 98%)",
          zIndex: 2,
          overflow: "hidden",
        }}
      >
        {withTie && (
          <svg
            width={torsoWidth * 0.22}
            height={torsoHeight * 0.58}
            viewBox="0 0 40 100"
            style={{
              position: "absolute",
              left: "50%",
              top: torsoHeight * 0.03,
              transform: "translateX(-50%)",
              filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.28))",
            }}
          >
            <defs>
              <linearGradient id="scalvexTie" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#BFDBFE" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
            {/* Collar */}
            <polygon points="4,0 20,16 36,0 28,20 12,20" fill="#EFF6FF" />
            {/* Tie Body */}
            <polygon
              points="16,16 24,16 28,74 20,94 12,74"
              fill="url(#scalvexTie)"
            />
          </svg>
        )}
      </div>

      {/* Optional detached hand + floating glowing sheet (Ref 1_10s.jpg) */}
      {withCard && (
        <div
          style={{
            position: "absolute",
            right: -torsoWidth * 0.22,
            top: headSize + torsoHeight * 0.16,
            transform: "perspective(500px) rotateY(-18deg) rotateZ(4deg)",
            zIndex: 4,
          }}
        >
          <div
            style={{
              width: torsoWidth * 0.44,
              height: torsoWidth * 0.56,
              borderRadius: 10,
              background:
                "linear-gradient(150deg, #EBF3FF 0%, #93BBFF 55%, #2D66E6 100%)",
              border: "1.5px solid rgba(255,255,255,0.85)",
              boxShadow: "0 16px 32px rgba(15, 58, 194, 0.30)",
              padding: "14px 12px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((r) => (
              <div
                key={r}
                style={{
                  height: 4,
                  width: r === 0 ? "62%" : "100%",
                  borderRadius: 99,
                  backgroundColor: "rgba(255, 255, 255, 0.84)",
                }}
              />
            ))}
          </div>
          {/* Small floating pill thumb */}
          <div
            style={{
              position: "absolute",
              right: -8,
              top: "42%",
              width: torsoWidth * 0.14,
              height: torsoWidth * 0.2,
              borderRadius: 99,
              background:
                "radial-gradient(circle at 30% 30%, #93C5FD, #1E40AF)",
              boxShadow: "inset 0 0 8px rgba(255,255,255,0.9)",
            }}
          />
        </div>
      )}
    </div>
  );
};

/**
 * 2-Tone Isometric Desk & Glowing Monitor Rig (Ref 1_1s.jpg).
 */
export const ScalvexDeskRig: React.FC<{
  width?: number;
  screenContent?: React.ReactNode;
}> = ({ width = 420, screenContent }) => {
  return (
    <div
      style={{
        position: "relative",
        width,
        height: width * 0.78,
      }}
    >
      {/* Angled Glowing Monitor */}
      <div
        style={{
          position: "relative",
          marginLeft: width * 0.16,
          width: width * 0.56,
          height: width * 0.34,
          borderRadius: 14,
          background:
            "linear-gradient(150deg, #F8FBFF 0%, #D9E8FF 62%, #B4CEFF 100%)",
          border: "2px solid rgba(255, 255, 255, 0.92)",
          boxShadow: "0 20px 44px rgba(15, 58, 194, 0.24)",
          transform: "perspective(700px) rotateY(-18deg)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 3,
        }}
      >
        {screenContent}
      </div>
      {/* Monitor Stand */}
      <div
        style={{
          marginLeft: width * 0.40,
          width: width * 0.10,
          height: width * 0.08,
          background: "linear-gradient(180deg, #FFFFFF 0%, #BBD4FF 100%)",
          clipPath: "polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)",
          marginTop: -4,
          zIndex: 2,
          position: "relative",
        }}
      />
      {/* 2-Tone Lit Desk Volume (Shadowed left edge vs Sunlit right plane) */}
      <div
        style={{
          display: "flex",
          width: "100%",
          height: width * 0.42,
          marginTop: -6,
          boxShadow: "0 24px 48px rgba(15, 58, 194, 0.28)",
          position: "relative",
          zIndex: 4,
        }}
      >
        <div
          style={{
            width: "36%",
            height: "100%",
            background:
              "linear-gradient(90deg, #FFFFFF 0%, #8CB3FA 62%, #295CE2 100%)",
          }}
        />
        <div
          style={{
            width: "64%",
            height: "100%",
            background:
              "linear-gradient(125deg, #D9E8FF 0%, #F8FBFF 52%, #FFFFFF 100%)",
          }}
        />
      </div>
    </div>
  );
};

/**
 * Diagonal Glossy Metallic Pill (Ref 1_5s.jpg) for dark contrast scenes.
 */
export const ScalvexShimmerPill: React.FC<{
  label: string;
  enterProgress?: number;
  width?: number;
  height?: number;
  dangerTone?: boolean;
}> = ({
  label,
  enterProgress = 1,
  width = 740,
  height = 108,
  dangerTone = false,
}) => {
  const y = interpolate(enterProgress, [0, 1], [34, 0]);
  const scale = interpolate(enterProgress, [0, 1], [0.92, 1]);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 28,
        background: dangerTone
          ? "linear-gradient(112deg, #FFF5F5 0%, #FED7D7 34%, #F87171 76%, #B91C1C 100%)"
          : STYLE_THEME.colors.shimmerPillBg,
        boxShadow:
          "0 18px 44px rgba(0, 0, 0, 0.55), inset 0 2px 3px rgba(255, 255, 255, 0.92)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 36px",
        transform: `translateY(${y}px) scale(${scale})`,
        opacity: enterProgress,
      }}
    >
      <span
        style={{
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: -0.6,
          color: dangerTone ? "#450A0A" : "#0A1C54",
          textShadow: "0 1px 0 rgba(255, 255, 255, 0.5)",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * 3D Perspective Floating Glass Card (Ref 2_5s.jpg).
 */
export const ScalvexTiltedCard: React.FC<{
  width?: number;
  rotateY?: number;
  rotateX?: number;
  dark?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  width = 520,
  rotateY = 14,
  rotateX = 3,
  dark = false,
  children,
  style,
}) => {
  return (
    <div
      style={{
        width,
        borderRadius: 22,
        padding: "28px 30px",
        background: dark
          ? "linear-gradient(155deg, rgba(11, 31, 92, 0.84) 0%, rgba(4, 11, 32, 0.92) 100%)"
          : "linear-gradient(155deg, rgba(240, 246, 255, 0.72) 0%, rgba(167, 200, 255, 0.58) 55%, rgba(46, 102, 232, 0.75) 100%)",
        backdropFilter: STYLE_THEME.glass.backdropFilter,
        WebkitBackdropFilter: STYLE_THEME.glass.backdropFilter,
        border: "1.5px solid rgba(255, 255, 255, 0.56)",
        boxShadow: dark
          ? STYLE_THEME.shadows.darkGlass
          : STYLE_THEME.shadows.mintCard,
        transform: `perspective(960px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export type OhlcCandle = {
  open: number;
  high: number;
  low: number;
  close: number;
  isSpike?: boolean;
};

/**
 * Real OHLC Candlestick Renderer with animated draw-in, SL dashed line & impact glow dot.
 */
export const ScalvexCandlestickChart: React.FC<{
  candles: OhlcCandle[];
  width?: number;
  height?: number;
  progress?: number;
  stopLossPrice?: number;
  showImpactDotOnLast?: boolean;
}> = ({
  candles,
  width = 760,
  height = 420,
  progress = 1,
  stopLossPrice,
  showImpactDotOnLast = false,
}) => {
  const frame = useCurrentFrame();
  const minP = Math.min(...candles.map((c) => c.low)) - 4;
  const maxP = Math.max(...candles.map((c) => c.high)) + 4;
  const range = Math.max(1, maxP - minP);

  const toY = (p: number) => height - ((p - minP) / range) * (height - 40) - 20;
  const stepX = width / Math.max(1, candles.length);
  const bodyW = Math.min(34, stepX * 0.52);

  const slY = stopLossPrice !== undefined ? toY(stopLossPrice) : null;
  const pulse = 1 + Math.sin(frame / 4) * 0.14;

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      {/* Optional Stop Loss dashed line */}
      {slY !== null && (
        <line
          x1={0}
          y1={slY}
          x2={width}
          y2={slY}
          stroke="#EF4444"
          strokeWidth={2}
          strokeDasharray="8 8"
          strokeOpacity={0.78}
        />
      )}

      {candles.map((c, idx) => {
        const threshold = idx / candles.length;
        const localP = interpolate(progress, [threshold, threshold + 0.16], [0, 1], {
          easing: Easing.bezier(...STYLE_THEME.easings.backSoft),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (localP <= 0.01) return null;

        const cx = idx * stepX + stepX / 2;
        const bullish = c.close >= c.open;
        const color = c.isSpike
          ? "#EF4444"
          : bullish
            ? "#60A5FA"
            : "#3B82F6";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(6, bodyBot - bodyTop);

        const wickTop = toY(c.high);
        const wickBot = toY(c.low);
        const midY = (bodyTop + bodyBot) / 2;

        return (
          <g
            key={idx}
            transform={`translate(${cx}, ${midY}) scale(1, ${localP}) translate(${-cx}, ${-midY})`}
          >
            <line
              x1={cx}
              y1={wickTop}
              x2={cx}
              y2={wickBot}
              stroke={c.isSpike ? "#FCA5A5" : "#BFDBFE"}
              strokeWidth={c.isSpike ? 3.5 : 2.2}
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
            {showImpactDotOnLast &&
              idx === candles.length - 1 &&
              slY !== null &&
              localP > 0.85 && (
                <g transform={`translate(${cx}, ${slY}) scale(${pulse})`}>
                  <circle r={18} fill="rgba(239, 68, 68, 0.28)" />
                  <circle r={7} fill="#FFFFFF" stroke="#EF4444" strokeWidth={3} />
                </g>
              )}
          </g>
        );
      })}
    </svg>
  );
};
