import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_28_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1EditorialQuoteBleed,
  Scene2UnstoppableCrashOhlc,
  Scene3RiskScaleBalance,
  Scene4HopeTrapLoop,
  Scene5ProtectedAiOhlc,
  Scene6OrbThreeGuards,
  Scene7ContinuousShimmer,
  Scene8TelemetryCta,
} from "../components/Scalvex28Scenes";

export const SCALVEX28_DURATION = 1662;

export const Scalvex_28: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out captions & 48px watermark smoothly right before Outro (from={1597})
  const chromeOpacity = interpolate(frame, [1583, 1597], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Dark (S1) -> Danger (S2) -> Light (S3) -> Dark (S4) -> Light (S5) -> Dark (S6, S7, S8) -> Black (S9)
  // Keep darkS1 opaque during Danger fade-in [199..213] so Light base never bleeds through.
  const darkS1 = interpolate(frame, [212, 214], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS2 = interpolate(frame, [199, 213, 356, 370], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [535, 549, 810, 824], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS678 = interpolate(frame, [1189, 1203], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4, darkS678);
  const dangerOpacity = dangerS2;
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
      <Audio src={staticFile("vo/Scalvex_28_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced ~0.11 - 0.18 under VO) */}
      {/* S1: Editorial Quote + Equity Bleed */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={1180} category="tap" variant={0} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={2660}
        count={6}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={4240}
        layers={[
          { category: "page", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={5140}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 3, variant: 1, volume: 0.15 },
        ]}
      />

      {/* S2: Unstoppable 20-Candle Downtrend OHLC */}
      <SfxCue triggerMs={6633} category="whip" variant={0} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={7320}
        count={7}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCue triggerMs={9300} category="alert" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={11200}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "boom", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S3: Weighted Balance Scale */}
      <SfxCue triggerMs={11867} category="whoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={12840} category="pop" variant={1} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={13600}
        count={5}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCue triggerMs={15800} category="tap" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={16820}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S4: Circular 4-Node Hope Trap Loop */}
      <SfxCue triggerMs={17833} category="swoosh" variant={0} volume={0.15} />
      <SfxCue triggerMs={18880} category="pop" variant={2} volume={0.14} />
      <SfxCue triggerMs={21340} category="tap" variant={2} volume={0.14} />
      <SfxCue triggerMs={23560} category="pop" variant={3} volume={0.14} />
      <SfxCombo
        triggerMs={25520}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S5: Protected 20-Candle AI OHLC */}
      <SfxCue triggerMs={27000} category="whip" variant={1} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={28260}
        count={6}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCue triggerMs={30320} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={33120} category="chime" variant={0} volume={0.15} />
      <SfxCue triggerMs={34220} category="tap" variant={0} volume={0.15} />
      <SfxCue triggerMs={35020} category="chime" variant={1} volume={0.15} />
      <SfxCombo
        triggerMs={36520}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={38180} category="sparkle" variant={0} volume={0.14} />

      {/* S6: Executive Orb + 3 Guard Cards */}
      <SfxCue triggerMs={39633} category="whoosh" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={40700}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={41960} category="tap" variant={3} volume={0.14} />
      <SfxCombo
        triggerMs={43080}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "sparkle", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S7: 24/7 Non-Stop + Dual Shimmer Pills */}
      <SfxCue triggerMs={45233} category="swoosh" variant={1} volume={0.15} />
      <SfxCombo
        triggerMs={45820}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={46820}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "success", offsetFrames: 3, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={48340} category="snap" variant={2} volume={0.14} />

      {/* S8: Framed Telemetry CTA */}
      <SfxCombo
        triggerMs={49600}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={50060} category="chime" variant={1} volume={0.14} />
      <SfxCue triggerMs={50980} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={52380}
        layers={[
          { category: "success", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "sparkle", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={53233} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 3, 5) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={356} durationInFrames={193}>
          <Scene3RiskScaleBalance durationInFrames={193} sceneStartMs={11867} />
        </Sequence>
        <Sequence from={810} durationInFrames={393}>
          <Scene5ProtectedAiOhlc durationInFrames={393} sceneStartMs={27000} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 4, 6, 7, 8) */}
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
            <Sequence from={0} durationInFrames={213}>
              <Scene1EditorialQuoteBleed
                durationInFrames={213}
                sceneStartMs={0}
              />
            </Sequence>
            <Sequence from={535} durationInFrames={289}>
              <Scene4HopeTrapLoop durationInFrames={289} sceneStartMs={17833} />
            </Sequence>
            <Sequence from={1189} durationInFrames={182}>
              <Scene6OrbThreeGuards
                durationInFrames={182}
                sceneStartMs={39633}
              />
            </Sequence>
            <Sequence from={1357} durationInFrames={145}>
              <Scene7ContinuousShimmer
                durationInFrames={145}
                sceneStartMs={45233}
              />
            </Sequence>
            <Sequence from={1488} durationInFrames={123}>
              <Scene8TelemetryCta
                durationInFrames={123}
                sceneStartMs={49600}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (Scene 2) */}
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
            <Sequence from={199} durationInFrames={171}>
              <Scene2UnstoppableCrashOhlc
                durationInFrames={171}
                sceneStartMs={6633}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1597} durationInFrames={65}>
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
