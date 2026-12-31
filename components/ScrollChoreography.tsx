"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll motion shared by every page. Mark up the children:
 *
 *   data-reveal-group     one trigger; its [data-reveal] items rise in sequence
 *   data-timeline         its [data-bar] items grow from the left as you scroll
 *   data-plates           its [data-plate] items drop into a stack
 *
 * Nothing runs under prefers-reduced-motion, and content is visible in the HTML, so the
 * page reads normally without JavaScript. Section-specific motion lives with its section.
 */
export function ScrollChoreography({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal-group]", scope).forEach((group) => {
          gsap.from(group.querySelectorAll("[data-reveal]"), {
            y: 44,
            opacity: 0,
            duration: 0.8,
            ease: "back.out(1.4)",
            stagger: 0.09,
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: group, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-timeline]", scope).forEach((timeline) => {
          gsap.from(timeline.querySelectorAll("[data-bar]"), {
            clipPath: "inset(0% 100% 0% 0% round 1.5rem)",
            duration: 1.1,
            ease: "power2.inOut",
            stagger: 0.55,
            clearProps: "clipPath",
            scrollTrigger: { trigger: timeline, start: "top 70%", once: true },
          });
          gsap.from(timeline.querySelectorAll(".timeline-label"), {
            opacity: 0,
            y: 16,
            duration: 0.6,
            delay: 1.3,
            stagger: 0.3,
            scrollTrigger: { trigger: timeline, start: "top 70%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-plates]", scope).forEach((plates) => {
          gsap.from(Array.from(plates.querySelectorAll("[data-plate]")).reverse(), {
            y: -170,
            opacity: 0,
            duration: 0.9,
            ease: "bounce.out",
            stagger: 0.16,
            scrollTrigger: { trigger: plates, start: "top 72%", once: true },
          });
        });
      });
    }, scope);

    return () => {
      media.revert();
      context.revert();
    };
  }, []);

  return <div ref={root}>{children}</div>;
}
