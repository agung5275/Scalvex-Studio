import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_29_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1NightDialOrder,
  Scene2TimezoneVolatilityBars,
  Scene3MidnightCrashOhlc,
  Scene4MorningAlertStack,
  Scene5OrbSessionRings,
  Scene6MidnightAutoProtectOhlc,
  Scene7ThreeShimmerBenefits,
  Scene8DiagonalHorizonBadgeCta,
} from "../components/Scalvex29Scenes";

export const SCALVEX29_DURATION = 1600;

export const Scalvex_29: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out captions & 48px watermark smoothly right before Outro (from={1535})
  const chromeOpacity = interpolate(frame, [1521, 1535], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Dark (S1) -> Light (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6, S7) -> Light (S8) -> Black (S9)
  const darkS1 = interpolate(frame, [229, 243], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [532, 546, 799, 813], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Keep Dark S4 opaque behind Danger S3 fade-out [799..813] so Light base never bleeds through.
  const darkS4 = interpolate(frame, [799, 801, 990, 1004], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS67 = interpolate(frame, [1142, 1156, 1421, 1435], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4, darkS67);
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
      <Audio src={staticFile("vo/Scalvex_29_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced ~0.11 - 0.18 under VO) */}
      {/* S1: Night Clock Dial 23:30 + Active 0.50 LOT Risk */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCombo
        triggerMs={1360}
        layers={[
          { category: "wheelClicks", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "softNotif", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={2500}
        count={5}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCue triggerMs={3700} category="tap" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={4980}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 3, variant: 1, volume: 0.15 },
        ]}
      />

      {/* S2: 3-Timezone Volatility Bars */}
      <SfxCue triggerMs={7633} category="whoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={8140} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={9220} category="pop" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={10500}
        layers={[
          { category: "riser", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={12720}
        count={4}
        intervalFrames={7}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={14600}
        layers={[
          { category: "tap", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S3: 20-Candle Midnight Crash OHLC */}
      <SfxCue triggerMs={17733} category="whip" variant={0} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={18660}
        count={5}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={20640}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "subImpact", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={23360} category="alert" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={24760}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.16 },
          { category: "glassShatter", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S4: 06:00 WIB Morning Alert Stack */}
      <SfxCue triggerMs={26633} category="swoosh" variant={0} volume={0.15} />
      <SfxCue triggerMs={27240} category="softNotif" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={27820}
        layers={[
          { category: "bell", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={28440}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={29420} category="tap" variant={2} volume={0.14} />
      <SfxCue triggerMs={30400} category="tick" variant={0} volume={0.12} />
      <SfxCue triggerMs={31340} category="pop" variant={2} volume={0.14} />

      {/* S5: ScalvexOrb + 3 Session Clock Rings */}
      <SfxCue triggerMs={33000} category="whoosh" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={33480}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "sparkle", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={33940} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={34860} category="pop" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={35840}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={36860} category="success" variant={0} volume={0.15} />

      {/* S6: 20-Candle Midnight Auto-Protect OHLC */}
      <SfxCue triggerMs={38067} category="whip" variant={1} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={38600}
        count={5}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCue triggerMs={39140} category="tap" variant={3} volume={0.14} />
      <SfxCombo
        triggerMs={39880}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "chime", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={40480} category="pop" variant={3} volume={0.14} />
      <SfxCue triggerMs={41260} category="chime" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={42140}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 1, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={43920}
        layers={[
          { category: "cash", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />

      {/* S7: 3 Cobalt Glass + Shimmer Benefits */}
      <SfxCue triggerMs={44100} category="swoosh" variant={1} volume={0.15} />
      <SfxCue triggerMs={44580} category="pop" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={44940}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCombo
        triggerMs={45860}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "success", offsetFrames: 2, variant: 2, volume: 0.14 },
        ]}
      />

      {/* S8: Diagonal Glossy Cobalt Horizon CTA */}
      <SfxCombo
        triggerMs={47367}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={47840} category="chime" variant={2} volume={0.15} />
      <SfxCue triggerMs={48880} category="pop" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={49800}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "sparkle", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={51167} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 2, 5, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={229} durationInFrames={317}>
          <Scene2TimezoneVolatilityBars
            durationInFrames={317}
            sceneStartMs={7633}
          />
        </Sequence>
        <Sequence from={990} durationInFrames={166}>
          <Scene5OrbSessionRings
            durationInFrames={166}
            sceneStartMs={33000}
          />
        </Sequence>
        <Sequence from={1421} durationInFrames={128}>
          <Scene8DiagonalHorizonBadgeCta
            durationInFrames={128}
            sceneStartMs={47367}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 4, 6, 7) */}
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
            <Sequence from={0} durationInFrames={243}>
              <Scene1NightDialOrder
                durationInFrames={243}
                sceneStartMs={0}
              />
            </Sequence>
            <Sequence from={799} durationInFrames={205}>
              <Scene4MorningAlertStack
                durationInFrames={205}
                sceneStartMs={26633}
              />
            </Sequence>
            <Sequence from={1142} durationInFrames={195}>
              <Scene6MidnightAutoProtectOhlc
                durationInFrames={195}
                sceneStartMs={38067}
              />
            </Sequence>
            <Sequence from={1323} durationInFrames={112}>
              <Scene7ThreeShimmerBenefits
                durationInFrames={112}
                sceneStartMs={44100}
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
            <Sequence from={532} durationInFrames={281}>
              <Scene3MidnightCrashOhlc
                durationInFrames={281}
                sceneStartMs={17733}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1535} durationInFrames={65}>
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
