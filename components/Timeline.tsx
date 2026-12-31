import { highlights, results, timeline } from "@/data/site";

const FIRST_YEAR = 2022;

/** Months since January of the first year. */
function months(date: string): number {
  const [year, month] = date.split("-").map(Number);
  return (year - FIRST_YEAR) * 12 + (month - 1);
}

const FROM = months("2022-10");
const { study, intern, work } = timeline;
// "Now" is drawn as a year of room after the current job starts.
const TO = months(work.start) + 9;

const at = (month: number) => `${(((month - FROM) / (TO - FROM)) * 100).toFixed(2)}%`;
const span = (start: string, end?: string) => {
  const from = months(start);
  const to = end ? months(end) + 1 : TO;
  return { left: at(from), width: at(FROM + to - from) };
};
const years = [2023, 2024, 2025, 2026, 2027].filter((year) => months(`${year}-01`) < TO);

/**
 * Study, internship and job as three panes of glass on one time axis. Where two
 * overlapped in life, the colours mix.
 */
export function Timeline() {
  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-title" className="pt-28 md:pt-44">
      <div className="page-width">
        <h2 id="experience-title" className="section-title">
          Experience
        </h2>

        <div data-timeline className="timeline">
          <div className="timeline-label timeline-label-work" style={{ left: at(months(work.start)) }}>
            <p className="font-semibold">{work.title}</p>
            <p className="text-muted">{work.place}, now</p>
          </div>
          <div className="timeline-track">
            {years.map((year) => (
              <span key={year} className="timeline-year" style={{ left: at(months(`${year}-01`)) }}>
                {year}
              </span>
            ))}
            <div data-bar className="timeline-bar timeline-bar-study" style={span(study.start, study.end)}>
              <p>
                <span className="block font-semibold">{study.title}</span>
                {study.place}
              </p>
            </div>
            <div data-bar className="timeline-bar timeline-bar-intern" style={span(intern.start, intern.end)} />
            <div data-bar className="timeline-bar timeline-bar-work" style={span(work.start)} />
          </div>
          <div
            className="timeline-label timeline-label-below"
            style={{ right: `calc(100% - ${at(months(intern.end) + 1)})` }}
          >
            <p className="font-semibold">{intern.title}</p>
            <p className="text-muted">{intern.place}, while studying</p>
          </div>
        </div>

        <dl data-reveal-group className="mt-16 grid gap-8 sm:grid-cols-3 md:mt-24">
          {results.map((result) => (
            <div key={result.label} data-reveal className="flex flex-col">
              <dt className="order-2 mt-2.5 max-w-[20ch] text-lg leading-snug text-muted">{result.label}</dt>
              <dd className="result">{result.value}</dd>
            </div>
          ))}
        </dl>
        <ul data-reveal-group className="mt-12 flex flex-wrap gap-2.5">
          {highlights.map((item) => (
            <li key={item} data-reveal className="pill">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
