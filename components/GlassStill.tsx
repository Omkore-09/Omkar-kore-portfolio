import { COMPACT, EYE, type GlassShape, HUES, WIDE } from "@/lib/glass";

/**
 * The hero glass in plain CSS. Everyone sees it first; phones and visitors who prefer
 * reduced motion keep it. Sized in cqw, where 100cqw is the width of the name.
 */
export function GlassStill() {
  return (
    <div className="glass-still" aria-hidden="true">
      <Arrangement shapes={WIDE} className="hidden md:block" />
      <Arrangement shapes={COMPACT} className="md:hidden" />
    </div>
  );
}

function Arrangement({ shapes, className }: { shapes: GlassShape[]; className: string }) {
  return (
    <div className={`absolute inset-0 ${className}`} style={{ perspective: `${EYE * 100}cqw` }}>
      {shapes.map((shape, index) => (
        <div
          key={shape.hue}
          className="glass-pose"
          style={{
            width: cqw(shape.width),
            height: cqw(shape.height),
            marginLeft: cqw(-shape.width / 2),
            marginTop: cqw(-shape.height / 2),
            transform: `translate3d(${cqw(shape.x)}, ${cqw(-shape.y)}, ${cqw(shape.z)}) rotateY(${shape.yaw}deg) rotateX(${shape.pitch}deg)`,
          }}
        >
          <div
            className="glass-pane"
            style={
              {
                "--hue": HUES[shape.hue],
                "--order": index,
                borderRadius: shape.radii.map(cqw).join(" "),
              } as React.CSSProperties
            }
          />
        </div>
      ))}
    </div>
  );
}

const cqw = (units: number) => `${+(units * 100).toFixed(2)}cqw`;
