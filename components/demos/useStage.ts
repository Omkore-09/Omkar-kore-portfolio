"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Plays a looping timeline while its element is on screen. Build it with fromTo/from so
 * the markup already shows the finished picture: that is what reduced-motion visitors,
 * and anyone without JavaScript, will see.
 */
export function useStage<T extends HTMLElement>(
  build: (find: (selector: string) => HTMLElement[], root: T) => gsap.core.Timeline,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const builder = useRef(build);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const find = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
      const timeline = builder.current(find, root).pause(0);
      const observer = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? timeline.play() : timeline.pause()),
        { threshold: 0.35 },
      );
      observer.observe(root);
      return () => observer.disconnect();
    });
    return () => media.revert();
  }, []);

  return ref;
}
