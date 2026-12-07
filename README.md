# dashaputra.net

Personal portfolio for Arnav Dashaputra — Data Scientist & Full-Stack Engineer.

**Live:** [dashaputra.net](https://dashaputra.net/)

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion

Single page, client-rendered, deployed to GitHub Pages from `master` by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Development

```bash
npm install
npm run dev      # vite dev server on :5173, bound to 0.0.0.0
npm run build    # tsc -b && vite build  ->  dist/
npm run preview  # serve the production build
npm run lint
```

`npm run dev` also serves `/noscript`, which renders the no-JS fallback from
`index.html` with the `<noscript>` wrappers stripped, so there is no second copy
of that markup to keep in sync.

## Layout

```
index.html                  shell, meta, structured data, no-JS fallback
vite.config.ts              build-time CSP injection, /noscript dev route
public/                     copied verbatim: 404 page, icons, OG card, resume
src/
  pages/Home.tsx            section composition, scroll spy, deep-link restore
  components/sections/      Hero, About, Experience, Testimonials, Contact
  components/layout/        Header, Footer
  components/visualization/ WaveBackground (CSS/SVG), ParticleNetwork (canvas)
  components/ui/            Reveal, ScrollReveal, SectionHeader
  lib/                      motion variants, scroll-reveal registry
  data/                     experience and contact content
  index.css                 design tokens (@theme), component layer, print
```

## Notes

Content lives in `src/data/`. Three places restate the role history and must be
kept in step when it changes: `src/data/experience.ts`, the `<noscript>` block in
`index.html`, and `public/llms.txt`.

`public/404.html` is a standalone page that Vite copies without processing, so
the CSP and font links it carries are maintained by hand rather than inherited
from the build.
