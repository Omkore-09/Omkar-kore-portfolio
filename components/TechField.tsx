"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tech, techGroups, type TechGroup } from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

const WIDE = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * Every tile's real home is this grid. On wide screens the ones with a `float` position
 * are carried up into the hero, and scrolling lets them fall back into place. Without
 * JavaScript, on phones and under reduced motion they are simply in the grid.
 */
export function TechField() {
  const root = useRef<HTMLElement>(null);
  const [group, setGroup] = useState<TechGroup | null>(null);

  useLayoutEffect(() => {
    const scope = root.current;
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!scope || !hero) return;

    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      const grid = scope.querySelector<HTMLElement>("[data-tech-grid]");
      const cells = gsap.utils.toArray<HTMLElement>("[data-tech-cell]", scope);
      const floating = cells.filter((_, index) => tech[index].float);

      media.add(WIDE, () => {
        const fall = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            endTrigger: grid,
            end: "center 74%",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });

        const drifts = floating.map((cell, order) => {
          const { x, y, tilt } = tech[cells.indexOf(cell)].float!;
          const tile = cell.querySelector<HTMLElement>("[data-tile]");
          const drift = cell.querySelector<HTMLElement>("[data-drift]");
          const name = cell.querySelector<HTMLElement>("[data-tile-name]");
          const icon = cell.querySelector<HTMLElement>("img");
          const start = order * 0.03;
          cell.dataset.floating = "";

          // Measured from the cell, which never moves. The two axes ease differently,
          // so each tile falls along a curve.
          const fromX = () => {
            const home = cell.getBoundingClientRect();
            const stage = hero.getBoundingClientRect();
            return stage.left + stage.width * x - (home.left + home.width / 2);
          };
          const fromY = () => {
            const home = cell.getBoundingClientRect();
            const stage = hero.getBoundingClientRect();
            return stage.top + window.innerHeight * y - (home.top + home.height / 2);
          };
          fall
            .fromTo(tile, { x: fromX }, { x: 0, ease: "sine.inOut", duration: 1 }, start)
            .fromTo(tile, { y: fromY }, { y: 0, ease: "power1.in", duration: 1 }, start)
            .fromTo(tile, { rotate: tilt }, { rotate: 0, ease: "none", duration: 1 }, start)
            // Up in the hero there is no label, so the icon sits in the middle.
            .fromTo(icon, { y: 11, scale: 1.25 }, { y: 0, scale: 1, ease: "none", duration: 0.25 }, start + 0.75)
            .fromTo(name, { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.2 }, start + 0.8);

          gsap.from(drift, {
            scale: 0,
            duration: 0.9,
            delay: 0.7 + order * 0.07,
            ease: "back.out(1.9)",
          });

          const reach = 12 + (order % 4) * 9;
          return {
            reach,
            x: gsap.quickTo(drift, "x", { duration: 0.9, ease: "power3" }),
            y: gsap.quickTo(drift, "y", { duration: 0.9, ease: "power3" }),
          };
        });

        // Tiles lean with the cursor in the hero, and less and less as they fall, so the
        // finished grid is straight.
        const cursor = { x: 0, y: 0 };
        const lean = () => {
          const loose = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.6));
          drifts.forEach((drift, index) => {
            const amount = drift.reach * 2 * loose * (index % 2 ? -1 : 1);
            drift.x(cursor.x * amount);
            drift.y(cursor.y * amount);
          });
        };
        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          cursor.x = event.clientX / window.innerWidth - 0.5;
          cursor.y = event.clientY / window.innerHeight - 0.5;
          if (window.scrollY < window.innerHeight) lean();
        };
        fall.eventCallback("onUpdate", lean);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        return () => {
          window.removeEventListener("pointermove", onPointerMove);
          floating.forEach((cell) => delete cell.dataset.floating);
        };
      });

      media.add({ wide: WIDE, motion: MOTION }, (self) => {
        const { wide, motion } = self.conditions as { wide: boolean; motion: boolean };
        if (!motion) return;
        const popping = wide ? cells.filter((cell) => !floating.includes(cell)) : cells;
        gsap.from(
          popping.map((cell) => cell.querySelector("[data-tile]")),
          {
            scale: 0.3,
            opacity: 0,
            y: 40,
            duration: 0.7,
            ease: "back.out(1.7)",
            stagger: { each: 0.025, from: "random" },
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: grid, start: "top 78%", once: true },
          },
        );
        // The colours behind the frosted sheet slide as the page scrolls.
        gsap.utils.toArray<HTMLElement>("[data-backdrop]", scope).forEach((shape, index) => {
          gsap.fromTo(
            shape,
            { yPercent: 28 * (index % 2 ? 1 : -1), rotate: index * 14 },
            {
              yPercent: -28 * (index % 2 ? 1 : -1),
              rotate: index * 14 + 30,
              ease: "none",
              scrollTrigger: { trigger: scope, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    }, scope);

    return () => {
      media.revert();
      context.revert();
    };
  }, []);

  return (
    <section ref={root} id="stack" tabIndex={-1} aria-labelledby="stack-title" className="tech-field">
      <div className="page-width">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <h2 id="stack-title" className="section-title">
            My toolbox
          </h2>
          <div role="group" aria-label="Filter tools" className="flex flex-wrap gap-2">
            {techGroups.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={group === name}
                onClick={() => setGroup((current) => (current === name ? null : name))}
                className="filter"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-10 md:mt-12">
          <div className="absolute inset-0 isolate" aria-hidden="true">
            {["coral", "sky", "sun", "mint", "violet"].map((hue) => (
              <span key={hue} data-backdrop className={`backdrop backdrop-${hue}`} />
            ))}
          </div>
          <div className="frost" aria-hidden="true" />
          <ul data-tech-grid className="tech-grid">
            {tech.map((item, index) => (
              <li key={item.name} data-tech-cell>
                <div data-tile>
                  <div data-drift>
                    <div
                      className="tile"
                      data-muted={group && item.group !== group ? "" : undefined}
                      data-picked={group === item.group ? "" : undefined}
                      style={{ "--order": index } as React.CSSProperties}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
                      <img src={`/tech/${item.icon}.svg`} alt="" width={44} height={44} />
                      <span data-tile-name className="tile-name">
                        {item.name}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
