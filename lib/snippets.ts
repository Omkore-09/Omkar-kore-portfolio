import { readFile } from "node:fs/promises";
import path from "node:path";
import { codeToTokens, type ThemedToken } from "shiki";
import type { Project } from "@/data/projects";

export type CodeLine = { text: string; color?: string }[];

/** Reads an excerpt from /data/snippets and colours it. Runs at build time only. */
export async function loadSnippet(project: Project): Promise<CodeLine[] | undefined> {
  if (!project.code) return undefined;
  const file = path.join(process.cwd(), "data", "snippets", `${project.code.file}.txt`);
  const source = (await readFile(file, "utf8")).trimEnd();
  const { tokens } = await codeToTokens(source, { lang: project.code.lang, theme: "github-light" });
  return tokens.map((line) => line.map(({ content, color }: ThemedToken) => ({ text: content, color })));
}
