import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_35_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1PriceCorridor,
  Scene2TugOfWarClash,
  Scene3OrbitalMacroRings,
  Scene4ReserveShield,
  Scene5PingPong23Candles,
  Scene6DeskRigBacktest,
  Scene7DualOrbsArc,
  Scene8HaloEmblemCta,
} from "../components/Scalvex35Scenes";

export const SCALVEX35_DURATION = 1848;

export const Scalvex_35: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1783})
  const chromeOpacity = interpolate(frame, [1769, 1783], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm: Dark (S1) -> Light (S2) -> Dark (S3) -> Light (S4) -> Danger (S5) -> Light (S6) -> Dark (S7) -> Light (S8) -> Black (S9)
  const darkS1 = interpolate(frame, [330, 344], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS3 = interpolate(frame, [652, 666, 903, 917], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS5 = interpolate(frame, [1004, 1018, 1168, 1182], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS7 = interpolate(frame, [1295, 1309, 1667, 1681], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS3, darkS7);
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
      <Audio src={staticFile("vo/Scalvex_35_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Frame-locked & Balanced ~0.11 - 0.16 under VO) */}
      {/* S1: Open Price Corridor ($3,510 – $3,600) */}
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
        intervalFrames={9}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={4620}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />
      <SfxCombo
        triggerMs={6560}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={8460}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S2: Two-Way Tug-of-War Clash */}
      <SfxCombo
        triggerMs={11000}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "swoosh", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCue triggerMs={11600} category="pop" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={14980}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={16700} category="snap" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={18920}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 1, volume: 0.12 },
        ]}
      />

      {/* S3: 3D Orbital Macro Rings (107.4 • 5.21% • 4.25%) */}
      <SfxCombo
        triggerMs={21733}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "swoosh", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={22260}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCue triggerMs={23520} category="chime" variant={0} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={25200}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCue triggerMs={26960} category="chime" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={28260}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.13 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={28760}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />

      {/* S4: Chrome-Cobalt Reserve Shield ($3,510) */}
      <SfxCombo
        triggerMs={30100}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={30580} category="chime" variant={2} volume={0.13} />
      <SfxCue triggerMs={31360} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={32460}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S5: Open-Stage 23-Candle Ping-Pong */}
      <SfxCombo
        triggerMs={33467}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "subImpact", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={34000}
        count={6}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCue triggerMs={35800} category="tap" variant={0} volume={0.13} />
      <SfxCue triggerMs={36440} category="riser" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={37600}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={38300} category="impactSlam" variant={0} volume={0.14} />

      {/* S6: 2.5D DeskRig Backtest Studio */}
      <SfxCombo
        triggerMs={38933}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "pop", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={39450}
        count={5}
        intervalFrames={8}
        volume={0.11}
      />
      <SfxCue triggerMs={40200} category="pop" variant={0} volume={0.13} />
      <SfxCue triggerMs={41000} category="pop" variant={1} volume={0.13} />
      <SfxCombo
        triggerMs={42060}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S7: Dual-Depth Bokeh Orbs + Execution Arc (ONLY Orb Scene) */}
      <SfxCombo
        triggerMs={43167}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={44100} category="chime" variant={1} volume={0.13} />
      <SfxCascade
        category="tick"
        startMs={46720}
        count={4}
        intervalFrames={5}
        volume={0.11}
      />
      <SfxCue triggerMs={47480} category="snap" variant={0} volume={0.14} />
      <SfxCue triggerMs={48200} category="snap" variant={1} volume={0.14} />
      <SfxCue triggerMs={48840} category="tap" variant={0} volume={0.14} />
      <SfxCue triggerMs={49560} category="chime" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={50440}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={51780}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={52920}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 1, volume: 0.13 },
          { category: "success", offsetFrames: 2, variant: 2, volume: 0.13 },
        ]}
      />

      {/* S8: 3D Luminous Halo Emblem CTA */}
      <SfxCombo
        triggerMs={55567}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "subImpact", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={56780}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "success", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />

      {/* S9: Official Outro */}
      <SfxCue triggerMs={59433} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 2, 4, 6, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={330} durationInFrames={336}>
          <Scene2TugOfWarClash durationInFrames={336} sceneStartMs={11000} />
        </Sequence>
        <Sequence from={903} durationInFrames={115}>
          <Scene4ReserveShield durationInFrames={115} sceneStartMs={30100} />
        </Sequence>
        <Sequence from={1168} durationInFrames={141}>
          <Scene6DeskRigBacktest durationInFrames={141} sceneStartMs={38933} />
        </Sequence>
        <Sequence from={1667} durationInFrames={130}>
          <Scene8HaloEmblemCta durationInFrames={130} sceneStartMs={55567} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 3, 7) */}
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
            <Sequence from={0} durationInFrames={344}>
              <Scene1PriceCorridor durationInFrames={344} sceneStartMs={0} />
            </Sequence>
            <Sequence from={652} durationInFrames={265}>
              <Scene3OrbitalMacroRings
                durationInFrames={265}
                sceneStartMs={21733}
              />
            </Sequence>
            <Sequence from={1295} durationInFrames={386}>
              <Scene7DualOrbsArc durationInFrames={386} sceneStartMs={43167} />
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
            <Sequence from={1004} durationInFrames={178}>
              <Scene5PingPong23Candles
                durationInFrames={178}
                sceneStartMs={33467}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1783} durationInFrames={65}>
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
