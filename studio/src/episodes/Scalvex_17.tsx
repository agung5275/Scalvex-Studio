import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_17_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1Shock4s,
  Scene2Spike100Pips,
  Scene3ManualRace3s,
  Scene4AiExecution3s,
  Scene5NoMember247,
  Scene6CtaMandatory17,
} from "../components/Scalvex17Scenes";

export const SCALVEX17_DURATION = 1174;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 860, category: "tick", variant: 0 },          // "100 pips"
  { ms: 4600, category: "whip", variant: 0 },         // Scene 2
  { ms: 8600, category: "impactSlam", variant: 0 },   // Whipsaw SL sweep
  { ms: 10267, category: "whoosh", variant: 1 },      // Scene 3
  { ms: 12740, category: "alert", variant: 0 },       // "spread sudah melebar"
  { ms: 16160, category: "subImpact", variant: 0 },   // "nyangkut"
  { ms: 17333, category: "chime", variant: 0 },       // Scene 4 AI
  { ms: 24200, category: "tap", variant: 1 },         // "mengunci Stop Loss"
  { ms: 26200, category: "whoosh", variant: 2 },      // Scene 5
  { ms: 30560, category: "tap", variant: 2 },         // "biaya member"
  { ms: 32800, category: "success", variant: 0 },     // Scene 6 CTA Wajib
  { ms: 36967, category: "subImpact", variant: 1 },   // Outro Logo
];

export const Scalvex_17: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1095, 1109], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Alternating: Dark (S1) -> Danger (S2) -> Dark (S3) -> Light (S4) -> Dark (S5) -> Light (S6)
  const dangerS2 = interpolate(frame, [138, 152, 308, 322], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lightS4 = interpolate(frame, [520, 534, 786, 800], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lightS6 = interpolate(frame, [984, 998], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lightOpacity = Math.max(lightS4, lightS6);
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
      <Audio src={staticFile("vo/Scalvex_17_vo.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Dark World (Scenes 1, 3, 5) */}
      <ScalvexCanvas variant="dark">
        <Sequence from={0} durationInFrames={152}>
          <Scene1Shock4s durationInFrames={152} sceneStartMs={0} />
        </Sequence>
        <Sequence from={308} durationInFrames={226}>
          <Scene3ManualRace3s durationInFrames={226} sceneStartMs={10267} />
        </Sequence>
        <Sequence from={786} durationInFrames={212}>
          <Scene5NoMember247 durationInFrames={212} sceneStartMs={26200} />
        </Sequence>
      </ScalvexCanvas>

      {/* Danger World (Scene 2) */}
      {dangerS2 > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: dangerS2,
            pointerEvents: "none",
          }}
        >
          <ScalvexCanvas variant="danger">
            <Sequence from={138} durationInFrames={184}>
              <Scene2Spike100Pips durationInFrames={184} sceneStartMs={4600} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Light World (Scenes 4 & 6) */}
      {lightOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: lightOpacity,
            pointerEvents: "none",
          }}
        >
          <ScalvexCanvas variant="light">
            <Sequence from={520} durationInFrames={280}>
              <Scene4AiExecution3s
                durationInFrames={280}
                sceneStartMs={17333}
              />
            </Sequence>
            <Sequence from={984} durationInFrames={125}>
              <Scene6CtaMandatory17
                durationInFrames={125}
                sceneStartMs={32800}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1109} durationInFrames={65}>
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
