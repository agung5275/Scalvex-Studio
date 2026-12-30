import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_31_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1PriceCliffTerminal,
  Scene2SqueezeTerminal,
  Scene3MythVsMacroFloor,
  Scene4MacroPressureBento,
  Scene5TightBreakdownOhlc,
  Scene6TwoWayScenarioMap,
  Scene7OrbConsoleHarmonized,
  Scene8SapphireHorizonCta,
} from "../components/Scalvex31Scenes";

export const SCALVEX31_DURATION = 1793;

export const Scalvex_31: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1728})
  const chromeOpacity = interpolate(frame, [1714, 1728], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm: Dark (S1) -> Light (S2, S3) -> Dark (S4) -> Danger (S5) -> Light (S6) -> Dark (S7) -> Light (S8) -> Black (S9)
  const darkS1 = interpolate(frame, [238, 252], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Keep Dark S4 opaque behind Danger S5 fade-in [811..825] so Light base never bleeds through.
  const darkS4 = interpolate(frame, [556, 570, 825, 826], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS5 = interpolate(frame, [811, 825, 1001, 1015], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS7 = interpolate(frame, [1346, 1360, 1598, 1612], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4, darkS7);
  const dangerOpacity = dangerS5;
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
      <Audio src={staticFile("vo/Scalvex_31_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Frame-locked & Balanced ~0.11 - 0.17 under VO) */}
      {/* S1: Price Cliff Terminal & Thinning Bid Heatmap */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={2360}
        count={6}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={4900}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "tap", offsetFrames: 4, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={5780} category="pop" variant={1} volume={0.14} />

      {/* S2: Luminous Squeeze Terminal & FOMC H-1 */}
      <SfxCombo
        triggerMs={7940}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "swoosh", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={8600}
        count={5}
        intervalFrames={9}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={10740}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tap"
        startMs={11820}
        count={3}
        intervalFrames={9}
        volume={0.12}
      />

      {/* S3: Myth vs Macro Floor Breakdown */}
      <SfxCue triggerMs={14380} category="whoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={15300} category="pop" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={16980}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "glassShatter", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />

      {/* S4: 3-Week Pressure, 5.03% Yield & 85% FedWatch */}
      <SfxCue triggerMs={18540} category="swoosh" variant={1} volume={0.15} />
      <SfxCascade
        category="tap"
        startMs={19260}
        count={3}
        intervalFrames={11}
        volume={0.13}
      />
      <SfxCue triggerMs={20780} category="riser" variant={1} volume={0.13} />
      <SfxCascade
        category="tick"
        startMs={24040}
        count={5}
        intervalFrames={9}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={26380}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S5: 19-Candle Tight Breakdown ($3,595 jebol -> $3,500) */}
      <SfxCombo
        triggerMs={27060}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "subImpact", offsetFrames: 3, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={27520}
        count={7}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={30860}
        layers={[
          { category: "boom", offsetFrames: 0, variant: 0, volume: 0.17 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={31600}
        count={4}
        intervalFrames={8}
        volume={0.12}
      />

      {/* S6: Tilted 2.5D Dual-Direction Map */}
      <SfxCue triggerMs={33380} category="whoosh" variant={2} volume={0.15} />
      <SfxCue triggerMs={38240} category="swoosh" variant={0} volume={0.14} />
      <SfxCue triggerMs={40300} category="pop" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={43560}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "snap", offsetFrames: 3, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S7: Harmonized Orb + 3.0s Console + Sapphire Bars */}
      <SfxCombo
        triggerMs={44880}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={45500} category="snap" variant={0} volume={0.14} />
      <SfxCue triggerMs={46120} category="snap" variant={1} volume={0.14} />
      <SfxCue triggerMs={46800} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={47580} category="chime" variant={2} volume={0.15} />
      <SfxCue triggerMs={49440} category="pop" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={50960}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "success", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />

      {/* S8: Luminous Sapphire Horizon CTA */}
      <SfxCombo
        triggerMs={53260}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "subImpact", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCombo
        triggerMs={54000}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={57550} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 2, 3, 6, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={238} durationInFrames={207}>
          <Scene2SqueezeTerminal
            durationInFrames={207}
            sceneStartMs={7933}
          />
        </Sequence>
        <Sequence from={431} durationInFrames={139}>
          <Scene3MythVsMacroFloor
            durationInFrames={139}
            sceneStartMs={14367}
          />
        </Sequence>
        <Sequence from={1001} durationInFrames={360}>
          <Scene6TwoWayScenarioMap
            durationInFrames={360}
            sceneStartMs={33367}
          />
        </Sequence>
        <Sequence from={1598} durationInFrames={130}>
          <Scene8SapphireHorizonCta
            durationInFrames={130}
            sceneStartMs={53267}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 4, 7) */}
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
            <Sequence from={0} durationInFrames={252}>
              <Scene1PriceCliffTerminal
                durationInFrames={252}
                sceneStartMs={0}
              />
            </Sequence>
            <Sequence from={556} durationInFrames={270}>
              <Scene4MacroPressureBento
                durationInFrames={270}
                sceneStartMs={18533}
              />
            </Sequence>
            <Sequence from={1346} durationInFrames={266}>
              <Scene7OrbConsoleHarmonized
                durationInFrames={266}
                sceneStartMs={44867}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 5) */}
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
            <Sequence from={811} durationInFrames={204}>
              <Scene5TightBreakdownOhlc
                durationInFrames={204}
                sceneStartMs={27033}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1728} durationInFrames={65}>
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
