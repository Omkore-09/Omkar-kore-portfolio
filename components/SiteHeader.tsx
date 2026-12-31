import { TransitionLink } from "@/components/TransitionLink";
import { site } from "@/data/site";

/**
 * A floating glass bar. It sits outside #page-shell, because a filter or transform on
 * the shell would unpin it mid-transition.
 */
export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <div className="glass site-bar">
        <TransitionLink href="/" className="nav-link font-semibold" aria-label={`${site.name}, home`}>
          {initials(site.name)}
        </TransitionLink>
        <nav aria-label="Main" className="flex">
          <TransitionLink href="/#projects" className="nav-link">
            Projects
          </TransitionLink>
          <TransitionLink href="/#experience" className="nav-link">
            Experience
          </TransitionLink>
          <TransitionLink href="/#stack" className="nav-link">
            Stack
          </TransitionLink>
          <TransitionLink href="#contact" className="nav-link max-sm:hidden">
            Contact
          </TransitionLink>
        </nav>
      </div>
    </header>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("");
}
