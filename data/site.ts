/**
 * EDIT ME: everything on the home page apart from the projects.
 * Source: Omkar's December 2026 resumes. Keep it short; the page is built for glances.
 */

export const site = {
  name: "Omkar Kore",
  role: "Software developer at Codeest, Kolhapur.",
  positioning: "I build full-stack apps and AI agents.",
  email: "omkarkore92@gmail.com",
  github: "https://github.com/Omkore-09",
  linkedin: "https://www.linkedin.com/in/omkarkore09/",
} as const;

/**
 * Projects that take turns on the 3D laptop, and the one on the phone. Each needs a
 * picture in /public/screens: laptop-<slug>.webp (1280 x 800) or phone-<slug>.webp.
 */
export const heroScreens = [
  "night-release",
  "whiteboard-to-code",
  "alumniconnect",
  "airbnb-clone",
  "shabdhantar",
];
export const heroPhone = "filekosh";

/** Each icon is a file in /public/tech, without .svg */
export const stack = [
  {
    group: "Languages",
    tools: [
      { name: "C#", icon: "csharp" },
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Python", icon: "python" },
      { name: "Java", icon: "java" },
      { name: "Kotlin", icon: "kotlin" },
      { name: "C++", icon: "cplusplus" },
    ],
  },
  {
    group: "Web and mobile",
    tools: [
      { name: "Angular", icon: "angular" },
      { name: "React", icon: "react" },
      { name: "React Native", icon: "react" },
      { name: "Expo", icon: "expo" },
      { name: "Three.js", icon: "threejs" },
      { name: "Tailwind", icon: "tailwindcss" },
      { name: "Bootstrap", icon: "bootstrap" },
      { name: "HTML", icon: "html5" },
      { name: "CSS", icon: "css3" },
    ],
  },
  {
    group: "Backend",
    tools: [
      { name: ".NET", icon: "dotnet" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Express", icon: "express" },
      { name: "Spring Boot", icon: "spring" },
      { name: "EJS", icon: "ejs" },
      { name: "WebRTC", icon: "webrtc" },
    ],
  },
  {
    group: "Data",
    tools: [
      { name: "SQL Server", icon: "sqlserver" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Redis", icon: "redis" },
      { name: "Supabase", icon: "supabase" },
      { name: "Pandas", icon: "pandas" },
      { name: "NumPy", icon: "numpy" },
    ],
  },
  {
    group: "AI",
    tools: [
      { name: "LangGraph", icon: "langgraph" },
      { name: "LangChain", icon: "langchain" },
      { name: "Mistral AI", icon: "mistralai" },
      { name: "TensorFlow", icon: "tensorflow" },
      { name: "Keras", icon: "keras" },
      { name: "OpenCV", icon: "opencv" },
      { name: "MediaPipe", icon: "mediapipe" },
      { name: "Streamlit", icon: "streamlit" },
    ],
  },
  {
    group: "Cloud and tools",
    tools: [
      { name: "Azure", icon: "azure" },
      { name: "Azure DevOps", icon: "azuredevops" },
      { name: "Docker", icon: "docker" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Postman", icon: "postman" },
      { name: "Cloudinary", icon: "cloudinary" },
      { name: "Mapbox", icon: "mapbox" },
    ],
  },
] as const;

export type TechName = (typeof stack)[number]["tools"][number]["name"];

export function techIcon(name: TechName): string {
  const tool = stack.flatMap((group) => [...group.tools]).find((item) => item.name === name);
  return `/tech/${tool?.icon ?? "github"}.svg`;
}

export const company = {
  name: "Codeest",
  fullName: "Codeest Software Technologies",
  logo: { src: "/brand/codeest.png", width: 692, height: 112 },
  work: "I work on TestGrad, a platform that tests people’s skills online and watches for cheating.",
  award: "Emerging Talent Award",
  tech: ["Angular", "TypeScript", "C#", ".NET", "SQL Server", "Azure", "MediaPipe"] as TechName[],
};

/**
 * Newest first, drawn like a Git history. "work" and "study" are the two branches: work
 * starts from study in 2025, and study ends when the degree does.
 */
export const history: {
  when: string;
  title: string;
  detail: string;
  branch: "work" | "study";
  now?: boolean;
}[] = [
  { when: "Aug 2026 to now", title: "Software Developer", detail: "Codeest, Kolhapur", branch: "work", now: true },
  { when: "Jul 2026", title: "Finished B.Tech", detail: "Computer Science, CGPA 8.65 / 10", branch: "study" },
  { when: "Sep 2025 to Jul 2026", title: "Full Stack Developer Intern", detail: "Codeest, Kolhapur", branch: "work" },
  { when: "Nov 2022", title: "Started B.Tech", detail: "KIT’s College of Engineering, Kolhapur", branch: "study" },
];

/** Three results from work. Each `picture` is drawn in components/ResultPicture.tsx */
export const results: { value: string; label: string; picture: "alerts" | "signin" | "coverage" }[] = [
  { value: "~45%", label: "fewer false cheating alerts in online exams", picture: "alerts" },
  { value: "1 sign-in", label: "opens four separate apps", picture: "signin" },
  { value: "60–70%", label: "more covered by automatic checks, proven in 120+ test sessions", picture: "coverage" },
];
