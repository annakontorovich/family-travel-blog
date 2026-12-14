# Family Travel Blog

A Hebrew (RTL) family travel blog: trip stories, day-by-day itineraries, galleries, hikes with GPX maps and family travel tips.

**Stack:** Astro (static site, TypeScript strict) · Tailwind CSS v4 · MDX content in Git · Cloudflare Pages.
AI features (semantic search, RAG, trip planner) are planned for a later phase.

## Commands

| Command           | What it does                                                  |
| ----------------- | ------------------------------------------------------------- |
| `npm install`     | Install dependencies                                          |
| `npm run dev`     | Dev server at http://localhost:4321 with hot reload           |
| `npm run check`   | Type-check `.astro`/`.ts` files (and, later, content schemas) |
| `npm run build`   | `check`, then build the static site into `dist/`              |
| `npm run preview` | Serve the built `dist/` locally                               |
| `npm run format`  | Format everything with Prettier                               |

## Structure

```
src/
  consts.ts              site title/description
  layouts/BaseLayout.astro   <html lang="he" dir="rtl">, <head>, global CSS
  pages/                 file-based routes (index.astro -> /)
  styles/global.css      Tailwind import, Heebo font, design tokens (@theme)
public/                  files served as-is (favicon)
```

## RTL conventions

Use Tailwind's **logical** utilities: `ms-`/`me-` (margin start/end), `ps-`/`pe-`, `border-s`, `text-start`, `start-0`.
Avoid `ml-`/`pl-`/`left-` for direction-dependent spacing; they don't flip in RTL.
