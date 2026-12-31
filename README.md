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
npm install gsap three @react-three/fiber @react-three/drei lucide-react
npm install -D @types/three
```

## Change the content

| What | Where |
|---|---|
| Name, one-line pitch, email, links | `data/site.ts` |
| Tools and their icons, timeline, results | `data/site.ts` |
| Projects and case studies | `data/projects.ts` |
| The five glass colours | `lib/glass.ts`, and the same names in `app/globals.css` |
| Position and shape of the hero glass | `lib/glass.ts` |

**Add a tool:** save its SVG in `public/tech` and add a line to `tech` in `data/site.ts`. Give it a
`float` position if it should start in the hero.

In `data/projects.ts`, search for `CHECK` and `year:` to find the lines that still need your
confirmation.

## Put it online

**Vercel:** import the repository and deploy. No settings needed.

**Render:** create a Web Service with build command `npm install && npm run build` and start
command `npm start`. Set `NEXT_PUBLIC_SITE_URL` to your address so link previews work.

"Copy email" needs https or localhost. Anywhere else it turns into a normal email link.

## How it fits together

```
app/
  layout.tsx                 fonts, blur filter, header, #page-shell
  page.tsx                   home page
  projects/[slug]/page.tsx   case studies, built ahead of time
components/
  Hero.tsx                   the name, one line and two buttons
  HeroCanvas.tsx             decides between CSS glass and live glass
  HeroScene.tsx              the live glass (all three.js code is in this file)
  GlassStill.tsx             the CSS glass, for phones and reduced motion
  TechField.tsx              icon tiles that fall from the hero into the grid
  WorkDeck.tsx               stacking project cards
  demos/                     the animated picture for each project
  Timeline.tsx               study, internship and job as overlapping glass
  SystemDrawing.tsx          case-study layers, generated from `layers`
  MotionBlurFilter.tsx       the hidden SVG filter
  TransitionLink.tsx         internal links that play the transition
  ScrollChoreography.tsx     shared scroll motion
lib/
  glass.ts                   hero shapes, shared by the live and CSS versions
  glassShader.ts             the glass itself: refraction, tint, edges, light
  pageTransition.ts          runBlurPageTransition()
data/
  projects.ts, site.ts       all content
```

### Speed

The hero is one shader pass, and it stops when it scrolls out of view. If a computer can't keep up,
it draws fewer pixels, then switches to the CSS glass. Phones never download three.js.

### Page transitions

Use `<TransitionLink href="...">` for internal links. Add `axis="x"` when moving between siblings;
the "Next" project link does this. The default, `"y"`, is for moving between levels.

## Credits

Technology icons come from [Devicon](https://devicon.dev) (MIT) and
[Simple Icons](https://simpleicons.org) (CC0). The logos belong to their owners. Fonts are Kumbh Sans
and JetBrains Mono, both under the SIL Open Font License.
