import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_18_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1HolidayGate,
  Scene2GapDrop,
  Scene3OrbTemptation,
  Scene4SpreadTicket,
  Scene5Ai3sPipeline,
  Scene6CtaMandatory18,
} from "../components/Scalvex18Scenes";

export const SCALVEX18_DURATION = 1408;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "impactSlam", variant: 0 },     // "Stop buka posisi!"
  { ms: 3860, category: "tick", variant: 0 },        // "libur 2 hari"
  { ms: 4667, category: "whip", variant: 0 },        // Scene 2
  { ms: 8720, category: "subImpact", variant: 0 },   // "mendadak jebol"
  { ms: 9467, category: "whoosh", variant: 1 },      // Scene 3
  { ms: 13933, category: "whoosh", variant: 2 },     // Scene 4
  { ms: 17680, category: "alert", variant: 0 },      // "melebar tiba-tiba"
  { ms: 24667, category: "chime", variant: 0 },      // Scene 5 EA Scalvex
  { ms: 34200, category: "tap", variant: 1 },        // "3 detik"
  { ms: 38600, category: "tap", variant: 2 },        // "biaya member"
  { ms: 40800, category: "success", variant: 0 },    // Scene 6 CTA Wajib
  { ms: 44767, category: "subImpact", variant: 1 },  // Outro Logo
];

export const Scalvex_18: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1329, 1343], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dark (S1) -> Danger (S2) -> Light (S3) -> Dark (S4) -> Light (S5) -> Dark (S6)
  const dangerS2 = interpolate(frame, [140, 154, 284, 298], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lightS3 = interpolate(frame, [284, 298, 418, 432], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lightS5 = interpolate(frame, [740, 754, 1224, 1238], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lightOpacity = Math.max(lightS3, lightS5);
  const isDarkSurface = lightOpacity < 0.5;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <Audio src={staticFile("vo/Scalvex_18_vo.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Dark World (Scenes 1, 4, 6) */}
      <ScalvexCanvas variant="dark">
        <Sequence from={0} durationInFrames={154}>
          <Scene1HolidayGate durationInFrames={154} sceneStartMs={0} />
        </Sequence>
        <Sequence from={418} durationInFrames={336}>
          <Scene4SpreadTicket durationInFrames={336} sceneStartMs={13933} />
        </Sequence>
        <Sequence from={1224} durationInFrames={119}>
          <Scene6CtaMandatory18 durationInFrames={119} sceneStartMs={40800} />
        </Sequence>
      </ScalvexCanvas>

      {/* Danger World (Scene 2) */}
      {dangerS2 > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: dangerS2, pointerEvents: "none" }}>
          <ScalvexCanvas variant="danger">
            <Sequence from={140} durationInFrames={158}>
              <Scene2GapDrop durationInFrames={158} sceneStartMs={4667} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Light World (Scenes 3 & 5) */}
      {lightOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: lightOpacity, pointerEvents: "none" }}>
          <ScalvexCanvas variant="light">
            <Sequence from={284} durationInFrames={148}>
              <Scene3OrbTemptation durationInFrames={148} sceneStartMs={9467} />
            </Sequence>
            <Sequence from={740} durationInFrames={498}>
              <Scene5Ai3sPipeline durationInFrames={498} sceneStartMs={24667} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1343} durationInFrames={65}>
        <ScalvexFullBleedOutro fadeBgFrames={14} background="#000000" />
      </Sequence>

      {/* Chrome: 1-Line Poppins Captions & Official 48px Watermark */}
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
