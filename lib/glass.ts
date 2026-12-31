/**
 * The hero's coloured glass, described once and drawn twice: by a shader on capable
 * screens (HeroScene) and by CSS everywhere else (GlassStill). Both use these numbers
 * and the same perspective, so one can fade into the other.
 *
 * Units: the name is 1 wide and centred on 0,0. x runs right, y runs up, z runs
 * towards the viewer. Angles are in degrees.
 */

export const HUES = {
  coral: "#ff4d6d",
  sun: "#ffc021",
  sky: "#1ea0ff",
  mint: "#10c99a",
  violet: "#7c5cff",
} as const;

export type Hue = keyof typeof HUES;

export interface GlassShape {
  hue: Hue;
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  /**
   * Corner radii: top left, top right, bottom right, bottom left. Keep each one to half
   * the shorter side or less; the shader can't draw beyond that.
   */
  radii: [number, number, number, number];
  yaw: number;
  pitch: number;
}

/** Distance from the eye to the name. */
export const EYE = 1.9;
/** Half the thickness of a pane. */
export const HALF_DEPTH = 0.011;

/** One-line name, 768px and up. */
export const WIDE: GlassShape[] = [
  { hue: "coral", x: -0.375, y: 0.015, z: 0.0, width: 0.34, height: 0.34, radii: [0.17, 0.17, 0.17, 0.17], yaw: 18, pitch: -6 },
  { hue: "mint", x: -0.135, y: -0.04, z: 0.06, width: 0.24, height: 0.2, radii: [0.1, 0.02, 0.1, 0.02], yaw: -18, pitch: 8 },
  { hue: "sky", x: 0.035, y: 0.035, z: -0.06, width: 0.2, height: 0.36, radii: [0.1, 0.1, 0.016, 0.016], yaw: 26, pitch: 4 },
  { hue: "sun", x: 0.205, y: -0.04, z: 0.06, width: 0.22, height: 0.22, radii: [0.035, 0.035, 0.035, 0.035], yaw: -22, pitch: -7 },
  { hue: "violet", x: 0.385, y: 0.05, z: 0.0, width: 0.25, height: 0.24, radii: [0.12, 0.02, 0.02, 0.12], yaw: 20, pitch: 6 },
];

/** Two-line name on phones. CSS only. */
export const COMPACT: GlassShape[] = [
  { hue: "coral", x: -0.22, y: 0.24, z: 0, width: 0.5, height: 0.5, radii: [0.25, 0.25, 0.25, 0.25], yaw: 22, pitch: -6 },
  { hue: "sky", x: 0.28, y: 0.2, z: 0, width: 0.34, height: 0.6, radii: [0.17, 0.17, 0.03, 0.03], yaw: -20, pitch: 4 },
  { hue: "mint", x: -0.26, y: -0.24, z: 0, width: 0.44, height: 0.3, radii: [0.2, 0.04, 0.2, 0.04], yaw: -16, pitch: 8 },
  { hue: "sun", x: 0.1, y: -0.2, z: 0, width: 0.36, height: 0.36, radii: [0.06, 0.06, 0.06, 0.06], yaw: 20, pitch: -6 },
];
