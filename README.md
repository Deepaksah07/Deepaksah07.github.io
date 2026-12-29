# Portfolio of Deepak Kumar Sah

Live at **https://deepaksah07.github.io**

A 3D portfolio built with React, TypeScript, Three.js (React Three Fiber), GSAP, Motion, Lenis and Tailwind CSS.

The scene behind the page is real data: 1,259 trading days of the S&P 500, one bar per day. While you scroll, the same bars form a spiral, a skyline, a field, a corridor, a tower and a ring.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```
npm install
npm run dev
```

Every push to `main` publishes the site through GitHub Actions. `npm run build` writes the finished site to `dist`. Any static host can serve that folder. `npm run preview` shows it on your computer.

## Change the content

| What | Where |
| --- | --- |
| Name, texts, links, timeline, education, certificates | `src/data/profile.ts` |
| Projects and case studies | `src/data/projects.ts` |
| Skills and the work that shows them | `src/data/skills.ts` |
| Contact email | `.env.local`, see below |
| Site address for search engines and link previews | `.env` |
| CV | Edit `cv/cv.html`, then run `npm run cv` (needs Chrome). The live site prints it again by itself |

**Contact email.** Create a file called `.env.local` with one line, then build again:

```
VITE_CONTACT_EMAIL=you@example.com
```

The contact section and the CV both use it. Without it, the contact section offers LinkedIn instead of email. The address becomes visible to everyone who opens the site.

For the live site, add a repository variable called `CONTACT_EMAIL` on GitHub, under Settings, Secrets and variables, Actions, Variables. Then run the “Publish the site” workflow again.

**Portrait.** Save the photo in `public/img`, for example as `portrait.webp`, and set `photo: 'portrait.webp'` in `src/data/profile.ts`. An upright 4:5 picture fits the frame best.

## How it is organised

```
src/
  data/        content, prices and diagram data
  scene/       the 3D world: bar layouts, camera, shaders, quality levels
  components/  page sections and shared parts
  visuals/     charts and interactive graphics for the case studies
  lib/         scrolling, hooks, shared state
scripts/       writes the finished HTML at build time
cv/            source of the CV
```

- `scene/layouts.ts` places every bar for each section and sets the camera. Sections choose their scene with `data-scene`.
- `scene/quality.ts` picks how much to draw. Devices without a graphics card, and visitors who prefer less motion, get still frames. Without WebGL there is a picture. Add `?quality=full`, `still` or `none` to the address to try each one.
- Each case study has its own link, such as `#work-forecastiq`.

## Sources

- S&P 500 closing prices from the [forecasting pipeline](https://github.com/Deepaksah07/sp500-forecasting-pipeline)
- Forecasts and scores from real runs of [ForecastIQ](https://github.com/Deepaksah07/forecastiq)
- Architecture and process diagrams from the original ArchiMate and BPMN files
- Typeface: [Mona Sans](https://github.com/github/mona-sans), SIL Open Font License
