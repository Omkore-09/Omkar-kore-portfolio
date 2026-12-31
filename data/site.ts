/**
 * EDIT ME: everything on the home page apart from the projects.
 * Source: Omkar's December 2026 resumes. Keep it short; the page is built for glances.
 */

export const site = {
  name: "Omkar Kore",
  positioning: "I build full-stack apps and AI agents.",
  email: "omkarkore92@gmail.com",
  github: "https://github.com/Omkore-09",
  linkedin: "https://www.linkedin.com/in/omkarkore09/",
} as const;

export const techGroups = ["Languages", "Frontend", "Backend", "Data", "AI", "Tools"] as const;
export type TechGroup = (typeof techGroups)[number];

export interface Tech {
  name: string;
  /** File name in /public/tech, without .svg */
  icon: string;
  group: TechGroup;
  /**
   * Where the tile floats in the hero before it drops into the grid: x and y as
   * fractions of the hero, plus a tilt in degrees. Leave out to start in the grid.
   */
  float?: { x: number; y: number; tilt: number };
}

export const tech: Tech[] = [
  { name: "C#", icon: "csharp", group: "Languages", float: { x: 0.085, y: 0.21, tilt: -14 } },
  { name: "TypeScript", icon: "typescript", group: "Languages", float: { x: 0.925, y: 0.24, tilt: 12 } },
  { name: "JavaScript", icon: "javascript", group: "Languages" },
  { name: "Python", icon: "python", group: "Languages", float: { x: 0.4, y: 0.17, tilt: 9 } },
  { name: "Java", icon: "java", group: "Languages" },
  { name: "C++", icon: "cplusplus", group: "Languages" },
  { name: "Angular", icon: "angular", group: "Frontend", float: { x: 0.73, y: 0.15, tilt: -8 } },
  { name: "React", icon: "react", group: "Frontend", float: { x: 0.95, y: 0.7, tilt: -11 } },
  { name: "HTML", icon: "html5", group: "Frontend" },
  { name: "CSS", icon: "css3", group: "Frontend" },
  { name: "Tailwind", icon: "tailwindcss", group: "Frontend" },
  { name: "Bootstrap", icon: "bootstrap", group: "Frontend" },
  { name: ".NET", icon: "dotnet", group: "Backend", float: { x: 0.045, y: 0.66, tilt: 10 } },
  { name: "FastAPI", icon: "fastapi", group: "Backend" },
  { name: "Node.js", icon: "nodejs", group: "Backend" },
  { name: "Express", icon: "express", group: "Backend" },
  { name: "Spring", icon: "spring", group: "Backend" },
  { name: "SQL Server", icon: "sqlserver", group: "Data" },
  { name: "PostgreSQL", icon: "postgresql", group: "Data", float: { x: 0.29, y: 0.76, tilt: -7 } },
  { name: "MongoDB", icon: "mongodb", group: "Data" },
  { name: "Redis", icon: "redis", group: "Data" },
  { name: "LangGraph", icon: "langgraph", group: "AI", float: { x: 0.52, y: 0.8, tilt: 13 } },
  { name: "LangChain", icon: "langchain", group: "AI" },
  { name: "TensorFlow", icon: "tensorflow", group: "AI" },
  { name: "Keras", icon: "keras", group: "AI" },
  { name: "OpenCV", icon: "opencv", group: "AI" },
  { name: "MediaPipe", icon: "mediapipe", group: "AI" },
  { name: "Azure", icon: "azure", group: "Tools", float: { x: 0.74, y: 0.77, tilt: 6 } },
  { name: "Docker", icon: "docker", group: "Tools" },
  { name: "Git", icon: "git", group: "Tools" },
  { name: "GitHub", icon: "github", group: "Tools" },
  { name: "Azure DevOps", icon: "azuredevops", group: "Tools" },
  { name: "Postman", icon: "postman", group: "Tools" },
];

/** Bars on the timeline. Months are "YYYY-MM"; leave `end` out for "now". */
export const timeline = {
  study: { title: "B.Tech, Computer Science", place: "KIT, Kolhapur", start: "2022-11", end: "2026-07" },
  intern: { title: "Full-stack intern", place: "Codeest", start: "2025-09", end: "2026-07" },
  work: { title: "Software developer", place: "Codeest", start: "2026-08" },
};

/** Three results from work, each a number and a handful of words. */
export const results = [
  { value: "~45%", label: "fewer false alerts in exam proctoring" },
  { value: "60–70%", label: "more automated proctoring coverage" },
  { value: "4 apps", label: "behind one sign-in" },
];

export const highlights = ["Emerging Talent Award, Codeest", "CGPA 8.65 / 10"];
