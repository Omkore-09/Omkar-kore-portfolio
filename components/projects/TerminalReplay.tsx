"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { prefersReducedMotion } from "@/lib/pageTransition";

/**
 * EDIT ME: a session taken from the CMD Agent README. `after` is the pause before the
 * line, in milliseconds.
 */
const REQUEST = "create a folder called projects";
const LINES: { text: string; tone?: "title" | "plan" | "safe" | "run" | "quiet"; after: number }[] = [
  { text: "🧠 STEP 1  Understanding Intent", tone: "title", after: 500 },
  { text: "   → Goal: Create a new folder on the Desktop", tone: "quiet", after: 260 },
  { text: "🔍 STEP 2  Identifying Operation", tone: "title", after: 420 },
  { text: "   → Type: CREATE", tone: "quiet", after: 260 },
  { text: "📋 STEP 3  Planning Commands", tone: "title", after: 420 },
  { text: "   • Use mkdir with the full Desktop path", tone: "quiet", after: 260 },
  { text: "🛡️ STEP 4  Safety Assessment", tone: "plan", after: 420 },
  { text: "   → Risk: ✅ LOW", tone: "safe", after: 420 },
  { text: "⚙️ STEP 5  Final Commands", tone: "title", after: 420 },
  { text: '   $ mkdir "%USERPROFILE%\\Desktop\\projects"', tone: "run", after: 300 },
  { text: "   ✅ Success", tone: "safe", after: 700 },
];
const TYPE_MS = 42;

export function TerminalReplay() {
  const frame = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  // Everything shows until the replay starts, so the session reads without JavaScript.
  const [typed, setTyped] = useState(REQUEST.length);
  const [count, setCount] = useState(LINES.length);

  useEffect(() => {
    if (!frame.current || prefersReducedMotion()) return;
    const timers: number[] = [];
    const play = () => {
      setTyped(0);
      setCount(0);
      let at = 350;
      for (let letter = 1; letter <= REQUEST.length; letter++) {
        timers.push(window.setTimeout(() => setTyped(letter), (at += TYPE_MS)));
      }
      LINES.forEach((line, index) => {
        timers.push(window.setTimeout(() => setCount(index + 1), (at += line.after)));
      });
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.4 },
    );
    observer.observe(frame.current);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [round]);

  return (
    <div ref={frame} className="terminal">
      <p className="sr-only">
        Example: asked to “{REQUEST}”, the agent shows five steps, rates the risk as low and runs mkdir.
      </p>
      <div aria-hidden="true" className="terminal-text">
        <p>
          <span className="terminal-prompt">&gt; </span>
          {REQUEST.slice(0, typed)}
          {count === 0 && <span className="terminal-caret" />}
        </p>
        {LINES.map((line, index) => (
          <p key={line.text} data-tone={line.tone} className={index < count ? "" : "invisible"}>
            {line.text}
          </p>
        ))}
      </div>
      <button type="button" className="terminal-replay" onClick={() => setRound((value) => value + 1)}>
        <RotateCcw aria-hidden="true" className="size-4" />
        Replay
      </button>
    </div>
  );
}
