import { ArrowUpRight, Code } from "lucide-react";
import type { Project } from "@/data/projects";

/** Live links first, then GitHub. The first one is the main button. */
export function ProjectLinks({ project }: { project: Project }) {
  return project.links.map((link, index) => (
    <a
      key={link.href}
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className={`button button-small ${index === 0 ? "button-primary" : "glass"}`}
    >
      {link.kind === "code" && <Code aria-hidden="true" className="size-4" />}
      {link.label}
      {link.kind === "live" && <ArrowUpRight aria-hidden="true" className="size-4" />}
      <span className="sr-only">
        , {project.title} (opens in a new tab)
      </span>
    </a>
  ));
}
