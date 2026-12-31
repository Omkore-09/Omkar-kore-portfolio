import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ProjectDemo } from "@/components/demos";
import { IconRow } from "@/components/IconRow";
import { ScrollChoreography } from "@/components/ScrollChoreography";
import { SystemDrawing } from "@/components/SystemDrawing";
import { TransitionLink } from "@/components/TransitionLink";
import { getNextProject, getProject, projects } from "@/data/projects";
import { HUES } from "@/lib/glass";

// Every case study is built ahead of time; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.line,
    openGraph: { title: project.title, description: project.line, type: "article" },
  };
}

const hueStyle = (hue: keyof typeof HUES) => ({ "--hue": HUES[hue] }) as React.CSSProperties;

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = getNextProject(slug);
  const { live, github } = project.links;

  return (
    <ScrollChoreography>
      <article style={hueStyle(project.hue)}>
        <header className="case-header">
          <div className="page-width grid items-center gap-x-10 gap-y-8 pb-14 pt-28 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:pb-20 md:pt-36">
            <div>
              <TransitionLink href="/#work" className="-my-2 inline-flex items-center gap-2 py-2 font-medium">
                <ArrowLeft aria-hidden="true" className="size-4" />
                All work
              </TransitionLink>
              <h1 className="mt-6 text-[clamp(2.75rem,6.4vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-balance md:mt-10">
                {project.title}
              </h1>
              <p className="mt-5 max-w-[24ch] text-2xl leading-snug">{project.line}</p>
              <p className="mt-3">
                {project.role}
                {project.year && `, ${project.year}`}
              </p>
              <div className="mt-8">
                <IconRow icons={project.icons} />
              </div>
              {(live || github) && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {live && <ExternalLink href={live}>Open live site</ExternalLink>}
                  {github && <ExternalLink href={github}>View code</ExternalLink>}
                </div>
              )}
            </div>
            <ProjectDemo demo={project.demo} />
          </div>
        </header>

        <section data-reveal-group className="page-width py-20 md:py-32">
          <h2 data-reveal className="case-label">
            Problem
          </h2>
          <p data-reveal className="case-statement">
            {project.problem}
          </p>
        </section>

        <section className="page-width pb-20 md:pb-32">
          <div data-reveal-group>
            <h2 data-reveal className="case-label">
              Approach
            </h2>
            <p data-reveal className="case-statement">
              {project.approach}
            </p>
          </div>
          {/* Hovering a row lifts the matching plate. See .architecture in globals.css. */}
          <div className="architecture mt-12 grid items-center gap-10 md:mt-16 md:grid-cols-2">
            <div className="mx-auto w-full max-w-[24rem]">
              <SystemDrawing layers={project.layers} />
            </div>
            <ol data-reveal-group>
              {project.layers.map((layer, index) => (
                <li key={layer.name} data-reveal data-row={index + 1} className="layer">
                  <span className="layer-number" data-key={layer.key ? "" : undefined}>
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold leading-snug">{layer.name}</h3>
                    <p className="text-muted">{layer.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section data-reveal-group className="page-width pb-20 md:pb-32">
          <h2 data-reveal className="case-label">
            Trade-offs
          </h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {project.tradeOffs.map((tradeOff) => (
              <li key={tradeOff.choice} data-reveal className="trade-off">
                <h3 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-balance">
                  {tradeOff.choice}
                </h3>
                <p className="mt-3 text-lg">{tradeOff.because}</p>
              </li>
            ))}
          </ul>
        </section>

        <section data-reveal-group className="page-width pb-24 md:pb-36">
          <h2 data-reveal className="case-label">
            Outcome
          </h2>
          <dl className="mt-6 grid gap-8 sm:grid-cols-3">
            {project.outcomes.map((outcome) => (
              <div key={outcome.label} data-reveal className="flex flex-col">
                <dt className="order-2 mt-2.5 max-w-[20ch] text-lg leading-snug text-muted">{outcome.label}</dt>
                <dd className="result">{outcome.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      <nav aria-label="Next project" className="page-width" style={hueStyle(next.hue)}>
        {/* Case studies are siblings, so the page moves sideways between them. */}
        <TransitionLink href={`/projects/${next.slug}`} axis="x" className="next-project">
          <span className="block text-lg">Next</span>
          <span className="mt-1 block text-[clamp(2.25rem,6vw,5rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
            {next.title}
          </span>
        </TransitionLink>
      </nav>
    </ScrollChoreography>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="button button-ink">
      {children}
      <ArrowUpRight aria-hidden="true" className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
