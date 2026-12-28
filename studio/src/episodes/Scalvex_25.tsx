import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_25_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1ClutteredChart,
  Scene2ExecutionFunnel,
  Scene3PanicTimelineEquity,
  Scene4EmosiVsSistemSplit,
  Scene5BacktestProofCard,
  Scene6ThreeSecRadialHub,
  Scene7OrbAntiMcMonitor,
  Scene8CtaFrostedPills,
} from "../components/Scalvex25Scenes";

export const SCALVEX25_DURATION = 1683;

export const Scalvex_25: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1618})
  const chromeOpacity = interpolate(frame, [1604, 1618], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Dark (S1) -> Light (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6) -> Light (S7 & S8) -> Black (S9)
  const darkS1 = interpolate(frame, [0, 223, 237], [1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [520, 534, 790, 804], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [790, 804, 962, 976], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS6 = interpolate(frame, [1159, 1173, 1353, 1366], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4, darkS6);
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
      <Audio src={staticFile("vo/Scalvex_25_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced ~0.11 - 0.18 under VO) */}
      {/* S1: 5 Indicator Pills + Clutter Dimming + -$540 Flip */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "tap", offsetFrames: 4, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCascade
        category="pop"
        startMs={1480}
        count={5}
        intervalFrames={11}
        volume={0.13}
      />
      <SfxCue triggerMs={3660} category="alert" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={6260}
        layers={[
          { category: "subImpact", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S2: 3-Stage Execution Funnel */}
      <SfxCue triggerMs={7433} category="swoosh" variant={0} volume={0.14} />
      <SfxCue triggerMs={8020} category="pop" variant={0} volume={0.14} />
      <SfxCue triggerMs={10140} category="tap" variant={1} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={11400}
        count={5}
        intervalFrames={5}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={14880}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "bloop", offsetFrames: 2, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S3: Hesitation Delay Timeline + Equity Drop to MC */}
      <SfxCue triggerMs={17333} category="whip" variant={0} volume={0.15} />
      <SfxCue triggerMs={18240} category="pop" variant={1} volume={0.14} />
      <SfxCue triggerMs={21880} category="tap" variant={2} volume={0.15} />
      <SfxCue triggerMs={23100} category="alert" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={25040}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "boom", offsetFrames: 2, variant: 0, volume: 0.15 },
        ]}
      />

      {/* S4: Emosi vs Sistem 3s Split Terminal */}
      <SfxCue triggerMs={26333} category="whoosh" variant={1} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={27140}
        count={4}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={30080}
        layers={[
          { category: "chime", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "snap", offsetFrames: 2, variant: 1, volume: 0.15 },
        ]}
      />

      {/* S5: Backtest Proof Card */}
      <SfxCue triggerMs={32067} category="swoosh" variant={1} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={32800}
        count={5}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={36720}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.14 },
          { category: "chime", offsetFrames: 2, variant: 1, volume: 0.14 },
        ]}
      />

      {/* S6: 3.0s Radial AI Hub + 4 Satellite Nodes */}
      <SfxCue triggerMs={38633} category="whip" variant={1} volume={0.15} />
      <SfxCue triggerMs={39100} category="riserSciFi" variant={0} volume={0.12} />
      <SfxCue triggerMs={41040} category="pop" variant={0} volume={0.15} />
      <SfxCue triggerMs={41780} category="pop" variant={1} volume={0.15} />
      <SfxCue triggerMs={42440} category="tap" variant={0} volume={0.15} />
      <SfxCue triggerMs={43260} category="chime" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={44160}
        layers={[
          { category: "snap", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "success", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S7: Orb + Live AI Monitor + Rp 0 Biaya */}
      <SfxCue triggerMs={45100} category="sparkle" variant={0} volume={0.14} />
      <SfxCue triggerMs={45660} category="chime" variant={0} volume={0.14} />
      <SfxCombo
        triggerMs={47620}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 3, volume: 0.15 },
          { category: "cash", offsetFrames: 3, variant: 0, volume: 0.13 },
        ]}
      />

      {/* S8: CTA Stacked Frosted Pills */}
      <SfxCombo
        triggerMs={50233}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "success", offsetFrames: 4, variant: 1, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={51500} category="pop" variant={2} volume={0.14} />
      <SfxCue triggerMs={52600} category="sparkle" variant={1} volume={0.14} />

      {/* S9: Outro Logo Fade */}
      <SfxCue triggerMs={53933} category="subImpact" variant={1} volume={0.16} />

      {/* Base Light World (Scenes 2, 5, 7, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={223} durationInFrames={311}>
          <Scene2ExecutionFunnel durationInFrames={311} sceneStartMs={7433} />
        </Sequence>
        <Sequence from={962} durationInFrames={211}>
          <Scene5BacktestProofCard durationInFrames={211} sceneStartMs={32067} />
        </Sequence>
        <Sequence from={1353} durationInFrames={168}>
          <Scene7OrbAntiMcMonitor durationInFrames={168} sceneStartMs={45100} />
        </Sequence>
        <Sequence from={1507} durationInFrames={125}>
          <Scene8CtaFrostedPills durationInFrames={125} sceneStartMs={50233} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 1, 4, 6) */}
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
            <Sequence from={0} durationInFrames={237}>
              <Scene1ClutteredChart durationInFrames={237} sceneStartMs={0} />
            </Sequence>
            <Sequence from={790} durationInFrames={186}>
              <Scene4EmosiVsSistemSplit
                durationInFrames={186}
                sceneStartMs={26333}
              />
            </Sequence>
            <Sequence from={1159} durationInFrames={207}>
              <Scene6ThreeSecRadialHub
                durationInFrames={207}
                sceneStartMs={38633}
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
            <Sequence from={520} durationInFrames={284}>
              <Scene3PanicTimelineEquity
                durationInFrames={284}
                sceneStartMs={17333}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1618} durationInFrames={65}>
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
