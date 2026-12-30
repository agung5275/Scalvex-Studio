import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_32_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1DeskBreach,
  Scene2FomcNightDial,
  Scene3OrderbookTablet,
  Scene4MacroPillars,
  Scene5Breakdown23Candles,
  Scene6NightWatchRadar,
  Scene7OrbConsoleShimmer,
  Scene8SkyHorizonCta,
} from "../components/Scalvex32Scenes";

export const SCALVEX32_DURATION = 1821;

export const Scalvex_32: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1756})
  const chromeOpacity = interpolate(frame, [1742, 1756], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm: Light (S1) -> Dark (S2) -> Light (S3) -> Dark (S4) -> Danger (S5) -> Light (S6) -> Dark (S7) -> Light (S8) -> Black (S9)
  const darkS2 = interpolate(frame, [293, 307, 495, 508], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Keep Dark S4 opaque behind Danger S5 fade-in [909..923] so Light base never bleeds through.
  const darkS4 = interpolate(frame, [645, 659, 923, 924], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS5 = interpolate(frame, [909, 923, 1052, 1066], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS7 = interpolate(frame, [1195, 1209, 1641, 1655], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4, darkS7);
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
      <Audio src={staticFile("vo/Scalvex_32_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Frame-locked & Balanced ~0.11 - 0.16 under VO) */}
      {/* S1: DeskRig & $3,595 -> $3,535 Breach Telemetry */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={800}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={2520}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />
      <SfxCombo
        triggerMs={5080}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={7460}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S2: Monumental 02:00 WIB Night Risk Dial */}
      <SfxCombo
        triggerMs={9780}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "swoosh", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={11300} category="pop" variant={0} volume={0.13} />
      <SfxCue triggerMs={12700} category="tap" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={13000}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "riser", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={13860}
        count={6}
        intervalFrames={8}
        volume={0.11}
      />

      {/* S3: Grand 2.5D Orderbook Tablet */}
      <SfxCombo
        triggerMs={16500}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={17000}
        count={4}
        intervalFrames={9}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={19300}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S4: 3 Luminous Standing Macro Pillars */}
      <SfxCue triggerMs={21500} category="swoosh" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={23520}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={26300}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={27400}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={28860}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S5: 23-Candle Multi-Wave Breakdown ($3,500) */}
      <SfxCombo
        triggerMs={30320}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "subImpact", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={30800}
        count={6}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCue triggerMs={31720} category="riser" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={33780}
        layers={[
          { category: "boom", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S6: 24/7 Night-Watch Radar + 3 Cards */}
      <SfxCue triggerMs={35080} category="whoosh" variant={2} volume={0.14} />
      <SfxCue triggerMs={36300} category="pop" variant={1} volume={0.14} />
      <SfxCue triggerMs={37540} category="pop" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={38880}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "snap", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S7: Executive ScalvexOrb + 3.0s Console + Shimmer Pills */}
      <SfxCombo
        triggerMs={39840}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={42760} category="chime" variant={0} volume={0.14} />
      <SfxCue triggerMs={46580} category="snap" variant={0} volume={0.14} />
      <SfxCue triggerMs={47460} category="snap" variant={1} volume={0.14} />
      <SfxCue triggerMs={47940} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={48680} category="chime" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={49580}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 1, volume: 0.13 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={51040} category="pop" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={51800}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 2, volume: 0.13 },
          { category: "success", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />

      {/* S8: Luminous Sky Horizon CTA */}
      <SfxCombo
        triggerMs={54720}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "subImpact", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={55880}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "success", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={58533} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 1, 3, 6, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={0} durationInFrames={308}>
          <Scene1DeskBreach durationInFrames={308} sceneStartMs={0} />
        </Sequence>
        <Sequence from={495} durationInFrames={164}>
          <Scene3OrderbookTablet
            durationInFrames={164}
            sceneStartMs={16500}
          />
        </Sequence>
        <Sequence from={1052} durationInFrames={157}>
          <Scene6NightWatchRadar
            durationInFrames={157}
            sceneStartMs={35067}
          />
        </Sequence>
        <Sequence from={1641} durationInFrames={129}>
          <Scene8SkyHorizonCta
            durationInFrames={129}
            sceneStartMs={54700}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 7) */}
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
            <Sequence from={293} durationInFrames={215}>
              <Scene2FomcNightDial
                durationInFrames={215}
                sceneStartMs={9767}
              />
            </Sequence>
            <Sequence from={645} durationInFrames={278}>
              <Scene4MacroPillars
                durationInFrames={278}
                sceneStartMs={21500}
              />
            </Sequence>
            <Sequence from={1195} durationInFrames={460}>
              <Scene7OrbConsoleShimmer
                durationInFrames={460}
                sceneStartMs={39833}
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
            <Sequence from={909} durationInFrames={157}>
              <Scene5Breakdown23Candles
                durationInFrames={157}
                sceneStartMs={30300}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1756} durationInFrames={65}>
        <ScalvexFullBleedOutro fadeBgFrames={14} background="#000000" />
      </Sequence>

      {/* Chrome: 1-Line Poppins Captions & Official 48px Watermark */}
      <div style={{ opacity: chromeOpacity, pointerEvents: "none" }}>
        <SyncedPhraseBar
          words={captions as WhisperWord[]}
          variant="auto"
          surfaceTone={isDarkSurface ? "dark" : "light"}
          maxWordsPerPhrase={4}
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
