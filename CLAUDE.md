# Portfolio site

React 19, TypeScript, Vite, Tailwind CSS 4, Three.js with React Three Fiber, GSAP, Motion, Lenis.

## Commands

- `npm run dev` starts the site, `npm run build` type-checks, builds and pre-renders it.
- `npm run cv` prints `cv/cv.html` to the PDF in `public`. It must stay one page.

## Rules for content

- Only verified facts. No invented results, dates, logos, quotes or portraits.
- Say plainly whether work was personal, paid or done at university, and how big the team was.
- Jobs, dates and contact details come from `src/data/profile.ts`. Do not add any that the owner has not listed there. No phone number.
- The contact email comes from `VITE_CONTACT_EMAIL`, never from the source. Locally that is `.env.local`, on GitHub the `CONTACT_EMAIL` variable.
- Plain, short sentences. No all-caps labels, numbered section markers or arrows on links.

## Rules for code

- Content lives in `src/data`. Components should not contain project facts.
- Components render on the server during the build, so do not read `window` while rendering. Use the hooks in `src/lib/hooks.ts`.
- `src/lib/stage.ts` carries scroll and pointer values to the 3D scene without React updates. Keep it that way: the scene reads it every frame.
- Every animation needs a calm version for `prefers-reduced-motion`.
- The page colour is `night` in `src/index.css`. `uFog` in `src/scene/World.tsx` and `theme-color` in `index.html` must have the same value.
- Every text needs a contrast of 4.5 to 1 against what is really behind it, including the 3D scene. `.veil` helps where bars pass behind text.
- The name in the opening stays on one line at every width, and section headings stay smaller than it.
- Chart colours are `c1` to `c4` in `src/index.css`, checked for colour-blind readers. Keep a table behind each chart.
- Keep `three` at 0.182. Later versions log a warning through React Three Fiber.

## Before finishing a change

Check a phone width (390 px) and a desktop width, the browser console, and one case study.
