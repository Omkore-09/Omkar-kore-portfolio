import { Hero } from "@/components/Hero";
import { ScrollChoreography } from "@/components/ScrollChoreography";
import { TechField } from "@/components/TechField";
import { Timeline } from "@/components/Timeline";
import { WorkDeck } from "@/components/WorkDeck";

export default function HomePage() {
  return (
    <ScrollChoreography>
      <Hero />
      <TechField />
      <WorkDeck />
      <Timeline />
    </ScrollChoreography>
  );
}
