import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_22_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1ReversalTrap,
  Scene2OneWayVsWave,
  Scene3BrokenBotCore,
  Scene4AdaptiveTwoWay,
  Scene5FiveDayConsistency,
  Scene6RadialAiHub,
  Scene7CtaMonolith,
} from "../components/Scalvex22Scenes";

export const SCALVEX22_DURATION = 1685;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 4060, category: "alert", variant: 0 },       // "langsung nyangkut"
  { ms: 5460, category: "subImpact", variant: 0 },   // "market tiba-tiba berbalik"
  { ms: 11400, category: "whoosh", variant: 0 },     // Scene 2 One-Way vs Wave
  { ms: 15100, category: "tap", variant: 0 },        // "menghadapi gejolak pasar"
  { ms: 17200, category: "whip", variant: 0 },       // Scene 3 Broken Bot Core
  { ms: 24133, category: "whoosh", variant: 1 },     // Scene 4 Adaptive 2-Way
  { ms: 29880, category: "tap", variant: 1 },        // "anjlok" SELL AI
  { ms: 30760, category: "chime", variant: 0 },      // "berbalik arah" BUY AI
  { ms: 37867, category: "chime", variant: 1 },      // Scene 5 5-Day Consistency
  { ms: 42133, category: "tick", variant: 0 },       // Scene 6 3s AI Hub
  { ms: 49933, category: "success", variant: 0 },    // Scene 7 CTA
  { ms: 54000, category: "subImpact", variant: 1 },  // Outro
];

export const Scalvex_22: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1606, 1620], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Danger (S1) -> Light (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6) -> Light (S7A)
  const dangerS1 = interpolate(frame, [0, 342, 356], [1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [516, 530, 724, 738], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [724, 738, 1136, 1150], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1264, 1278, 1498, 1512], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dangerOpacity = Math.max(dangerS1, dangerS3);
  const darkOpacity = Math.max(darkS4, darkS6);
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
      <Audio src={staticFile("vo/Scalvex_22_vo.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World (Scenes 2, 5, 7A) */}
      <ScalvexCanvas variant="light">
        <Sequence from={342} durationInFrames={188}>
          <Scene2OneWayVsWave durationInFrames={188} sceneStartMs={11400} />
        </Sequence>
        <Sequence from={1136} durationInFrames={142}>
          <Scene5FiveDayConsistency
            durationInFrames={142}
            sceneStartMs={37867}
          />
        </Sequence>
        <Sequence from={1498} durationInFrames={122}>
          <Scene7CtaMonolith durationInFrames={122} sceneStartMs={49933} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 4, 6) */}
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
            <Sequence from={724} durationInFrames={426}>
              <Scene4AdaptiveTwoWay
                durationInFrames={426}
                sceneStartMs={24133}
              />
            </Sequence>
            <Sequence from={1264} durationInFrames={248}>
              <Scene6RadialAiHub durationInFrames={248} sceneStartMs={42133} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scenes 1, 3) */}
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
            <Sequence from={0} durationInFrames={356}>
              <Scene1ReversalTrap durationInFrames={356} sceneStartMs={0} />
            </Sequence>
            <Sequence from={516} durationInFrames={222}>
              <Scene3BrokenBotCore
                durationInFrames={222}
                sceneStartMs={17200}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1620} durationInFrames={65}>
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
