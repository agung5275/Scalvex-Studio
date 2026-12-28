import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_20_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCategory, SfxCue } from "../components/SfxRig";
import {
  Scene1HolidayDesk,
  Scene2HolidayParadox,
  Scene3RevengeLotGauge,
  Scene4GapDownOhlc,
  Scene5BacktestCard,
  Scene6ScalvexSystem,
  Scene7CtaRadar,
} from "../components/Scalvex20Scenes";

export const SCALVEX20_DURATION = 1755;

type CueSpec = { ms: number; category: SfxCategory; variant?: number };

const SFX_CUES: CueSpec[] = [
  { ms: 0, category: "pop", variant: 0 },
  { ms: 5600, category: "alert", variant: 0 },       // "cemas"
  { ms: 8933, category: "whoosh", variant: 0 },      // Scene 2
  { ms: 14800, category: "tap", variant: 0 },        // "Banyak yang mengira"
  { ms: 21400, category: "whip", variant: 0 },       // Scene 3 Lot Gauge
  { ms: 26080, category: "tick", variant: 0 },       // "lot kebesaran"
  { ms: 26800, category: "subImpact", variant: 0 },  // Scene 4 Gap Down
  { ms: 34133, category: "chime", variant: 0 },      // Scene 5 Backtest
  { ms: 38500, category: "chime", variant: 1 },      // Scene 6 EA Scalvex
  { ms: 42200, category: "tap", variant: 1 },        // "3 detik"
  { ms: 47800, category: "tap", variant: 2 },        // "24 jam 7 hari"
  { ms: 52500, category: "success", variant: 0 },    // Scene 7 CTA
  { ms: 56333, category: "subImpact", variant: 1 },  // Outro
];

export const Scalvex_20: React.FC = () => {
  const frame = useCurrentFrame();

  const chromeOpacity = interpolate(frame, [1676, 1690], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6) -> Light (S7A)
  const darkS2 = interpolate(frame, [254, 268, 628, 642], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [628, 642, 790, 804], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [790, 804, 1010, 1024], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1141, 1155, 1561, 1575], [0, 1, 1, 0], {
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
      <Audio src={staticFile("vo/Scalvex_20_vo.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <SfxCue
          key={idx}
          triggerMs={cue.ms}
          category={cue.category}
          variant={cue.variant ?? 0}
        />
      ))}

      {/* Base Light World (Scenes 1, 5, 7A) */}
      <ScalvexCanvas variant="light">
        <Sequence from={0} durationInFrames={268}>
          <Scene1HolidayDesk durationInFrames={268} sceneStartMs={0} />
        </Sequence>
        <Sequence from={1010} durationInFrames={145}>
          <Scene5BacktestCard durationInFrames={145} sceneStartMs={33667} />
        </Sequence>
        <Sequence from={1561} durationInFrames={134}>
          <Scene7CtaRadar durationInFrames={134} sceneStartMs={52033} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 6) */}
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
            <Sequence from={254} durationInFrames={388}>
              <Scene2HolidayParadox
                durationInFrames={388}
                sceneStartMs={8467}
              />
            </Sequence>
            <Sequence from={790} durationInFrames={234}>
              <Scene4GapDownOhlc
                durationInFrames={234}
                sceneStartMs={26333}
              />
            </Sequence>
            <Sequence from={1141} durationInFrames={434}>
              <Scene6ScalvexSystem
                durationInFrames={434}
                sceneStartMs={38033}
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
            <Sequence from={628} durationInFrames={176}>
              <Scene3RevengeLotGauge
                durationInFrames={176}
                sceneStartMs={20933}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Official Full-Bleed Outro */}
      <Sequence from={1690} durationInFrames={65}>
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
