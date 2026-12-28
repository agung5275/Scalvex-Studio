import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captions from "./Scalvex_10_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1Hook90Pct,
  Scene2SplitPsychology,
  Scene3AdaptiveAiHud,
  Scene4RiskVault,
  Scene5ShieldTameng,
  Scene6CtaBio,
  Scene7CtaMandatory,
} from "../components/Scalvex10Scenes";

export const SCALVEX10_DURATION = 1612;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

// Frame-accurate SFX cues locked directly to captions.json word timestamps
const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 3560, category: "impactSlam", variant: 0 }, // "psikologis." SL hit
  { ms: 4440, category: "whoosh", variant: 0 },     // "Dan robot trading..."
  { ms: 7660, category: "whoosh", variant: 1 },     // Scene 2 transition
  { ms: 9140, category: "tap", variant: 0 },        // "takut rugi"
  { ms: 10160, category: "tap", variant: 1 },       // "serakah"
  { ms: 11240, category: "alert", variant: 0 },     // "revenge trading"
  { ms: 13420, category: "chime", variant: 0 },     // "Beda dengan robot"
  { ms: 17800, category: "tick", variant: 0 },      // "tanpa ragu"
  { ms: 18720, category: "tick", variant: 1 },      // "tanpa panik"
  { ms: 19460, category: "whoosh", variant: 2 },    // Scene 3 transition
  { ms: 22400, category: "pop", variant: 1 },       // "EA adaptif"
  { ms: 23400, category: "chime", variant: 1 },     // "berbasis AI" / AI BUY
  { ms: 28440, category: "whoosh", variant: 0 },    // Scene 4 transition
  { ms: 29120, category: "impactSlam", variant: 0 },// "terkunci" SL Lock
  { ms: 31440, category: "tap", variant: 2 },       // "monitoring"
  { ms: 33260, category: "tap", variant: 3 },       // "transaksi"
  { ms: 34600, category: "riser", variant: 1 },     // Scene 5 transition
  { ms: 39920, category: "subImpact", variant: 0 }, // "tameng"
  { ms: 42740, category: "whoosh", variant: 1 },    // Scene 6 CTA Utama
  { ms: 43800, category: "pop", variant: 0 },       // "Cek link di bio"
  { ms: 47220, category: "success", variant: 0 },   // "EA Scalvex" CTA Wajib
  { ms: 51100, category: "subImpact", variant: 1 }, // Outro hit
];

export const Scalvex_10: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1524, 1538], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth crossfade weights between Danger (S1), Light (S2, S4, S6-7), and Dark (S3, S5)
  const dangerOpacity = interpolate(frame, [215, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkS3 = interpolate(frame, [575, 592, 848, 865], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS5 = interpolate(frame, [1028, 1045, 1270, 1288], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkOpacity = Math.max(darkS3, darkS5);

  const isDarkSurface = dangerOpacity > 0.5 || darkOpacity > 0.5;
  const showFloor = frame >= 1270 && frame < 1537;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Pure VO + Frame-Synced SFX */}
      <Audio src={staticFile("episodes/Scalvex_10/vo_clean.wav")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World */}
      <ScalvexCanvas variant="light" withFloor={showFloor} floorTopPct={70}>
        <Sequence from={222} durationInFrames={375}>
          <Scene2SplitPsychology durationInFrames={375} sceneStartMs={7400} />
        </Sequence>
        <Sequence from={853} durationInFrames={197}>
          <Scene4RiskVault durationInFrames={197} sceneStartMs={28433} />
        </Sequence>
        <Sequence from={1278} durationInFrames={150}>
          <Scene6CtaBio durationInFrames={150} sceneStartMs={42600} />
        </Sequence>
        <Sequence from={1413} durationInFrames={139}>
          <Scene7CtaMandatory durationInFrames={139} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World Layer (Scenes 3 & 5) */}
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
            <Sequence from={582} durationInFrames={286}>
              <Scene3AdaptiveAiHud durationInFrames={286} sceneStartMs={19400} />
            </Sequence>
            <Sequence from={1035} durationInFrames={258}>
              <Scene5ShieldTameng durationInFrames={258} sceneStartMs={34500} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World Layer (Scene 1) */}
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
            <Sequence from={0} durationInFrames={242}>
              <Scene1Hook90Pct durationInFrames={242} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1537} durationInFrames={75}>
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
