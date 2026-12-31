"use client";

import { Check } from "lucide-react";
import { gsap } from "gsap";
import { useStage } from "@/components/demos/useStage";

const TABLES = [
  { name: "student", columns: ["id", "name", "email"], className: "left-[47%] top-[7%]" },
  { name: "course", columns: ["id", "title"], className: "left-[62%] top-[55%]" },
];

/** A pencil sketch turns into two clean tables and passes its check. */
export function SketchDemo() {
  const ref = useStage<HTMLDivElement>((find) => {
    const timeline = gsap.timeline({ repeat: -1, repeatDelay: 3 });
    return timeline
      .fromTo(find("[data-stroke]"), { strokeDashoffset: 1.03 }, { strokeDashoffset: 0, duration: 0.55, stagger: 0.14, ease: "power1.inOut" })
      .from(find("[data-table]"), { xPercent: -95, yPercent: 14, rotate: -9, scale: 0.5, opacity: 0, duration: 0.95, stagger: 0.18, ease: "back.out(1.3)" }, "-=0.1")
      .from(find("[data-column]"), { opacity: 0, x: -14, duration: 0.35, stagger: 0.07, ease: "power2.out" }, "-=0.45")
      .fromTo(find("[data-link]"), { strokeDashoffset: 1.03 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, "-=0.2")
      .from(find("[data-check]"), { scale: 0, rotate: -40, duration: 0.6, ease: "back.out(2.6)" }, "-=0.1");
  });

  return (
    <div ref={ref} className="demo" role="img" aria-label="A hand-drawn table sketch becoming a checked database schema">
      <svg viewBox="0 0 560 420" className="absolute inset-0 size-full" fill="none">
        <g transform="rotate(-5 150 210)">
          <path d="M34 66h226v288H34z" fill="#fff" className="demo-paper" />
          <g className="demo-pencil">
            <path data-stroke pathLength="1" d="M66 104c34-4 98-3 132 0 3 26 2 52-1 76-42 4-92 3-130-1-4-24-4-50-1-75Z" />
            <path data-stroke pathLength="1" d="M66 128c42 3 92 1 133-1" />
            <path data-stroke pathLength="1" d="M82 146c18-3 34 2 50-1M82 163c26 2 44-3 72 0" />
            <path data-stroke pathLength="1" d="M134 182c-4 18 4 34-1 56" />
            <path data-stroke pathLength="1" d="M88 240c30-4 92-4 124-1 3 22 3 46 0 70-40 4-84 4-123 0-4-24-3-47-1-69Z" />
            <path data-stroke pathLength="1" d="M88 264c40 3 84 1 124-1" />
            <path data-stroke pathLength="1" d="M104 284c22-3 36 2 60-1" />
          </g>
        </g>
        <path data-link pathLength="1" d="M352 186v26c0 20 12 34 32 34h26" className="demo-link" />
      </svg>
      {TABLES.map((table) => (
        <div key={table.name} data-table className={`glass demo-table ${table.className}`}>
          <p className="font-semibold">{table.name}</p>
          {table.columns.map((column) => (
            <p key={column} data-column className="demo-column">
              {column}
            </p>
          ))}
        </div>
      ))}
      <span data-check className="demo-check right-[5%] top-[38%]">
        <Check aria-hidden="true" strokeWidth={3} />
      </span>
    </div>
  );
}
