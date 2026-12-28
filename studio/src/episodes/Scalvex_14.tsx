import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_14_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1BreakoutTrap,
  Scene2LockedGrid,
  Scene3KineticRadar,
  Scene4AdaptiveTwoWay,
  Scene5SpeedZeroFee,
  Scene6CtaMandatory14,
} from "../components/Scalvex14Scenes";

export const SCALVEX14_DURATION = 1521;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 2320, category: "tick", variant: 0 },       // "breakout"
  { ms: 5220, category: "alert", variant: 0 },      // "berbalik tajam"
  { ms: 6740, category: "impactSlam", variant: 0 }, // "nyangkut"
  { ms: 11300, category: "whoosh", variant: 0 },    // Scene 2
  { ms: 14340, category: "tap", variant: 0 },       // "Faktanya"
  { ms: 19800, category: "tick", variant: 1 },      // "menumpuk"
  { ms: 21600, category: "whoosh", variant: 1 },    // Scene 3 Radar
  { ms: 24080, category: "pop", variant: 1 },       // "perubahan arah"
  { ms: 26900, category: "chime", variant: 0 },     // Scene 4 "EA Scalvex"
  { ms: 32880, category: "tick", variant: 0 },      // "terbang"
  { ms: 33600, category: "tick", variant: 1 },      // "anjlok"
  { ms: 34900, category: "chime", variant: 1 },     // "berbalik mendadak"
  { ms: 36067, category: "whoosh", variant: 2 },    // Scene 5
  { ms: 38140, category: "pop", variant: 2 },       // "3 detik"
  { ms: 42340, category: "tap", variant: 1 },       // "tanpa biaya member"
  { ms: 44020, category: "tap", variant: 2 },       // "bagi hasil"
  { ms: 44600, category: "success", variant: 0 },   // Scene 6 CTA Wajib
  { ms: 48200, category: "subImpact", variant: 1 }, // Outro
];

export const Scalvex_14: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1432, 1446], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5, S6)
  const darkS2 = interpolate(frame, [332, 346, 642, 656], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [642, 656, 800, 814], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [800, 814, 1075, 1089], [0, 1, 1, 0], {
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
      <Audio src={staticFile("vo/Scalvex_14_vo.mp3")} volume={1} />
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
        <Sequence from={0} durationInFrames={346}>
          <Scene1BreakoutTrap durationInFrames={346} sceneStartMs={0} />
        </Sequence>
        <Sequence from={1075} durationInFrames={270}>
          <Scene5SpeedZeroFee durationInFrames={270} sceneStartMs={35833} />
        </Sequence>
        <Sequence from={1338} durationInFrames={114}>
          <Scene6CtaMandatory14 durationInFrames={114} sceneStartMs={44600} />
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
            <Sequence from={332} durationInFrames={324}>
              <Scene2LockedGrid durationInFrames={324} sceneStartMs={11067} />
            </Sequence>
            <Sequence from={800} durationInFrames={289}>
              <Scene4AdaptiveTwoWay
                durationInFrames={289}
                sceneStartMs={26667}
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
            <Sequence from={642} durationInFrames={172}>
              <Scene3KineticRadar durationInFrames={172} sceneStartMs={21400} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1446} durationInFrames={75}>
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
