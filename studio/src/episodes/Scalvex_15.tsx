import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_15_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1Macro2030,
  Scene2DualSweep,
  Scene3ShockwaveShield,
  Scene4Split3sEngine,
  Scene5Matrix247,
  Scene6CtaMandatory15,
} from "../components/Scalvex15Scenes";

export const SCALVEX15_DURATION = 1739;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 3880, category: "tick", variant: 0 },       // "PCE"
  { ms: 4700, category: "tick", variant: 1 },       // "GDP"
  { ms: 14380, category: "alert", variant: 0 },     // "hitungan detik"
  { ms: 14867, category: "whoosh", variant: 0 },    // Scene 2
  { ms: 22360, category: "impactSlam", variant: 0 },// "menyambar atas dan bawah"
  { ms: 28567, category: "whoosh", variant: 1 },    // Scene 3
  { ms: 30660, category: "pop", variant: 1 },       // "menangkap peluang"
  { ms: 34200, category: "chime", variant: 0 },     // Scene 4 "EA Scalvex"
  { ms: 40680, category: "tick", variant: 0 },      // "BUY"
  { ms: 41520, category: "tick", variant: 1 },      // "SELL"
  { ms: 42320, category: "tick", variant: 2 },      // "Stop Loss"
  { ms: 43380, category: "chime", variant: 1 },     // "Take Profit 3 detik"
  { ms: 44947, category: "whoosh", variant: 2 },    // Scene 5
  { ms: 47240, category: "pop", variant: 2 },       // "24 jam"
  { ms: 49720, category: "tap", variant: 1 },       // "tanpa biaya member"
  { ms: 51160, category: "tap", variant: 2 },       // "bagi hasil"
  { ms: 51780, category: "success", variant: 0 },   // Scene 6 CTA Wajib
  { ms: 55480, category: "subImpact", variant: 1 }, // Outro
];

export const Scalvex_15: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1650, 1664], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5, S6)
  const darkS2 = interpolate(frame, [439, 453, 850, 864], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [850, 864, 1019, 1033], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [1019, 1033, 1341, 1355], [0, 1, 1, 0], {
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
      <Audio src={staticFile("vo/Scalvex_15_vo.mp3")} volume={1} />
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
        <Sequence from={0} durationInFrames={453}>
          <Scene1Macro2030 durationInFrames={453} sceneStartMs={0} />
        </Sequence>
        <Sequence from={1341} durationInFrames={219}>
          <Scene5Matrix247 durationInFrames={219} sceneStartMs={44700} />
        </Sequence>
        <Sequence from={1553} durationInFrames={118}>
          <Scene6CtaMandatory15 durationInFrames={118} sceneStartMs={51780} />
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
            <Sequence from={439} durationInFrames={425}>
              <Scene2DualSweep durationInFrames={425} sceneStartMs={14633} />
            </Sequence>
            <Sequence from={1019} durationInFrames={336}>
              <Scene4Split3sEngine
                durationInFrames={336}
                sceneStartMs={33967}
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
            <Sequence from={850} durationInFrames={183}>
              <Scene3ShockwaveShield
                durationInFrames={183}
                sceneStartMs={28333}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1664} durationInFrames={75}>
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
