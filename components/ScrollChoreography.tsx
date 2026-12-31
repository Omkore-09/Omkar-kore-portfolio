"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll motion shared by every page. Mark up the children:
 *
 *   data-widen     a heading that opens from narrow to wide letters as it arrives
 *   data-watch     gets data-watch="seen" once it is on screen; CSS plays the rest
 *   data-slashes   its .slash items slide past each other while it scrolls by
 *
 * Nothing runs under prefers-reduced-motion, and everything is in its final state in the
 * HTML, so the page reads normally without JavaScript.
 */
export function ScrollChoreography({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const media = gsap.matchMedia(scope);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-widen]", scope).forEach((heading) => {
        gsap.fromTo(
          heading,
          { "--wdth": 62 },
          {
            "--wdth": 125,
            ease: "power1.out",
            scrollTrigger: { trigger: heading, start: "top 98%", end: "top 55%", scrub: 0.4 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-watch]", scope).forEach((element) => {
        element.dataset.watch = "waiting";
        ScrollTrigger.create({
          trigger: element,
          start: "top 78%",
          once: true,
          onEnter: () => (element.dataset.watch = "seen"),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-slashes]", scope).forEach((panel) => {
        panel.querySelectorAll(".slash").forEach((slash, index) => {
          gsap.fromTo(
            slash,
            { yPercent: index ? 16 : -14 },
            {
              yPercent: index ? -16 : 14,
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        });
      });

      return () => {
        scope.querySelectorAll<HTMLElement>("[data-watch]").forEach((element) => {
          element.dataset.watch = "";
        });
      };
    });

    return () => media.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
