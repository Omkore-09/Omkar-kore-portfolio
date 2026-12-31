import { CopyEmailButton } from "@/components/CopyEmailButton";
import { site } from "@/data/site";
import { HUES } from "@/lib/glass";

const LINKS = [
  { name: "GitHub", icon: "github", href: site.github },
  { name: "LinkedIn", icon: "linkedin", href: site.linkedin },
];

export function SiteFooter() {
  return (
    <footer id="contact" tabIndex={-1} className="footer">
      <div className="footer-glass" aria-hidden="true">
        {Object.entries(HUES).map(([name, hue]) => (
          <span key={name} className={`footer-pane footer-pane-${name}`} style={{ "--hue": hue } as React.CSSProperties} />
        ))}
      </div>
      <div className="page-width relative grid justify-items-center gap-9 pb-8 pt-32 text-center md:pt-48">
        <h2 className="text-[clamp(3.25rem,11vw,9.5rem)] font-semibold leading-[0.9] tracking-[-0.06em]">
          Let’s build it
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <CopyEmailButton label={site.email} className="button-ink" />
          {LINKS.map((link) => (
            <a key={link.name} href={link.href} className="button glass">
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
              <img src={`/tech/${link.icon}.svg`} alt="" width={20} height={20} />
              {link.name}
            </a>
          ))}
        </div>
        <p className="mt-24 text-sm md:mt-40">Built with Next.js, GSAP and Three.js</p>
      </div>
    </footer>
  );
}
