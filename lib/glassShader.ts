/**
 * Coloured glass in one pass.
 *
 * Every pane is solved per pixel: the view ray meets the pane's plane, and a distance
 * function says how far that point is from the pane's edge. Colours multiply where panes
 * overlap, as real tinted glass does. The name behind is redrawn through the glass from
 * a texture, bent near the edges and split slightly into red, green and blue.
 *
 * No extra render targets, so the cost is one pass over the hero.
 */

export const VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const FRAGMENT = /* glsl */ `
  #define COUNT 5

  uniform vec2 uSize;        // canvas, CSS pixels
  uniform float uPixelRatio;
  uniform vec2 uOrigin;      // centre of the name, from bottom left
  uniform float uUnit;       // width of the name
  uniform float uEye;
  uniform float uHalfDepth;
  uniform vec3 uCenter[COUNT];
  uniform mat3 uToLocal[COUNT];
  uniform vec2 uHalf[COUNT];
  uniform vec4 uRadii[COUNT];
  uniform vec3 uHue[COUNT];
  uniform vec3 uInk;
  uniform sampler2D uName;

  // Radii: top left, top right, bottom right, bottom left.
  float pane(vec2 p, vec2 size, vec4 r) {
    float radius = p.x < 0.0 ? (p.y > 0.0 ? r.x : r.w) : (p.y > 0.0 ? r.y : r.z);
    vec2 q = abs(p) - size + radius;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
  }

  float nameAt(vec2 pixel) {
    return texture2D(uName, pixel / uSize).a;
  }

  void main() {
    vec2 pixel = gl_FragCoord.xy / uPixelRatio;
    vec2 p = (pixel - uOrigin) / uUnit;
    float soft = 1.2 / (uUnit * uPixelRatio);

    vec3 eye = vec3(0.0, 0.0, uEye);
    vec3 ray = normalize(vec3(p, -uEye));

    vec3 tint = vec3(1.0);
    vec3 spill = vec3(1.0);
    vec2 bend = vec2(0.0);
    float shine = 0.0;
    float clear = 1.0;

    for (int i = 0; i < COUNT; i++) {
      vec3 from = uToLocal[i] * (eye - uCenter[i]);
      vec3 dir = uToLocal[i] * ray;
      vec2 size = uHalf[i];
      vec4 radii = uRadii[i];
      vec3 hue = uHue[i];

      vec2 slope = dir.xy / dir.z;
      vec2 q = from.xy + slope * (uHalfDepth - from.z);
      float front = pane(q, size, radii);
      if (front > 0.2) continue;

      // The thickness: the same outline, swept back through the pane.
      vec2 back = slope * -uHalfDepth * 2.0;
      float body = min(front, pane(q + back, size, radii));
      body = min(body, pane(q + back * 0.33, size, radii));
      body = min(body, pane(q + back * 0.67, size, radii));

      // Coloured light thrown on the wall behind.
      float shade = smoothstep(0.13, -0.1, pane(q + vec2(-0.022, 0.05), size, radii));
      spill *= mix(vec3(1.0), mix(vec3(1.0), hue, 0.75), shade * 0.34);

      float inFront = smoothstep(soft, -soft, front);
      float inBody = smoothstep(soft, -soft, body);
      float side = inBody * (1.0 - inFront);

      vec2 e = vec2(0.0015, 0.0);
      vec2 slant = normalize(vec2(
        pane(q + e.xy, size, radii) - pane(q - e.xy, size, radii),
        pane(q + e.yx, size, radii) - pane(q - e.yx, size, radii)) + 1e-5);

      float bevel = smoothstep(-0.04, 0.0, front) * inFront;
      vec2 slantOut = (vec3(slant, 0.0) * uToLocal[i]).xy;
      bend -= slantOut * bevel * bevel * 0.042;
      bend += slope * uHalfDepth * 0.7 * inFront;

      float height = 0.5 + 0.5 * clamp(q.y / size.y, -1.0, 1.0);
      float depth = mix(0.66, 0.36, height) + 0.26 * bevel * bevel;
      vec3 face = mix(vec3(1.0), hue, depth);
      vec3 edge = mix(vec3(1.0), hue * hue, 0.82);
      tint *= mix(vec3(1.0), face, inFront) * mix(vec3(1.0), edge, side);

      // A fine lit rim, brightest at the upper left, and a band that slides on tilt.
      float rim = smoothstep(-0.009, -0.004, front) * inFront;
      float lit = pow(max(dot(slant, normalize(vec2(-0.6, 0.8))), 0.0), 2.0);
      float unlit = pow(max(dot(slant, normalize(vec2(0.6, -0.8))), 0.0), 3.0);
      shine += rim * (0.12 + lit * 0.85 + unlit * 0.4);
      float across = q.x * 0.55 + q.y - slope.x * 0.45 + 0.02;
      float band = exp(-pow(across / 0.035, 2.0)) + 0.5 * exp(-pow((across + 0.075) / 0.012, 2.0));
      shine += band * inFront * 0.26;

      clear *= 1.0 - inBody;
    }

    float inside = 1.0 - clear;

    // The name, seen through the glass.
    vec2 shift = bend * uUnit;
    vec3 ink = vec3(
      nameAt(pixel + shift * 0.86),
      nameAt(pixel + shift),
      nameAt(pixel + shift * 1.16));
    vec3 glass = mix(vec3(1.0), uInk, ink) * tint * spill;
    glass = mix(glass, vec3(1.0), clamp(shine, 0.0, 0.92));

    // Outside the glass only the coloured shadow is drawn, over the real page.
    float shadowAlpha = 1.0 - min(spill.r, min(spill.g, spill.b));
    vec3 shadow = spill - (1.0 - shadowAlpha);

    gl_FragColor = vec4(mix(shadow, glass, inside), mix(shadowAlpha, 1.0, inside));
  }
`;
