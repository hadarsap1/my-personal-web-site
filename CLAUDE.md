# Hadar Sapir — Personal Website

Static portfolio site. No build tools, no bundler. Tailwind CSS v3.4.17 as a prebuilt, committed `tailwind.css` + custom CSS.

## Files & Edit Landmarks

| File | Lines | What's inside | Key landmarks |
|------|-------|---------------|---------------|
| `index.html` | ~977 | Single page, all content | Sections: `#home`, `#track-record`, `#pillars`, `#experience`, `#references`, `#projects`, `#travel`, `#mission`, `#contact`. Nav: floating dock `#mobile-toggle` / `#mobile-menu` |
| `style.css` | ~1930 | Custom CSS — bento cards, D3 map, animations, dark mode | `.bento-card`, `.gitlog-card`, D3 map styles, `.fade-in`, `.section-reveal`, dark-mode selectors `html.dark ...` |
| `script.js` | ~737 | D3 travel map, scroll animations, git-log, theme toggle, pillar tabs | `cities` array (lines 6–32), `insightGroups` (34–47), `initD3Map()`, `initGitLog()`, `initThemeToggle()`, `initPillarTabs()` |
| `tailwind.css` | 1 | Generated Tailwind utilities (minified). Never edit by hand | Loaded after `style.css`, same order as the old CDN build |
| `tailwind.config.js` | ~25 | Theme and content paths, used only to regenerate `tailwind.css` | - |
| `analytics.js` | ~248 | Visitor tracking via Supabase REST API (no SDK) | `init()` inserts visit row; `updateEngagement()` patches on leave; geo via `ipwho.is` → `ipapi.co`; salted SHA-256 ip_hash; Supabase table: `visits` |
| `subpage.js` | ~35 | Theme toggle + mobile menu for `/now` and the case studies | Those pages also load `analytics.js`; each reports a `page:/path` section_view |
| `dashboard.html` | ~1350 | Private analytics dashboard | Supabase magic-link sign-in (RLS: owner email only), paged reads of `visits`, D3.js charts |
| `404.html` | — | GitHub Pages custom 404 | Auto-served by GitHub Pages for missing routes |
| `now/index.html` | — | /now page (what I'm doing now) | Standalone page, shares `style.css` |
| `projects/arpalus/index.html` | — | Arpalus case study (work, linked from the timeline) | Illustrations only: no product screenshots. Publish only numbers Hadar confirmed |
| `projects/ourtrip/index.html` | — | OurTrip case study (featured project) | "View as" role demo with made-up data. Private app: never link the live app or repo, or add real photos, dates, names, or locations |
| `projects/clearday/index.html` | — | Clearday case study | — |
| `projects/property-landing-builder/index.html` | — | Property Landing Builder case study | — |
| `projects/wine-tracker/index.html` | — | Wine Tracker case study | — |
| `projects/shots/` | — | App screenshots for project cards and case studies (WebP + JPG, 1200x675) | Demo data only. Never use real accounts, names, or balances |
| `privacy-policy.html` | — | Privacy policy (linked from contact) | — |
| `fonts/` | — | WOFF2 subsets: Latin letters and only the weights in use (DM Sans 400-800, Fraunces 900 and italic 400-500, JetBrains Mono 400-700) | A new weight or symbol needs a new subset. Not preloaded on purpose: that delayed the hero photo |
| `logos/` | — | SVG/PNG company logos for marquee strip | arpalus, kimberly-clark, nestle, storenext (color + mono variants) |
| `.github/workflows/deploy.yml` | — | GitHub Pages deploy on push to `master` | — |
| `.github/lighthouse/budgets.json` | — | Lighthouse budgets, set to the Dec 2026 baseline (~15-20% over worst measured run) to catch regressions | Home page has its own looser entry (`/$`); lower them if the site gets faster |
| `.github/workflows/health-check.yml` | — | Daily check of the site and Supabase; opens a `health-check` issue on failure | Reads URL/key from `analytics.js` |

## Images

All hero images have WebP versions (served via `<picture>` in index.html):

| File | Size | Used for |
|------|------|----------|
| `profile-linkedin.webp` | 16KB | Hero photo (LCP element, `fetchpriority="high"`) |
| `profile-linkedin.png` | 1.2MB | Fallback for profile WebP |
| `adventure.webp` | 302KB | Full-bleed photo break |
| `adventure.jpg` | 3.6MB | Fallback for adventure WebP |
| `mission-running.webp` | 80KB | Running with Rami section |
| `mission-running.png` | 1.6MB | Fallback for mission WebP |
| `og-card.webp` | 20KB | Social sharing OG card |
| `og-card.png` | 879KB | Fallback for OG card |

When adding or replacing images: produce a WebP at display resolution, keep the original as fallback, wrap in `<picture>` in HTML.

## Stack

HTML5 + Tailwind CSS 3.4.17 (prebuilt `tailwind.css`) + vanilla JS. External CDN libs: D3.js v7, TopoJSON v3. Fonts: DM Sans + Fraunces + JetBrains Mono, self-hosted subsets in `fonts/` (`@font-face` in `style.css` and `404.html`). Supabase free tier for analytics (table: `visits`). Analytics uses direct REST `fetch` — no supabase-js SDK needed.

## Design System

**Theme**: Light/dark toggle persisted in `localStorage`. Default follows `prefers-color-scheme`. Dark mode uses `html.dark` class set by inline script before first paint (FOUC prevention at `index.html:27`).

- Light: `#f8f9fa` bg, white cards, `#111827` text, `#0d9488` teal accent
- Dark: `#0a0e1a` bg, `#111827` cards, `#f9fafb` text, `#0d9488` teal accent

**Typography**:
- Body: `DM Sans` (sans-serif)
- Display headings: `Fraunces` (serif, italic)
- Code/terminal/mono: `JetBrains Mono`

**Card system**: `.bento-card` — white bg, 24px radius, 1px `#e5e7eb` border, subtle shadow + hover lift. Variants: `.bento-card-dark` (inverted), `.bento-card-accent` (warm tint). Dark-mode overrides in `style.css` under `html.dark .bento-card`.

**Navigation**: Floating pill nav (glassmorphic, `backdrop-blur`). Desktop: `.nav-link` items + `#theme-toggle`. Mobile: `#mobile-toggle` reveals `#mobile-menu`.

## Section Order (index.html)

`#home` → `#track-record` (logos) → `#pillars` (tabbed 01/02/03) → `#experience` (git-log timeline) → `#references` (testimonials) → `#projects` (featured + grid) → `#travel` (D3 map) → adventure photo break → `#mission` (Running with Rami) → `#contact` → footer

## Code Patterns

- **CSS**: Tailwind utilities for layout, spacing, color. `style.css` only for: `.bento-card` chrome, scroll animations, D3 map elements, gitlog chrome, dark-mode overrides, reduced-motion, section reveals.
- **JS**: Vanilla DOM APIs only. No modules, no imports, no npm.
- **Dark mode**: `html.dark` class. CSS selectors pattern: `html.dark .some-class { ... }`. Tailwind `dark:` prefix also works because `darkMode: 'class'` is set in `tailwind.config.js`.
- **D3 map**: Natural Earth projection. d3 and topojson are not in `<script>` tags: `loadScript()` in `script.js` fetches them when `#travel` is within 600px of the viewport, then calls `initD3Map()`. Coords as `[lng, lat]`. Dark bg (`#0a0e1a`). `cities` array in `script.js:6` — **never modify without explicit request**.
- **Scroll animations**: IntersectionObserver adds `.visible` to `.fade-in` / `.section-reveal` elements. They start hidden only under `html.js` (set by the first inline script), so content stays visible if JS fails.
- **Accessibility floor**: text at least 12px (`text-xs`); small grey text on light backgrounds uses `#6b7280`, not `#9ca3af`; teal text and white-on-teal buttons use `#0f766e` for 4.5:1 contrast.
- **Map data**: `cdn.jsdelivr.net/npm/world-atlas@2`.
- **Back link**: `/now` and every case study start the top nav with a "Back" pill (`/` or `/#projects`), visible at all widths.
- **Mobile nav**: `#mobile-toggle` toggles `hidden` on `#mobile-menu`.
- **Analytics**: `analytics.js` uses plain `fetch` against Supabase REST API — no SDK. `visitId` stored in `sessionStorage`; cross-tab deduplication via `localStorage`. IP hashed with salt before storage.
- **Responsive**: Tailwind breakpoints (`sm:`, `md:`, `lg:`). Test at 375px, 768px, 1024px, 1280px+.

## Deployment & Git

- GitHub Pages from `master` branch. Push to `master` = auto-deploy.
- **Create a feature branch** for any multi-file change. Only push to `master` when explicitly asked.
- Commit messages: imperative mood, short (`add contact form`, `fix mobile nav overlap`).

## Validation

The site is served as is. After adding or changing a Tailwind class in HTML or JS, regenerate the CSS and commit it, or the class will have no style:

`npx tailwindcss@3.4.17 -o tailwind.css --minify`

To verify changes:
1. `python3 -m http.server` in project root → open `localhost:8000`
2. Check mobile at 375px and 768px widths
3. Toggle dark mode — confirm no unstyled flicker
4. Confirm no console errors
5. If editing `analytics.js` or `dashboard.html`: verify Supabase calls in Network tab

## Supabase Analytics (security note)

`analytics.js` makes a `client_id` (UUID) per visit and inserts with `return=minimal`, so anon needs INSERT only. Engagement goes through the `update_visit_engagement(p_id uuid, ...)` RPC (security definer, matches `client_id`, last 24h only). Reads of `visits` and `inquiries` are allowed only to the signed-in owner email via RLS; the dashboard signs in with a Supabase magic link.

## Rules

**NEVER:**
- Add build tools, bundlers, or frameworks (the one-off Tailwind command above is the only exception)
- Modify the `cities` array in `script.js` without explicit request
- Change the deploy workflow without explicit request
- Commit directly to `master` for multi-file changes without asking
- Bump the Tailwind version without also verifying all utility classes still render

**ALWAYS:**
- Read the specific file section before editing (use landmarks above to target reads)
- Keep the `<picture>` + fallback `<img>` pattern for images; add WebP alongside any new image
- Keep the profile photo fallback SVG `onerror` in `index.html`
- Use Tailwind utility classes for layout/spacing/color; only add to `style.css` for animations, D3, card chrome, or dark-mode overrides
- Update `sitemap.xml` lastmod dates when making content changes
