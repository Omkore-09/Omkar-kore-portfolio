"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type BlurAxis,
  navigateAndWait,
  prefersReducedMotion,
  runBlurPageTransition,
} from "@/lib/pageTransition";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  /** Internal path, with or without a hash: "/", "/projects/filekosh", "/#projects". */
  href: string;
  /** "y" (default) between levels, "x" between siblings. */
  axis?: BlurAxis;
};

/**
 * next/link with the directional blur transition.
 *
 * `onNavigate` only fires for plain same-tab clicks, so Ctrl/Cmd-click, middle-click
 * and "open in new tab" keep working. A second click during a transition is ignored
 * by the lock in runBlurPageTransition().
 */
export function TransitionLink({ href, axis = "y", ...props }: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();

        const [path, hash] = href.split("#");
        if ((path || pathname) === pathname) {
          scrollWithinPage(hash);
          return;
        }

        void runBlurPageTransition({
          axis,
          swap: () => navigateAndWait(() => router.push(href)),
        });
      }}
    />
  );
}

/** Same page: glide to the section, record it in the URL and move keyboard focus. */
function scrollWithinPage(hash?: string) {
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
  const section = hash ? document.getElementById(hash) : null;

  if (!section) {
    window.scrollTo({ top: 0, behavior });
    window.history.pushState(null, "", window.location.pathname);
    return;
  }

  section.scrollIntoView({ behavior });
  section.focus({ preventScroll: true });
  window.history.pushState(null, "", `#${hash}`);
}
