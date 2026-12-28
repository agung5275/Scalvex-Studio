import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_21_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1BegadangTimeline,
  Scene2FatigueDecay,
  Scene3OvertradingChop,
  Scene4OrderTicketNoRisk,
  Scene5ThreeSessionsOrb,
  Scene6ChronoPipeline,
  Scene7CtaLayeredHero,
} from "../components/Scalvex21Scenes";

export const SCALVEX21_DURATION = 1745;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 5900, category: "alert", variant: 0 },       // "Tapi saldo akun justru makin menipis"
  { ms: 8000, category: "whoosh", variant: 0 },      // Scene 2
  { ms: 13400, category: "tap", variant: 0 },        // "Kebanyakan orang mengira"
  { ms: 18067, category: "whip", variant: 0 },       // Scene 3 Overtrading
  { ms: 22340, category: "subImpact", variant: 0 },  // "overtrading"
  { ms: 23133, category: "whoosh", variant: 1 },     // Scene 4 Order Ticket
  { ms: 26633, category: "chime", variant: 0 },      // Scene 5 3 Sessions
  { ms: 33820, category: "chime", variant: 1 },      // "EA Scalvex bekerja otomatis"
  { ms: 37667, category: "tap", variant: 1 },        // Scene 6 Pipeline
  { ms: 46600, category: "tick", variant: 0 },       // "3 detik"
  { ms: 52200, category: "success", variant: 0 },    // Scene 7 CTA
  { ms: 56000, category: "subImpact", variant: 1 },  // Outro
];

export const Scalvex_21: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1666, 1680], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dark (S1) -> Light (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6) -> Light (S7A)
  const darkS1 = interpolate(frame, [0, 226, 240], [1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [542, 556, 680, 694], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [680, 694, 785, 799], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1116, 1130, 1552, 1566], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4, darkS6);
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
      <Audio src={staticFile("vo/Scalvex_21_vo.mp3")} volume={1} />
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
        <Sequence from={226} durationInFrames={330}>
          <Scene2FatigueDecay durationInFrames={330} sceneStartMs={7533} />
        </Sequence>
        <Sequence from={785} durationInFrames={345}>
          <Scene5ThreeSessionsOrb durationInFrames={345} sceneStartMs={26167} />
        </Sequence>
        <Sequence from={1552} durationInFrames={134}>
          <Scene7CtaLayeredHero durationInFrames={134} sceneStartMs={51733} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 4, 6) */}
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
            <Sequence from={0} durationInFrames={240}>
              <Scene1BegadangTimeline durationInFrames={240} sceneStartMs={0} />
            </Sequence>
            <Sequence from={680} durationInFrames={119}>
              <Scene4OrderTicketNoRisk
                durationInFrames={119}
                sceneStartMs={22667}
              />
            </Sequence>
            <Sequence from={1116} durationInFrames={450}>
              <Scene6ChronoPipeline
                durationInFrames={450}
                sceneStartMs={37200}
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
            <Sequence from={542} durationInFrames={152}>
              <Scene3OvertradingChop
                durationInFrames={152}
                sceneStartMs={18067}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1680} durationInFrames={65}>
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
