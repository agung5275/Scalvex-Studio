import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captions from "./Scalvex_9_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1TheStakes,
  Scene2BigQuestion,
  Scene3HeadFakeCalm,
  Scene4HeadFakeThin,
  Scene5TheSpike,
  Scene6EaScalvexBento,
  Scene7CtaAntiMc,
} from "../components/Scalvex9Scenes";

export const SCALVEX9_DURATION = 1775;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 150, category: "pop", variant: 0 },
  { ms: 5500, category: "alert", variant: 0 },
  { ms: 6700, category: "whoosh", variant: 0 },
  { ms: 7450, category: "tick", variant: 0 },
  { ms: 9300, category: "whoosh", variant: 1 },
  { ms: 11400, category: "tap", variant: 1 },
  { ms: 13700, category: "whip", variant: 0 },
  { ms: 14800, category: "tap", variant: 0 },
  { ms: 17100, category: "riser", variant: 1 },
  { ms: 19400, category: "subImpact", variant: 1 },
  { ms: 21533, category: "whoosh", variant: 2 },
  { ms: 23850, category: "impactSlam", variant: 0 },
  { ms: 26367, category: "chime", variant: 0 },
  { ms: 32360, category: "tap", variant: 2 },
  { ms: 36700, category: "pop", variant: 1 },
  { ms: 42080, category: "tap", variant: 3 },
  { ms: 45600, category: "chime", variant: 1 },
  { ms: 48500, category: "whoosh", variant: 0 },
  { ms: 53000, category: "success", variant: 0 },
  { ms: 57000, category: "subImpact", variant: 0 },
];

export const Scalvex_9: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1694, 1710], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Floor shows on Scene 1 (0-200) and Scenes 6-7 (786-1710)
  const showFloor = frame < 208 || (frame >= 786 && frame < 1710);
  const floorTopPct = frame < 208 ? 67 : 73;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Audio: Pure VO + Crisp Layered SFX (No Background Music) */}
      <Audio src={staticFile("episodes/Scalvex_9/vo_clean.wav")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* SINGLE PERSISTENT CANVAS: Background never slides like a PPT! */}
      <ScalvexCanvas variant="light" withFloor={showFloor} floorTopPct={floorTopPct}>
        {/* Foreground-only overlapping Sequences */}
        <Sequence from={0} durationInFrames={212}>
          <Scene1TheStakes durationInFrames={212} />
        </Sequence>

        <Sequence from={197} durationInFrames={94}>
          <Scene2BigQuestion durationInFrames={94} />
        </Sequence>

        <Sequence from={275} durationInFrames={148}>
          <Scene3HeadFakeCalm durationInFrames={148} />
        </Sequence>

        <Sequence from={408} durationInFrames={250}>
          <Scene4HeadFakeThin durationInFrames={250} />
        </Sequence>

        <Sequence from={642} durationInFrames={160}>
          <Scene5TheSpike durationInFrames={160} />
        </Sequence>

        <Sequence from={786} durationInFrames={814}>
          <Scene6EaScalvexBento
            durationInFrames={814}
            sceneStartMs={26200}
          />
        </Sequence>

        <Sequence from={1586} durationInFrames={128}>
          <Scene7CtaAntiMc durationInFrames={128} />
        </Sequence>
      </ScalvexCanvas>

      {/* Official Full-Bleed Outro Fade-In over #000000 */}
      <Sequence from={1700} durationInFrames={75}>
        <ScalvexFullBleedOutro fadeBgFrames={14} background="#000000" />
      </Sequence>

      {/* Chrome: Captions & Official 48px Watermark (fade out before Outro) */}
      <div style={{ opacity: chromeOpacity, pointerEvents: "none" }}>
        <SyncedPhraseBar
          words={captions as WhisperWord[]}
          variant="auto"
          surfaceTone="light"
          maxWordsPerPhrase={5}
        />
        <ScalvexWatermark opacity={1} color="rgba(15, 23, 42, 0.14)" />
      </div>
    </div>
  );
};
