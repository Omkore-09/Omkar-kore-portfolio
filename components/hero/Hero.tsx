import { ChevronDown } from "lucide-react";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { HeroStage, type HeroSlide } from "@/components/hero/HeroStage";
import { TransitionLink } from "@/components/TransitionLink";
import { getProject } from "@/data/projects";
import { heroPhone, heroScreens, site } from "@/data/site";

const slides: HeroSlide[] = heroScreens.flatMap((slug) => {
  const project = getProject(slug);
  return project
    ? [{ slug, title: project.title, color: project.color, light: project.light, src: `/screens/laptop-${slug}.webp` }]
    : [];
});

/** The name, one line, and a laptop running his own projects. */
export function Hero() {
  return (
    <section className="hero" data-hero>
      <div className="page-width hero-copy">
        <h1 className="hero-name">{site.name}</h1>
        <div className="hero-intro">
          <p className="text-[clamp(1.375rem,1.9vw,1.75rem)] font-medium leading-[1.25] tracking-[-0.015em]">
            {site.positioning}
          </p>
          <p className="mt-2 text-muted">{site.role}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <TransitionLink href="/#projects" className="button button-primary">
              See projects
              <ChevronDown aria-hidden="true" className="size-4" />
            </TransitionLink>
            <CopyEmailButton />
          </div>
        </div>
      </div>
      <HeroStage slides={slides} phone={`/screens/phone-${heroPhone}.webp`} />
    </section>
  );
}
