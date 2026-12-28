import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captions from "./Scalvex_11_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1MorningTerminal,
  Scene2MacroLiquidity,
  Scene3OrderBookSpike,
  Scene4ManualSweep,
  Scene5EaScalvex3s,
  Scene6CtaScalvex,
} from "../components/Scalvex11Scenes";

export const SCALVEX11_DURATION = 1712;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

// Frame-accurate SFX cues locked to captions.json timestamps
const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 6160, category: "alert", variant: 0 },      // "Padahal, justru di minggu..."
  { ms: 10560, category: "subImpact", variant: 0 }, // "jebol."
  { ms: 11120, category: "whoosh", variant: 0 },    // Scene 2
  { ms: 14800, category: "tap", variant: 0 },       // "GDP dan PCE"
  { ms: 18760, category: "tick", variant: 0 },      // "likuiditas bank besar menipis"
  { ms: 20760, category: "whoosh", variant: 1 },    // Scene 3
  { ms: 26100, category: "riser", variant: 1 },     // "XAU/USD loncat tajam"
  { ms: 29060, category: "whoosh", variant: 2 },    // Scene 4
  { ms: 31800, category: "impactSlam", variant: 0 },// "reaksi manual hampir pasti telat"
  { ms: 33980, category: "chime", variant: 0 },     // Scene 5 "Beda kalau chart dijaga EA Scalvex"
  { ms: 40580, category: "pop", variant: 1 },       // "BUY"
  { ms: 42920, category: "tap", variant: 1 },       // "Take Profit"
  { ms: 44280, category: "chime", variant: 1 },     // "3 detik"
  { ms: 46880, category: "tap", variant: 2 },       // "adaptif 2 arah"
  { ms: 50500, category: "success", variant: 0 },   // Scene 6 CTA Wajib
  { ms: 54400, category: "subImpact", variant: 1 }, // Outro
];

export const Scalvex_11: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1624, 1638], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth crossfades: Light (S1) -> Dark (S2-S3) -> Danger (S4) -> Light (S5-S6)
  const darkOpacity = interpolate(frame, [326, 342, 864, 880], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerOpacity = interpolate(frame, [864, 880, 1012, 1028], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isDarkSurface = darkOpacity > 0.5 || dangerOpacity > 0.5;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <Audio src={staticFile("episodes/Scalvex_11/vo_clean.wav")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World (Scenes 1, 5, 6) */}
      <ScalvexCanvas variant="light">
        <Sequence from={0} durationInFrames={342}>
          <Scene1MorningTerminal durationInFrames={342} />
        </Sequence>
        <Sequence from={1012} durationInFrames={500}>
          <Scene5EaScalvex3s durationInFrames={500} sceneStartMs={33733} />
        </Sequence>
        <Sequence from={1496} durationInFrames={148}>
          <Scene6CtaScalvex durationInFrames={148} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2 & 3) */}
      {darkOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: darkOpacity,
            pointerEvents: "none",
          }}
        >
          <ScalvexCanvas variant="dark">
            <Sequence from={326} durationInFrames={306}>
              <Scene2MacroLiquidity durationInFrames={306} sceneStartMs={10867} />
            </Sequence>
            <Sequence from={616} durationInFrames={264}>
              <Scene3OrderBookSpike durationInFrames={264} sceneStartMs={20533} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 4) */}
      {dangerOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: dangerOpacity,
            pointerEvents: "none",
          }}
        >
          <ScalvexCanvas variant="danger">
            <Sequence from={864} durationInFrames={164}>
              <Scene4ManualSweep durationInFrames={164} sceneStartMs={28800} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1637} durationInFrames={75}>
        <ScalvexFullBleedOutro fadeBgFrames={14} background="#000000" />
      </Sequence>

      {/* Chrome: Poppins Captions & Official 48px Watermark */}
      <div style={{ opacity: chromeOpacity, pointerEvents: "none" }}>
        <SyncedPhraseBar
          words={captions as WhisperWord[]}
          variant="auto"
          surfaceTone={isDarkSurface ? "dark" : "light"}
          maxWordsPerPhrase={5}
        />
        <ScalvexWatermark
          color={
            isDarkSurface
              ? "rgba(255, 255, 255, 0.14)"
              : "rgba(15, 23, 42, 0.14)"
          }
        />
      </div>
    </div>
  );
};
