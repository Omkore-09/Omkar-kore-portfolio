import { BLUR_FILTER_ID } from "@/lib/filterIds";

/**
 * The SVG filter behind the page transitions. It sits in the root layout, takes no
 * space, and does nothing until runBlurPageTransition() raises stdDeviation.
 *
 * Hidden by size rather than display: none, which would disable the filter.
 */
export function MotionBlurFilter({ id = BLUR_FILTER_ID }: { id?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        {/* sRGB keeps the dark palette from shifting while the filter is attached. */}
        <filter
          id={id}
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="0 0" />
        </filter>
      </defs>
    </svg>
  );
}
