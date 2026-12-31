import { ArrowUpRight } from "lucide-react";
import type { Snippet } from "@/data/projects";
import type { CodeLine } from "@/lib/snippets";

interface CodeViewProps {
  snippet: Snippet;
  lines: CodeLine[];
  /** The same lines on GitHub. */
  href?: string;
}

export function CodeView({ snippet, lines, href }: CodeViewProps) {
  return (
    <figure className="code-view">
      <figcaption className="code-note">
        <span>{snippet.note}</span>
        {href && (
          <a href={href} target="_blank" rel="noreferrer" className="code-path">
            {snippet.path}
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
            <span className="sr-only">on GitHub (opens in a new tab)</span>
          </a>
        )}
      </figcaption>
      {/* Focusable so long lines can be scrolled from the keyboard. */}
      <pre className="code-lines" tabIndex={0} aria-label={`Code from ${snippet.path}`}>
        <code style={{ counterReset: `line ${snippet.firstLine - 1}` }}>
          {lines.map((line, index) => (
            <span key={index} className="code-line">
              {line.map((token, position) => (
                <span key={position} style={{ color: token.color }}>
                  {token.text}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
