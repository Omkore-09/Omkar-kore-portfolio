"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import {
  CanvasTexture,
  Color,
  Euler,
  LinearFilter,
  MathUtils,
  Matrix3,
  Matrix4,
  NoBlending,
  type ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import { EYE, type GlassShape, HALF_DEPTH, HUES, WIDE } from "@/lib/glass";
import { FRAGMENT, VERTEX } from "@/lib/glassShader";

const INK = "#12131a";
const LOWEST_RATIO = 0.6;

interface HeroSceneProps {
  /** Until this is true the panes hold still, matching the CSS version underneath. */
  live: boolean;
  onReady: () => void;
  onFail: () => void;
}

export default function HeroScene({ live, onReady, onFail }: HeroSceneProps) {
  const [ratio, setRatio] = useState(1.5);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  // Nothing is drawn once the hero has scrolled away.
  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="size-full">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[Math.min(ratio, 1), ratio]}
        gl={{ alpha: true, antialias: false, depth: false, stencil: false }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
          // A driver that rejects the shader would otherwise leave an empty hero.
          gl.debug.onShaderError = onFail;
        }}
      >
        {/* Slow machine: draw fewer pixels first, then hand back to the CSS version. */}
        <PerformanceMonitor
          bounds={() => [28, 55]}
          onDecline={() => {
            if (ratio <= LOWEST_RATIO) onFail();
            else setRatio(Math.max(LOWEST_RATIO, ratio - 0.3));
          }}
        />
        <Glass live={live} onReady={onReady} />
      </Canvas>
    </div>
  );
}

function Glass({ live, onReady }: { live: boolean; onReady: () => void }) {
  const material = useRef<ShaderMaterial>(null);
  const canvas = useThree((state) => state.gl.domElement);
  const size = useThree((state) => state.size);
  const layout = useNameLayout(canvas, size.width, size.height);
  const pointer = usePointer(canvas);
  const poses = useMemo(() => WIDE.map(() => ({ x: 0, y: 0, yaw: 0, pitch: 0 })), []);
  const started = useRef<number | null>(null);

  const uniforms = useMemo(
    () => ({
      uSize: { value: new Vector2(1, 1) },
      uPixelRatio: { value: 1 },
      uOrigin: { value: new Vector2() },
      uUnit: { value: 1 },
      uEye: { value: EYE },
      uHalfDepth: { value: HALF_DEPTH },
      uCenter: { value: WIDE.map(() => new Vector3()) },
      uToLocal: { value: WIDE.map(() => new Matrix3()) },
      uHalf: { value: WIDE.map((shape) => new Vector2(shape.width / 2, shape.height / 2)) },
      uRadii: { value: WIDE.map((shape) => new Vector4(...shape.radii)) },
      // Kept in sRGB: the shader mixes colours the way CSS does.
      uHue: { value: WIDE.map((shape) => srgb(HUES[shape.hue])) },
      uInk: { value: srgb(INK) },
      uName: { value: layout?.texture ?? null },
    }),
    // The texture is assigned below when the layout changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (!layout || !material.current) return;
    material.current.uniforms.uName.value = layout.texture;
    const frame = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(frame);
  }, [layout, onReady]);

  useFrame(({ clock, gl }, delta) => {
    if (!layout || !material.current) return;
    const values = material.current.uniforms;
    const step = Math.min(delta, 1 / 20);
    const now = clock.elapsedTime;
    if (live && started.current === null) started.current = now;
    // Movement grows from nothing, so the hand-over from CSS has no jump.
    const alive = started.current === null ? 0 : Math.min((now - started.current) / 2, 1);
    const scrolled = MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1);

    values.uSize.value.set(size.width, size.height);
    values.uPixelRatio.value = gl.getPixelRatio();
    values.uOrigin.value.copy(layout.origin);
    values.uUnit.value = layout.unit;

    const aim = pointer.current;
    const at = {
      x: (aim.x - layout.origin.x) / layout.unit,
      y: (aim.y - layout.origin.y) / layout.unit,
    };

    WIDE.forEach((shape, index) => {
      const pose = poses[index];
      const goal = goalFor(shape, index, at, aim.active ? alive : 0);
      pose.x = MathUtils.damp(pose.x, goal.x, 4, step);
      pose.y = MathUtils.damp(pose.y, goal.y, 4, step);
      pose.yaw = MathUtils.damp(pose.yaw, goal.yaw, 4, step);
      pose.pitch = MathUtils.damp(pose.pitch, goal.pitch, 4, step);

      const phase = now * (0.45 + index * 0.06) + index * 1.9;
      const side = Math.sign(shape.x) || 1;

      values.uCenter.value[index].set(
        shape.x + pose.x + scrolled * side * (0.08 + index * 0.02),
        shape.y + pose.y + Math.sin(phase) * 0.011 * alive + scrolled * (0.1 + (index % 3) * 0.12),
        shape.z,
      );
      ROTATION.makeRotationFromEuler(
        EULER.set(
          MathUtils.degToRad(shape.pitch + pose.pitch + Math.cos(phase * 0.8) * 4 * alive),
          MathUtils.degToRad(shape.yaw + pose.yaw + Math.sin(phase * 0.7) * 7 * alive + scrolled * side * 70),
          0,
          "YXZ",
        ),
      );
      values.uToLocal.value[index].setFromMatrix4(ROTATION).transpose();
    });
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        blending={NoBlending}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

const ROTATION = new Matrix4();
const EULER = new Euler();

/** Panes lean towards the cursor and slide out of its way when it comes close. */
function goalFor(shape: GlassShape, index: number, at: { x: number; y: number }, amount: number) {
  const dx = shape.x - at.x;
  const dy = shape.y - at.y;
  const distance = Math.hypot(dx, dy) || 1;
  const push = Math.max(0, 1 - distance / 0.3) * 0.075 * amount;
  const closeness = 1 + (index % 3) * 0.35;
  return {
    x: (dx / distance) * push + at.x * 0.02 * closeness * amount,
    y: (dy / distance) * push + at.y * 0.03 * closeness * amount,
    yaw: MathUtils.clamp(-dx, -0.6, 0.6) * 38 * amount,
    pitch: MathUtils.clamp(dy, -0.4, 0.4) * 42 * amount,
  };
}

/** Cursor position in canvas pixels from the bottom left. */
function usePointer(canvas: HTMLCanvasElement) {
  const pointer = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      pointer.current = { x: event.clientX - box.left, y: box.bottom - event.clientY, active: true };
    };
    const onLeave = () => {
      pointer.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [canvas]);
  return pointer;
}

interface NameLayout {
  texture: CanvasTexture;
  origin: Vector2;
  unit: number;
}

/** Copies the name onto a texture, letter for letter, where the page has it. */
function useNameLayout(canvas: HTMLCanvasElement, width: number, height: number) {
  const [layout, setLayout] = useState<NameLayout | null>(null);

  useEffect(() => {
    let current: CanvasTexture | null = null;
    let cancelled = false;

    document.fonts.ready.then(() => {
      const frame = document.querySelector<HTMLElement>("[data-name-frame]");
      const heading = frame?.querySelector<HTMLElement>("h1");
      if (cancelled || !frame || !heading) return;

      const canvasBox = canvas.getBoundingClientRect();
      const frameBox = frame.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio, 1.5);
      const sheet = document.createElement("canvas");
      sheet.width = Math.round(width * scale);
      sheet.height = Math.round(height * scale);
      const context = sheet.getContext("2d");
      if (!context) return;

      const style = getComputedStyle(heading);
      context.scale(scale, scale);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      context.textBaseline = "alphabetic";

      heading.querySelectorAll<HTMLElement>("[data-letter]").forEach((letter) => {
        const text = letter.textContent ?? "";
        const metrics = context.measureText(text);
        const ascent = metrics.fontBoundingBoxAscent;
        const descent = metrics.fontBoundingBoxDescent;
        // Offsets ignore the letter's entrance animation; a bounding box wouldn't.
        const left = frameBox.left - canvasBox.left + offsetWithin(letter, frame, "offsetLeft");
        const top = frameBox.top - canvasBox.top + offsetWithin(letter, frame, "offsetTop");
        context.fillText(text, left, top + (letter.offsetHeight - ascent - descent) / 2 + ascent);
      });

      current = new CanvasTexture(sheet);
      current.minFilter = LinearFilter;
      current.generateMipmaps = false;
      setLayout({
        texture: current,
        unit: frameBox.width,
        origin: new Vector2(
          frameBox.left - canvasBox.left + frameBox.width / 2,
          canvasBox.bottom - (frameBox.top + frameBox.height / 2),
        ),
      });
    });

    return () => {
      cancelled = true;
      current?.dispose();
    };
  }, [canvas, width, height]);

  return layout;
}

function offsetWithin(element: HTMLElement, ancestor: HTMLElement, side: "offsetLeft" | "offsetTop") {
  let total = 0;
  let node: HTMLElement | null = element;
  while (node && node !== ancestor) {
    total += node[side];
    node = node.offsetParent as HTMLElement | null;
  }
  return total;
}

function srgb(hex: string): Vector3 {
  const color = new Color().setStyle(hex, "srgb-linear");
  return new Vector3(color.r, color.g, color.b);
}
