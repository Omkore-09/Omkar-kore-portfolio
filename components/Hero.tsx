import { CopyEmailButton } from "@/components/CopyEmailButton";
import { GlassStill } from "@/components/GlassStill";
import { HeroCanvas } from "@/components/HeroCanvas";
import { TransitionLink } from "@/components/TransitionLink";
import { site } from "@/data/site";

export function Hero() {
  const words = site.name.split(" ");
  const longest = Math.max(...words.map((word) => word.length));
  let order = 0;

  return (
    <section data-hero className="hero">
      <HeroCanvas />
      <div className="page-width relative grid min-h-svh grid-rows-[1fr_auto] pb-10 pt-24 md:pb-14">
        <div data-name-frame className="name-frame">
          {/* The type is sized so the name fills the page width, whatever its length. */}
          <h1
            aria-label={site.name}
            className="hero-name"
            style={{ "--letters": site.name.length, "--longest-word": longest } as React.CSSProperties}
          >
            {words.map((word) => (
              <span key={word} aria-hidden="true" className="hero-word">
                {[...word].map((letter, index) => (
                  <span
                    key={index}
                    data-letter
                    className="hero-letter"
                    style={{ "--order": order++ } as React.CSSProperties}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <GlassStill />
        </div>
        <div className="relative z-20 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[15ch] text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] md:text-[2.25rem]">
            {site.positioning}
          </p>
          <div className="flex flex-wrap gap-3">
            <TransitionLink href="/#work" className="button button-ink">
              See my work
            </TransitionLink>
            <CopyEmailButton />
          </div>
        </div>
      </div>
    </section>
  );
}
