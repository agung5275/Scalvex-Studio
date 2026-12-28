import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_26_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1InvoiceStack,
  Scene2DualMeterContrast,
  Scene3UnhedgedCrashOhlc,
  Scene4FeeWaterfall,
  Scene5SideBySideSpec,
  Scene6TwoWayOhlc,
  Scene7ExecOrbThreePills,
  Scene8DiamondShieldCta,
} from "../components/Scalvex26Scenes";

export const SCALVEX26_DURATION = 1645;

export const Scalvex_26: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out captions & 48px watermark smoothly right before Outro (from={1580})
  const chromeOpacity = interpolate(frame, [1566, 1580], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6, S7, S8) -> Black (S9)
  const darkS24 = interpolate(frame, [210, 224, 798, 812], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [524, 538, 656, 670], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS678 = interpolate(frame, [1100, 1114], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS24, darkS678);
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
      <Audio src={staticFile("vo/Scalvex_26_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced ~0.11 - 0.18 under VO) */}
      {/* S1: Tilted 2.5D Invoice Stack */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "page", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={1000} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={2760} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={5240}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S2: Dual Meter Contrast */}
      <SfxCombo
        triggerMs={7000}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "riser", offsetFrames: 4, variant: 0, volume: 0.12 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={7480}
        count={6}
        intervalFrames={5}
        volume={0.11}
      />
      <SfxCue triggerMs={9360} category="alert" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={14680}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S3: Unhedged 5-Layer Crash OHLC */}
      <SfxCue triggerMs={17467} category="whip" variant={0} volume={0.15} />
      <SfxCascade
        category="pop"
        startMs={18250}
        count={5}
        intervalFrames={14}
        volume={0.13}
      />
      <SfxCombo
        triggerMs={18620}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "cash", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S4: Monthly Fee Waterfall */}
      <SfxCue triggerMs={21867} category="whoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={22350} category="pop" variant={1} volume={0.14} />
      <SfxCue triggerMs={22900} category="tap" variant={1} volume={0.14} />
      <SfxCue triggerMs={23550} category="tap" variant={2} volume={0.14} />
      <SfxCue triggerMs={24200} category="tap" variant={3} volume={0.14} />
      <SfxCombo
        triggerMs={23300}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S5: Side-by-Side Spec Matrix */}
      <SfxCue triggerMs={26600} category="swoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={28620} category="pop" variant={2} volume={0.14} />
      <SfxCue triggerMs={29600} category="chime" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={32360}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={34440} category="chime" variant={1} volume={0.14} />

      {/* S6: 2-Way Adaptive OHLC */}
      <SfxCue triggerMs={36667} category="whip" variant={1} volume={0.15} />
      <SfxCue triggerMs={39980} category="pop" variant={0} volume={0.15} />
      <SfxCue triggerMs={40740} category="pop" variant={1} volume={0.15} />
      <SfxCue triggerMs={41360} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={42140} category="chime" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={43000}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S7: Executive Orb + 3 Shimmer Pills */}
      <SfxCombo
        triggerMs={44000}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "sparkle", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={44500} category="pop" variant={2} volume={0.14} />
      <SfxCue triggerMs={46080} category="chime" variant={0} volume={0.14} />
      <SfxCue triggerMs={47640} category="success" variant={2} volume={0.14} />

      {/* S8: Diamond Shield CTA */}
      <SfxCombo
        triggerMs={49133}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={50200} category="chime" variant={1} volume={0.14} />
      <SfxCue triggerMs={51780} category="sparkle" variant={1} volume={0.14} />

      {/* S9: Outro */}
      <SfxCue triggerMs={52667} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 1, 5) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={0} durationInFrames={224}>
          <Scene1InvoiceStack durationInFrames={224} sceneStartMs={0} />
        </Sequence>
        <Sequence from={798} durationInFrames={316}>
          <Scene5SideBySideSpec durationInFrames={316} sceneStartMs={26600} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 6, 7, 8) */}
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
            <Sequence from={210} durationInFrames={328}>
              <Scene2DualMeterContrast
                durationInFrames={328}
                sceneStartMs={7000}
              />
            </Sequence>
            <Sequence from={656} durationInFrames={156}>
              <Scene4FeeWaterfall
                durationInFrames={156}
                sceneStartMs={21867}
              />
            </Sequence>
            <Sequence from={1100} durationInFrames={234}>
              <Scene6TwoWayOhlc
                durationInFrames={234}
                sceneStartMs={36667}
              />
            </Sequence>
            <Sequence from={1320} durationInFrames={166}>
              <Scene7ExecOrbThreePills
                durationInFrames={166}
                sceneStartMs={44000}
              />
            </Sequence>
            <Sequence from={1474} durationInFrames={120}>
              <Scene8DiamondShieldCta
                durationInFrames={120}
                sceneStartMs={49133}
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
            <Sequence from={524} durationInFrames={146}>
              <Scene3UnhedgedCrashOhlc
                durationInFrames={146}
                sceneStartMs={17467}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1580} durationInFrames={65}>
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
