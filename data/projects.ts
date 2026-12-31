/**
 * EDIT ME: the projects. Cards and /projects/[slug] pages are rendered from this file.
 *
 *   slug     becomes the URL
 *   hue      colours the card and its page
 *   demo     the animated picture; see components/demos
 *   icons    names of files in /public/tech, without .svg
 *   links    leave one out to hide it
 *
 * Lines marked CHECK are reasoning drawn from the architecture rather than stated in
 * the resume or repository. Confirm them before an interviewer asks.
 */

export type Hue = "sky" | "sun" | "violet" | "coral" | "mint";
export type Demo = "sketch" | "portal" | "terminal" | "fruit";
export type LayerKind = "interface" | "terminal" | "images" | "service" | "model" | "queue" | "store";

export interface Layer {
  name: string;
  kind: LayerKind;
  detail: string;
  /** The layer that makes the difference. Mark one. */
  key?: boolean;
}

export interface Project {
  slug: string;
  title: string;
  /** Eight words or so. */
  line: string;
  role: string;
  year?: number;
  hue: Hue;
  demo: Demo;
  icons: string[];
  problem: string;
  approach: string;
  /** Top of the system first. */
  layers: Layer[];
  tradeOffs: { choice: string; because: string }[];
  outcomes: { value: string; label: string }[];
  links: { live?: string; github?: string };
}

export const projects: Project[] = [
  {
    slug: "whiteboard-to-code",
    title: "Whiteboard to Code",
    line: "Sketch a database. Get working SQL.",
    role: "Design and build",
    year: 2026,
    hue: "sky",
    demo: "sketch",
    icons: ["python", "langgraph", "fastapi", "redis", "postgresql"],
    problem: "A misread word on a whiteboard quietly becomes a wrong table.",
    approach: "The agent reads the photo, waits for your corrections, then runs its own SQL to prove it works.",
    layers: [
      { name: "Review screen", kind: "interface", detail: "Fix what the model misread" },
      { name: "Job queue", kind: "queue", detail: "Slow model calls run in workers" },
      { name: "Agent", kind: "model", detail: "Writes, checks, tries again" },
      { name: "Test database", kind: "store", detail: "Runs the SQL, then rolls back", key: true },
    ],
    tradeOffs: [
      { choice: "Run the SQL, don’t just read it", because: "Postgres itself reports what’s wrong." },
      { choice: "Two short jobs, not one long one", because: "Any worker can finish what another started." },
    ],
    outcomes: [
      { value: "~1 min", label: "from sketch to schema" },
      { value: "4", label: "checks on every schema" },
      { value: "3", label: "tries to fix its own errors" },
    ],
    links: { github: "https://github.com/Omkore-09/Whiteboard-to-Code-agent" },
  },
  {
    slug: "alumniconnect",
    title: "AlumniConnect",
    line: "One portal for a college and its graduates.",
    role: "Full-stack development",
    // year: 2026, // Not on the resume. Add it when you've confirmed it.
    hue: "sun",
    demo: "portal",
    icons: ["react", "spring", "java", "mongodb"],
    problem: "Four kinds of people need the same network for different reasons.",
    approach: "Roles decide what each person sees, and posts are approved before they go live.",
    layers: [
      { name: "Web portal", kind: "interface", detail: "Directory, jobs, events, profiles" },
      { name: "Roles and approvals", kind: "service", detail: "Who can post, who can approve", key: true },
      { name: "Services", kind: "queue", detail: "Accounts, jobs, events, referrals" },
      { name: "Database", kind: "store", detail: "MongoDB" },
    ],
    tradeOffs: [
      // CHECK
      { choice: "Separate services, not one app", because: "Jobs and events can change independently." },
      { choice: "Approve first, publish second", because: "Slower to post, safer to read." },
    ],
    outcomes: [
      { value: "Live", label: "on the web today" },
      { value: "4", label: "roles, each with its own access" },
      { value: "5", label: "areas in one portal" },
    ],
    links: { live: "https://alumniconnect-lovat.vercel.app/" },
  },
  {
    slug: "cmd-agent",
    title: "CMD Agent",
    line: "Say it in English. It runs the command.",
    role: "Design and build",
    year: 2026,
    hue: "violet",
    demo: "terminal",
    icons: ["python"],
    problem: "One wrong Windows command can delete a folder.",
    approach: "The agent explains its plan and rates the risk before it touches anything.",
    layers: [
      { name: "Terminal", kind: "terminal", detail: "Remembers what you asked before" },
      { name: "Planner", kind: "model", detail: "Five steps, ending in the command" },
      { name: "Safety gate", kind: "service", detail: "Asks before anything risky", key: true },
      { name: "Runner", kind: "queue", detail: "One command at a time" },
    ],
    tradeOffs: [
      { choice: "Pattern checks on top of the model", because: "A confident model can still be wrong." },
      { choice: "Show every step", because: "You catch a misunderstanding before it runs." },
    ],
    outcomes: [
      { value: "5", label: "steps shown before it runs" },
      { value: "2", label: "safety checks" },
      { value: "30 s", label: "limit on every command" },
    ],
    links: { github: "https://github.com/Omkore-09/cmd-agent" },
  },
  {
    slug: "pomegranate-disease-detection",
    title: "Pomegranate Disease Detection",
    line: "Spots five crop diseases from a photo.",
    role: "Model training and evaluation",
    // year: 2025, // Not on the resume. Add it when you've confirmed it.
    hue: "coral",
    demo: "fruit",
    icons: ["python", "tensorflow", "keras", "opencv"],
    problem: "Several pomegranate diseases look alike to an untrained eye.",
    approach: "Three models trained on the same photos, then compared to see which one earns its place.",
    layers: [
      { name: "Photos", kind: "images", detail: "Over 6,000, five diseases" },
      { name: "Preparation", kind: "queue", detail: "Clean up, then add variety" },
      { name: "MobileNet", kind: "model", detail: "The strongest of the three", key: true },
      { name: "Evaluation", kind: "store", detail: "SVM, CNN, MobileNet compared" },
    ],
    tradeOffs: [
      // CHECK
      { choice: "MobileNet, not a bigger network", because: "Accurate, and small enough for a phone." },
      { choice: "Altered copies, not new photos", because: "Quicker, though real variety would be better." },
    ],
    outcomes: [
      { value: "91.6%", label: "accuracy" },
      { value: "6,000+", label: "images" },
      { value: "3", label: "models compared" },
    ],
    links: {},
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** The next case study, wrapping round to the first. */
export function getNextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}
