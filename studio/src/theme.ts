export const STYLE_THEME = {
  colors: {
    // Luminous Airy Cobalt-White & Deep Obsidian 2.5D (Ref 1.mp4 & 2.mp4)
    lightSkyBg:
      "linear-gradient(225deg, #F8FBFF 0%, #DCE8FF 42%, #4B80F5 82%, #1140C4 100%)",
    lightFloorBg:
      "linear-gradient(180deg, rgba(164, 194, 255, 0.72) 0%, rgba(214, 229, 255, 0.92) 38%, #EBF2FF 100%)",
    darkObsidianBg:
      "radial-gradient(ellipse 95% 65% at 50% 10%, #0E3494 0%, #06143E 44%, #010308 82%)",
    dangerNoirBg:
      "radial-gradient(ellipse 90% 55% at 50% 18%, #3B0B0F 0%, #160508 45%, #050508 100%)",

    cobaltPrimary: "#1E6BFF",
    cobaltBright: "#60A5FA",
    cobaltDeep: "#0B2878",
    cobaltNavyText: "#0B1A42",
    cobaltIce: "#DBEAFE",
    cobaltMutedOnLight: "rgba(11, 26, 66, 0.38)",
    cobaltMutedOnDark: "rgba(191, 219, 254, 0.48)",

    // Metallic Shimmer Pill (Ref 1_5s)
    shimmerPillBg:
      "linear-gradient(112deg, #FFFFFF 0%, #E3EEFF 36%, #5D8FF7 76%, #1D4DD8 100%)",

    // Backwards-compatible aliases mapped to Scalvex Cobalt (for MotionPrimitives)
    canvasBase: "#F8FBFF",
    canvasMintAuraA: "#60A5FA",
    canvasMintAuraB: "#93C5FD",
    canvasMintAuraC: "#3B82F6",
    primaryText: "#0B1A42",
    secondaryText: "#334155",
    mutedText: "rgba(11, 26, 66, 0.40)",
    mintDeep: "#0B2878",
    mintAccent: "#1E6BFF",
    mintBright: "#3B82F6",
    mintSoftTile: "rgba(96, 165, 250, 0.18)",
    cardFillTop: "#DBEAFE",
    cardFillBottom: "#3B82F6",
    cardFillSoft: "#EFF6FF",
    cardBorder: "rgba(59, 130, 246, 0.30)",
    cardGlassBg:
      "linear-gradient(155deg, rgba(239, 246, 255, 0.90) 0%, rgba(191, 219, 254, 0.84) 55%, rgba(96, 165, 250, 0.72) 100%)",
    cardWhiteBg:
      "linear-gradient(155deg, rgba(248, 251, 255, 0.96) 0%, rgba(226, 236, 254, 0.92) 100%)",
    cardDangerBg:
      "linear-gradient(155deg, rgba(45, 10, 14, 0.94) 0%, rgba(18, 6, 9, 0.96) 100%)",
    cardDarkBg:
      "linear-gradient(155deg, rgba(10, 24, 66, 0.86) 0%, rgba(4, 9, 24, 0.92) 100%)",
    cardBorderMint: "rgba(96, 165, 250, 0.38)",
    cardBorderWhite: "rgba(255, 255, 255, 0.55)",
    cardBorderDanger: "rgba(239, 68, 68, 0.36)",
    cardBorderDark: "rgba(96, 165, 250, 0.28)",
    lossRed: "#EF4444",
    selectionBlue: "#3B82F6",
    gridLine: "rgba(96, 165, 250, 0.08)",
  },
  glass: {
    backdropFilter: "blur(24px) saturate(160%)",
    innerRimLight: "rgba(255, 255, 255, 0.94)",
    innerRimDark: "rgba(191, 219, 254, 0.24)",
  },
  shadows: {
    mintCard:
      "0 28px 68px rgba(15, 58, 194, 0.24), 0 8px 24px rgba(59, 130, 246, 0.18), inset 0 1.5px 0 rgba(255, 255, 255, 0.92)",
    whiteCard:
      "0 28px 66px rgba(11, 26, 66, 0.16), inset 0 1.5px 0 rgba(255, 255, 255, 0.96)",
    dangerCard:
      "0 30px 72px rgba(239, 68, 68, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
    darkGlass:
      "0 36px 86px rgba(2, 6, 23, 0.55), 0 12px 32px rgba(30, 107, 255, 0.20), inset 0 1px 0 rgba(191, 219, 254, 0.24)",
    floatingPill:
      "0 18px 42px rgba(11, 40, 120, 0.28), inset 0 1.5px 0 rgba(255, 255, 255, 0.90)",
  },
  fonts: {
    family: "Poppins",
    mono: "'JetBrains Mono', monospace",
  },
  safeZone: {
    top: 230,
    bottom: 410,
    bottomTimeline: 395,
    horizontal: 68,
    captionTop: 300,
    stageTop: 410,
    stageBottom: 410,
  },
  easings: {
    expoOut: [0.16, 1, 0.3, 1] as readonly [number, number, number, number],
    quintOut: [0.22, 1, 0.36, 1] as readonly [number, number, number, number],
    appleFluid: [0.25, 0.1, 0.25, 1] as readonly [number, number, number, number],
    backSoft: [0.34, 1.4, 0.64, 1] as readonly [number, number, number, number],
    elasticGentle: [0.22, 1.35, 0.36, 1] as readonly [number, number, number, number],
    easeInSmooth: [0.4, 0, 1, 1] as readonly [number, number, number, number],
  },
  springs: {
    snappy: { damping: 20, stiffness: 220, mass: 0.8 },
    pop: { damping: 14, stiffness: 240, mass: 0.7 },
    breathing: { damping: 24, stiffness: 145, mass: 0.95 },
    smooth: { damping: 200 },
  },
} as const;

export type EasingName = keyof typeof STYLE_THEME.easings;
