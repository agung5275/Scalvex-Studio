import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_16_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1CloseTimeline,
  Scene2SpreadWidener,
  Scene3ManualVsAi,
  Scene4Full3sTerminal,
  Scene5Tilted2Way,
  Scene6CtaMandatory16,
} from "../components/Scalvex16Scenes";

export const SCALVEX16_DURATION = 1623;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 2140, category: "tick", variant: 0 },       // "awal"
  { ms: 7320, category: "tick", variant: 1 },       // "Claims"
  { ms: 12940, category: "alert", variant: 0 },     // "nyangkut?"
  { ms: 13500, category: "whoosh", variant: 0 },    // Scene 2
  { ms: 22140, category: "impactSlam", variant: 0 },// "lonjakan tajam"
  { ms: 25200, category: "whoosh", variant: 1 },    // Scene 3
  { ms: 28000, category: "pop", variant: 1 },       // "tetap aman"
  { ms: 31500, category: "chime", variant: 0 },     // Scene 4 "EA Scalvex"
  { ms: 39720, category: "chime", variant: 1 },     // "3 detik"
  { ms: 41700, category: "whoosh", variant: 2 },    // Scene 5
  { ms: 45800, category: "tap", variant: 1 },       // "biaya member"
  { ms: 47420, category: "tap", variant: 2 },       // "bagi hasil"
  { ms: 48100, category: "success", variant: 0 },   // Scene 6 CTA Wajib
  { ms: 51600, category: "subImpact", variant: 1 }, // Outro
];

export const Scalvex_16: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1534, 1548], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5, S6)
  const darkS2 = interpolate(frame, [398, 412, 749, 763], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [749, 763, 938, 952], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [938, 952, 1244, 1258], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4);
  const isDarkSurface = darkOpacity > 0.5 || dangerS3 > 0.5;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <Audio src={staticFile("vo/Scalvex_16_vo.mp3")} volume={1} />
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
        <Sequence from={0} durationInFrames={412}>
          <Scene1CloseTimeline durationInFrames={412} sceneStartMs={0} />
        </Sequence>
        <Sequence from={1244} durationInFrames={206}>
          <Scene5Tilted2Way durationInFrames={206} sceneStartMs={41467} />
        </Sequence>
        <Sequence from={1443} durationInFrames={112}>
          <Scene6CtaMandatory16 durationInFrames={112} sceneStartMs={48100} />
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
            <Sequence from={398} durationInFrames={365}>
              <Scene2SpreadWidener
                durationInFrames={365}
                sceneStartMs={13267}
              />
            </Sequence>
            <Sequence from={938} durationInFrames={320}>
              <Scene4Full3sTerminal
                durationInFrames={320}
                sceneStartMs={31267}
              />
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
            <Sequence from={749} durationInFrames={203}>
              <Scene3ManualVsAi durationInFrames={203} sceneStartMs={24967} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1548} durationInFrames={75}>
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
