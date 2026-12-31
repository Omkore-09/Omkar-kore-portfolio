"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { signalRouteCommitted } from "@/lib/pageTransition";

/** Tells the page transition that a new route has rendered. Lives in the layout. */
export function RouteSignal() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    signalRouteCommitted();
  }, [pathname]);

  return null;
}
