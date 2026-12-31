"use client";

import { Folder, ShieldCheck } from "lucide-react";
import { gsap } from "gsap";
import { useStage } from "@/components/demos/useStage";

const ASK = "create a folder called projects";
const RUN = 'mkdir "%USERPROFILE%\\Desktop\\projects"';

/** A sentence is typed, rated for risk, and becomes a command. */
export function TerminalDemo() {
  const ref = useStage<HTMLDivElement>((find) => {
    const [ask] = find("[data-ask]");
    const [run] = find("[data-run]");
    const type = (element: HTMLElement, text: string) => {
      const typed = { count: 0 };
      return gsap.fromTo(
        typed,
        { count: 0 },
        {
          count: text.length,
          duration: text.length * 0.045,
          ease: "none",
          onUpdate: () => {
            element.textContent = text.slice(0, Math.round(typed.count));
          },
        },
      );
    };
    return gsap
      .timeline({ repeat: -1, repeatDelay: 2.8 })
      .set([ask, run], { textContent: "" })
      .add(type(ask, ASK), 0.4)
      .from(find("[data-risk]"), { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(2)" }, "+=0.25")
      .add(type(run, RUN), "+=0.3")
      .from(find("[data-folder]"), { scale: 0, rotate: -30, y: 60, duration: 0.8, ease: "back.out(1.9)" }, "+=0.2");
  });

  return (
    <div ref={ref} className="demo" role="img" aria-label={`Typing “${ASK}” runs ${RUN}`}>
      <div className="glass demo-terminal">
        <span className="demo-dots" />
        <p>
          <span className="demo-prompt">You</span>
          <span data-ask>{ASK}</span>
        </p>
        <p data-risk className="demo-risk">
          <ShieldCheck aria-hidden="true" className="size-[1.2em]" />
          Low risk
        </p>
        <p>
          <span className="demo-prompt">Run</span>
          <span data-run>{RUN}</span>
        </p>
      </div>
      <span data-folder className="demo-folder">
        <Folder aria-hidden="true" strokeWidth={1.4} />
      </span>
    </div>
  );
}
