"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and lights are changed in place, every frame */

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, useTexture } from "@react-three/drei";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  type Group,
  type InstancedMesh,
  Object3D,
  type RectAreaLight,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  type Texture,
} from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import type { HeroSlide } from "@/components/hero/HeroStage";
import { BOARD_ROWS, BOARD_WIDTH, KEYS } from "@/components/hero/keyboard";

gsap.registerPlugin(ScrollTrigger);
RectAreaLightUniformsLib.init();

/* Sizes, in scene units. The laptop is 3.4 wide. */
const WIDTH = 3.4;
const DEPTH = 2.34;
const BASE = 0.1;
const LID = 2.26;
const LID_THICK = 0.055;
const SCREEN_W = 3.22;
const SCREEN_H = SCREEN_W / 1.6;
const PHONE_W = 0.72;
const PHONE_H = 1.467;

const SHUT = Math.PI / 2 - 0.012;
const OPEN = -0.24;
const SILVER = "#cdd4e0";

interface LaptopSceneProps {
  slides: HeroSlide[];
  phone: string;
  active: number;
  /** The lid has opened and the first project is on screen. */
  onOpen: () => void;
  onFail: () => void;
}

export default function LaptopScene({ slides, phone, active, onOpen, onFail }: LaptopSceneProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ratio, setRatio] = useState(2);

  // Draw nothing while the hero is off screen.
  useEffect(() => {
    if (!frame.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="size-full">
      <Canvas
        flat
        frameloop={visible ? "always" : "never"}
        dpr={[Math.min(ratio, 1), ratio]}
        camera={{ position: [0, 2.05, 9.4], fov: 27, near: 1, far: 30 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl, camera }) => {
          camera.lookAt(0, EYE, 0);
          gl.debug.onShaderError = onFail;
          gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
        }}
      >
        <PerformanceMonitor
          onDecline={() => setRatio((value) => Math.max(0.75, value - 0.5))}
          flipflops={3}
        />
        <Suspense fallback={null}>
          <Studio />
          <Desk slides={slides} phone={phone} active={active} onOpen={onOpen} />
        </Suspense>
      </Canvas>
    </div>
  );
}

/** Soft boxes, rendered once into a small reflection map. No image is downloaded. */
function Studio() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[-3, 6, 5]} intensity={0.95} />
      <Environment resolution={128} frames={1} environmentIntensity={0.62}>
        <color attach="background" args={["#dfe4ee"]} />
        <Lightformer position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[9, 6, 1]} intensity={2.4} />
        <Lightformer position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} intensity={1.6} />
        <Lightformer position={[5, 1, 4]} rotation-y={-Math.PI / 2} scale={[1, 5, 1]} intensity={2.6} />
      </Environment>
    </>
  );
}

function Desk({ slides, phone, active, onOpen }: Omit<LaptopSceneProps, "onFail">) {
  const { size, viewport, gl } = useThree();
  const rig = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const phoneRig = useRef<Group>(null);
  const lamp = useRef<RectAreaLight>(null);
  const state = useRef({ power: 0, phone: 0, scroll: 0, mix: 1, x: 0, y: 0, toX: 0, toY: 0 });

  const screens = useTexture(slides.map((slide) => slide.src));
  const phoneScreen = useTexture(phone);
  const lights = useMemo(() => slides.map((slide) => slide.light.map((light) => new Color(light))), [slides]);

  const materials = useMemo(() => createMaterials(screens, phoneScreen, lights), [screens, phoneScreen, lights]);
  useEffect(
    () => () => {
      for (const material of Object.values(materials)) material.dispose();
    },
    [materials],
  );

  // Lid opens, the screen wakes, then the phone arrives.
  useLayoutEffect(() => {
    if (!lid.current) return;
    lid.current.rotation.x = SHUT;
    const timeline = gsap
      .timeline({ delay: 0.25, onComplete: onOpen })
      .to(lid.current.rotation, { x: OPEN, duration: 1.5, ease: "power3.inOut" }, 0)
      .to(state.current, { power: 1, duration: 0.9, ease: "power2.out" }, 0.75)
      .to(state.current, { phone: 1, duration: 1.1, ease: "power3.out" }, 1.0);
    return () => {
      timeline.kill();
    };
  }, [onOpen]);

  // The next project slides up onto the screen with the same smear as a page change.
  const shown = useRef(0);
  useEffect(() => {
    if (active === shown.current) return;
    for (const material of [materials.screen, materials.wall, materials.floor]) {
      const source = material === materials.screen ? screens : lights;
      material.uniforms.from.value = source[shown.current];
      material.uniforms.to.value = source[active];
    }
    shown.current = active;
    const tween = gsap.fromTo(state.current, { mix: 0 }, { mix: 1, duration: 0.75, ease: "power2.inOut" });
    if (lamp.current) {
      const { r, g, b } = lights[active][0];
      gsap.to(lamp.current.color, { r, g, b, duration: 0.75 });
    }
    return () => {
      tween.progress(1).kill();
    };
  }, [active, lights, materials, screens]);

  // The camera leans in as the hero scrolls away.
  useEffect(() => {
    const hero = gl.domElement.closest("[data-hero]");
    if (!hero) return;
    const trigger = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => (state.current.scroll = self.progress),
      onRefresh: (self) => (state.current.scroll = self.progress),
    });
    const follow = (event: PointerEvent) => {
      state.current.toX = (event.clientX / window.innerWidth) * 2 - 1;
      state.current.toY = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      trigger.kill();
      window.removeEventListener("pointermove", follow);
    };
  }, [gl]);

  const { scale, homeX, homeY } = useMemo(() => fit(gl.domElement, size, viewport), [gl, size, viewport]);

  useFrame(({ clock }, delta) => {
    const s = state.current;
    const ease = 1 - Math.exp(-delta * 5);
    s.x += (s.toX - s.x) * ease;
    s.y += (s.toY - s.y) * ease;

    if (rig.current) {
      rig.current.rotation.y = -0.36 + s.x * 0.13 + s.scroll * 0.36;
      rig.current.rotation.x = 0.04 + s.y * 0.045 + s.scroll * 0.18;
      rig.current.position.set(homeX - s.scroll * homeX * 0.8, homeY - s.scroll * 0.35, s.scroll * 1.6);
    }
    if (phoneRig.current) {
      const drift = Math.sin(clock.elapsedTime * 0.9) * 0.022;
      phoneRig.current.position.set(1.98, 0.93 + drift - (1 - s.phone) * 2.2, 0.9 + s.scroll * 0.5);
      phoneRig.current.rotation.set(-0.06, 0.1 + (1 - s.phone) * 1.4 + s.x * 0.1, 0.03);
      phoneRig.current.visible = s.phone > 0.01;
    }
    for (const material of [materials.screen, materials.wall, materials.floor]) {
      material.uniforms.progress.value = s.mix;
      material.uniforms.power.value = s.power;
    }
    materials.phone.uniforms.power.value = s.phone;
    materials.phoneShadow.uniforms.strength.value = s.phone * 0.26;
    if (lamp.current) lamp.current.intensity = s.power * 2.6;
  });

  return (
    <group ref={rig} scale={scale}>
      {/* Light from the screen on the wall behind and on the desk. */}
      <mesh position={[0, 1.25, -DEPTH / 2 - 0.95]} material={materials.wall} renderOrder={-3}>
        <planeGeometry args={[8.4, 6.2]} />
      </mesh>
      <mesh position={[0, -0.012, 0.3]} rotation-x={-Math.PI / 2} material={materials.floor} renderOrder={-2}>
        <planeGeometry args={[7, 5.4]} />
      </mesh>
      <SoftShadow size={[WIDTH + 0.9, DEPTH + 0.8]} position={[0, -0.006, 0.06]} material={materials.shadow} />
      <SoftShadow size={[1.2, 0.66]} position={[2.0, -0.004, 0.98]} material={materials.phoneShadow} />

      <Base />
      <Keyboard color={slides[active].color} />

      <group ref={lid} position={[0, BASE + 0.005, -DEPTH / 2 + 0.05]}>
        <Slab width={WIDTH} height={LID} thickness={LID_THICK} radius={0.13} position={[0, LID / 2, -LID_THICK]} />
        {/* Glass front, then the picture. */}
        <mesh position={[0, LID / 2, 0.0085]}>
          <planeGeometry args={[WIDTH - 0.05, LID - 0.05]} />
          <primitive object={materials.bezel} attach="material" />
        </mesh>
        <mesh position={[0, LID / 2 + 0.02, 0.014]} material={materials.screen}>
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
        </mesh>
        <rectAreaLight
          ref={lamp}
          position={[0, LID / 2, 0.05]}
          rotation-y={Math.PI}
          width={SCREEN_W}
          height={SCREEN_H}
          color={slides[0].light[0]}
          intensity={0}
        />
      </group>

      <group ref={phoneRig} visible={false}>
        <Slab width={PHONE_W} height={PHONE_H} thickness={0.07} radius={0.13} position={[0, 0, -0.035]} />
        <mesh position={[0, 0, 0.0475]} material={materials.phone}>
          <planeGeometry args={[PHONE_W - 0.02, PHONE_H - 0.02]} />
        </mesh>
      </group>
    </group>
  );
}

/** How far the lid reaches above the desk, and the front edge below it, on screen. */
const ABOVE = 2.4;
const BELOW = 0.42;
/** Height the camera looks at. */
const EYE = 0.98;

interface Box {
  width: number;
  height: number;
}

/** Sizes the laptop to the room left by the text, so the two never overlap. */
function fit(canvas: HTMLCanvasElement, size: Box, viewport: Box) {
  const hero = canvas.closest<HTMLElement>("[data-hero]");
  const wide = size.width / size.height > 1.08;
  const text = hero?.querySelector(wide ? ".hero-name" : ".hero-intro");
  const heroBox = hero?.getBoundingClientRect();
  const top = heroBox && text ? text.getBoundingClientRect().bottom - heroBox.top + 10 : size.height * 0.3;
  const bottom = (heroBox?.height ?? size.height) - 22;

  const unit = size.height / viewport.height; // pixels
  const scale = Math.min(
    (viewport.width * (wide ? 0.475 : 0.74)) / WIDTH,
    (bottom - top) / ((ABOVE + BELOW) * unit),
  );
  const spare = bottom - top - (ABOVE + BELOW) * unit * scale;
  const desk = top + spare / 2 + ABOVE * unit * scale;
  return {
    scale,
    homeX: viewport.width * (wide ? 0.12 : -0.05),
    homeY: EYE - (desk - size.height / 2) / unit,
  };
}

/* -------------------------------------------------------------------------- */
/* Laptop body                                                                */
/* -------------------------------------------------------------------------- */

function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** A thin metal panel with rounded corners and softened edges, standing upright. */
function slabGeometry(width: number, height: number, thickness: number, radius: number) {
  const bevel = Math.min(thickness * 0.32, 0.022);
  const geometry = new ExtrudeGeometry(roundedRect(width - bevel * 2, height - bevel * 2, radius - bevel), {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geometry.translate(0, 0, bevel);
  return geometry;
}

interface SlabProps {
  width: number;
  height: number;
  thickness: number;
  radius: number;
  position: [number, number, number];
}

function Slab({ width, height, thickness, radius, position }: SlabProps) {
  const geometry = useMemo(
    () => slabGeometry(width, height, thickness, radius),
    [width, height, thickness, radius],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position}>
      <meshStandardMaterial color={SILVER} metalness={0.55} roughness={0.34} envMapIntensity={0.85} />
    </mesh>
  );
}

function Base() {
  const body = useMemo(() => slabGeometry(WIDTH, DEPTH, BASE, 0.13), []);
  useEffect(() => () => body.dispose(), [body]);
  return (
    <group>
      <mesh geometry={body} rotation-x={-Math.PI / 2}>
        <meshStandardMaterial color={SILVER} metalness={0.5} roughness={0.36} envMapIntensity={0.85} />
      </mesh>
      {/* Trackpad */}
      <mesh position={[0, BASE + 0.0015, 0.72]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.18, 0.66]} />
        <meshStandardMaterial color="#d6dbe5" metalness={0.35} roughness={0.42} />
      </mesh>
      {/* Notch for opening the lid */}
      <mesh position={[0, BASE + 0.0015, DEPTH / 2 - 0.028]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.52, 0.026]} />
        <meshBasicMaterial color="#b9c0cd" />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Keyboard: typing on yours presses the same keys here                       */
/* -------------------------------------------------------------------------- */

const UNIT = 2.98 / BOARD_WIDTH;
const BOARD_Z = -0.32;
const REST = new Color("#fdfdff");

function Keyboard({ color }: { color: string }) {
  const caps = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const lit = useMemo(() => new Color(), []);
  const pressed = useRef<number[]>(KEYS.map(() => 0));
  const held = useRef(new Set<number>());
  const hue = useMemo(() => new Color(color), [color]);
  const legends = useMemo(() => drawLegends(), []);
  useEffect(() => () => legends.dispose(), [legends]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea")) return;
      const index = KEYS.findIndex((key) => key.code === event.code);
      if (index >= 0) held.current.add(index);
    };
    const up = (event: KeyboardEvent) => {
      held.current.delete(KEYS.findIndex((key) => key.code === event.code));
    };
    const release = () => held.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);

    // Once the lid is open, the laptop types its owner's name.
    const hello = gsap.timeline({ delay: 2.1 });
    [..."OMKAR"].forEach((letter, order) => {
      const index = KEYS.findIndex((key) => key.label === letter);
      hello.call(() => void held.current.add(index), [], order * 0.19);
      hello.call(() => void held.current.delete(index), [], order * 0.19 + 0.13);
    });

    return () => {
      hello.kill();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, []);

  const place = (index: number) => {
    const key = KEYS[index];
    const amount = pressed.current[index];
    dummy.position.set(
      (key.x - BOARD_WIDTH / 2) * UNIT,
      BASE + 0.016 - amount * 0.017,
      BOARD_Z + (key.row - (BOARD_ROWS - 1) / 2) * UNIT,
    );
    dummy.scale.set(key.width * UNIT - 0.026, 0.03, UNIT - 0.026);
    dummy.updateMatrix();
    caps.current?.setMatrixAt(index, dummy.matrix);
    caps.current?.setColorAt(index, lit.copy(REST).lerp(hue, amount));
  };

  useLayoutEffect(() => {
    KEYS.forEach((_, index) => place(index));
    if (!caps.current) return;
    caps.current.instanceMatrix.needsUpdate = true;
    if (caps.current.instanceColor) caps.current.instanceColor.needsUpdate = true;
  });

  useFrame((_, delta) => {
    if (!caps.current) return;
    let moved = false;
    KEYS.forEach((_, index) => {
      const target = held.current.has(index) ? 1 : 0;
      const value = pressed.current[index];
      if (value === target) return;
      const next = value + (target - value) * (1 - Math.exp(-delta * (target ? 40 : 7)));
      pressed.current[index] = Math.abs(next - target) < 0.004 ? target : next;
      place(index);
      moved = true;
    });
    if (!moved) return;
    caps.current.instanceMatrix.needsUpdate = true;
    if (caps.current.instanceColor) caps.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <mesh position={[0, BASE + 0.001, BOARD_Z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[BOARD_WIDTH * UNIT + 0.03, BOARD_ROWS * UNIT + 0.03]} />
        <meshStandardMaterial color="#b4bccb" metalness={0.2} roughness={0.7} />
      </mesh>
      <instancedMesh ref={caps} args={[undefined, undefined, KEYS.length]} frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.55} metalness={0} envMapIntensity={0.6} />
      </instancedMesh>
      <mesh position={[0, BASE + 0.0325, BOARD_Z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[BOARD_WIDTH * UNIT, BOARD_ROWS * UNIT]} />
        <meshBasicMaterial map={legends} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function drawLegends() {
  const unit = 96;
  const sheet = document.createElement("canvas");
  sheet.width = BOARD_WIDTH * unit;
  sheet.height = BOARD_ROWS * unit;
  const pen = sheet.getContext("2d");
  if (pen) {
    pen.font = `600 34px ${getComputedStyle(document.body).fontFamily}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#4a5468";
    for (const key of KEYS) pen.fillText(key.label, key.x * unit, (key.row + 0.5) * unit);
  }
  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* -------------------------------------------------------------------------- */
/* Shadows                                                                    */
/* -------------------------------------------------------------------------- */

interface SoftShadowProps {
  size: [number, number];
  position: [number, number, number];
  material: ShaderMaterial;
}

function SoftShadow({ size, position, material }: SoftShadowProps) {
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} renderOrder={-1} material={material}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* Screens and the light they throw                                           */
/* -------------------------------------------------------------------------- */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Old picture leaves upwards, new one follows, smeared along the way. */
const screenShader = /* glsl */ `
  uniform sampler2D from;
  uniform sampler2D to;
  uniform float progress;
  uniform float power;
  varying vec2 vUv;

  vec3 smear(sampler2D image, vec2 uv, float amount) {
    vec3 total = vec3(0.0);
    for (int i = -4; i <= 4; i++) {
      vec2 at = vec2(uv.x, clamp(uv.y + float(i) * amount, 0.001, 0.999));
      total += texture2D(image, at).rgb;
    }
    return total / 9.0;
  }

  void main() {
    float speed = sin(progress * 3.14159);
    vec3 color;
    float edge = 1.0 - vUv.y;
    if (progress >= 1.0) {
      color = texture2D(to, vUv).rgb;
    } else {
      vec3 a = smear(from, vUv - vec2(0.0, progress * 0.22), speed * 0.022);
      vec3 b = smear(to, vUv + vec2(0.0, (1.0 - progress) * 0.22), speed * 0.022);
      color = mix(a, b, smoothstep(0.25, 0.75, progress));
    }
    // Waking up: the picture brightens from the middle.
    float wake = smoothstep(0.0, 1.0, power * 1.8 - length(vUv - 0.5) * 0.9);
    vec3 off = vec3(0.012, 0.014, 0.022);
    gl_FragColor = vec4(mix(off, color, wake), 1.0);
    // A soft window reflection across the glass.
    float shine = smoothstep(0.0, 0.5, vUv.x + vUv.y * 0.55 - 1.02) * 0.05;
    gl_FragColor.rgb += shine * edge;
    #include <colorspace_fragment>
  }
`;

/** The project's two colours, thrown on the wall and the desk as light. */
const glowShader = /* glsl */ `
  uniform vec3 from[2];
  uniform vec3 to[2];
  uniform float progress;
  uniform float power;
  uniform float strength;
  varying vec2 vUv;

  void main() {
    // One colour leans to the lower left, the other to the upper right.
    float side = smoothstep(0.22, 0.78, vUv.x * 0.8 + vUv.y * 0.2 + sin(vUv.y * 3.0) * 0.04);
    vec3 color = mix(mix(from[0], from[1], side), mix(to[0], to[1], side), progress);

    vec2 d = (vUv - 0.5) * 2.0;
    float falloff = pow(max(0.0, 1.0 - dot(d, d)), 2.0);
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 255.0;
    gl_FragColor = vec4(color, falloff * strength * power + dither * step(0.002, falloff));
    #include <colorspace_fragment>
  }
`;

const phoneShader = /* glsl */ `
  uniform sampler2D to;
  uniform float power;
  uniform vec2 size;
  varying vec2 vUv;

  float box(vec2 p, vec2 half_, float r) {
    vec2 q = abs(p) - half_ + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * size;
    float body = box(p, size * 0.5, 0.115);
    float glass = box(p, size * 0.5 - 0.028, 0.095);
    float soft = fwidth(body);
    vec2 uv = p / (size - 0.056) + 0.5;
    vec3 color = texture2D(to, clamp(uv, 0.0, 1.0)).rgb * power;
    color = mix(color, vec3(0.006, 0.007, 0.012), smoothstep(-soft, soft, glass));
    gl_FragColor = vec4(color, 1.0 - smoothstep(-soft, soft, body));
    #include <colorspace_fragment>
  }
`;

const shadowShader = /* glsl */ `
  uniform float strength;
  uniform vec2 body;
  varying vec2 vUv;
  void main() {
    vec2 q = abs(vUv - 0.5) - body * 0.5 + 0.06;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.06;
    float shade = 1.0 - smoothstep(-0.06, 0.13, d);
    gl_FragColor = vec4(0.010, 0.016, 0.040, shade * shade * strength);
    #include <colorspace_fragment>
  }
`;

function createMaterials(screens: Texture[], phoneScreen: Texture, lights: Color[][]) {
  for (const texture of [...screens, phoneScreen]) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }
  const glow = (strength: number) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader: glowShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        from: { value: lights[0] },
        to: { value: lights[0] },
        progress: { value: 1 },
        power: { value: 0 },
        strength: { value: strength },
      },
    });
  const shadow = (strength: number, body: [number, number]) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader: shadowShader,
      transparent: true,
      depthWrite: false,
      uniforms: { strength: { value: strength }, body: { value: body } },
    });

  return {
    screen: new ShaderMaterial({ vertexShader, fragmentShader: screenShader, uniforms: {
        from: { value: screens[0] },
        to: { value: screens[0] },
        progress: { value: 1 },
        power: { value: 0 },
      },
    }),
    wall: glow(0.92),
    floor: glow(0.5),
    phone: new ShaderMaterial({
      vertexShader,
      fragmentShader: phoneShader,
      transparent: true,
      uniforms: {
        to: { value: phoneScreen },
        power: { value: 0 },
        size: { value: [PHONE_W - 0.02, PHONE_H - 0.02] },
      },
    }),
    bezel: new ShaderMaterial({
      vertexShader,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          gl_FragColor = vec4(0.006, 0.007, 0.012, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
    shadow: shadow(0.5, [0.74, 0.7]),
    phoneShadow: shadow(0, [0.6, 0.3]),
  };
}
