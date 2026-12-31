import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { ScrollChoreography } from "@/components/ScrollChoreography";
import { StackSection } from "@/components/StackSection";

export default function HomePage() {
  return (
    <ScrollChoreography>
      <Hero />
      <ProjectsSection />
      <Experience />
      <StackSection />
    </ScrollChoreography>
  );
}
