import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { company, timeline } from "@/data/site";

/** Who I work for on one side, and the dates on the other. Text comes from data/site.ts */
export function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="page-width section">
      <h2 className="section-title" data-widen>
        Experience
      </h2>

      <div className="experience">
        <div className="company">
          <Image
            src={company.logo.src}
            alt={company.fullName}
            width={company.logo.width}
            height={company.logo.height}
            sizes="280px"
            className="company-logo"
          />
          <p className="company-about">{company.about}</p>
          <a href={company.website} target="_blank" rel="noreferrer" className="text-link company-site">
            Visit {company.name}
            <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>

        {/* data-watch lets the line draw itself once it scrolls into view. */}
        <ol className="timeline" data-watch>
          {timeline.map((entry, index) => (
            <li
              key={entry.title}
              className="role"
              data-now={entry.now ? "" : undefined}
              style={{ "--order": index } as CSSProperties}
            >
              <p className="role-when">{entry.when}</p>
              <span className="role-dot" aria-hidden="true" />
              <div className="role-text">
                <h3>{entry.title}</h3>
                <p className="role-place">{entry.place}</p>
                <p className="role-about">{entry.about}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}