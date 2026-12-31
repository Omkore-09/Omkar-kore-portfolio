"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/data/site";

type Status = "idle" | "copied" | "failed";

interface CopyEmailButtonProps {
  /** Text before copying. Defaults to "Copy email". */
  label?: string;
  className?: string;
}

/** Copies the address and says so in place, without changing the button's size. */
export function CopyEmailButton({ label = "Copy email", className = "" }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let next: Status = "copied";
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      // Blocked or not served over https. Show the address so it can be copied by hand.
      next = "failed";
    }
    setStatus(next);
    window.clearTimeout(timer.current);
    if (next === "copied") timer.current = window.setTimeout(() => setStatus("idle"), 2000);
  }

  if (status === "failed") {
    return (
      <a href={`mailto:${site.email}`} className={`button ${className || "glass"}`}>
        {site.email}
      </a>
    );
  }

  const copied = status === "copied";

  return (
    <button type="button" onClick={copy} className={`button ${className || "glass"}`}>
      {copied ? (
        <Check aria-hidden="true" className="size-4 text-mint" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
      {/* Both labels share one grid cell, so the wider one sets the width. */}
      <span className="grid text-left" aria-hidden="true">
        <span className={`col-start-1 row-start-1 ${copied ? "invisible" : ""}`}>{label}</span>
        <span className={`col-start-1 row-start-1 ${copied ? "" : "invisible"}`}>Copied</span>
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email copied" : label}
      </span>
    </button>
  );
}
