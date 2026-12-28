import React from "react";
import {
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./Scalvex_24_captions.json";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import {
  ScalvexFullBleedOutro,
  ScalvexWatermark,
} from "../components/ScalvexBrandLayer";
import { ScalvexCanvas } from "../components/ScalvexPrimitives";
import {
  SfxCascade,
  SfxCombo,
  SfxCue,
} from "../components/SfxRig";
import {
  Scene1CalendarRail,
  Scene2LiquidityContrast,
  Scene3WhipsawOhlc,
  Scene4SpreadExplosion,
  Scene5SessionArc,
  Scene6BacktestCurve,
  Scene7OrbAiTablet,
  Scene8CtaMonolith,
} from "../components/Scalvex24Scenes";

export const SCALVEX24_DURATION = 1705;

export const Scalvex_24: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade captions + 48px watermark cleanly right before Outro (from=1640)
  const chromeOpacity = interpolate(frame, [1626, 1640], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // World Rhythm (30 fps):
  // S1 (0..8140ms -> f 0..250): Dark
  // S2 (8140..14500ms -> f 238..442): Light
  // S3 (14500..21220ms -> f 430..644): Danger
  // S4 (21220..30080ms -> f 632..910): Dark
  // S5 (30080..36200ms -> f 898..1092): Dark
  // S6 (36200..40960ms -> f 1080..1236): Light
  // S7 (40960..45980ms -> f 1224..1386): Light
  // S8 (45980..54520ms -> f 1374..1659): Dark
  // S9 (54520..56833ms -> f 1640..1705): Black Outro
  const darkS1 = interpolate(frame, [0, 238, 250], [1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS4S5 = interpolate(frame, [632, 644, 1080, 1092], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkS8 = interpolate(frame, [1374, 1386], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dangerS3 = interpolate(frame, [430, 442, 632, 644], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const darkOpacity = Math.max(darkS1, darkS4S5, darkS8);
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
      <Audio src={staticFile("vo/Scalvex_24_vo.mp3")} volume={1} />

      {/* Micro-SFX Choreography (Anti-Void, Balanced ~0.11 - 0.18 under VO) */}
      {/* S1: 2-Day Economic Calendar Rail */}
      <SfxCombo
        triggerMs={0}
        layers={[
          { category: "pop", variant: 0, volume: 0.15 },
          { category: "softNotif", variant: 0, volume: 0.13, offsetFrames: 2 },
        ]}
      />
      <SfxCue triggerMs={440} category="tick" variant={0} volume={0.11} />
      <SfxCombo
        triggerMs={3440}
        layers={[
          { category: "tap", variant: 0, volume: 0.15 },
          { category: "bloop", variant: 0, volume: 0.13, offsetFrames: 1 },
        ]}
      />
      <SfxCombo
        triggerMs={5600}
        layers={[
          { category: "alert", variant: 0, volume: 0.16 },
          { category: "subImpact", variant: 0, volume: 0.17, offsetFrames: 1 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={6600}
        count={5}
        intervalFrames={3}
        volume={0.11}
      />

      {/* S2: Contrast Split + Liquidity Arc 100% -> 26% */}
      <SfxCue triggerMs={8000} category="whoosh" variant={0} volume={0.14} />
      <SfxCue triggerMs={8340} category="pop" variant={1} volume={0.15} />
      <SfxCombo
        triggerMs={10600}
        layers={[
          { category: "tap", variant: 1, volume: 0.15 },
          { category: "softNotif", variant: 0, volume: 0.13, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={12660}
        layers={[
          { category: "whip", variant: 0, volume: 0.15 },
          { category: "alert", variant: 0, volume: 0.15, offsetFrames: 2 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={12760}
        count={6}
        intervalFrames={4}
        volume={0.11}
      />

      {/* S3: 20-Candle Whipsaw OHLC */}
      <SfxCue triggerMs={14400} category="whip" variant={1} volume={0.16} />
      <SfxCascade
        category="tick"
        startMs={15200}
        count={4}
        intervalFrames={5}
        volume={0.11}
      />
      <SfxCue triggerMs={18400} category="riser" variant={0} volume={0.13} />
      <SfxCombo
        triggerMs={19560}
        layers={[
          { category: "impactSlam", variant: 0, volume: 0.16 },
          { category: "alert", variant: 0, volume: 0.15, offsetFrames: 1 },
        ]}
      />
      <SfxCombo
        triggerMs={20520}
        layers={[
          { category: "whip", variant: 2, volume: 0.16 },
          { category: "subImpact", variant: 1, volume: 0.17, offsetFrames: 1 },
          { category: "glitch", variant: 0, volume: 0.12, offsetFrames: 2 },
        ]}
      />

      {/* S4: Spread Explosion Meter 18 -> 54 -> 95 PTS */}
      <SfxCue triggerMs={21133} category="whoosh" variant={1} volume={0.14} />
      <SfxCue triggerMs={21800} category="tap" variant={2} volume={0.14} />
      <SfxCombo
        triggerMs={24000}
        layers={[
          { category: "tick", variant: 1, volume: 0.12 },
          { category: "bloop", variant: 1, volume: 0.14, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={28780}
        layers={[
          { category: "impactSlam", variant: 1, volume: 0.16 },
          { category: "alert", variant: 0, volume: 0.16, offsetFrames: 1 },
        ]}
      />
      <SfxCascade
        category="tick"
        startMs={28820}
        count={5}
        intervalFrames={3}
        volume={0.11}
      />
      <SfxCue triggerMs={29480} category="subImpact" variant={0} volume={0.17} />

      {/* S5: 24/7 Session Coverage Arc */}
      <SfxCue triggerMs={30000} category="swoosh" variant={0} volume={0.14} />
      <SfxCue triggerMs={30600} category="riserSciFi" variant={0} volume={0.12} />
      <SfxCue triggerMs={32840} category="chime" variant={0} volume={0.14} />
      <SfxCue triggerMs={33840} category="chime" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={34780}
        layers={[
          { category: "chime", variant: 2, volume: 0.14 },
          { category: "sparkle", variant: 0, volume: 0.13, offsetFrames: 2 },
        ]}
      />

      {/* S6: Backtest Historical Curve */}
      <SfxCue triggerMs={36067} category="whoosh" variant={2} volume={0.14} />
      <SfxCascade
        category="tick"
        startMs={36800}
        count={7}
        intervalFrames={6}
        volume={0.11}
      />
      <SfxCombo
        triggerMs={39840}
        layers={[
          { category: "success", variant: 0, volume: 0.15 },
          { category: "pop", variant: 2, volume: 0.13, offsetFrames: 2 },
        ]}
      />

      {/* S7: ScalvexOrb + Floating Tablet + RP 0 Pill */}
      <SfxCue triggerMs={40867} category="pop" variant={3} volume={0.15} />
      <SfxCue triggerMs={42040} category="snap" variant={0} volume={0.15} />
      <SfxCue triggerMs={44020} category="sparkle" variant={1} volume={0.14} />
      <SfxCombo
        triggerMs={44860}
        layers={[
          { category: "chime", variant: 3, volume: 0.14 },
          { category: "cash", variant: 0, volume: 0.13, offsetFrames: 2 },
        ]}
      />

      {/* S8: CTA Vertical Cobalt Monolith Terminal */}
      <SfxCue triggerMs={45867} category="bassWhoosh" variant={0} volume={0.15} />
      <SfxCombo
        triggerMs={46360}
        layers={[
          { category: "tap", variant: 0, volume: 0.15 },
          { category: "tick", variant: 0, volume: 0.12, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={47800}
        layers={[
          { category: "snap", variant: 1, volume: 0.15 },
          { category: "bell", variant: 0, volume: 0.14, offsetFrames: 1 },
        ]}
      />
      <SfxCombo
        triggerMs={48980}
        layers={[
          { category: "cash", variant: 0, volume: 0.13 },
          { category: "chime", variant: 0, volume: 0.14, offsetFrames: 2 },
        ]}
      />
      <SfxCombo
        triggerMs={50900}
        layers={[
          { category: "success", variant: 1, volume: 0.16 },
          { category: "sparkle", variant: 2, volume: 0.13, offsetFrames: 2 },
        ]}
      />

      {/* S9: Outro Impact */}
      <SfxCue triggerMs={54667} category="subImpact" variant={1} volume={0.17} />

      {/* Base Light World (S2, S6, S7) */}
      <ScalvexCanvas variant="light">
        <Sequence from={238} durationInFrames={204}>
          <Scene2LiquidityContrast
            durationInFrames={204}
            sceneStartMs={7933}
          />
        </Sequence>
        <Sequence from={1080} durationInFrames={156}>
          <Scene6BacktestCurve
            durationInFrames={156}
            sceneStartMs={36000}
          />
        </Sequence>
        <Sequence from={1224} durationInFrames={162}>
          <Scene7OrbAiTablet
            durationInFrames={162}
            sceneStartMs={40800}
          />
        </Sequence>
      </ScalvexCanvas>

      {/* Dark World (S1, S4, S5, S8) */}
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
            <Sequence from={0} durationInFrames={250}>
              <Scene1CalendarRail
                durationInFrames={250}
                sceneStartMs={0}
              />
            </Sequence>
            <Sequence from={632} durationInFrames={278}>
              <Scene4SpreadExplosion
                durationInFrames={278}
                sceneStartMs={21067}
              />
            </Sequence>
            <Sequence from={898} durationInFrames={194}>
              <Scene5SessionArc
                durationInFrames={194}
                sceneStartMs={29933}
              />
            </Sequence>
            <Sequence from={1374} durationInFrames={285}>
              <Scene8CtaMonolith
                durationInFrames={285}
                sceneStartMs={45800}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* Danger World (S3) */}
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
            <Sequence from={430} durationInFrames={214}>
              <Scene3WhipsawOhlc
                durationInFrames={214}
                sceneStartMs={14333}
              />
            </Sequence>
          </ScalvexCanvas>
        </div>
      )}

      {/* S9: Official Full-Bleed Outro */}
      <Sequence from={1640} durationInFrames={65}>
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
