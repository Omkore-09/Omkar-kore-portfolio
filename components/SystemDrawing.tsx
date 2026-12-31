import type { Layer, LayerKind } from "@/data/projects";

const SIDE = 150;
const COS = 0.866;
const SIN = 0.5;
/** Turns a flat 100 x 100 drawing into the top face of an isometric plate. */
const ISOMETRIC = `matrix(${COS} ${SIN} ${-COS} ${SIN} 0 ${-SIDE * SIN}) scale(${SIDE / 100})`;
const GAP = 84;
const THICKNESS = 9;

const halfWidth = SIDE * COS;
const halfHeight = SIDE * SIN;

/** A project's layers as a stack of glass plates, top of the system first. */
export function SystemDrawing({ layers }: { layers: Layer[] }) {
  const middle = (layers.length - 1) / 2;
  const height = 210 + (layers.length - 1) * GAP;

  return (
    <svg
      data-plates
      viewBox={`-150 ${-height / 2} 320 ${height}`}
      className="system-drawing"
      role="img"
      aria-label={`System layers, top to bottom: ${layers.map((layer) => layer.name).join(", ")}`}
    >
      {/* Drawn from the bottom up, so higher plates tint the lower ones. */}
      {layers
        .map((layer, index) => ({ layer, index }))
        .reverse()
        .map(({ layer, index }) => (
          <g key={layer.name} transform={`translate(0 ${(index - middle) * GAP})`}>
            <g data-plate={index + 1} className="plate" data-key={layer.key ? "" : undefined}>
              <path
                className="plate-side"
                d={`M${-halfWidth} 0L0 ${halfHeight}L${halfWidth} 0v${THICKNESS}L0 ${halfHeight + THICKNESS}L${-halfWidth} ${THICKNESS}Z`}
              />
              <path
                className="plate-top"
                d={`M0 ${-halfHeight}L${halfWidth} 0L0 ${halfHeight}L${-halfWidth} 0Z`}
              />
              <g className="plate-pattern" transform={ISOMETRIC}>
                {PATTERNS[layer.kind]}
              </g>
              <text x={halfWidth + 14} y={6}>
                {index + 1}
              </text>
            </g>
          </g>
        ))}
    </svg>
  );
}

/** What is drawn on each plate, in a 100 x 100 square. */
const PATTERNS: Record<LayerKind, React.ReactNode> = {
  interface: (
    <>
      <path d="M12 12h76v76H12zM12 26h76M36 26v62" />
      <path d="M44 38h36M44 50h36M44 62h22" />
    </>
  ),
  terminal: (
    <>
      <path d="M12 16h76v68H12z" />
      <path d="M22 32l10 8-10 8M40 48h22M22 62h36M22 72h24" />
    </>
  ),
  images: (
    <>
      {[14, 41, 68].map((x) =>
        [14, 41, 68].map((y) => <path key={`${x}-${y}`} d={`M${x} ${y}h18v18h-18zM${x} ${y + 14}l7-6 11 8`} />),
      )}
    </>
  ),
  service: (
    <>
      <path d="M14 40h20v20H14zM66 14h20v20H66zM66 66h20v20H66z" />
      <path d="M34 50h16V24h16M50 50v26h16" />
    </>
  ),
  model: (
    <>
      {[20, 35, 50, 65, 80].map((x) =>
        [20, 35, 50, 65, 80].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={(x * 3 + y * 7) % 4 === 0 ? 4.5 : 1.8} />
        )),
      )}
    </>
  ),
  queue: (
    <>
      {[20, 40, 60, 80].map((y, row) => (
        <path
          key={y}
          d={`M12 ${y}h76M${18 + row * 9} ${y - 5}h14v10h-14zM${52 + row * 6} ${y - 5}h14v10h-14z`}
        />
      ))}
    </>
  ),
  store: (
    <>
      <circle cx="50" cy="50" r="38" />
      <circle cx="50" cy="50" r="26" />
      <circle cx="50" cy="50" r="14" />
      <circle cx="50" cy="50" r="3" />
    </>
  ),
};
