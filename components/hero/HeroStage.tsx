"use client";

import {
  Component,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/TransitionLink";

/**
 * three.js, fiber and drei live only in this chunk. It is requested after the page is
 * interactive, and never on phones or for visitors who prefer reduced motion.
 */
const LaptopScene = dynamic(() => import("@/components/hero/LaptopScene"), { ssr: false });

const CAPABLE = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
/** How long each project stays on the laptop. */
const TURN_MS = 5200;

export interface HeroSlide {
  slug: string;
  title: string;
  color: string;
  light: [string, string];
  src: string;
}

interface HeroStageProps {
  slides: HeroSlide[];
  phone: string;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(CAPABLE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

let webgl: boolean | undefined;

function supportsWebGL(): boolean {
  if (webgl === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    webgl = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

/**
 * The laptop and phone. Capable screens get the live 3D version; everyone else gets a
 * still picture of the same scene.
 */
export function HeroStage({ slides, phone }: HeroStageProps) {
  const capable = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(CAPABLE).matches && supportsWebGL(),
    () => false,
  );
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  /** Turns stop for good once someone picks a project themselves. */
  const [picked, setPicked] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  const handleOpen = useCallback(() => setOpen(true), []);
  const handleFail = useCallback(() => setFailed(true), []);
  const live = capable && !failed;

  useEffect(() => {
    if (!live || !open || picked) return;
    const timer = window.setInterval(() => {
      const resting = document.hidden || bar.current?.matches(":hover, :focus-within");
      if (!resting) setActive((index) => (index + 1) % slides.length);
    }, TURN_MS);
    return () => window.clearInterval(timer);
  }, [live, open, picked, slides.length]);

  const slide = slides[active];

  return (
    <div className="hero-stage" data-live={live ? "" : undefined}>
      <Image
        className="hero-still"
        src="/screens/hero-still.webp"
        alt={`A laptop showing ${slides[0].title} beside a phone showing FileKosh`}
        width={1500}
        height={1138}
        sizes="(max-width: 767px) 118vw, 62vw"
        loading="lazy"
      />
      {live && (
        <div className="hero-canvas" aria-hidden="true">
          <SceneBoundary onError={handleFail}>
            <LaptopScene slides={slides} phone={phone} active={active} onOpen={handleOpen} onFail={handleFail} />
          </SceneBoundary>
        </div>
      )}
      {live && (
        <div
          ref={bar}
          className="glass hero-bar"
          data-open={open ? "" : undefined}
          style={{ "--hue": slide.color } as CSSProperties}
        >
          <div className="flex gap-1.5" role="group" aria-label="Show on the laptop">
            {slides.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                className="hero-lamp"
                aria-pressed={index === active}
                aria-label={item.title}
                style={{ "--hue": item.color } as CSSProperties}
                onClick={() => {
                  setPicked(true);
                  setActive(index);
                }}
              />
            ))}
          </div>
          <TransitionLink href={`/projects/${slide.slug}`} className="hero-now">
            {/* Every title shares one cell, so the bar never changes width. */}
            {slides.map((item, index) => (
              <span key={item.slug} aria-hidden={index !== active} data-on={index === active ? "" : undefined}>
                {item.title}
              </span>
            ))}
            <ArrowRight aria-hidden="true" className="size-4" />
          </TransitionLink>
        </div>
      )}
    </div>
  );
}

/** If the scene throws or its chunk fails to load, the still picture takes over. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.broken ? null : this.props.children;
  }
}
