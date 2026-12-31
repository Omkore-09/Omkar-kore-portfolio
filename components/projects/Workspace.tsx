"use client";

import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { runBlurPageTransition } from "@/lib/pageTransition";

export interface WorkspaceItem {
  slug: string;
  title: string;
  kind: string;
  color: string;
  /** The two colours thrown on the wall behind the window. */
  light: [string, string];
  intro: ReactNode;
  outro: ReactNode;
  views: { id: string; label: string; content: ReactNode }[];
}

/**
 * One window, ten projects. The list picks the project, the tabs pick what the window
 * shows, and every panel is in the HTML so it can be found and read without JavaScript.
 */
export function Workspace({ items }: { items: WorkspaceItem[] }) {
  /** What was asked for: lights its lamp at once. */
  const [wanted, setWanted] = useState(0);
  /** What the window shows: follows as soon as the blur allows. */
  const [shown, setShown] = useState(0);
  const [view, setView] = useState("screen");
  const [shownView, setShownView] = useState("screen");
  const [moving, setMoving] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  /** Hidden pictures wait until someone points at their project. */
  const warm = (index: number, id: string) => {
    const picture = body.current?.querySelector<HTMLImageElement>(
      `[data-panel="${items[index].slug}-${id}"] img[loading="lazy"]:not([src$=".svg"])`,
    );
    if (picture) picture.loading = "eager";
    return picture;
  };

  // Runs again after each swap, so quick clicks always end on the last one picked.
  useEffect(() => {
    if (moving) return;
    const project = wanted !== shown;
    if (!project && view === shownView) return;

    const show = () =>
      flushSync(() => {
        setShown(wanted);
        setShownView(view);
      });
    const swap = async () => {
      const picture = warm(wanted, view);
      // Arrive with the picture, but never keep anyone waiting for it.
      if (picture) await Promise.race([picture.decode().catch(() => {}), pause(600)]);
      show();
    };

    void (async () => {
      setMoving(true);
      const target = project ? stage.current : body.current;
      const ran = await runBlurPageTransition({ axis: project ? "y" : "x", target, swap });
      // A page change was already running, so just show it.
      if (!ran) show();
      setMoving(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `warm` only reads refs and props
  }, [wanted, shown, view, shownView, moving]);

  // Keep the picked name in view when the list scrolls sideways on phones.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const row = list.current;
    const tab = row?.children[wanted];
    if (row && tab instanceof HTMLElement && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [wanted]);

  /** Arrow keys, Home and End, as a tab list should. */
  function step(event: KeyboardEvent, length: number, current: number, pick: (index: number) => void) {
    const moves: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowRight: current + 1,
      ArrowUp: current - 1,
      ArrowLeft: current - 1,
      Home: 0,
      End: length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + length) % length;
    pick(index);
    const tabs = event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[index]?.focus({ preventScroll: true });
  }

  const current = items[shown];
  const open = current.views.find((item) => item.id === shownView) ?? current.views[0];
  const openIndex = current.views.indexOf(open);

  return (
    <div className="workspace" style={{ "--hue": items[wanted].color } as CSSProperties}>
      <div
        ref={list}
        role="tablist"
        aria-label="Projects"
        aria-orientation="vertical"
        className="project-list"
        onKeyDown={(event) => step(event, items.length, wanted, setWanted)}
      >
        {items.map((item, index) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            id={`project-${item.slug}`}
            aria-selected={index === wanted}
            aria-controls="project-window"
            tabIndex={index === wanted ? 0 : -1}
            className="project-tab"
            style={{ "--hue": item.color } as CSSProperties}
            onPointerEnter={() => warm(index, view)}
            onFocus={() => warm(index, view)}
            onClick={() => setWanted(index)}
          >
            <span className="lamp" aria-hidden="true" />
            <span className="project-name">{item.title}</span>
            <span className="project-kind">{item.kind}</span>
          </button>
        ))}
      </div>

      <div className="stage">
        {/* The light stays put and changes colour while the window swaps. */}
        <div className="glow" aria-hidden="true">
          {items.map((item, index) => (
            <span
              key={item.slug}
              className="glow-layer"
              data-on={index === wanted ? "" : undefined}
              style={{ "--one": item.light[0], "--two": item.light[1] } as CSSProperties}
            />
          ))}
        </div>

        <div ref={stage} id="project-window" role="tabpanel" aria-labelledby={`project-${current.slug}`}>
          {items.map((item, index) => (
            <div key={item.slug} hidden={index !== shown}>
              {item.intro}
            </div>
          ))}

          <div className="glass window">
            <div
              role="tablist"
              aria-label="Show"
              className="view-tabs"
              onKeyDown={(event) =>
                step(event, current.views.length, openIndex, (index) => setView(current.views[index].id))
              }
            >
              {current.views.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`view-${item.id}`}
                  aria-selected={item === open}
                  aria-controls="project-view"
                  tabIndex={item === open ? 0 : -1}
                  className="view-tab"
                  onClick={() => setView(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div ref={body} id="project-view" role="tabpanel" aria-labelledby={`view-${open.id}`} className="window-body">
              {items.map((item, index) =>
                item.views.map((itemView) => (
                  <div
                    key={`${item.slug}-${itemView.id}`}
                    data-panel={`${item.slug}-${itemView.id}`}
                    className="window-view"
                    hidden={index !== shown || itemView.id !== open.id}
                  >
                    {itemView.content}
                  </div>
                )),
              )}
            </div>
          </div>

          {items.map((item, index) => (
            <div key={item.slug} hidden={index !== shown}>
              {item.outro}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function pause(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
}
