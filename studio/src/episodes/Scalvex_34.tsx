import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_34_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1OpeningHorizon,
  Scene2SpreadLaserJaws,
  Scene3GlassBalanceScale,
  Scene4DoubleWhip23Candles,
  Scene5CalendarMonolithNfp,
  Scene6FrontalSentimentPulse,
  Scene7OrbLensExecution,
  Scene8EditorialSplitCta,
} from "../components/Scalvex34Scenes";

export const SCALVEX34_DURATION = 1713;

export const Scalvex_34: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1648})
  const chromeOpacity = interpolate(frame, [1634, 1648], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm:
  // Light (S1) -> Dark (S2) -> Light (S3) -> Danger (S4) -> Dark (S5) -> Light (S6) -> Dark (S7) -> Light (S8) -> Black (S9)
  const darkS2 = interpolate(frame, [289, 303, 419, 433], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Keep Dark S5 active behind Danger S4 fade-out [806..820] so Light base never bleeds through.
  const darkS5 = interpolate(frame, [805, 806, 902, 916], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS4 = interpolate(frame, [570, 584, 806, 820], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS7 = interpolate(frame, [1044, 1058, 1525, 1539], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS5, darkS7);
  const dangerOpacity = dangerS4;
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
      <Audio src={staticFile("vo/Scalvex_34_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Frame-locked & Balanced 0.11 - 0.16 under VO) */}
      {/* S1: 1 JANUARI 2027 & $3,577 Horizon Wave */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={2740}
        count={6}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={4180}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={6710} category="softNotif" variant={0} volume={0.13} />

      {/* S2: Laser Spread Jaws (15 -> 68 PTS) */}
      <SfxCombo
        triggerMs={9633}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "swoosh", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={10480}
        count={5}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={11500}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S3: 2.5D Glass Balance Scale */}
      <SfxCombo
        triggerMs={13967}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 1, volume: 0.13 },
          { category: "pop", offsetFrames: 3, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={15220} category="tap" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={16820}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "sparkle", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />

      {/* S4: 23-Candle Double Whip ($3,522 <-> $3,592) */}
      <SfxCombo
        triggerMs={19000}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "subImpact", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={19600}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={21820}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={24620}
        layers={[
          { category: "riser", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "boom", offsetFrames: 6, variant: 0, volume: 0.15 },
        ]}
      />

      {/* S5: 3D Calendar Monolith 08 JAN */}
      <SfxCombo
        triggerMs={26867}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={27400}
        count={5}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={28160}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S6: Frontal Sentiment Pulse (24/7) */}
      <SfxCue triggerMs={30067} category="whoosh" variant={2} volume={0.14} />
      <SfxCue triggerMs={31580} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={33180}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "snap", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S7: ScalvexOrb + 3D Magnifying Lens */}
      <SfxCombo
        triggerMs={34800}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={38960} category="chime" variant={0} volume={0.14} />
      <SfxCue triggerMs={41000} category="tap" variant={0} volume={0.13} />
      <SfxCue triggerMs={42920} category="snap" variant={0} volume={0.14} />
      <SfxCue triggerMs={43720} category="snap" variant={1} volume={0.14} />
      <SfxCue triggerMs={44240} category="tap" variant={1} volume={0.14} />
      <SfxCue triggerMs={45000} category="chime" variant={1} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={45640}
        count={6}
        intervalFrames={4}
        volume={0.12}
      />
      <SfxCombo
        triggerMs={47340}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "sparkle", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={48140}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 2, volume: 0.13 },
          { category: "chime", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />

      {/* S8: Editorial Typographic Split CTA */}
      <SfxCombo
        triggerMs={50833}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "subImpact", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={52220}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "success", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={54933} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 1, 3, 6, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={0} durationInFrames={303}>
          <Scene1OpeningHorizon durationInFrames={303} sceneStartMs={0} />
        </Sequence>
        <Sequence from={419} durationInFrames={165}>
          <Scene3GlassBalanceScale
            durationInFrames={165}
            sceneStartMs={13967}
          />
        </Sequence>
        <Sequence from={902} durationInFrames={156}>
          <Scene6FrontalSentimentPulse
            durationInFrames={156}
            sceneStartMs={30067}
          />
        </Sequence>
        <Sequence from={1525} durationInFrames={137}>
          <Scene8EditorialSplitCta
            durationInFrames={137}
            sceneStartMs={50833}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 5, 7) */}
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
            <Sequence from={289} durationInFrames={144}>
              <Scene2SpreadLaserJaws
                durationInFrames={144}
                sceneStartMs={9633}
              />
            </Sequence>
            <Sequence from={806} durationInFrames={110}>
              <Scene5CalendarMonolithNfp
                durationInFrames={110}
                sceneStartMs={26867}
              />
            </Sequence>
            <Sequence from={1044} durationInFrames={495}>
              <Scene7OrbLensExecution
                durationInFrames={495}
                sceneStartMs={34800}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 4) */}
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
            <Sequence from={570} durationInFrames={250}>
              <Scene4DoubleWhip23Candles
                durationInFrames={250}
                sceneStartMs={19000}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1648} durationInFrames={65}>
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
