import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_30_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1FeelingVsDataWaves,
  Scene2WeeklyPnlCollapse,
  Scene3ChoppyGuessOhlc,
  Scene4BacktestProcessorCard,
  Scene5FiveDayLadder,
  Scene6AiExecutionMatrix,
  Scene7OrbDualEngineProof,
  Scene8ChampionshipPlaqueCta,
} from "../components/Scalvex30Scenes";

export const SCALVEX30_DURATION = 1523;

export const Scalvex_30: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out captions & 48px watermark smoothly right before Outro (from={1458})
  const chromeOpacity = interpolate(frame, [1444, 1458], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6) -> Light (S7) -> Dark (S8) -> Black (S9)
  // Keep Dark S2 opaque during Danger S3 fade-in [454..468] so Light base never bleeds through.
  const darkS2 = interpolate(frame, [139, 153, 467, 469], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [454, 468, 604, 618], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [603, 605, 917, 931], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1098, 1112, 1260, 1274], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS8 = interpolate(frame, [1343, 1357], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4, darkS6, darkS8);
  const dangerOpacity = dangerS3;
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
      {/* Master Voice Over */}
      <Audio src={staticFile("vo/Scalvex_30_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced 0.11 - 0.18 under VO) */}
      {/* S1: Dual SVG Waveform (Feeling vs Sistem Data Historis) */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={700}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={2200}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={2600} category="chime" variant={0} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={3800}
        count={4}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCue triggerMs={4320} category="sparkle" variant={0} volume={0.14} />

      {/* S2: Weekly PnL Collapse */}
      <SfxCombo
        triggerMs={4633}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={5300} category="pop" variant={1} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={5450}
        count={4}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={7000}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={8350} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={8950} category="alert" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={9850}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "boom", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCombo
        triggerMs={12600}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S3: Choppy 20-Candle XAU/USD OHLC */}
      <SfxCombo
        triggerMs={15133}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={15650}
        count={8}
        intervalFrames={12}
        volume={0.11}
      />
      <SfxCue triggerMs={16650} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={17600}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={18450} category="pop" variant={3} volume={0.14} />
      <SfxCombo
        triggerMs={19200}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.16 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S4: Backtest Processor Card */}
      <SfxCombo
        triggerMs={20133}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "subImpact", offsetFrames: 3, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={20700}
        count={6}
        intervalFrames={10}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={22540}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={23200}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={24100}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={26680}
        layers={[
          { category: "tap", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S5: 5-Day Consistency Verification Ladder */}
      <SfxCombo
        triggerMs={30567}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={31250} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={32100} category="pop" variant={1} volume={0.14} />
      <SfxCue triggerMs={33050} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={34000} category="tap" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={35140}
        layers={[
          { category: "success", offsetFrames: 0, variant: 1, volume: 0.16 },
          { category: "sparkle", offsetFrames: 2, variant: 2, volume: 0.15 },
        ]}
      />

      {/* S6: 2x2 AI Execution Matrix */}
      <SfxCue triggerMs={36600} category="whip" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={36760}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={38640}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "tap", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={39760}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 3, volume: 0.14 },
          { category: "bloop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={40880}
        layers={[
          { category: "success", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "sparkle", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S7: Orb + Tilted Dual Engine Proof */}
      <SfxCombo
        triggerMs={42000}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={42480}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "sparkle", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />

      {/* S8: Championship Dark Cobalt Plaque CTA */}
      <SfxCombo
        triggerMs={44767}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.16 },
        ]}
      />
      <SfxCue triggerMs={45080} category="chime" variant={1} volume={0.15} />
      <SfxCue triggerMs={46300} category="pop" variant={1} volume={0.15} />
      <SfxCombo
        triggerMs={47200}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "sparkle", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={48600} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 1, 5, 7) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={0} durationInFrames={153}>
          <Scene1FeelingVsDataWaves durationInFrames={153} sceneStartMs={0} />
        </Sequence>
        <Sequence from={917} durationInFrames={195}>
          <Scene5FiveDayLadder durationInFrames={195} sceneStartMs={30567} />
        </Sequence>
        <Sequence from={1260} durationInFrames={97}>
          <Scene7OrbDualEngineProof
            durationInFrames={97}
            sceneStartMs={42000}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 6, 8) */}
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
            <Sequence from={139} durationInFrames={329}>
              <Scene2WeeklyPnlCollapse
                durationInFrames={329}
                sceneStartMs={4633}
              />
            </Sequence>
            <Sequence from={604} durationInFrames={327}>
              <Scene4BacktestProcessorCard
                durationInFrames={327}
                sceneStartMs={20133}
              />
            </Sequence>
            <Sequence from={1098} durationInFrames={176}>
              <Scene6AiExecutionMatrix
                durationInFrames={176}
                sceneStartMs={36600}
              />
            </Sequence>
            <Sequence from={1343} durationInFrames={129}>
              <Scene8ChampionshipPlaqueCta
                durationInFrames={129}
                sceneStartMs={44767}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 3) */}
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
            <Sequence from={454} durationInFrames={164}>
              <Scene3ChoppyGuessOhlc
                durationInFrames={164}
                sceneStartMs={15133}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1458} durationInFrames={65}>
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
