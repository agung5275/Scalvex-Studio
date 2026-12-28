import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_19_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1WeeklyScoreboard,
  Scene2ReversalChart,
  Scene3SlDrag3x,
  Scene4EquityDrop,
  Scene5LockedTerminal,
  Scene6CtaMandatory19,
} from "../components/Scalvex19Scenes";

export const SCALVEX19_DURATION = 1524;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 3700, category: "alert", variant: 0 },        // "hancur"
  { ms: 7933, category: "whoosh", variant: 0 },       // Scene 2
  { ms: 12400, category: "whip", variant: 0 },        // Scene 3 SL Drag
  { ms: 15880, category: "tick", variant: 0 },        // "Stop Loss"
  { ms: 18867, category: "subImpact", variant: 0 },   // Scene 4 Wipeout
  { ms: 28667, category: "chime", variant: 0 },       // Scene 5 EA Scalvex
  { ms: 33920, category: "tap", variant: 1 },         // "Stop Loss"
  { ms: 42500, category: "tap", variant: 2 },         // "biaya member"
  { ms: 44600, category: "success", variant: 0 },     // Scene 6 CTA
  { ms: 48633, category: "subImpact", variant: 1 },   // Outro
];

export const Scalvex_19: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1445, 1459], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6)
  const darkS2 = interpolate(frame, [226, 240, 359, 373], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [359, 373, 551, 565], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [551, 565, 846, 860], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1334, 1348], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4, darkS6);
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
      <Audio src={staticFile("vo/Scalvex_19_vo.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World (Scenes 1 & 5) */}
      <ScalvexCanvas variant="light">
        <Sequence from={0} durationInFrames={240}>
          <Scene1WeeklyScoreboard durationInFrames={240} sceneStartMs={0} />
        </Sequence>
        <Sequence from={846} durationInFrames={502}>
          <Scene5LockedTerminal durationInFrames={502} sceneStartMs={28200} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 6) */}
      {darkOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: darkOpacity, pointerEvents: "none" }}>
          <ScalvexCanvas variant="dark">
            <Sequence from={226} durationInFrames={147}>
              <Scene2ReversalChart durationInFrames={147} sceneStartMs={7533} />
            </Sequence>
            <Sequence from={551} durationInFrames={309}>
              <Scene4EquityDrop durationInFrames={309} sceneStartMs={18367} />
            </Sequence>
            <Sequence from={1334} durationInFrames={125}>
              <Scene6CtaMandatory19 durationInFrames={125} sceneStartMs={44467} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 3) */}
      {dangerS3 > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: dangerS3, pointerEvents: "none" }}>
          <ScalvexCanvas variant="danger">
            <Sequence from={359} durationInFrames={206}>
              <Scene3SlDrag3x durationInFrames={206} sceneStartMs={11967} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1459} durationInFrames={65}>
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
