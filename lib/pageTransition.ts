import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BLUR_FILTER_ID, SHELL_ID } from "@/lib/filterIds";

export type BlurAxis = "x" | "y";

export interface BlurTransitionOptions {
  /**
   * Performs the swap (route push, tab change, card change). Return a promise that
   * resolves once the new content is on screen and the enter half waits for it.
   */
  swap: () => void | Promise<void>;
  /** "y" for moving between pages, "x" for stepping sideways through siblings. */
  axis?: BlurAxis;
  /** Element to animate. Defaults to #page-shell. */
  target?: HTMLElement | null;
}

const TRAVEL = 24; // px
const PEAK_BLUR = 12; // stdDeviation along the direction of travel
const EXIT_SECONDS = 0.22;
const ENTER_SECONDS = 0.28;
const ROUTE_TIMEOUT_MS = 4000;

let running = false;

export function isPageTransitioning(): boolean {
  return running;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Exit, swap, enter, with a blur that only smears along the direction of travel.
 * Resolves to false when a transition is already running and the call was ignored.
 */
export async function runBlurPageTransition({
  swap,
  axis = "y",
  target,
}: BlurTransitionOptions): Promise<boolean> {
  if (running) return false;
  running = true;

  const shell = target ?? document.getElementById(SHELL_ID);
  const blurNode = document.querySelector(`#${BLUR_FILTER_ID} feGaussianBlur`);

  try {
    if (!shell || !blurNode || prefersReducedMotion()) {
      await swap();
      return true;
    }

    const blur = { amount: 0 };
    const paintBlur = () => {
      const amount = blur.amount.toFixed(2);
      blurNode.setAttribute(
        "stdDeviation",
        axis === "x" ? `${amount} 0` : `0 ${amount}`,
      );
    };

    shell.style.willChange = "transform, opacity, filter";
    shell.style.filter = `url(#${BLUR_FILTER_ID})`;

    // Exit. The blur reaches its peak halfway through and holds there.
    await play(
      gsap
        .timeline()
        .to(shell, { [axis]: -TRAVEL, opacity: 0, duration: EXIT_SECONDS, ease: "power2.in" }, 0)
        .to(blur, { amount: PEAK_BLUR, duration: EXIT_SECONDS / 2, ease: "power2.out", onUpdate: paintBlur }, 0),
    );

    // Invisible now, so put the shell back in place: Next.js scrolls to the top or to
    // a #hash during the swap, and would otherwise land 24px off.
    gsap.set(shell, { [axis]: 0 });
    await swap();

    // Enter from the opposite side.
    gsap.set(shell, { [axis]: TRAVEL, opacity: 0 });
    await play(
      gsap
        .timeline()
        .to(shell, { [axis]: 0, opacity: 1, duration: ENTER_SECONDS, ease: "power2.out" }, 0)
        .to(blur, { amount: 0, duration: ENTER_SECONDS, ease: "power2.out", onUpdate: paintBlur }, 0),
    );

    return true;
  } finally {
    // Runs on success, on error and on interruption. Leaving a filter, transform or
    // will-change behind would soften text and hold a full-page GPU layer.
    if (shell) {
      gsap.killTweensOf(shell);
      gsap.set(shell, { clearProps: "transform,opacity" });
      shell.style.filter = "";
      shell.style.willChange = "";
    }
    blurNode?.setAttribute("stdDeviation", "0 0");
    running = false;
    // Trigger positions were measured while the shell was offset.
    ScrollTrigger.refresh();
  }
}

/** Resolves when the timeline finishes, or is killed part-way. */
function play(timeline: gsap.core.Timeline): Promise<void> {
  return new Promise((resolve) => {
    timeline.eventCallback("onComplete", resolve).eventCallback("onInterrupt", resolve);
  });
}

/* -------------------------------------------------------------------------- */
/* Route handshake                                                            */
/* router.push() returns before the new page exists. <RouteSignal /> reports   */
/* when it has rendered, so the enter half never plays over the old page.      */
/* -------------------------------------------------------------------------- */

let routeCommitted: (() => void) | null = null;

/** Called by <RouteSignal /> each time a new pathname is on screen. */
export function signalRouteCommitted(): void {
  routeCommitted?.();
}

/** Runs `navigate` and resolves once the new route has rendered. */
export function navigateAndWait(navigate: () => void): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timer);
      routeCommitted = null;
      resolve();
    };
    // Safety net: never strand the visitor on an invisible page.
    const timer = window.setTimeout(finish, ROUTE_TIMEOUT_MS);
    routeCommitted = finish;
    navigate();
  });
}
