import { tech } from "@/data/site";

/** A project's stack as small glass tiles. */
export function IconRow({ icons }: { icons: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5" aria-label="Built with">
      {icons.map((icon) => {
        const name = tech.find((item) => item.icon === icon)?.name ?? icon;
        return (
          <li key={icon} className="glass icon-chip" title={name}>
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
            <img src={`/tech/${icon}.svg`} alt={name} width={28} height={28} />
          </li>
        );
      })}
    </ul>
  );
}
