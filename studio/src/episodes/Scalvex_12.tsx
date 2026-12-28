import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captions from "./Scalvex_12_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1PriceEscape,
  Scene2Global247,
  Scene3RigidTrap,
  Scene4Chronometer3s,
  Scene5AdaptiveFee,
  Scene6CtaMandatory12,
} from "../components/Scalvex12Scenes";

export const SCALVEX12_DURATION = 1531;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

// Frame-accurate SFX cues locked directly to captions.json timestamps
const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 3060, category: "tap", variant: 0 },       // "klik entry"
  { ms: 4480, category: "whoosh", variant: 0 },    // "keburu lari"
  { ms: 10220, category: "whoosh", variant: 1 },   // Scene 2
  { ms: 15200, category: "alert", variant: 0 },    // Scene 3 "robot lama"
  { ms: 20580, category: "impactSlam", variant: 0 }, // "nyangkut"
  { ms: 21220, category: "chime", variant: 0 },    // Scene 4 "Beda dengan EA Scalvex"
  { ms: 26260, category: "tick", variant: 0 },     // "entry"
  { ms: 27120, category: "tick", variant: 1 },     // "SL"
  { ms: 27920, category: "chime", variant: 1 },    // "TP"
  { ms: 29680, category: "whoosh", variant: 2 },   // Scene 5
  { ms: 33560, category: "pop", variant: 1 },      // "adaptif dua arah"
  { ms: 41300, category: "tap", variant: 1 },      // "tanpa biaya member"
  { ms: 42760, category: "tap", variant: 2 },      // "tanpa potongan bagi hasil"
  { ms: 44400, category: "success", variant: 0 },  // Scene 6 CTA Wajib
  { ms: 48400, category: "subImpact", variant: 1 },// Outro
];

export const Scalvex_12: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1443, 1457], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5, S6)
  const darkS2 = interpolate(frame, [296, 312, 446, 462], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [446, 462, 628, 644], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [628, 644, 880, 896], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4);
  const isDarkSurface = darkOpacity > 0.5 || dangerS3 > 0.5;
  const showFloor = frame >= 1324 && frame < 1456;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <Audio src={staticFile("episodes/Scalvex_12/vo_clean.wav")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World (Scenes 1, 5, 6) */}
      <ScalvexCanvas variant="light" withFloor={showFloor} floorTopPct={72}>
        <Sequence from={0} durationInFrames={312}>
          <Scene1PriceEscape durationInFrames={312} sceneStartMs={0} />
        </Sequence>
        <Sequence from={880} durationInFrames={460}>
          <Scene5AdaptiveFee durationInFrames={460} sceneStartMs={29333} />
        </Sequence>
        <Sequence from={1324} durationInFrames={140}>
          <Scene6CtaMandatory12 durationInFrames={140} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2 & 4) */}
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
            <Sequence from={296} durationInFrames={166}>
              <Scene2Global247 durationInFrames={166} />
            </Sequence>
            <Sequence from={628} durationInFrames={268}>
              <Scene4Chronometer3s durationInFrames={268} sceneStartMs={20933} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 3) */}
      {dangerS3 > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: dangerS3,
            pointerEvents: "none",
          }}
        >
          <ScalvexCanvas variant="danger">
            <Sequence from={446} durationInFrames={198}>
              <Scene3RigidTrap durationInFrames={198} sceneStartMs={14867} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1456} durationInFrames={75}>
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
