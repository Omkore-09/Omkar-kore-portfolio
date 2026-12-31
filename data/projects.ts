/**
 * EDIT ME: the projects, in the order they appear on the site.
 *
 *   slug      becomes the page address, /projects/<slug>
 *   color     its lamp in the list, and the highlights in its diagram
 *   light     two colours from its screen, thrown on the wall behind the window
 *   tech      names of tools from `tech` in data/site.ts
 *   screens   pictures in /public/screens. Leave empty and "How it works" opens first
 *   flow      the diagram: put each box at [column, row], then join boxes with arrows.
 *             An arrow runs straight, or turns one corner
 *   code      a real excerpt, saved in /data/snippets
 *   links     leave one out to hide it
 *
 * Lines marked CHECK are reasoning drawn from the code rather than stated in a resume or
 * README. Confirm them before an interviewer asks.
 */

import type { TechName } from "@/data/site";

export type Glyph =
  | "bell" | "book" | "chat" | "check" | "cloud" | "code" | "copy" | "database" | "file"
  | "filter" | "folder" | "gate" | "heart" | "key" | "link" | "list" | "microphone" | "model"
  | "package" | "phone" | "photo" | "play" | "queue" | "scissors" | "search" | "shield"
  | "store" | "terminal" | "user" | "users" | "wand";

export interface FlowNode {
  id: string;
  /** [column, row], counting from 1. */
  at: [number, number];
  label: string;
  note?: string;
  /** A file in /public/tech without .svg, or a drawn symbol. */
  icon?: string;
  glyph?: Glyph;
  /** The box that makes the difference. Mark one. */
  key?: boolean;
}

export interface FlowEdge {
  from: string;
  to: string;
  /** Traffic goes both ways. */
  both?: boolean;
}

export interface Flow {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface Screen {
  src: string;
  width: number;
  height: number;
  alt: string;
  shape: "window" | "phone";
}

export interface Snippet {
  /** File name in /data/snippets, without .txt */
  file: string;
  /** Path inside the repository. */
  path: string;
  lang: "python" | "javascript" | "jsx" | "tsx";
  firstLine: number;
  note: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: "live" | "code";
}

export interface Project {
  slug: string;
  title: string;
  /** What it is, in two or three words. */
  kind: string;
  year?: number;
  line: string;
  color: string;
  light: [string, string];
  tech: TechName[];
  screens: Screen[];
  /** Replays a recorded session instead of a picture. See components/TerminalReplay. */
  terminal?: boolean;
  flow: Flow;
  code?: Snippet;
  problem: string;
  approach: string;
  tradeOffs: { choice: string; because: string }[];
  outcomes: { value: string; label: string }[];
  links: ProjectLink[];
}

export const projects: Project[] = [
  {
    slug: "filekosh",
    title: "FileKosh",
    kind: "Android app",
    year: 2026,
    line: "30 photo, PDF and document tools that never upload your files.",
    color: "#ff9f0a",
    light: ["#ffb02e", "#25c9b8"],
    tech: ["React Native", "Expo", "TypeScript", "Kotlin"],
    screens: [
      {
        src: "/screens/filekosh.webp",
        width: 743,
        height: 1513,
        alt: "FileKosh home screen with quick actions for compressing images, resizing, PDF tools and folders",
        shape: "phone",
      },
    ],
    flow: {
      nodes: [
        { id: "file", at: [1, 1], label: "Photo or PDF", note: "Already on the phone", glyph: "file" },
        { id: "ui", at: [2, 1], label: "Tool screens", note: "React Native, Expo Router", icon: "react" },
        { id: "native", at: [3, 1], label: "Native modules", note: "Image and PDF work", icon: "kotlin", key: true },
        { id: "copy", at: [4, 1], label: "New copy", note: "The original is untouched", glyph: "copy" },
        { id: "model", at: [3, 2], label: "Background removal", note: "The model runs on the phone", glyph: "model" },
      ],
      edges: [
        { from: "file", to: "ui" },
        { from: "ui", to: "native" },
        { from: "native", to: "copy" },
        { from: "native", to: "model", both: true },
      ],
    },
    problem:
      "Online forms ask for a photo or PDF at an exact size, and many tools that can do it want you to upload private documents first.",
    approach:
      "Every tool runs on the phone. React Native draws the screens, Kotlin modules do the image and PDF work, and there is no server to send anything to.",
    tradeOffs: [
      // CHECK
      { choice: "On the phone, not on a server", because: "Files stay private and it works offline. Speed depends on the phone." },
      { choice: "Always save a new copy", because: "It uses more storage, but a mistake never costs someone their original." },
    ],
    outcomes: [
      { value: "30", label: "tools in one free app" },
      { value: "4.8", label: "on Google Play, from 6 reviews (Dec 2026)" },
      { value: "3", label: "languages: English, Hindi and Marathi" },
    ],
    links: [
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.filekosh.app", kind: "live" },
      { label: "Website", href: "https://filekosh-3ce79.web.app/", kind: "live" },
    ],
  },
  {
    slug: "night-release",
    title: "Night Release",
    kind: "3D browser game",
    year: 2026,
    line: "An office mystery set in Kolhapur. Play alone or with friends.",
    color: "#e0361f",
    light: ["#ff5a3c", "#ffc24d"],
    tech: ["Three.js", "JavaScript", "WebRTC"],
    screens: [
      {
        src: "/screens/night-release.webp",
        width: 1200,
        height: 720,
        alt: "Night Release title screen over a dark 3D office with people working at desks",
        shape: "window",
      },
    ],
    flow: {
      nodes: [
        { id: "files", at: [1, 1], label: "Packed files", note: "Office, people, voices", glyph: "package" },
        { id: "world", at: [2, 1], label: "The office", note: "Drawn live in 3D", icon: "threejs", key: true },
        { id: "player", at: [3, 1], label: "Your browser", note: "Computer or phone", glyph: "play" },
        { id: "peer", at: [3, 2], label: "Room code", note: "PeerJS introduces players", icon: "webrtc" },
        { id: "friends", at: [4, 1], label: "Friends", note: "Connected directly", glyph: "users" },
      ],
      edges: [
        { from: "files", to: "world" },
        { from: "world", to: "player" },
        { from: "player", to: "friends", both: true },
        { from: "player", to: "peer" },
        { from: "peer", to: "friends" },
      ],
    },
    problem:
      "A 3D game with recorded voices in three languages has to open from a link, on a phone or a computer, with nothing to install.",
    approach:
      "The office, the people and the voices ship as packed files that the browser opens. Three.js draws the night, and players join each other with a four-letter room code.",
    tradeOffs: [
      { choice: "Players connect directly", because: "There is no game server to run. Some office and college networks block it." },
      { choice: "Load extra voices only when needed", because: "A new role means a short wait, so the first night can start sooner." },
    ],
    outcomes: [
      { value: "10", label: "nights, with 5 different endings" },
      { value: "2–8", label: "players together, with text and voice chat" },
      { value: "3", label: "languages with recorded voices" },
    ],
    links: [
      { label: "Play it", href: "https://night-release.vercel.app/", kind: "live" },
      { label: "GitHub", href: "https://github.com/Omkore-09/night-release", kind: "code" },
    ],
  },
  {
    slug: "whiteboard-to-code",
    title: "Whiteboard to Code",
    kind: "AI agent",
    year: 2026,
    line: "Photograph a database sketch. Get tested SQL back.",
    color: "#6d5cff",
    light: ["#8a7bff", "#5cc4ff"],
    tech: ["Python", "LangGraph", "FastAPI", "Redis", "PostgreSQL"],
    screens: [
      {
        src: "/screens/whiteboard-to-code.webp",
        width: 1323,
        height: 705,
        alt: "Whiteboard to Code with an uploaded diagram of doctors, patients and tests",
        shape: "window",
      },
      {
        src: "/screens/whiteboard-to-code-pipeline.webp",
        width: 1323,
        height: 727,
        alt: "Five finished steps: read diagram, review, generate code, validate and write docs",
        shape: "window",
      },
      {
        src: "/screens/whiteboard-to-code-result.webp",
        width: 1313,
        height: 804,
        alt: "The generated tables for doctor, patients and tests, joined by relations",
        shape: "window",
      },
    ],
    flow: {
      nodes: [
        { id: "photo", at: [1, 1], label: "Photo", note: "A hand-drawn diagram", glyph: "photo" },
        { id: "read", at: [2, 1], label: "Read", note: "Vision model, first job", icon: "redis" },
        { id: "review", at: [3, 1], label: "You check it", note: "Fix what it misread", glyph: "user" },
        { id: "write", at: [4, 1], label: "Write", note: "LangGraph, second job", icon: "langgraph" },
        { id: "test", at: [4, 2], label: "Test the SQL", note: "Up to 3 tries, then rolled back", icon: "postgresql", key: true },
        { id: "files", at: [3, 2], label: "Schema, API, README", note: "Ready to use", glyph: "folder" },
      ],
      edges: [
        { from: "photo", to: "read" },
        { from: "read", to: "review" },
        { from: "review", to: "write" },
        { from: "write", to: "test", both: true },
        { from: "test", to: "files" },
      ],
    },
    code: {
      file: "validate.py",
      path: "app/nodes/validate.py",
      lang: "python",
      firstLine: 90,
      note: "Every schema runs for real in a throwaway space, then disappears.",
    },
    problem: "A misread word on a whiteboard quietly becomes a wrong table, and nobody notices until the data is in it.",
    approach:
      "The agent reads the photo, waits for your corrections, writes the code, then runs its own SQL against Postgres and compares the result with the drawing.",
    tradeOffs: [
      { choice: "Run the SQL, don’t just read it", because: "Slower than a text check, but Postgres itself says what is wrong." },
      { choice: "Two short jobs, not one long one", because: "Nothing sits waiting while a person reviews the diagram." },
    ],
    outcomes: [
      { value: "~1 min", label: "from sketch to tested schema" },
      { value: "4", label: "checks: tables, columns, foreign keys, junctions" },
      { value: "3", label: "tries to fix its own errors" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/Omkore-09/Whiteboard-to-Code-agent", kind: "code" }],
  },
  {
    slug: "shabdhantar",
    title: "Shabdhantar",
    kind: "AI video assistant",
    year: 2026,
    line: "Turns a long video into notes you can ask questions about.",
    color: "#d13fb4",
    light: ["#9d6bff", "#ff5fae"],
    tech: ["Python", "Streamlit", "LangChain", "Mistral AI"],
    screens: [
      {
        src: "/screens/shabdhantar.webp",
        width: 1600,
        height: 960,
        alt: "Shabdhantar showing the action items from a sample meeting",
        shape: "window",
      },
    ],
    flow: {
      nodes: [
        { id: "source", at: [1, 2], label: "Link or file", note: "YouTube, audio, video", glyph: "link" },
        { id: "split", at: [2, 2], label: "Split audio", note: "Into short pieces", glyph: "scissors" },
        { id: "whisper", at: [3, 1], label: "Whisper", note: "For English", glyph: "microphone" },
        { id: "sarvam", at: [3, 3], label: "Sarvam AI", note: "For Hinglish", glyph: "microphone" },
        { id: "text", at: [4, 2], label: "Transcript", note: "One English text", glyph: "file", key: true },
        { id: "notes", at: [5, 1], label: "Notes", note: "Summary, actions, decisions", icon: "mistralai" },
        { id: "chat", at: [5, 3], label: "Chat", note: "Answers from the text only", icon: "langchain" },
      ],
      edges: [
        { from: "source", to: "split" },
        { from: "split", to: "whisper" },
        { from: "split", to: "sarvam" },
        { from: "whisper", to: "text" },
        { from: "sarvam", to: "text" },
        { from: "text", to: "notes" },
        { from: "text", to: "chat" },
      ],
    },
    code: {
      file: "transcriber.py",
      path: "core/transcriber.py",
      lang: "python",
      firstLine: 95,
      note: "The language decides which speech engine listens.",
    },
    problem: "Finding one decision in an hour of video means watching the hour again, and many recordings mix Hindi with English.",
    approach:
      "The audio is split, sent to the engine that suits the language, and turned into one English transcript. Notes and chat are both built on that text.",
    tradeOffs: [
      { choice: "Two speech engines, not one", because: "Whisper runs locally for English. Sarvam handles Hinglish and translates as it listens." },
      { choice: "25-second pieces for Sarvam", because: "Its limit is 30 seconds, so each piece leaves a safety margin." },
    ],
    outcomes: [
      { value: "5", label: "kinds of notes from one recording" },
      { value: "2", label: "languages: English and Hinglish" },
      { value: "1", label: "chat that answers from the transcript" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/Omkore-09/Shabdhantar---AI-video-assistant", kind: "code" },
    ],
  },
  {
    slug: "alumniconnect",
    title: "AlumniConnect",
    kind: "College portal",
    year: 2026,
    line: "One place for KIT’s students, alumni, teachers and admins.",
    color: "#3d3bd6",
    light: ["#5a58ff", "#ffa63d"],
    tech: ["React", "Spring Boot", "Java", "MongoDB"],
    screens: [
      {
        src: "/screens/alumniconnect.webp",
        width: 1388,
        height: 830,
        alt: "AlumniConnect home page for KIT’s College of Engineering",
        shape: "window",
      },
    ],
    flow: {
      nodes: [
        { id: "web", at: [1, 2], label: "Portal", note: "React", icon: "react" },
        { id: "roles", at: [2, 2], label: "Roles", note: "Who can see, post, approve", glyph: "shield", key: true },
        { id: "people", at: [3, 1], label: "Profiles", icon: "spring" },
        { id: "jobs", at: [3, 2], label: "Jobs and referrals", icon: "spring" },
        { id: "events", at: [3, 3], label: "Events", icon: "spring" },
        { id: "db", at: [4, 2], label: "Database", note: "MongoDB", icon: "mongodb" },
      ],
      edges: [
        { from: "web", to: "roles" },
        { from: "roles", to: "people" },
        { from: "roles", to: "jobs" },
        { from: "roles", to: "events" },
        { from: "people", to: "db" },
        { from: "jobs", to: "db" },
        { from: "events", to: "db" },
      ],
    },
    code: {
      file: "RoleBasedRoute.jsx",
      path: "src/components/RoleBasedRoute.jsx",
      lang: "jsx",
      firstLine: 5,
      note: "Each page names the roles that may open it.",
    },
    problem: "Four kinds of people need the same network for different reasons, and a college can’t let anyone post anything.",
    approach:
      "Roles decide what each person sees. Jobs, events and profiles are separate services, and posts go through approval before they appear.",
    tradeOffs: [
      // CHECK
      { choice: "Separate services, not one app", because: "More to run, but jobs and events can change without touching each other." },
      { choice: "Approve first, publish second", because: "Slower to post, safer to read." },
    ],
    outcomes: [
      { value: "Live", label: "on the web today" },
      { value: "4", label: "roles, each with its own access" },
      { value: "3", label: "ways to reconnect: jobs, events, referrals" },
    ],
    links: [
      { label: "Open the portal", href: "https://alumniconnect-lovat.vercel.app/", kind: "live" },
      { label: "Early frontend", href: "https://github.com/Omkore-09/Alumni-association", kind: "code" },
    ],
  },
  {
    slug: "cmd-agent",
    title: "CMD Agent",
    kind: "AI agent",
    year: 2026,
    line: "Say it in English. It plans, checks the risk, then runs the command.",
    color: "#12a96b",
    light: ["#2fdc93", "#57c8ff"],
    tech: ["Python"],
    screens: [],
    terminal: true,
    flow: {
      nodes: [
        { id: "ask", at: [1, 1], label: "You ask", note: "In plain English", glyph: "chat" },
        { id: "plan", at: [2, 1], label: "Plan", note: "Five steps you can read", glyph: "list" },
        { id: "gate", at: [3, 1], label: "Safety check", note: "Model’s rating plus fixed rules", glyph: "shield", key: true },
        { id: "run", at: [4, 1], label: "Run", note: "Stops after 30 seconds", glyph: "terminal" },
        { id: "confirm", at: [3, 2], label: "Asks you first", note: "When it looks risky", glyph: "user" },
      ],
      edges: [
        { from: "ask", to: "plan" },
        { from: "plan", to: "gate" },
        { from: "gate", to: "run" },
        { from: "gate", to: "confirm", both: true },
      ],
    },
    code: {
      file: "cmd_agent.py",
      path: "cmd_agent.py",
      lang: "python",
      firstLine: 202,
      note: "These rules apply even when the model says a command is safe.",
    },
    problem: "Most people don’t remember Windows commands, and one wrong one can delete a folder.",
    approach:
      "The agent explains its plan and rates the risk before it touches anything. Fixed rules catch dangerous commands even if the model misses them.",
    tradeOffs: [
      { choice: "Show the plan before acting", because: "It takes a moment longer, but you can stop it in time." },
      { choice: "Fixed rules on top of the model", because: "They only know a few patterns, but they never have an off day." },
    ],
    outcomes: [
      { value: "5", label: "steps shown before anything runs" },
      { value: "30 s", label: "limit on every command" },
      { value: "2", label: "safety checks: the model’s and its own" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/Omkore-09/cmd-agent", kind: "code" }],
  },
  {
    slug: "pomegranate-disease-detection",
    title: "Pomegranate Disease Detection",
    kind: "Machine learning",
    // year: 2025, // Not on your resume. Add it when you've confirmed it.
    line: "Spots five diseases from a photo of the fruit.",
    color: "#e02454",
    light: ["#ff4f78", "#7ed957"],
    tech: ["Python", "TensorFlow", "Keras", "OpenCV", "NumPy", "Pandas"],
    // Add a screenshot here when you have one.
    screens: [],
    flow: {
      nodes: [
        { id: "photos", at: [1, 2], label: "6,000+ photos", note: "Five diseases", glyph: "photo" },
        { id: "clean", at: [2, 2], label: "Prepare", note: "Clean and resize", icon: "opencv" },
        { id: "svm", at: [3, 1], label: "SVM", glyph: "model" },
        { id: "cnn", at: [3, 2], label: "CNN", icon: "keras" },
        { id: "mobilenet", at: [3, 3], label: "MobileNet", icon: "tensorflow" },
        { id: "best", at: [4, 2], label: "MobileNet wins", note: "91.6% accuracy", glyph: "check", key: true },
      ],
      edges: [
        { from: "photos", to: "clean" },
        { from: "clean", to: "svm" },
        { from: "clean", to: "cnn" },
        { from: "clean", to: "mobilenet" },
        { from: "svm", to: "best" },
        { from: "cnn", to: "best" },
        { from: "mobilenet", to: "best" },
      ],
    },
    problem: "A grower shouldn’t have to wait for an expert to learn which disease is on the fruit.",
    approach: "Three models learned from the same prepared photos, so the choice came from results rather than a guess.",
    tradeOffs: [
      // CHECK
      { choice: "Compare three models first", because: "Three times the training, but a reason for the final pick." },
      { choice: "MobileNet over a larger network", because: "It is small enough to run on a phone in a field." },
    ],
    outcomes: [
      { value: "91.6%", label: "accuracy with MobileNet" },
      { value: "6,000+", label: "photos to learn from" },
      { value: "5", label: "diseases told apart" },
    ],
    links: [],
  },
  {
    slug: "airbnb-clone",
    title: "Airbnb Clone",
    kind: "Web app",
    year: 2024,
    line: "List a place, find a place, leave a review.",
    color: "#ff4a55",
    light: ["#ff6a6f", "#33cfc6"],
    tech: ["Node.js", "Express", "MongoDB", "EJS", "Bootstrap", "Cloudinary", "Mapbox"],
    screens: [
      {
        src: "/screens/airbnb-clone.webp",
        width: 1600,
        height: 1000,
        alt: "Listings page with categories, search and photo cards showing a price per night",
        shape: "window",
      },
    ],
    flow: {
      nodes: [
        { id: "pages", at: [1, 1], label: "Pages", note: "Rendered with EJS", icon: "ejs" },
        { id: "guards", at: [2, 1], label: "Guards", note: "Signed in? The owner?", icon: "passport", key: true },
        { id: "app", at: [3, 1], label: "Controllers", note: "Listings, reviews, users", icon: "express" },
        { id: "db", at: [4, 1], label: "Database", note: "MongoDB", icon: "mongodb" },
        { id: "photos", at: [3, 2], label: "Photos", note: "Cloudinary", icon: "cloudinary" },
        { id: "map", at: [4, 2], label: "Map position", note: "Mapbox", icon: "mapbox" },
      ],
      edges: [
        { from: "pages", to: "guards" },
        { from: "guards", to: "app" },
        { from: "app", to: "db" },
        { from: "app", to: "photos" },
        { from: "app", to: "map" },
      ],
    },
    code: {
      file: "listings.js",
      path: "controllers/listings.js",
      lang: "javascript",
      firstLine: 39,
      note: "One form becomes a listing with an owner, a photo and a place on the map.",
    },
    problem: "A booking site needs accounts, photos, maps, reviews and clear rules about who may edit what. This one builds all of them.",
    approach:
      "A classic server-rendered app. Every change passes a sign-in check, an owner check and a validation check before it reaches the database.",
    tradeOffs: [
      // CHECK
      { choice: "Pages built on the server", because: "Less smooth than a single-page app, but simple and quick to load." },
      { choice: "Photos kept outside the app", because: "One more service to depend on, and no image files to store or resize." },
    ],
    outcomes: [
      { value: "10", label: "categories to browse, plus search" },
      { value: "3", label: "checks before anyone can edit a listing" },
      { value: "2", label: "outside services: photos and maps" },
    ],
    // This repository still contains its .env file. Change those keys before you publish.
    links: [{ label: "GitHub", href: "https://github.com/Omkore-09/Airbnb", kind: "code" }],
  },
  {
    slug: "kalpana-ai",
    title: "Kalpana AI",
    kind: "Mobile app",
    year: 2025,
    line: "Describe a picture and watch it appear.",
    color: "#0aa5c9",
    light: ["#33c9ea", "#a78bff"],
    tech: ["React Native", "Node.js", "Express", "MongoDB", "Supabase"],
    screens: [
      {
        src: "/screens/kalpana-ai.webp",
        width: 780,
        height: 1520,
        alt: "Kalpana home screen with a prompt box and a Generate button",
        shape: "phone",
      },
    ],
    flow: {
      nodes: [
        { id: "prompt", at: [1, 1], label: "Your prompt", note: "In the app", icon: "react" },
        { id: "api", at: [2, 1], label: "API", note: "Express", icon: "express" },
        { id: "flux", at: [3, 1], label: "FLUX.1", note: "Draws the picture", glyph: "wand", key: true },
        { id: "store", at: [3, 2], label: "Storage", note: "Supabase", icon: "supabase" },
        { id: "db", at: [2, 2], label: "Prompt and link", note: "MongoDB", icon: "mongodb" },
        { id: "feed", at: [1, 2], label: "Discover", note: "What others made", glyph: "heart" },
      ],
      edges: [
        { from: "prompt", to: "api" },
        { from: "api", to: "flux" },
        { from: "flux", to: "store" },
        { from: "store", to: "db" },
        { from: "db", to: "feed" },
      ],
    },
    code: {
      file: "DiscoverScreen.tsx",
      path: "src/screens/DiscoverScreen.tsx",
      lang: "tsx",
      firstLine: 36,
      note: "The feed asks for one page at a time and stops at the last one.",
    },
    problem: "Making a picture with AI usually means a laptop, an account and a page full of settings.",
    approach:
      "One box and one button. The server keeps the key, asks the model, stores the picture and adds it to a feed everyone can browse.",
    tradeOffs: [
      // CHECK
      { choice: "Pictures and data kept apart", because: "Two services instead of one, and the database stays small." },
      { choice: "A fast model over a detailed one", because: "Four drawing steps give a quick result, with less fine detail." },
    ],
    outcomes: [
      { value: "1024 × 768", label: "pictures from one sentence" },
      { value: "4", label: "actions on each: save, share, copy, like" },
      { value: "3", label: "tabs: home, discover, liked" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/Omkore-09/KalpanaAI", kind: "code" }],
  },
  {
    slug: "easycart",
    title: "EasyCart",
    kind: "Online store",
    year: 2024,
    line: "A full store: browse, search, fill a cart, manage products.",
    color: "#f2711c",
    light: ["#ff8a3c", "#ffd23f"],
    tech: ["React", "Node.js", "Express", "MongoDB", "Tailwind"],
    // The live site crashes because its backend isn't answering, so this links to GitHub.
    // When it is back, add it to `links` and a picture to `screens`.
    screens: [],
    flow: {
      nodes: [
        { id: "shop", at: [1, 1], label: "Store", note: "Browse, search, cart", icon: "react" },
        { id: "admin", at: [1, 2], label: "Admin panel", note: "Products and users", glyph: "store" },
        { id: "auth", at: [2, 2], label: "Sign-in check", note: "Token in a cookie", glyph: "key" },
        { id: "api", at: [3, 1], label: "API", note: "Express, 19 routes", icon: "express", key: true },
        { id: "db", at: [4, 1], label: "Database", note: "Products, users, carts", icon: "mongodb" },
      ],
      edges: [
        { from: "shop", to: "api" },
        { from: "admin", to: "auth" },
        { from: "auth", to: "api" },
        { from: "api", to: "db" },
      ],
    },
    code: {
      file: "filterProduct.js",
      path: "backend/controller/product/filterProduct.js",
      lang: "javascript",
      firstLine: 3,
      note: "Tick any number of categories and get one list back.",
    },
    problem: "A store needs two apps in one: a quick shop for customers and a control room for the owner.",
    approach: "One React app serves both, and one Express API answers it. Carts and admin pages need a signed-in user.",
    tradeOffs: [
      // CHECK
      { choice: "One app for shop and admin", because: "Less to build and host, but the two are released together." },
      { choice: "Sign-in kept in a cookie", because: "Nothing to attach by hand on each request." },
    ],
    outcomes: [
      { value: "13", label: "product categories" },
      { value: "19", label: "API routes behind the store" },
      { value: "2", label: "sides: customer and admin" },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/Omkore-09/EasyCart---An-digital-E-commerce-Platform",
        kind: "code",
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** The project after this one, wrapping around at the end. */
export function getNextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}

/** Address of the excerpt on GitHub, when the repository is public and linked. */
export function getSnippetLink({ code, links }: Project): string | undefined {
  const repository = links.find((link) => link.href.startsWith("https://github.com/"));
  return code && repository && `${repository.href}/blob/main/${code.path}#L${code.firstLine}`;
}
