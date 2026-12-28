import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_23_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import {
  Scene1MarketAlert,
  Scene2SelloffOhlc,
  Scene3NoStopLossTicket,
  Scene4DepthVoidSplit,
  Scene5AdaptiveTwoWay,
  Scene6SpeedRace,
  Scene7ExecOrbPills,
  Scene8RadarCta,
} from "../components/Scalvex23Scenes";

export const SCALVEX23_DURATION = 1710;

export const Scalvex_23: React.FC = () => {
  const frame = useCurrentFrame();

  // Smoothly fade out captions & 48px watermark right before Outro (from={1645})
  const chromeOpacity = interpolate(frame, [1631, 1645], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rhythm: Light (S1) -> Dark (S2) -> Danger (S3) -> Dark (S4) -> Light (S5) -> Dark (S6 & S7) -> Light (S8) -> Black (S9)
  const darkS2 = interpolate(frame, [265, 279, 481, 495], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [481, 495, 648, 662], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4 = interpolate(frame, [648, 662, 907, 921], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS67 = interpolate(frame, [1087, 1101, 1535, 1549], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS2, darkS4, darkS67);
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
      <Audio src={staticFile("vo/Scalvex_23_vo.mp3")} volume={1} />

      {/* Micro-SFX Layer (balanced ~0.11 - 0.17 under VO) */}
      {/* S1: Market Alert + Dip Sparkline + Likuiditas Tipis */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "pop", offsetFrames: 3, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={2500} category="swoosh" variant={0} volume={0.13} />
      <SfxCue triggerMs={4140} category="alert" variant={0} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={5700}
        count={4}
        intervalFrames={3}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={7260}
        layers={[
          { category: "tap", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S2: 20-Candle Selloff + Breakdown 3,618 + London Closed */}
      <SfxCue triggerMs={8840} category="whip" variant={0} volume={0.15} />
      <SfxCascade
        category="tick"
        startMs={9520}
        count={5}
        intervalFrames={4}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={12960}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 0, volume: 0.15 },
          { category: "alert", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />
      <SfxCue triggerMs={14860} category="bloop" variant={0} volume={0.13} />

      {/* S3: Order BUY No-SL + Margin 76% */}
      <SfxCombo
        triggerMs={16040}
        layers={[
          { category: "bassWhoosh", offsetFrames: 0, variant: 0, volume: 0.14 },
          { category: "mouseClick", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={18520}
        count={4}
        intervalFrames={4}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={20460}
        layers={[
          { category: "alert", offsetFrames: 0, variant: 0, volume: 0.16 },
          { category: "subImpact", offsetFrames: 2, variant: 0, volume: 0.16 },
        ]}
      />

      {/* S4: Depth Void Split + 1 Gelombang Jual Sapu Modal */}
      <SfxCue triggerMs={21600} category="whoosh" variant={1} volume={0.15} />
      <SfxCascade
        category="tap"
        startMs={22480}
        count={4}
        intervalFrames={3}
        volume={0.12}
      />
      <SfxCue triggerMs={24040} category="riser" variant={0} volume={0.13} />
      <SfxCombo
        triggerMs={26840}
        layers={[
          { category: "impactSlam", offsetFrames: 0, variant: 1, volume: 0.16 },
          { category: "boom", offsetFrames: 1, variant: 0, volume: 0.15 },
        ]}
      />

      {/* S5: Tilted 2.5D Adaptif Dua Arah */}
      <SfxCue triggerMs={30240} category="swoosh" variant={1} volume={0.15} />
      <SfxCombo
        triggerMs={33040}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 1, volume: 0.15 },
          { category: "tap", offsetFrames: 2, variant: 1, volume: 0.13 },
        ]}
      />
      <SfxCombo
        triggerMs={34280}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "chime", offsetFrames: 2, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S6: Speed Race 250ms vs 3.0s + 4 Badges */}
      <SfxCue triggerMs={36240} category="whip" variant={1} volume={0.15} />
      <SfxCue triggerMs={37020} category="bloop" variant={1} volume={0.13} />
      <SfxCue
        triggerMs={38980}
        category="riserSciFi"
        variant={0}
        volume={0.13}
      />
      <SfxCue triggerMs={43320} category="pop" variant={0} volume={0.15} />
      <SfxCue triggerMs={44120} category="pop" variant={1} volume={0.15} />
      <SfxCue triggerMs={44760} category="tap" variant={2} volume={0.15} />
      <SfxCue triggerMs={45540} category="chime" variant={1} volume={0.15} />
      <SfxCue triggerMs={46420} category="snap" variant={0} volume={0.16} />

      {/* S7: Executive Orb + Shimmer Pills */}
      <SfxCue triggerMs={46820} category="sparkle" variant={0} volume={0.14} />
      <SfxCue triggerMs={47420} category="chime" variant={2} volume={0.15} />
      <SfxCombo
        triggerMs={48460}
        layers={[
          { category: "pop", offsetFrames: 0, variant: 3, volume: 0.15 },
          { category: "cash", offsetFrames: 3, variant: 0, volume: 0.14 },
        ]}
      />

      {/* S8: CTA Radar Emblem */}
      <SfxCombo
        triggerMs={51160}
        layers={[
          { category: "whoosh", offsetFrames: 0, variant: 2, volume: 0.15 },
          { category: "success", offsetFrames: 4, variant: 0, volume: 0.15 },
        ]}
      />
      <SfxCue triggerMs={53320} category="sparkle" variant={1} volume={0.14} />

      {/* S9: Outro Logo Fade */}
      <SfxCue triggerMs={54833} category="subImpact" variant={1} volume={0.16} />

      {/* Base Light World (Scenes 1, 5, 8) */}
      <ScalvexCanvas variant="light" withFloor>
        <Sequence from={0} durationInFrames={279}>
          <Scene1MarketAlert durationInFrames={279} sceneStartMs={0} />
        </Sequence>
        <Sequence from={907} durationInFrames={194}>
          <Scene5AdaptiveTwoWay durationInFrames={194} sceneStartMs={30233} />
        </Sequence>
        <Sequence from={1535} durationInFrames={124}>
          <Scene8RadarCta durationInFrames={124} sceneStartMs={51167} />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (Scenes 2, 4, 6, 7) */}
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
            <Sequence from={265} durationInFrames={230}>
              <Scene2SelloffOhlc durationInFrames={230} sceneStartMs={8833} />
            </Sequence>
            <Sequence from={648} durationInFrames={273}>
              <Scene4DepthVoidSplit
                durationInFrames={273}
                sceneStartMs={21600}
              />
            </Sequence>
            <Sequence from={1087} durationInFrames={332}>
              <Scene6SpeedRace durationInFrames={332} sceneStartMs={36233} />
            </Sequence>
            <Sequence from={1405} durationInFrames={144}>
              <Scene7ExecOrbPills durationInFrames={144} sceneStartMs={46833} />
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
            <Sequence from={481} durationInFrames={181}>
              <Scene3NoStopLossTicket
                durationInFrames={181}
                sceneStartMs={16033}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1645} durationInFrames={65}>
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
