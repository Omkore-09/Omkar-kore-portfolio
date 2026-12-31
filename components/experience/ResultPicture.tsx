import type { CSSProperties } from "react";
import { KeyRound } from "lucide-react";

const ALERTS = 40;
/** 45% of the alerts that turned out to be false. Spread out rather than in a block. */
const REMOVED = new Set([1, 4, 6, 9, 11, 14, 15, 18, 20, 23, 25, 27, 30, 32, 34, 36, 37, 39]);

/** Small drawings that act the result out once they scroll into view. */
export function ResultPicture({ picture }: { picture: "alerts" | "signin" | "coverage" }) {
  if (picture === "alerts") {
    return (
      <span className="picture alerts" aria-hidden="true">
        {Array.from({ length: ALERTS }, (_, index) => (
          <i
            key={index}
            data-gone={REMOVED.has(index) ? "" : undefined}
            style={{ "--order": index } as CSSProperties}
          />
        ))}
      </span>
    );
  }

  if (picture === "signin") {
    return (
      <span className="picture signin" aria-hidden="true">
        <svg viewBox="0 0 200 72" preserveAspectRatio="none">
          {[9, 27, 45, 63].map((y, index) => (
            <path
              key={y}
              d={`M22 36C90 36 90 ${y} 172 ${y}`}
              pathLength={1}
              style={{ "--order": index } as CSSProperties}
            />
          ))}
        </svg>
        <b>
          <KeyRound className="size-4" />
        </b>
        {[0, 1, 2, 3].map((index) => (
          <i key={index} style={{ "--order": index } as CSSProperties} />
        ))}
      </span>
    );
  }

  return (
    <span className="picture coverage" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}
