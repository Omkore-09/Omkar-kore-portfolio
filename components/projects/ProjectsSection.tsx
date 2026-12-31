import { CodeView } from "@/components/projects/CodeView";
import { FlowDiagram } from "@/components/projects/FlowDiagram";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ScreenView } from "@/components/projects/ScreenView";
import { TechRow } from "@/components/projects/TechRow";
import { type WorkspaceItem, Workspace } from "@/components/projects/Workspace";
import { TransitionLink } from "@/components/TransitionLink";
import { getSnippetLink, projects } from "@/data/projects";
import { loadSnippet } from "@/lib/snippets";

/** Builds every project's panels on the server; Workspace only switches between them. */
export async function ProjectsSection() {
  const items: WorkspaceItem[] = await Promise.all(
    projects.map(async (project) => {
      const lines = await loadSnippet(project);
      const [screen] = project.screens;
      const views: WorkspaceItem["views"] = [];

      if (screen || project.terminal) {
        views.push({
          id: "screen",
          label: "Screen",
          content: <ScreenView project={project} sizes="(max-width: 1023px) 92vw, 880px" />,
        });
      }
      views.push({
        id: "flow",
        label: "How it works",
        content: <FlowDiagram flow={project.flow} label={`How ${project.title} works`} />,
      });
      if (project.code && lines) {
        views.push({
          id: "code",
          label: "Code",
          content: <CodeView snippet={project.code} lines={lines} href={getSnippetLink(project)} />,
        });
      }

      return {
        slug: project.slug,
        title: project.title,
        kind: project.kind,
        color: project.color,
        light: project.light,
        views,
        intro: (
          <div className="panel-intro">
            <div>
              <h3 className="panel-title">{project.title}</h3>
              <p className="panel-line">{project.line}</p>
            </div>
            <div className="flex flex-wrap items-start gap-2.5">
              <ProjectLinks project={project} />
            </div>
          </div>
        ),
        outro: (
          <div className="panel-outro">
            <TechRow tech={project.tech} />
            <TransitionLink href={`/projects/${project.slug}`} className="text-link">
              Read the full case<span className="sr-only">: {project.title}</span>
            </TransitionLink>
          </div>
        ),
      };
    }),
  );

  return (
    <section id="projects" tabIndex={-1} className="page-width section">
      <h2 className="section-title" data-widen>
        Projects
      </h2>
      <Workspace items={items} />
    </section>
  );
}
