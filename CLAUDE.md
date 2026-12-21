# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# bradazevedo.com — Project Context

Personal portfolio site for Brad Azevedo, a front-end / design engineer based in San Francisco.
Built with **Astro** (static output), **CSS Modules**, and **MDX** case studies. Deployed on **Netlify** at https://www.bradazevedo.com/.

---

## Commands

```bash
npm run dev           # Build tokens, then start the dev server at localhost:4321
npm run build         # Build tokens, then build for production (output: dist/)
npm run build:tokens  # Regenerate src/styles/tokens-*.css from src/tokens/
npm run preview       # Build tokens, then `netlify serve`
npm run test:a11y     # Production build, then axe-core CLI over dist/
npx astro check       # Type and template diagnostics (should report 0 errors/warnings/hints)
```

No linter or unit test suite is configured. Node >= 24 is required (`build-tokens.ts` runs directly under Node).

---

## Architecture

### Pages

| Route | File | Notes |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Home |
| `/about/` | `src/pages/about.astro` | Story, photo gallery, small client script for the lightbox |
| `/work/` | `src/pages/work/index.astro` | Project grid, built from the `projects` collection |
| `/work/[slug]/` | `src/pages/work/[slug].astro` | Case studies, rendered by `ProjectLayout` |
| `/resume/` | `src/pages/resume.astro` | Data from `src/data/resume.json`; also rendered to `/brad-azevedo-resume.pdf` at build by `astro-pdf` |
| `/colophon/` | `src/pages/colophon.astro` | How the site is built |
| `/dev/hosting/` | `src/pages/dev/hosting.astro` | Unlinked explainer; `noindex` and excluded from the sitemap |
| `/robots.txt` | `src/pages/robots.txt.ts` | Generated; includes a `Content-Signal` line and the sitemap URL |

Nav (`navItems` in `src/components/Nav.astro`): Work, About, Resume. Home and Colophon are `exclude: "primary"`, so they appear only in the footer's Browse list. `public/_redirects` redirects the legacy `/me/` to `/`.

The Now and Collections pages (and the podcast/TV collections) have been removed. Don't reintroduce them.

### Layouts

- `src/layouts/Layout.astro` — the single shared shell: `<Head>`, skip link, `<Nav>`, `<main>` on the page grid, `<Footer>`. Props: `pageTitle` and `pageDescription` (both required), `noindex?`, plus any `<main>` attributes.
- `src/components/Page.astro` — `Layout` plus the `prose` class, for plain text pages.
- `src/layouts/LandingPage.astro` — `Layout` with a header (`header` and `image` slots), a hero figure, and `Stripes`. Used by Home, About, Work, and Colophon.
- `src/layouts/ProjectLayout.astro` — case study template: eyebrow, title, summary, fact list, hero figure, MDX body, `ProjectPager`, `ContactBand`. Builds the page title as `Title: titleSuffix · Brad Azevedo`.

### Head and metadata (`src/components/Head.astro`)

Every page gets a canonical URL, description, Open Graph tags (absolute `og:image`, 1200×630, plus `og:site_name`), `twitter:card=summary_large_image`, and the two preloaded fonts. `noindex` adds a robots meta tag. The Person JSON-LD is emitted only on `/` and `/about/`.

Conventions for every new page:

- Title: `Page name · Brad Azevedo` (the home page leads with the role instead).
- Description: one sentence, no more than 160 characters, specific to the page. Never copy another page's.
- Project pages: set `titleSuffix` and `description` in frontmatter (first person, about 150 characters).
- Leave `<meta name="viewport" content="width=device-width">` as is.

### Components

Folder-per-component under `src/components/ui/<Name>/`, each with `<Name>.astro`, an optional `<Name>.module.css`, and an `index.ts` re-export. Import as `import Link from "../components/ui/Link"`.

UI primitives: `Badge`, `Band`, `Button`, `Card`, `Dot`, `Eyebrow`, `HeadingGroup`, `Link`, `List`, `ListItem`, `ProjectStack`, `Scale`, `Stripes`.

- **Link** adds `aria-current` and an `active` class from the URL, and applies `target="_blank"` and `rel="noopener noreferrer"` to external hrefs.
- **Eyebrow** is a polymorphic uppercase label (`as`: `h1`–`h6` or `p`, default `p`).
- **HeadingGroup** renders an `<hgroup>` for eyebrow plus heading pairs.
- **Band** is a full-width section for calls to action and similar content.
- `Button` and `HeadingGroup` forward extra attributes (`...rest`) to their root element.

App-level components in `src/components/`: `Head`, `Nav`, `Footer`, `Page`, `ContactBand`, `ProjectCard`, `ProjectPager`.

MDX components in `src/components/mdx/` (`Card`, `CardGrid`, `Figure`, `LabelList`, plus `h2`, `h3`, `List`, `ListItem` overrides) are registered in `mdx/index.ts` and passed to `<Content components={mdxComponents} />`, so case studies use them without imports.

### Content collections

One collection, **`projects`**, defined in `src/content.config.ts` with the `glob()` loader over `src/content/projects/*.mdx`. Frontmatter schema: `title`, `eyebrow`, `years` (en dash, e.g. `"2019–2022"`), `summary`, `order`, `card` (`src`, `alt`), `facts`, and optional `hero`, `url`, `titleSuffix`, `description`, `draft` (default false). `src/lib/projects.ts` (`getSortedProjects`) is the single source for the work grid, routes, and pager, and it hides drafts in production builds.

Resume data lives in `src/data/resume.json` (`education`, `timeline`, `skills`) and is imported directly, not through a collection.

### Fonts

Configured in `astro.config.mjs` with Astro's `fontProviders.google()` and loaded in `Head.astro` through `<Font cssVariable="…" preload />`. Never add manual Google Fonts `<link>` tags.

- **Fraunces** (`--font-Fraunces`, weight 700, normal and italic) — display type: headings, hero, logo. Axes: `SOFT` 100, `WONK` 0, optical size.
- **Recursive** (`--font-Recursive`, variable 400–700) — body and mono text. The `MONO` axis switches voices: `MONO` 0 for body, `MONO` 1 for labels and meta.

`tokens.css` maps these to `--font-family-display`, `--font-family-body`, and `--font-family-mono`. Fira Mono and Epilogue are no longer used.

### Styling

Component styles are CSS Modules, co-located and imported as `styles` (`class={styles.name}`). Pages use `src/pages/<page>.module.css`. A module can pull in a global class with `composes: page-grid from global`.

Global CSS is loaded once by `Layout.astro` through `src/styles/imports.css`, with this layer order:

```
@layer reset, tokens, base, typography, compositions, utilities;
```

| File | Layer | Purpose |
| --- | --- | --- |
| `reset.css` | reset | Reset |
| `tokens-light.css`, `tokens-dark.css`, `tokens-system-dark.css`, `tokens.css` | tokens | Generated color/space/type tokens plus hand-written fonts, motion, selection, and page gutter variables |
| `base.css` | base | Low-specificity global element styles (`html`, `a`, headings, `hr`, focus) |
| `typography.css` | typography | Ten type styles: `display-lg`, `heading-1/2/3`, `body-lg`, `body-md`, `ui-button`, `mono-label`, `mono-md`, `mono-meta`. A style is size plus line height. |
| `compositions.css` | compositions | Layout primitives: `.stack`, `.cluster`, `.repel`, `.center-xy`, `.auto-grid`, `.prose`, `.wrapper`, `.skip-link`, `.page-grid` |
| `utilities.css` | utilities | `.visually-hidden`, weight modifiers (`.weight-*`), `.text-muted`, `.text-accent`, `.caps` |

Weight, color, and case are modifiers on a type style, never new styles. Don't invent new sizes.

**Page grid:** `<main>` uses `.page-grid`, a three-column grid (`full`, `content`, `full`). Direct children go in the `content` column by default. Add `class="full-bleed"` (or `grid-column: full` in a module) to go edge to edge.

### Design tokens

Source of truth is `src/tokens/` in DTCG JSON, authored through Tokens Studio from Figma and compiled by Style Dictionary v5:

```
core.json    — primitives: color, font, space, radius, size, typography, width-page
light.json   — light semantic tokens: surface.*, text.*, action.*, border.*, stripe.*, cover.*, hero.*
dark.json    — dark overrides of the same names
$themes.json, $metadata.json — Tokens Studio metadata
```

`src/build-tokens.ts` (run by `dev`, `build`, `preview`, and `build:tokens`) writes three files to `src/styles/`:

- `tokens-light.css` — core plus light tokens on `:root`
- `tokens-system-dark.css` — dark overrides on `:root:not([data-theme="light"])`, loaded behind `@media (prefers-color-scheme: dark)`
- `tokens-dark.css` — dark overrides on `:root[data-theme="dark"]`, reserved for a future manual toggle

Never edit `tokens-*.css` by hand. Edit `src/tokens/*.json` and rebuild. Sizes in px are converted to rem, except `hero.*` and `radius.pill`.

In components, prefer the semantic tokens (`--surface-page`, `--text-primary`, `--text-accent`, `--action-primary-bg`, `--stripe-1`…) and the type and space tokens. Don't hardcode hex values.

**Dark mode** follows the OS with no JS and no toggle. Don't set `data-theme` from a script unless adding a real toggle, because a fixed attribute overrides the OS preference. Use `light-dark()` for one-off values.

---

## Brand and layout principles

The look is ’70s California retro: flat shapes, color blocks, and stripes, built in CSS and SVG. The home hero illustration is SVG, and `Stripes` and `Dot` carry the sun-stripe motif using the `--stripe-*` and `--hero-*` tokens.

1. **Type does the work.** Whitespace and weight are the layout tools. No cards with visible borders as a default layout pattern.
2. **Color comes from tokens only.** Use the semantic tokens. The accent is `--text-accent`. Don't add new colors.
3. **Dividers are `1px solid` using a border token.** The stripe motif is the only decorative bar, via `Stripes`.
4. **Nav is minimal.** Logo left, links right.
5. **Accessibility is a requirement.** Keep the skip link, one `h1` per page, real landmarks, descriptive alt text, visible focus, and `prefers-reduced-motion` guards on transitions.
6. **Minimal JavaScript.** The footer says "barely any JavaScript". The only client script is the About gallery lightbox.

### Logo

`Brad` in Fraunces Bold followed by the `Dot` component (a small sun-striped circle). It lives in `Nav.astro` and links to `/`.

---

## Voice and copy tone

- Warm, direct, slightly witty — not corporate, not overly casual
- First person, present tense where possible
- Avoid apologetic or hedging language
- Oxford commas. Em dashes where appropriate. Curly apostrophes and quotes (’ “ ”), never straight ones, in visible copy and alt text
- En dashes for ranges (`2019–2022`)
- Spelling: "website", "front-end" (lowercase mid-sentence, "Front-end" at the start of a title or sentence), "design engineer"
- The sabbatical (2022–present) is framed as intentional — not a gap to explain

---

## About Brad (for copy reference)

- 18+ years of front-end experience, self-taught with an Industrial Design background
- Sweet spot: UI architecture, design systems, accessibility, performance
- Most recent role: founding Design Systems Engineer at Gusto (2019–2022)
  - First dedicated front-end engineer in an all-full-stack org
  - Led brand refresh, co-built the Workbench design system, owned the docs site
- Prior: Jawbone Health, Jawbone, CBS Interactive (GameSpot, Giant Bomb)
- Currently based in San Francisco; looking for design or front-end engineering roles
- Certificated private pilot, pursuing commercial certificate
- Partner: James (SF Symphony oboist)
- Interests: aviation, cycling, nature, travel, finance, the arts, animal conservation

---

## Design reference

Figma file: https://www.figma.com/design/mkxAZyBCCGWs6iINaSqdaN

Inspiration:

- https://lai.nz/ — document simplicity, no ornamentation
- https://www.terrygodier.com/ — text-first, personality, near-zero chrome

---

## Things to avoid

- No CSS frameworks (no Tailwind, no Bootstrap)
- No JavaScript unless genuinely necessary for interaction
- No new gradients, drop shadows, or decorative background textures beyond the existing stripe and sun motif
- No manual Google Fonts `<link>` tags — use Astro's `Font` component
- Don't hardcode hex values in component styles — use token variables
- Don't edit generated token CSS files (`tokens-*.css`) — regenerate via `npm run build:tokens`
- Don't copy a page description from another page, or exceed 160 characters
- Don't reintroduce the Now page or the podcasts/TV collections
