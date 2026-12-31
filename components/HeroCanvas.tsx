"use client";

import { Component, type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

/**
 * three.js, fiber and drei live only in this chunk. It is requested after the page is
 * interactive, and never on phones or for visitors who prefer reduced motion.
 */
const HeroScene = dynamic(() => import("@/components/HeroScene"), { ssr: false });

const CAPABLE = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
/** Lets the CSS panes finish arriving before the live version takes over. */
const ARRIVAL_MS = 1500;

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
 * Live glass over the hero. While it runs, the hero section carries `data-live`, which
 * hides <GlassStill />. If anything goes wrong the attribute is dropped and the CSS
 * version comes back.
 */
export function HeroCanvas() {
  const frame = useRef<HTMLDivElement>(null);
  const capable = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(CAPABLE).matches && supportsWebGL(),
    () => false,
  );
  const [arrived, setArrived] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setArrived(true), ARRIVAL_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => setFailed(true), []);

  const mounted = capable && !failed;
  const live = mounted && ready && arrived;

  useEffect(() => {
    const hero = frame.current?.closest<HTMLElement>("[data-hero]");
    if (!hero || !live) return;
    hero.dataset.live = "";
    return () => {
      delete hero.dataset.live;
    };
  }, [live]);

  return (
    <div ref={frame} className="hero-canvas" aria-hidden="true">
      {mounted && (
        <SceneBoundary onError={handleFail}>
          <HeroScene live={live} onReady={handleReady} onFail={handleFail} />
        </SceneBoundary>
      )}
    </div>
  );
}

/** If the scene throws or its chunk fails to load, the CSS version stays. */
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
