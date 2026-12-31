import type { CSSProperties } from "react";
import { Award } from "lucide-react";
import Image from "next/image";
import { ResultPicture } from "@/components/experience/ResultPicture";
import { TechRow } from "@/components/projects/TechRow";
import { company, history, results } from "@/data/site";

/** The company's two slashes light the panel; the dates run beside it like a Git history. */
export function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="page-width section">
      <h2 className="section-title" data-widen>
        Experience
      </h2>

      <div className="experience">
        <div className="company" data-slashes>
          <span className="slash slash-one" aria-hidden="true" />
          <span className="slash slash-two" aria-hidden="true" />
          <div className="glass company-panel">
            <div className="company-head">
              <Image
                src={company.logo.src}
                alt={company.fullName}
                width={company.logo.width}
                height={company.logo.height}
                sizes="340px"
                className="company-logo"
              />
              <p className="company-award">
                <Award aria-hidden="true" className="size-5" />
                {company.award}
              </p>
            </div>
            <p className="company-work">{company.work}</p>
            <dl className="results">
              {results.map((result) => (
                <div key={result.label} className="result" data-watch>
                  <dt>{result.label}</dt>
                  <dd>{result.value}</dd>
                  <ResultPicture picture={result.picture} />
                </div>
              ))}
            </dl>
            <TechRow tech={company.tech} />
          </div>
        </div>

        <ol className="history" data-watch>
          {history.map((entry, index) => (
            <li
              key={entry.title}
              className="commit"
              data-branch={entry.branch}
              data-now={entry.now ? "" : undefined}
              style={{ "--order": history.length - 1 - index } as CSSProperties}
            >
              <span className="commit-when">{entry.when}</span>
              <h3 className="commit-title">{entry.title}</h3>
              <span className="commit-detail">{entry.detail}</span>
              <HistoryLines index={index} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Lanes: work on the left, study on the right. Each row draws its own stretch of both. */
const LANE = { work: 14, study: 42 } as const;

function HistoryLines({ index }: { index: number }) {
  const entry = history[index];
  const oldestWork = history.findLastIndex((item) => item.branch === "work");
  const newestStudy = history.findIndex((item) => item.branch === "study");
  const isLast = index === history.length - 1;
  const lines: { d: string; branch: "work" | "study" }[] = [];

  if (index < oldestWork) lines.push({ branch: "work", d: `M${LANE.work} ${index === 0 ? 20 : 0}V100` });
  if (index === oldestWork) {
    // Work begins as a branch off study.
    if (index > 0) lines.push({ branch: "work", d: `M${LANE.work} 0V20` });
    lines.push({ branch: "work", d: `M${LANE.work} 20C${LANE.work} 62 ${LANE.study} 48 ${LANE.study} 100` });
  }
  if (index >= newestStudy) {
    const start = index === newestStudy ? 20 : 0;
    lines.push({ branch: "study", d: `M${LANE.study} ${start}V${isLast ? 20 : 100}` });
  }

  return (
    <>
      <svg className="commit-lines" viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true">
        {lines.map((line) => (
          <path key={line.d} d={line.d} data-branch={line.branch} />
        ))}
      </svg>
      <span className="commit-dot" aria-hidden="true" style={{ left: LANE[entry.branch] }} />
    </>
  );
}
