import { CopyEmailButton } from "@/components/CopyEmailButton";
import { site } from "@/data/site";

const LINKS = [
  { name: "GitHub", icon: "github", href: site.github },
  { name: "LinkedIn", icon: "linkedin", href: site.linkedin },
];

export function SiteFooter() {
  return (
    <footer id="contact" tabIndex={-1} className="page-width footer">
      <h2 className="section-title" data-widen>
        Contact
      </h2>
      <a href={`mailto:${site.email}`} className="footer-email">
        {site.email}
      </a>
      <div className="mt-8 flex flex-wrap gap-3">
        <CopyEmailButton className="button-primary" />
        {LINKS.map((link) => (
          <a key={link.name} href={link.href} target="_blank" rel="noreferrer" className="button glass">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
            <img src={`/tech/${link.icon}.svg`} alt="" width={20} height={20} />
            {link.name}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ))}
      </div>
      <p className="mt-20 text-muted md:mt-28">
        © {new Date().getFullYear()} {site.name}
      </p>
    </footer>
  );
}
