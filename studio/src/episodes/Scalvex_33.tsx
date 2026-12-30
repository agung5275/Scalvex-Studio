import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_33_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1AnnualDome,
  Scene2SplitRealityCards,
  Scene3MetallicShimmerFlow,
  Scene4Whipsaw23Candles,
  Scene5DrawdownAlert,
  Scene6FrostedAnalytics,
  Scene7OrbConsoleLight,
  Scene8SapphireEmblemCta,
} from "../components/Scalvex33Scenes";

export const SCALVEX33_DURATION = 1758;

export const Scalvex_33: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1692})
  const chromeOpacity = interpolate(frame, [1678, 1692], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm: Dark (S1) -> Light (S2) -> Dark (S3) -> Light (S4) -> Danger (S5) -> Light (S6, S7) -> Dark (S8) -> Black (S9)
  const darkS1 = interpolate(frame, [261, 275], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS3 = interpolate(frame, [572, 586, 797, 810], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS8 = interpolate(frame, [1577, 1591], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS5 = interpolate(frame, [870, 884, 946, 960], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS3, darkS8);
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
      <Audio src={staticFile("vo/Scalvex_33_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Frame-locked & Balanced 0.11 - 0.16 under VO) */}
      {/* S1: Monumental -17% Dome + Annual Drop Curve */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={2460}
        count={6}
        intervalFrames={14}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={5880}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={6820} category="alert" variant={0} volume={0.14} />

      {/* S2: Split Reality Cards (Berita vs Modal) */}
      <SfxCombo
        triggerMs={8700}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "swoosh", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={10280} category="tap" variant={0} volume={0.13} />
      <SfxCombo
        triggerMs={13160}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={14680}
        count={5}
        intervalFrames={12}
        volume={0.11}
      />

      {/* S3: 3 Pure Metallic Shimmer Pills */}
      <SfxCue triggerMs={19067} category="whoosh" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={21000}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={24160}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={25680}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S4: 23-Candle Buy The News Whipsaw */}
      <SfxCue triggerMs={26567} category="whip" variant={1} volume={0.14} />
      <SfxCue triggerMs={27160} category="snap" variant={1} volume={0.13} />
      <SfxCascade
        category="tick"
        startMs={27260}
        count={4}
        intervalFrames={4}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={28120}
        layers={[
          { category: "boom", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={28740} category="tap" variant={1} volume={0.13} />

      {/* S5: Aligned Margin-Call Drawdown (-38.4%) */}
      <SfxCombo
        triggerMs={29000}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "whip", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tap"
        startMs={29240}
        count={3}
        intervalFrames={9}
        volume={0.12}
      />
      <SfxCue triggerMs={30240} category="alert" variant={0} volume={0.15} />

      {/* S6: Frosted 2.5D Analytics Window */}
      <SfxCue triggerMs={31533} category="whoosh" variant={2} volume={0.14} />
      <SfxCue triggerMs={32720} category="pop" variant={0} volume={0.13} />
      <SfxCue triggerMs={33580} category="pop" variant={1} volume={0.13} />
      <SfxCue triggerMs={34620} category="chime" variant={0} volume={0.14} />

      {/* S7: ONLY ScalvexOrb + 3.0s Console */}
      <SfxCombo
        triggerMs={36367}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={38040} category="tap" variant={0} volume={0.12} />
      <SfxCue triggerMs={39560} category="riser" variant={0} volume={0.12} />
      <SfxCue triggerMs={42800} category="snap" variant={0} volume={0.14} />
      <SfxCue triggerMs={43600} category="snap" variant={1} volume={0.14} />
      <SfxCue triggerMs={44260} category="snap" variant={2} volume={0.14} />
      <SfxCue triggerMs={45040} category="chime" variant={1} volume={0.14} />
      <SfxCue triggerMs={45940} category="bell" variant={0} volume={0.13} />
      <SfxCombo
        triggerMs={48960}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "pop", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={49740}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />

      {/* S8: Electric Sapphire Emblem CTA */}
      <SfxCombo
        triggerMs={52567}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "subImpact", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCombo
        triggerMs={53620}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "success", offsetFrames: 3, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={56400} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 2, 4, 6, 7) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={261} durationInFrames={325}>
          <Scene2SplitRealityCards
            durationInFrames={325}
            sceneStartMs={8700}
          />
        </Sequence>
        <Sequence from={797} durationInFrames={87}>
          <Scene4Whipsaw23Candles
            durationInFrames={87}
            sceneStartMs={26567}
          />
        </Sequence>
        <Sequence from={946} durationInFrames={159}>
          <Scene6FrostedAnalytics
            durationInFrames={159}
            sceneStartMs={31533}
          />
        </Sequence>
        <Sequence from={1091} durationInFrames={500}>
          <Scene7OrbConsoleLight
            durationInFrames={500}
            sceneStartMs={36367}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 3, 8) */}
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
            <Sequence from={0} durationInFrames={275}>
              <Scene1AnnualDome durationInFrames={275} sceneStartMs={0} />
            </Sequence>
            <Sequence from={572} durationInFrames={238}>
              <Scene3MetallicShimmerFlow
                durationInFrames={238}
                sceneStartMs={19067}
              />
            </Sequence>
            <Sequence from={1577} durationInFrames={129}>
              <Scene8SapphireEmblemCta
                durationInFrames={129}
                sceneStartMs={52567}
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
            <Sequence from={870} durationInFrames={90}>
              <Scene5DrawdownAlert
                durationInFrames={90}
                sceneStartMs={29000}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1692} durationInFrames={66}>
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
