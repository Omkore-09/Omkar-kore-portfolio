"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProjectDemo } from "@/components/demos";
import { IconRow } from "@/components/IconRow";
import { TransitionLink } from "@/components/TransitionLink";
import { projects } from "@/data/projects";
import { HUES } from "@/lib/glass";

gsap.registerPlugin(ScrollTrigger);

/** Cards stick and stack. Each one settles back a little as the next slides over it. */
export function WorkDeck() {
  const deck = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const scope = deck.current;
    if (!scope) return;
    const media = gsap.matchMedia(scope);
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const slots = gsap.utils.toArray<HTMLElement>("[data-slot]", scope);
      slots.slice(0, -1).forEach((slot, index) => {
        gsap.to(slot.querySelector("[data-card]"), {
          scale: 0.92 - (slots.length - 2 - index) * 0.012,
          rotateX: -5,
          ease: "none",
          scrollTrigger: {
            trigger: slots[index + 1],
            start: "top bottom",
            end: "top 15%",
            scrub: true,
          },
        });
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section id="work" tabIndex={-1} aria-labelledby="work-title" className="pt-24 md:pt-36">
      <div className="page-width">
        <h2 id="work-title" className="section-title">
          Things I’ve built
        </h2>
        <ul ref={deck} className="deck">
          {projects.map((project, index) => (
            <li
              key={project.slug}
              data-slot
              className="deck-slot"
              style={{ "--index": index, "--hue": HUES[project.hue] } as React.CSSProperties}
            >
              <article data-card className="work-card">
                <div className="flex flex-col p-7 pb-0 md:p-12">
                  <h3 className="text-[2.25rem] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[3.5rem]">
                    <TransitionLink href={`/projects/${project.slug}`} className="work-card-link">
                      {project.title}
                    </TransitionLink>
                  </h3>
                  <p className="mt-3 max-w-[22ch] text-xl leading-snug md:mt-5 md:text-2xl">{project.line}</p>
                  <div className="mt-6 md:mt-auto">
                    <IconRow icons={project.icons} />
                  </div>
                </div>
                <div className="work-card-stage">
                  <ProjectDemo demo={project.demo} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
