import React from "react";
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_27_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1FomoPeakOhlc,
  Scene2TraderLagCurve,
  Scene3BuyerExhaustionOrderflow,
  Scene4AiVsManualSplit,
  Scene5AiEarlyBaseOhlc,
  Scene6WatchdogThreeSessions,
  Scene7OrbThreeSecSetup,
  Scene8FloatingHorizonCta,
} from "../components/Scalvex27Scenes";

export const SCALVEX27_DURATION = 1669;

const FLUID = Easing.bezier(0.25, 0.1, 0.25, 1);

export const Scalvex_27: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out captions & 48px watermark smoothly right before Outro (from={1604})
  const chromeOpacity = interpolate(frame, [1590, 1604], [1, 0], {
    easing: FLUID,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Danger (S1) -> Light (S2) -> Dark (S3) -> Light (S4) -> Dark (S5, S6) -> Light (S7, S8) -> Black (S9)
  const dangerOpacity = interpolate(frame, [263, 277], [1, 0], {
    easing: FLUID,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS3 = interpolate(frame, [391, 405, 567, 581], [0, 1, 1, 0], {
    easing: FLUID,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS56 = interpolate(frame, [804, 817, 1344, 1358], [0, 1, 1, 0], {
    easing: FLUID,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS3, darkS56);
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
      <Audio src={staticFile("vo/Scalvex_27_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (strictly 0.11 - 0.18 under VO) */}
      {/* S1: FOMO Peak Trap OHLC */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.16 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={360}
        count={8}
        intervalFrames={12}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={4320}
        layers={[
          { category: "tap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="pop"
        startMs={6920}
        count={5}
        intervalFrames={9}
        volume={0.13}
      />
      <SfxCombo
        triggerMs={7940}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S2: Lag Reaction Curve */}
      <SfxCombo
        triggerMs={8767}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "page", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={9280} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={9820} category="tap" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={10520}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={11780} category="subImpact" variant={1} volume={0.15} />

      {/* S3: Buyer Exhaustion Orderflow */}
      <SfxCombo
        triggerMs={13033}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "riser", offsetFrames: 3, variant: 0, volume: 0.12 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={14060}
        count={5}
        intervalFrames={16}
        volume={0.12}
      />
      <SfxCue triggerMs={15580} category="tap" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={17680}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S4: Split AI vs Manual */}
      <SfxCombo
        triggerMs={18900}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "chime", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={20380} category="pop" variant={1} volume={0.15} />
      <SfxCue triggerMs={21500} category="success" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={23320}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCombo
        triggerMs={25520}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "tap", offsetFrames: 2, variant: 3, volume: 0.14 },
        ]}
      />

      {/* S5: AI Early Base OHLC */}
      <SfxCombo
        triggerMs={26800}
        layers={[
          { category: "whip", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "riserSciFi", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={28380}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={29400}
        count={10}
        intervalFrames={22}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={32340}
        layers={[
          { category: "sparkle", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={35560} category="softNotif" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={37000}
        layers={[
          { category: "success", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "cash", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S6: 3-Session Watchdog + Live Execution Beats */}
      <SfxCombo
        triggerMs={39433}
        layers={[
          { category: "swoosh", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "softNotif", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={40140}
        count={3}
        intervalFrames={10}
        volume={0.12}
      />
      <SfxCue triggerMs={40960} category="pop" variant={0} volume={0.16} />
      <SfxCue triggerMs={41920} category="pop" variant={1} volume={0.16} />
      <SfxCue triggerMs={42460} category="tap" variant={0} volume={0.15} />
      <SfxCue triggerMs={43240} category="chime" variant={2} volume={0.16} />
      <SfxCombo
        triggerMs={44760}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "success", offsetFrames: 2, variant: 2, volume: 0.15 },
        ]}
      />

      {/* S7: Orb + 3-Second Setup Monitor + Bottom Pills */}
      <SfxCombo
        triggerMs={44800}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "sparkle", offsetFrames: 4, variant: 1, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={45400} category="softNotif" variant={0} volume={0.14} />
      <SfxCue triggerMs={46140} category="pop" variant={2} volume={0.16} />
      <SfxCue triggerMs={47200} category="chime" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={48440}
        layers={[
          { category: "success", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "sparkle", offsetFrames: 3, variant: 2, volume: 0.14 },
        ]}
      />

      {/* S8: Floating Horizon CTA */}
      <SfxCombo
        triggerMs={49767}
        layers={[
          { category: "riserSciFi", offsetFrames: 0, variant: 0, volume: 0.13 },
          { category: "impactSlam", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={50240} category="chime" variant={1} volume={0.15} />
      <SfxCue triggerMs={51000} category="sparkle" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={52560}
        layers={[
          { category: "success", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "snap", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />

      {/* S9: Outro */}
      <SfxCue triggerMs={53467} category="subImpact" variant={0} volume={0.16} />

      {/* Base Light World (Scenes 2, 4, 7, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={263} durationInFrames={142}>
          <Scene2TraderLagCurve durationInFrames={142} sceneStartMs={8767} />
        </Sequence>
        <Sequence from={567} durationInFrames={250}>
          <Scene4AiVsManualSplit durationInFrames={250} sceneStartMs={18900} />
        </Sequence>
        <Sequence from={1344} durationInFrames={163}>
          <Scene7OrbThreeSecSetup durationInFrames={163} sceneStartMs={44800} />
        </Sequence>
        <Sequence from={1493} durationInFrames={125}>
          <Scene8FloatingHorizonCta durationInFrames={125} sceneStartMs={49767} />
        </Sequence>
      </ScalvexCanvas>

      {/* Danger World (Scene 1) */}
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
            <Sequence from={0} durationInFrames={277}>
              <Scene1FomoPeakOhlc durationInFrames={277} sceneStartMs={0} />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Dark World (Scenes 3, 5, 6) */}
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
            <Sequence from={391} durationInFrames={190}>
              <Scene3BuyerExhaustionOrderflow
                durationInFrames={190}
                sceneStartMs={13033}
              />
            </Sequence>
            <Sequence from={804} durationInFrames={393}>
              <Scene5AiEarlyBaseOhlc
                durationInFrames={393}
                sceneStartMs={26800}
              />
            </Sequence>
            <Sequence from={1183} durationInFrames={175}>
              <Scene6WatchdogThreeSessions
                durationInFrames={175}
                sceneStartMs={39433}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1604} durationInFrames={65}>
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
