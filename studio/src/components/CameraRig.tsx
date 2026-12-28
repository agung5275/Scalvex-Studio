import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { EasingName, STYLE_THEME } from "../theme";

function getEase(curve: EasingName = "expoOut") {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[curve];
  return Easing.bezier(x1, y1, x2, y2);
}

export type CameraKeyframe = {
  /** Frame index (takes precedence if both frame and ms are provided). */
  frame?: number;
  /** Timestamp in milliseconds (converted via fps). */
  ms?: number;
  /** Camera horizontal position in px (+x moves camera right, content shifts left). */
  x?: number;
  /** Camera vertical position in px (+y moves camera down, content shifts up). */
  y?: number;
  /** Camera dolly/zoom scale (1 = 100%, 1.6 = zoomed in 160%). */
  zoom?: number;
  /** Camera Z-roll / Dutch tilt in degrees. */
  rotate?: number;
  /** 2.5D Camera pitch tilt X in degrees. */
  rotateX?: number;
  /** 2.5D Camera yaw tilt Y in degrees. */
  rotateY?: number;
  /** Explicit depth-of-field blur in px. */
  blur?: number;
  /** Easing curve used when interpolating INTO this keyframe from the previous one. */
  curve?: EasingName;
};

export type NullKeyframe = {
  frame?: number;
  ms?: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  rotateX?: number;
  rotateY?: number;
  opacity?: number;
  curve?: EasingName;
};

type ResolvedCameraState = {
  x: number;
  y: number;
  zoom: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  velocity: number;
  vx: number;
  vy: number;
};

const CameraContext = createContext<ResolvedCameraState>({
  x: 0,
  y: 0,
  zoom: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  velocity: 0,
  vx: 0,
  vy: 0,
});

export const useCameraState = () => useContext(CameraContext);

function resolveFrame(kf: { frame?: number; ms?: number }, fps: number): number {
  if (typeof kf.frame === "number") return kf.frame;
  if (typeof kf.ms === "number") return (kf.ms / 1000) * fps;
  return 0;
}

function sampleKeyframes<
  T extends {
    frame?: number;
    ms?: number;
    curve?: EasingName;
  },
>(
  keyframes: T[],
  currentFrame: number,
  fps: number,
  defaults: Record<string, number>,
  continuousPushPerSec = 0,
): Record<string, number> {
  if (keyframes.length === 0) {
    const tSec = currentFrame / Math.max(1, fps);
    return {
      ...defaults,
      ...(typeof defaults.zoom === "number"
        ? { zoom: defaults.zoom + tSec * continuousPushPerSec }
        : {}),
    };
  }

  const sorted = [...keyframes].sort(
    (a, b) => resolveFrame(a, fps) - resolveFrame(b, fps),
  );

  // Build cumulative state at each keyframe so partial keyframes carry forward previous values
  const states: Array<{ f: number; curve: EasingName; vals: Record<string, number> }> = [];
  const running = { ...defaults };
  for (const kf of sorted) {
    const f = resolveFrame(kf, fps);
    for (const k of Object.keys(defaults)) {
      const raw = (kf as Record<string, unknown>)[k];
      if (typeof raw === "number") {
        running[k] = raw;
      }
    }
    states.push({ f, curve: kf.curve ?? "appleFluid", vals: { ...running } });
  }

  if (currentFrame <= states[0].f) return states[0].vals;

  const last = states[states.length - 1];
  if (currentFrame >= last.f) {
    const extraSec = (currentFrame - last.f) / Math.max(1, fps);
    return {
      ...last.vals,
      ...(typeof last.vals.zoom === "number" && continuousPushPerSec !== 0
        ? { zoom: last.vals.zoom + extraSec * continuousPushPerSec }
        : {}),
    };
  }

  for (let i = 0; i < states.length - 1; i++) {
    const a = states[i];
    const b = states[i + 1];
    if (currentFrame >= a.f && currentFrame <= b.f) {
      const span = Math.max(0.001, b.f - a.f);
      const t = interpolate(currentFrame, [a.f, a.f + span], [0, 1], {
        easing: getEase(b.curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const out: Record<string, number> = {};
      for (const k of Object.keys(defaults)) {
        out[k] = a.vals[k] + (b.vals[k] - a.vals[k]) * t;
      }
      return out;
    }
  }

  return last.vals;
}

/**
 * Real shutter motion blur wrapper powered by `@remotion/motion-blur`.
 */
export const ShutterMotionBlur: React.FC<{
  children: React.ReactNode;
  shutterAngle?: number;
  samples?: number;
}> = ({ children, shutterAngle = 140, samples = 5 }) => {
  return (
    <CameraMotionBlur shutterAngle={shutterAngle} samples={samples}>
      {children}
    </CameraMotionBlur>
  );
};

/**
 * Parallax backdrop layer inside `<CameraRig>`.
 * Reacts to camera pan & zoom at a slower depth factor (`0.35` default) so background grids,
 * radial glows, and ambient particles move with true 2.5D perspective instead of staying flat.
 */
export const CameraParallaxBackdrop: React.FC<{
  children: React.ReactNode;
  depth?: number;
  style?: React.CSSProperties;
}> = ({ children, depth = 0.35, style }) => {
  const cam = useCameraState();
  // Counter-shift relative to CameraRig's main transform so backdrop moves at `depth` speed
  const offsetScale = 1 - depth;
  const px = cam.x * offsetScale;
  const py = cam.y * offsetScale;
  const pZoom = 1 + (depth - 1) * (cam.zoom - 1) * 0.45;

  return (
    <div
      style={{
        position: "absolute",
        inset: "-8%",
        transform: `translate3d(${px}px, ${py}px, 0) scale(${pZoom})`,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * After Effects-style 2.5D Camera Rig (FPS-independent).
 * - Uses `noise2D` from `@remotion/noise` for organic handheld drift.
 * - Includes `continuousPush` subtle dolly creep after the last keyframe so shots never freeze dead.
 * - Applies directional velocity smear + blur on fast whip/pan moves.
 */
export const CameraRig: React.FC<{
  children: React.ReactNode;
  keyframes?: CameraKeyframe[];
  /** Organic AE wiggle intensity (0 = locked tripod, 0.32 = subtle cinema drift, 1 = handheld). */
  drift?: number;
  /** Subtle continuous dolly zoom per second after the last keyframe (prevents dead freeze). */
  continuousPush?: number;
  /** Automatically applies directional velocity smear & blur proportional to whip/pan speed. */
  autoMotionBlur?: number;
  perspectivePx?: number;
  origin?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  keyframes = [],
  drift = 0.32,
  continuousPush = 0.008,
  autoMotionBlur = 0.4,
  perspectivePx = 1400,
  origin = "50% 50%",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);

  const camDefaults = {
    x: 0,
    y: 0,
    zoom: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    blur: 0,
  };

  const curr = sampleKeyframes(keyframes, frame, fps, camDefaults, continuousPush);
  const prev = sampleKeyframes(
    keyframes,
    Math.max(0, frame - 1),
    fps,
    camDefaults,
    continuousPush,
  );

  // Normalize velocity to 30fps baseline so blur feels identical at 30fps and 60fps
  const fpsScale = fps / 30;
  const vx = (curr.x - prev.x) * fpsScale;
  const vy = (curr.y - prev.y) * fpsScale;
  const vz = (curr.zoom - prev.zoom) * 420 * fpsScale;
  const velocity = Math.sqrt(vx * vx + vy * vy + vz * vz);

  // Organic multi-octave noise2D camera drift (replaces mechanical Math.sin)
  const driftX = drift * noise2D("cam_x", tSec * 0.42, 0.13) * 9.5;
  const driftY = drift * noise2D("cam_y", 0.37, tSec * 0.38) * 8.0;
  const driftRot = drift * noise2D("cam_r", tSec * 0.29, 0.71) * 0.55;

  const finalX = curr.x + driftX;
  const finalY = curr.y + driftY;
  const finalRotate = curr.rotate + driftRot;

  // Directional velocity smear + radial blur on whip moves
  const motionBlurPx = Math.min(8, velocity * 0.09 * autoMotionBlur);
  const totalBlur = Math.max(curr.blur, motionBlurPx);
  const smearX = 1 + Math.min(0.06, Math.abs(vx) * 0.0012 * autoMotionBlur);
  const smearY = 1 + Math.min(0.06, Math.abs(vy) * 0.0012 * autoMotionBlur);

  const ctxValue: ResolvedCameraState = {
    x: finalX,
    y: finalY,
    zoom: curr.zoom,
    rotate: finalRotate,
    rotateX: curr.rotateX,
    rotateY: curr.rotateY,
    velocity,
    vx,
    vy,
  };

  return (
    <CameraContext.Provider value={ctxValue}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: origin,
          transform: `perspective(${perspectivePx}px) scale(${curr.zoom * smearX}, ${curr.zoom * smearY}) translate3d(${-finalX}px, ${-finalY}px, 0) rotate(${finalRotate}deg) rotateX(${curr.rotateX}deg) rotateY(${curr.rotateY}deg)`,
          filter: totalBlur > 0.25 ? `blur(${totalBlur.toFixed(2)}px)` : "none",
          willChange: "transform",
          ...style,
        }}
      >
        {children}
      </div>
    </CameraContext.Provider>
  );
};

/**
 * After Effects-style Null Object Parent (FPS-independent, noise2D wiggle).
 */
export const NullParent: React.FC<{
  children: React.ReactNode;
  keyframes?: NullKeyframe[];
  anchor?: string;
  wiggle?: {
    freq?: number;
    ampX?: number;
    ampY?: number;
    ampRotate?: number;
  };
  style?: React.CSSProperties;
}> = ({
  children,
  keyframes = [],
  anchor = "50% 50%",
  wiggle,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);

  const defaults = {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    opacity: 1,
  };

  const s = sampleKeyframes(keyframes, frame, fps, defaults);

  const f = (wiggle?.freq ?? 0.85);
  const wx = wiggle?.ampX ? noise2D("null_x", tSec * f, 0.2) * wiggle.ampX : 0;
  const wy = wiggle?.ampY ? noise2D("null_y", 0.4, tSec * f) * wiggle.ampY : 0;
  const wr = wiggle?.ampRotate ? noise2D("null_r", tSec * f * 0.7, 0.8) * wiggle.ampRotate : 0;

  return (
    <div
      style={{
        transformOrigin: anchor,
        transform: `perspective(1100px) translate3d(${s.x + wx}px, ${s.y + wy}px, 0) scale(${s.scale}) rotate(${s.rotate + wr}deg) rotateX(${s.rotateX}deg) rotateY(${s.rotateY}deg)`,
        opacity: s.opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 2.5D Depth & Rack Focus Layer.
 */
export const DepthLayer: React.FC<{
  children: React.ReactNode;
  depth?: number;
  rackFocusBlur?: number;
  style?: React.CSSProperties;
}> = ({ children, depth = 1, rackFocusBlur = 0, style }) => {
  const cam = useCameraState();
  const parallaxFactor = depth - 1;
  const px = -cam.x * parallaxFactor * 0.45;
  const py = -cam.y * parallaxFactor * 0.45;
  const pScale = 1 + (cam.zoom - 1) * parallaxFactor * 0.18;

  return (
    <div
      style={{
        transform: `translate3d(${px}px, ${py}px, 0) scale(${pScale})`,
        filter:
          rackFocusBlur > 0.25 ? `blur(${rackFocusBlur.toFixed(2)}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Pop-out satellite widget preset (FPS-independent).
 */
export const ExplodeSatellite: React.FC<{
  children: React.ReactNode;
  triggerMs: number;
  sceneStartMs?: number;
  durationMs?: number;
  durationFrames?: number;
  offsetX: number;
  offsetY: number;
  curve?: EasingName;
  floatAmp?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  triggerMs,
  sceneStartMs = 0,
  durationMs,
  durationFrames = 16,
  offsetX,
  offsetY,
  curve = "backSoft",
  floatAmp = 5,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);
  const triggerFrame = Math.max(
    0,
    Math.round(((triggerMs - sceneStartMs) / 1000) * fps),
  );
  const durF = durationMs ? (durationMs / 1000) * fps : (durationFrames / 30) * fps;

  const p = interpolate(
    frame,
    [triggerFrame, triggerFrame + durF],
    [0, 1],
    {
      easing: getEase(curve),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const idleY = noise2D("sat_y", tSec * 0.9, triggerMs * 0.001) * floatAmp;
  const x = offsetX * p;
  const y = offsetY * p + idleY;
  const scale = 0.55 + 0.45 * p;

  return (
    <div
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        opacity: Math.min(1, p * 1.6),
        filter: p < 0.85 ? `blur(${((1 - p) * 4).toFixed(1)}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
