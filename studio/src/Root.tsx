import React from "react";
import { Composition } from "remotion";
import { StarterShort } from "./compositions/StarterShort";
import { Scalvex_9, SCALVEX9_DURATION } from "./episodes/Scalvex_9";
import { Scalvex_10, SCALVEX10_DURATION } from "./episodes/Scalvex_10";
import { Scalvex_11, SCALVEX11_DURATION } from "./episodes/Scalvex_11";
import { Scalvex_12, SCALVEX12_DURATION } from "./episodes/Scalvex_12";
import { Scalvex_13, SCALVEX13_DURATION } from "./episodes/Scalvex_13";
import { Scalvex_14, SCALVEX14_DURATION } from "./episodes/Scalvex_14";
import { Scalvex_15, SCALVEX15_DURATION } from "./episodes/Scalvex_15";
import { Scalvex_16, SCALVEX16_DURATION } from "./episodes/Scalvex_16";
import { Scalvex_17, SCALVEX17_DURATION } from "./episodes/Scalvex_17";
import { Scalvex_18, SCALVEX18_DURATION } from "./episodes/Scalvex_18";
import { Scalvex_19, SCALVEX19_DURATION } from "./episodes/Scalvex_19";
import { Scalvex_20, SCALVEX20_DURATION } from "./episodes/Scalvex_20";
import { Scalvex_21, SCALVEX21_DURATION } from "./episodes/Scalvex_21";
import { Scalvex_22, SCALVEX22_DURATION } from "./episodes/Scalvex_22";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scalvex22"
        component={Scalvex_22}
        durationInFrames={SCALVEX22_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex21"
        component={Scalvex_21}
        durationInFrames={SCALVEX21_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex20"
        component={Scalvex_20}
        durationInFrames={SCALVEX20_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex19"
        component={Scalvex_19}
        durationInFrames={SCALVEX19_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex18"
        component={Scalvex_18}
        durationInFrames={SCALVEX18_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex17"
        component={Scalvex_17}
        durationInFrames={SCALVEX17_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex16"
        component={Scalvex_16}
        durationInFrames={SCALVEX16_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex15"
        component={Scalvex_15}
        durationInFrames={SCALVEX15_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex14"
        component={Scalvex_14}
        durationInFrames={SCALVEX14_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex13"
        component={Scalvex_13}
        durationInFrames={SCALVEX13_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex12"
        component={Scalvex_12}
        durationInFrames={SCALVEX12_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex11"
        component={Scalvex_11}
        durationInFrames={SCALVEX11_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex10"
        component={Scalvex_10}
        durationInFrames={SCALVEX10_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex9"
        component={Scalvex_9}
        durationInFrames={SCALVEX9_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StarterShort"
        component={StarterShort}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          hookText: "SCALVEX STUDIO READY",
          subText: "Taruh VO baru di vo/inbox/ & rancang Style Bible baru Scalvex!",
        }}
      />
    </>
  );
};
