"use client";

import { gsap } from "gsap";
import { useStage } from "@/components/demos/useStage";

/** Seeds on a sunflower spiral, so they pack evenly without a table of positions. */
const SEEDS = Array.from({ length: 46 }, (_, index) => {
  const radius = 22 * Math.sqrt(index + 0.6);
  const angle = index * 2.39996;
  return {
    x: +(210 + Math.cos(angle) * radius).toFixed(1),
    y: +(222 + Math.sin(angle) * radius).toFixed(1),
    turn: Math.round((angle * 180) / Math.PI + 90) % 360,
    size: +(13 + ((index * 7) % 5) * 0.9).toFixed(1),
  };
});

/** A glass lens passes over a cut pomegranate and settles on a reading. */
export function FruitDemo() {
  const ref = useStage<HTMLDivElement>((find) => {
    const [value] = find("[data-value]");
    const count = { value: 0 };
    return gsap
      .timeline({ repeat: -1, repeatDelay: 3 })
      .from(find("[data-seed]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.018, ease: "back.out(2)" })
      .fromTo(find("[data-lens]"), { xPercent: -120, yPercent: -70, opacity: 0 }, { xPercent: 40, yPercent: -40, opacity: 1, duration: 1.1, ease: "power2.inOut" }, "-=0.3")
      .to(find("[data-lens]"), { xPercent: 70, yPercent: 46, duration: 0.9, ease: "power2.inOut" })
      .to(find("[data-lens]"), { xPercent: 0, yPercent: 0, duration: 1, ease: "back.out(1.4)" })
      .from(find("[data-result]"), { scale: 0, duration: 0.6, ease: "back.out(2)" }, "-=0.5")
      .fromTo(
        count,
        { value: 0 },
        {
          value: 91.6,
          duration: 1,
          ease: "power2.out",
          onUpdate: () => {
            value.textContent = `${count.value.toFixed(1)}%`;
          },
        },
        "<",
      );
  });

  return (
    <div ref={ref} className="demo" role="img" aria-label="A lens scanning a pomegranate, reading 91.6% accuracy">
      <svg viewBox="0 0 560 420" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="fruit-rind" cx="0.38" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#ff8a96" />
            <stop offset="0.6" stopColor="#f0385b" />
            <stop offset="1" stopColor="#c4183f" />
          </radialGradient>
          <linearGradient id="fruit-seed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff9fae" />
            <stop offset="0.45" stopColor="#f2284f" />
            <stop offset="1" stopColor="#a80c35" />
          </linearGradient>
        </defs>
        <path d="M182 52l10-34 16 20 14-24 10 25 20-15 2 34z" fill="url(#fruit-rind)" />
        <circle cx="210" cy="222" r="182" fill="url(#fruit-rind)" />
        <circle cx="210" cy="222" r="164" fill="#ffe9dd" />
        {SEEDS.map((seed, index) => (
          <g key={index} transform={`translate(${seed.x} ${seed.y}) rotate(${seed.turn})`}>
            <g data-seed>
              <ellipse rx={seed.size * 0.78} ry={seed.size} fill="url(#fruit-seed)" />
              <ellipse cx={-seed.size * 0.22} cy={-seed.size * 0.4} rx={seed.size * 0.17} ry={seed.size * 0.27} fill="#fff" opacity="0.75" />
            </g>
          </g>
        ))}
      </svg>
      <span data-lens className="demo-lens" />
      <p data-result className="glass demo-result">
        <span data-value className="block text-[2.6em] font-semibold leading-none tracking-[-0.04em]">
          91.6%
        </span>
        accurate
      </p>
    </div>
  );
}
