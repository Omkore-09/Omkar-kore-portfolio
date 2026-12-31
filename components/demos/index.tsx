import { FruitDemo } from "@/components/demos/FruitDemo";
import { PortalDemo } from "@/components/demos/PortalDemo";
import { SketchDemo } from "@/components/demos/SketchDemo";
import { TerminalDemo } from "@/components/demos/TerminalDemo";
import type { Demo } from "@/data/projects";

const DEMOS: Record<Demo, React.ComponentType> = {
  sketch: SketchDemo,
  portal: PortalDemo,
  terminal: TerminalDemo,
  fruit: FruitDemo,
};

/** The animated picture for a project, chosen by its `demo` field. */
export function ProjectDemo({ demo }: { demo: Demo }) {
  const Picture = DEMOS[demo];
  return <Picture />;
}
