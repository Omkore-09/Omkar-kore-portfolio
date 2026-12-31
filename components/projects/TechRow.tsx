import { techIcon, type TechName } from "@/data/site";

/** Icons with their names, so nobody has to guess a logo. */
export function TechRow({ tech }: { tech: TechName[] }) {
  return (
    <ul className="tech-row">
      {tech.map((name) => (
        <li key={name}>
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
          <img src={techIcon(name)} alt="" width={20} height={20} loading="lazy" />
          {name}
        </li>
      ))}
    </ul>
  );
}
