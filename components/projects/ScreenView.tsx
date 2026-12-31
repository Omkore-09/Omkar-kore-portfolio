import Image from "next/image";
import { TerminalReplay } from "@/components/projects/TerminalReplay";
import type { Project } from "@/data/projects";

interface ScreenViewProps {
  project: Project;
  sizes: string;
  /** Title for the numbers beside a phone screen. */
  heading?: string;
}

/** What the project looks like when it runs. */
export function ScreenView({ project, sizes, heading }: ScreenViewProps) {
  if (project.terminal) return <TerminalReplay />;
  const [screen] = project.screens;
  if (!screen) return null;

  if (screen.shape === "phone") {
    return (
      <div className="phone-stage">
        <div className="phone">
          <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} sizes="280px" />
        </div>
        <div className="phone-side">
          {heading && <h2>{heading}</h2>}
          <dl className="phone-facts">
            {project.outcomes.map((outcome) => (
              <div key={outcome.label}>
                <dt>{outcome.label}</dt>
                <dd>{outcome.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    );
  }

  return (
    <Image
      className="window-screen"
      src={screen.src}
      alt={screen.alt}
      width={screen.width}
      height={screen.height}
      sizes={sizes}
    />
  );
}
