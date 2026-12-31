# Omkar Kore, portfolio

My developer portfolio: ten projects, each with its real screen, a diagram of how it works and an
excerpt of the code.

**Live site: [omkar-kore-portfolio.vercel.app](https://omkar-kore-portfolio.vercel.app/)**

[![The site: a 3D laptop opens and shows my projects, then the project list](docs/preview.webp)](https://omkar-kore-portfolio.vercel.app/)

Built with Next.js, TypeScript, Tailwind CSS, GSAP and React Three Fiber.

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/projects.webp" alt="Project list with Night Release open"><br><b>Projects.</b> Pick one from the list and the light behind it changes colour.</td>
    <td width="50%" valign="top"><img src="docs/how-it-works.webp" alt="Diagram of how Shabdhantar works"><br><b>How it works.</b> Every project has its own diagram.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/code.webp" alt="Python code from Whiteboard to Code"><br><b>Code.</b> Real excerpts that link to the same lines on GitHub.</td>
    <td valign="top"><img src="docs/project-page.webp" alt="Whiteboard to Code project page"><br><b>Project pages.</b> Problem, architecture, trade-offs and outcome.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/experience.webp" alt="Experience timeline"><br><b>Experience.</b> The company and a timeline.</td>
    <td valign="top"><img src="docs/stack.webp" alt="Tools grouped by kind"><br><b>Stack.</b> Point at a tool to see where I used it.</td>
  </tr>
</table>

<img src="docs/phone.webp" alt="The home page, projects and experience on a phone">

## Things to try

- Type on your keyboard while the laptop is on screen. It presses the same keys.
- Pick a project with the arrow keys.
- Turn on "reduce motion" in your system settings. The site stays complete without the animation.

## Run it

Needs Node 20.9 or newer.

```bash
git clone https://github.com/Omkore-09/omkar-kore-portfolio.git
cd omkar-kore-portfolio
npm install
npm run dev
```

Open http://localhost:3000.

## Change the content

| What | Where |
|---|---|
| Name, one line, email, links | `site` in `data/site.ts` |
| Company and timeline | `company` and `timeline` in `data/site.ts` |
| Tools and their icons | `stack` in `data/site.ts` |
| Projects, diagrams, links | `data/projects.ts` |
| Code excerpts | `data/snippets` |
| Which projects play on the laptop | `heroScreens` in `data/site.ts` |
| Tab icon | `app/icon.svg` |

To add a screenshot, save it in `public/screens` and add it to that project's `screens`. To add a
tool, save its SVG in `public/tech` and add a line to `stack`.

## Put it online

**Vercel:** import the repository and deploy. No settings needed.

**Render:** create a Web Service with build command `npm install && npm run build` and start command
`npm start`. Set `NEXT_PUBLIC_SITE_URL` to your address so link previews work.

<details>
<summary><b>How the code fits together</b></summary>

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
    Experience.tsx            the company and the timeline
  StackSection.tsx            tools, and where each one was used
  MotionBlurFilter.tsx        the hidden SVG filter
  TransitionLink.tsx          internal links that play the transition
  ScrollChoreography.tsx      shared scroll motion
lib/
  pageTransition.ts           runBlurPageTransition()
  snippets.ts                 colours the code excerpts at build time
data/
  projects.ts, site.ts        all content
docs/                         pictures in this README
```

The laptop stops drawing when it scrolls out of view, and draws fewer pixels on slow computers.
Phones, reduced motion and browsers without WebGL get a still picture and never download three.js.

</details>

## Credits

Tool icons: [devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0).
Fonts: Archivo and JetBrains Mono (OFL). Licence texts are next to the files. Logos belong to their
owners. The Shabdhantar screenshot shows sample data.
