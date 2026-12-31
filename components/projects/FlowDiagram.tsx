import type { CSSProperties } from "react";
import {
  Bell, BookOpen, Check, ChevronRight, Cloud, Code, Copy, Database, File, Folder, Funnel, Heart, Image as Photo,
  KeyRound, Layers, Link2, List, MessageCircle, Mic, Package, Play, Scissors, Search, Shield, ShieldCheck,
  Smartphone, Sparkles, Store, Terminal, User, Users, WandSparkles, type LucideIcon,
} from "lucide-react";
import type { Flow, FlowNode, Glyph } from "@/data/projects";

const GLYPHS: Record<Glyph, LucideIcon> = {
  bell: Bell, book: BookOpen, chat: MessageCircle, check: Check, cloud: Cloud, code: Code, copy: Copy,
  database: Database, file: File, filter: Funnel, folder: Folder, gate: ShieldCheck, heart: Heart, key: KeyRound,
  link: Link2, list: List, microphone: Mic, model: Sparkles, package: Package, phone: Smartphone, photo: Photo,
  play: Play, queue: Layers, scissors: Scissors, search: Search, shield: Shield, store: Store, terminal: Terminal,
  user: User, users: Users, wand: WandSparkles,
};

/**
 * Draws `flow` from data/projects.ts. Wide screens read left to right; phones read the
 * same diagram top to bottom.
 */
export function FlowDiagram({ flow, label }: { flow: Flow; label: string }) {
  return (
    <figure className="flow" aria-label={label}>
      <Board flow={flow} direction="across" />
      <Board flow={flow} direction="down" />
    </figure>
  );
}

function Board({ flow, direction }: { flow: Flow; direction: "across" | "down" }) {
  const across = direction === "across";
  const spot = ({ at: [column, row] }: FlowNode) => (across ? { x: column, y: row } : { x: row, y: column });
  const columns = Math.max(...flow.nodes.map((node) => spot(node).x));
  const rows = Math.max(...flow.nodes.map((node) => spot(node).y));
  const node = (id: string) => {
    const found = flow.nodes.find((item) => item.id === id);
    if (!found) throw new Error(`No box called "${id}" in this diagram`);
    const { x, y } = spot(found);
    return { x: ((x - 0.5) / columns) * 100, y: ((y - 0.5) / rows) * 100 };
  };

  // Lines that meet share one arrowhead, placed after the corner.
  const turns = (from: string, to: string) => {
    const [a, b] = [node(from), node(to)];
    return !same(a.x, b.x) && !same(a.y, b.y);
  };
  const arrows = new Map(
    flow.edges.map((edge) => {
      const meets = flow.edges.some(
        (other) => turns(other.from, other.to) && (other.from === edge.from || other.to === edge.to),
      );
      const place = arrow(node(edge.from), node(edge.to), { across, columns, rows, meets });
      const key = `${place.x.toFixed(1)}-${place.y.toFixed(1)}`;
      return [key, { ...place, key, both: edge.both }];
    }),
  );

  return (
    <div
      className={`flow-board flow-${direction}`}
      data-columns={columns}
      style={{ "--columns": columns, "--rows": rows } as CSSProperties}
    >
      <svg className="flow-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {flow.edges.map((edge) => {
          const path = route(node(edge.from), node(edge.to), across);
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path d={path} className="flow-line" />
              <path d={path} className="flow-pulse" />
              {edge.both && <path d={path} className="flow-pulse flow-pulse-back" />}
            </g>
          );
        })}
      </svg>
      {[...arrows.values()].map(({ key, x, y, turn, both }) => (
        <span
          key={key}
          className="flow-arrow"
          aria-hidden="true"
          style={{ left: `${x}%`, top: `${y}%`, "--turn": `${turn}deg` } as CSSProperties}
        >
          {both && <ChevronRight className="flow-arrow-back" />}
          <ChevronRight />
        </span>
      ))}
      <ol className="contents">
        {flow.nodes.map((item) => {
          const { x, y } = spot(item);
          const Drawn = item.glyph && GLYPHS[item.glyph];
          return (
            <li key={item.id} className="flow-node" data-key={item.key ? "" : undefined} style={{ gridArea: `${y} / ${x}` }}>
              {item.icon ? (
                // eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs
                <img src={`/tech/${item.icon}.svg`} alt="" width={26} height={26} loading="lazy" />
              ) : (
                Drawn && <Drawn aria-hidden="true" className="flow-glyph" strokeWidth={1.75} />
              )}
              <span className="flow-label">{item.label}</span>
              {item.note && <span className="flow-note">{item.note}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface Point {
  x: number;
  y: number;
}

const same = (a: number, b: number) => Math.abs(a - b) < 0.01;

/** Straight when the boxes line up, otherwise a step halfway between them. */
function route(a: Point, b: Point, across: boolean): string {
  if (same(a.x, b.x) || same(a.y, b.y)) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  if (across) return `M${a.x} ${a.y}H${(a.x + b.x) / 2}V${b.y}H${b.x}`;
  return `M${a.x} ${a.y}V${(a.y + b.y) / 2}H${b.x}V${b.y}`;
}

interface ArrowOptions {
  across: boolean;
  columns: number;
  rows: number;
  /** Another line joins or leaves this one at the halfway point. */
  meets: boolean;
}

/** The arrowhead sits in the gap before the box it points at. */
function arrow(a: Point, b: Point, { across, columns, rows, meets }: ArrowOptions) {
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const right = b.x > a.x ? 1 : -1;
  const down = b.y > a.y ? 1 : -1;
  const past = { x: middle.x + (right * 4.5) / columns, y: middle.y + (down * 7) / rows };

  if (same(a.y, b.y)) return { x: across && meets ? past.x : middle.x, y: b.y, turn: right > 0 ? 0 : 180 };
  if (same(a.x, b.x)) return { x: b.x, y: !across && meets ? past.y : middle.y, turn: down > 0 ? 90 : 270 };
  if (across) return { x: past.x, y: b.y, turn: right > 0 ? 0 : 180 };
  return { x: b.x, y: past.y, turn: down > 0 ? 90 : 270 };
}
