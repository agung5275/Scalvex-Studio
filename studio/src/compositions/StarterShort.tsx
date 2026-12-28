import React from "react";
import { ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { ScalvexCanvas, ScalvexOrb } from "../components/ScalvexPrimitives";

export type StarterShortProps = {
  hookText: string;
  subText: string;
};

export const StarterShort: React.FC<StarterShortProps> = ({
  hookText,
  subText,
}) => {
  return (
    <ScalvexCanvas variant="light" withFloor floorTopPct={67}>
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 68,
          right: 68,
          textAlign: "center",
          color: "#0B1A42",
        }}
      >
        <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: -1 }}>
          {hookText}
        </div>
        <div style={{ fontSize: 28, color: "#334155", marginTop: 14 }}>
          {subText}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          transform: "translateX(-50%)",
        }}
      >
        <ScalvexOrb size={320} expression="confident" withTie />
      </div>

      <ScalvexWatermark color="rgba(15, 23, 42, 0.14)" />
    </ScalvexCanvas>
  );
};
