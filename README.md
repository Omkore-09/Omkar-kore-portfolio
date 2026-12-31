# Omkar Kore, portfolio

Next.js (App Router), TypeScript, Tailwind CSS, GSAP and React Three Fiber.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

`npm install` already covers everything. To add the same packages to another Next.js project:

```bash
npm install gsap three @react-three/fiber @react-three/drei lucide-react shiki
npm install -D @types/three
```

## Before you publish

- **Airbnb Clone** links to a GitHub repository that still contains its `.env` file. Change those
  keys and remove the file first.
- In `data/projects.ts`, search for `CHECK` and `year:` to find the lines that need your
  confirmation.

## Change the content

| What | Where |
|---|---|
| Name, one line, email, links | `data/site.ts` |
| Company, dates, results | `data/site.ts` |
| Tools and their icons | `stack` in `data/site.ts` |
| Projects, diagrams, links | `data/projects.ts` |
| Code excerpts | `data/snippets` |
| Which projects play on the laptop | `heroScreens` in `data/site.ts` |

**Add a screenshot:** save it in `public/screens` and add it to that project's `screens`. EasyCart
and Pomegranate Disease Detection don't have one yet, so they open on their diagram.

**Change a link:** edit `links` in `data/projects.ts`. When EasyCart is back online, add
`{ label: "Open the store", href: "https://…", kind: "live" }` above its GitHub link.

**Add a tool:** save its SVG in `public/tech` and add a line to `stack`.

## Put it online

**Vercel:** import the repository and deploy. No settings needed.

**Render:** create a Web Service with build command `npm install && npm run build` and start
command `npm start`. Set `NEXT_PUBLIC_SITE_URL` to your address so link previews work.

"Copy email" needs https or localhost. Anywhere else it turns into a normal email link.

## How it fits together

```
app/
  layout.tsx                  fonts, blur filter, header, #page-shell
  page.tsx                    home page
  projects/[slug]/page.tsx    project pages, built ahead of time
components/
  hero/
    Hero.tsx                  the name, one line and two buttons
    HeroStage.tsx             chooses the live laptop or the still picture
    LaptopScene.tsx           the 3D laptop and phone (all three.js code is here)
    keyboard.ts               where each key sits
  projects/
    ProjectsSection.tsx       prepares every project on the server
    Workspace.tsx             the list, the window and its tabs
    ScreenView, FlowDiagram, CodeView, TerminalReplay
  experience/
    Experience.tsx            company panel and the dates drawn like a Git history
    ResultPicture.tsx         the three small drawings
  StackSection.tsx            tools, and where each one was used
  MotionBlurFilter.tsx        the hidden SVG filter
  TransitionLink.tsx          internal links that play the transition
  ScrollChoreography.tsx      shared scroll motion
lib/
  pageTransition.ts           runBlurPageTransition()
  snippets.ts                 colours the code excerpts at build time
data/
  projects.ts, site.ts        all content
```

### Things to know

- Typing on your keyboard presses the same keys on the laptop.
- The laptop stops drawing when it scrolls out of view, and draws fewer pixels on slow computers.
  Phones, reduced motion and browsers without WebGL get a still picture and never download three.js.
- `public/screens/hero-still.webp` and `app/opengraph-image.jpg` are pictures of the laptop. Replace
  them if you change what it shows first.
- The Shabdhantar screenshot shows sample data.

### Credits

Tool icons: [devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0).
Fonts: Archivo and JetBrains Mono (OFL). Licence texts are next to the files. Logos belong to their
owners.
