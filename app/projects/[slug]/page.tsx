import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CodeView } from "@/components/projects/CodeView";
import { FlowDiagram } from "@/components/projects/FlowDiagram";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ScreenView } from "@/components/projects/ScreenView";
import { TechRow } from "@/components/projects/TechRow";
import { ScrollChoreography } from "@/components/ScrollChoreography";
import { TransitionLink } from "@/components/TransitionLink";
import { getNextProject, getProject, getSnippetLink, projects } from "@/data/projects";
import { loadSnippet } from "@/lib/snippets";

// Every case is built ahead of time; anything else is a 404.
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

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = getNextProject(slug);
  const lines = await loadSnippet(project);
  const [screen, ...more] = project.screens;

  return (
    <ScrollChoreography>
      <article className="page-width case" style={{ "--hue": project.color } as CSSProperties}>
        <header className="pt-28 md:pt-32">
          <TransitionLink href="/#projects" className="text-link -my-2 inline-flex items-center gap-2 py-2">
            <ArrowLeft aria-hidden="true" className="size-4" />
            All projects
          </TransitionLink>
          <h1 className="case-title">{project.title}</h1>
          <div className="case-head">
            <div>
              <p className="case-line">{project.line}</p>
              <p className="mt-3 text-muted">
                {project.kind}
                {project.year && `, ${project.year}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <ProjectLinks project={project} />
            </div>
          </div>
        </header>

        {(screen || project.terminal) && (
          <div className="stage case-stage">
            <div className="glow" aria-hidden="true">
              <span
                className="glow-layer"
                data-on=""
                style={{ "--one": project.light[0], "--two": project.light[1] } as CSSProperties}
              />
            </div>
            <div className="glass window">
              <div className="window-body">
                <div className="window-view">
                  <ScreenView project={project} sizes="(max-width: 1340px) 94vw, 1300px" heading="Outcome" />
                </div>
              </div>
            </div>
          </div>
        )}

        <section className="case-section">
          <h2>Problem</h2>
          <p className="case-statement">{project.problem}</p>
        </section>

        <section className="case-section">
          <h2>Architecture</h2>
          <div>
            <p className="case-statement">{project.approach}</p>
            <div className="case-flow">
              <FlowDiagram flow={project.flow} label={`How ${project.title} works`} />
            </div>
          </div>
        </section>

        {more.length > 0 && (
          <div className="case-more">
            {more.map((item) => (
              <div key={item.src} className="glass window">
                <Image
                  className="window-screen"
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(max-width: 767px) 92vw, 640px"
                />
              </div>
            ))}
          </div>
        )}

        <section className="case-section">
          <h2>Trade-offs</h2>
          <dl className="trade-offs">
            {project.tradeOffs.map((tradeOff) => (
              <div key={tradeOff.choice}>
                <dt>{tradeOff.choice}</dt>
                <dd>{tradeOff.because}</dd>
              </div>
            ))}
          </dl>
        </section>

        {project.code && lines && (
          <section className="case-section">
            <h2>Code</h2>
            <div className="case-code">
              <CodeView snippet={project.code} lines={lines} href={getSnippetLink(project)} />
            </div>
          </section>
        )}

        {/* Phone apps show these numbers beside their screen. */}
        {screen?.shape !== "phone" && (
          <section className="case-section">
            <h2>Outcome</h2>
            <dl className="outcomes">
              {project.outcomes.map((outcome) => (
                <div key={outcome.label}>
                  <dt>{outcome.label}</dt>
                  <dd>{outcome.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="case-section">
          <h2>Stack</h2>
          <TechRow tech={project.tech} />
        </section>
      </article>

      <nav aria-label="Next project" className="page-width" style={{ "--hue": next.color } as CSSProperties}>
        {/* Projects are siblings, so the page moves sideways between them. */}
        <TransitionLink href={`/projects/${next.slug}`} axis="x" className="next-project">
          <span>Next project</span>
          <span className="next-title">{next.title}</span>
          <span className="lamp" aria-hidden="true" />
        </TransitionLink>
      </nav>
    </ScrollChoreography>
  );
}
