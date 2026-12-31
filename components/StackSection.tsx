"use client";

import { useState } from "react";
import { TransitionLink } from "@/components/TransitionLink";
import { projects } from "@/data/projects";
import { company, stack, techIcon, type TechName } from "@/data/site";

/** Every tool, by kind. Pointing at one shows where it was used. */
export function StackSection() {
  const [picked, setPicked] = useState<TechName>("Python");
  const used = projects.filter((project) => project.tech.includes(picked));
  const atWork = company.tech.includes(picked);

  return (
    <section id="stack" tabIndex={-1} className="page-width section">
      <h2 className="section-title" data-widen>
        Stack
      </h2>
      <div className="stack">
        <div className="stack-groups">
          {stack.map(({ group, tools }) => (
            <div key={group} className="stack-group">
              <h3>{group}</h3>
              <ul>
                {tools.map((tool) => (
                  <li key={tool.name}>
                    <button
                      type="button"
                      className="tool"
                      aria-pressed={tool.name === picked}
                      onClick={() => setPicked(tool.name)}
                      onPointerEnter={(event) => event.pointerType === "mouse" && setPicked(tool.name)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
                      <img src={techIcon(tool.name)} alt="" width={30} height={30} loading="lazy" />
                      {tool.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="glass used" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs */}
          <img src={techIcon(picked)} alt="" width={72} height={72} />
          <p className="used-name">{picked}</p>
          {used.length > 0 || atWork ? (
            <>
              <p className="used-label text-muted">Used in</p>
              <ul className="used-list">
                {atWork && (
                  <li>
                    <TransitionLink href="/#experience">
                      <span className="lamp" style={{ "--hue": "#d4720f" } as React.CSSProperties} />
                      {company.name}, at work
                    </TransitionLink>
                  </li>
                )}
                {used.map((project) => (
                  <li key={project.slug}>
                    <TransitionLink href={`/projects/${project.slug}`}>
                      <span className="lamp" style={{ "--hue": project.color } as React.CSSProperties} />
                      {project.title}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted">Also in my toolkit.</p>
          )}
        </div>
      </div>
    </section>
  );
}
