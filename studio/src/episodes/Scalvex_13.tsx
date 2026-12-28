import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_13_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1ProfitShock,
  Scene2SlShiftTrap,
  Scene3CandleSnap,
  Scene4AiExecution3s,
  Scene5Backtest247,
  Scene6CtaMandatory13,
} from "../components/Scalvex13Scenes";

export const SCALVEX13_DURATION = 1547;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 2720, category: "alert", variant: 0 },      // "habis dalam 5 menit"
  { ms: 6100, category: "pop", variant: 1 },        // "Kenapa trader..."
  { ms: 9300, category: "whoosh", variant: 0 },     // Scene 2
  { ms: 12580, category: "tap", variant: 0 },       // "Padahal masalah aslinya..."
  { ms: 15260, category: "tick", variant: 0 },      // "Stop Loss digeser"
  { ms: 17380, category: "tick", variant: 1 },      // "lot digandakan"
  { ms: 19133, category: "whoosh", variant: 1 },    // Scene 3
  { ms: 24180, category: "impactSlam", variant: 0 },// "JEDER!" candle merah panjang
  { ms: 25400, category: "chime", variant: 0 },     // Scene 4 "Di sinilah EA Scalvex"
  { ms: 33560, category: "tick", variant: 0 },      // "BUY, SELL"
  { ms: 34920, category: "tick", variant: 1 },      // "Stop Loss"
  { ms: 35880, category: "chime", variant: 1 },     // "Take Profit 3 detik"
  { ms: 37567, category: "whoosh", variant: 2 },    // Scene 5 Backtest
  { ms: 42960, category: "tap", variant: 1 },       // "tanpa biaya member"
  { ms: 44240, category: "tap", variant: 2 },       // "tanpa bagi hasil"
  { ms: 45500, category: "success", variant: 0 },   // Scene 6 CTA Wajib
  { ms: 49067, category: "subImpact", variant: 1 }, // Outro
];

export const Scalvex_13: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1458, 1472], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger/Dark (S3) -> Dark (S4) -> Light (S5, S6)
  const darkS2 = interpolate(frame, [275, 290, 568, 582], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [568, 582, 756, 770], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [756, 770, 1120, 1134], [0, 1, 1, 0], {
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
      <Audio src={staticFile("vo/Scalvex_13_vo.mp3")} volume={1} />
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
        <Sequence from={0} durationInFrames={290}>
          <Scene1ProfitShock durationInFrames={290} sceneStartMs={0} />
        </Sequence>
        <Sequence from={1120} durationInFrames={252}>
          <Scene5Backtest247 durationInFrames={252} sceneStartMs={37333} />
        </Sequence>
        <Sequence from={1365} durationInFrames={112}>
          <Scene6CtaMandatory13 durationInFrames={112} sceneStartMs={45500} />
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
            <Sequence from={275} durationInFrames={307}>
              <Scene2SlShiftTrap durationInFrames={307} sceneStartMs={9167} />
            </Sequence>
            <Sequence from={756} durationInFrames={378}>
              <Scene4AiExecution3s
                durationInFrames={378}
                sceneStartMs={25200}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger / Fakeout World (Scene 3) */}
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
            <Sequence from={568} durationInFrames={202}>
              <Scene3CandleSnap durationInFrames={202} sceneStartMs={18933} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1472} durationInFrames={75}>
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
