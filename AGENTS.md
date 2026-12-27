# AI Agent Instructions for Simon Stijnen Portfolio

## Architecture Overview

Next.js 16 portfolio (app router, React 19, Tailwind CSS 4, shadcn/ui). Content lives in `content/`, is read at build time by data functions in `lib/`, and is rendered by server components in `app/`.

- **Data Flow**: Markdown + YAML frontmatter (`content/projects/*.md`) and JSON (`content/achievements/*.json`) → data functions and interfaces (`lib/projects.ts`, `lib/achievements.ts`) → components (`components/project-card.tsx`, `components/achievement-card.tsx`) → pages (`app/page.tsx`, `app/projects/[slug]/page.tsx`)
- **Skills Generation**: `lib/skills.ts` derives skills from project technologies. `Skill.projects` holds only `{ slug, title, order }` so no markdown/HTML is sent to client components.
- **Key Directories**:
  - `content/projects/`: one `<slug>.md` per project (template: `project.md.template`)
  - `content/achievements/`: one JSON file per achievement
  - `lib/`: data access, types and helpers (`utils.ts`, `config.ts`, `metadata.ts`, `navigation.ts`)
  - `lib/data/`: resume/experience data (`experience.ts`, `resume.ts`) for the home page and `/resume`
  - `components/ui/`: shadcn/ui components (new-york style, slate base color)
  - `public/images/projects/{slug}/`: project images
  - `proxy.ts` + `middleware/config.ts`: Next 16 proxy (formerly middleware) with optional, non-blocking request webhook

## Adding New Content

To add a project:

1. Copy `content/projects/project.md.template` to `content/projects/{slug}.md`
2. Frontmatter: `title` (required), `shortDescription`, `technologies[]`, `images[]`, `cover?` (16:9 card image), `demoUrl?`, `githubUrl?`, `order?`, `activeUsers?` (fills `{activeUsers}` in the texts); the Markdown body is the description
3. Images go in `public/images/projects/{slug}/`: `images: [{ src: "/images/projects/{slug}/image.webp", alt: "..." }]`
4. Videos are not stored in the repo: upload them to the GitHub release with tag `media` and use the download URL as `src`

Achievements are JSON files in `content/achievements/` (see `lib/achievements.ts` for the fields).

## Developer Workflows

- **Development**: `npm run dev` (Turbopack)
- **Build**: `npm run build` (standalone output for Docker); `postbuild` generates `public/download/resume.pdf` from `/resume` with Puppeteer
- **Linting**: `npm run lint` (`eslint .`, flat config with next/core-web-vitals, next/typescript, prettier)
- **Formatting**: `npm run format` (Prettier with Tailwind class sorting plugin)
- **CI Check**: `npm run ci:check` (lint + format check + typecheck)
- **Testing**: `npm test` (Jest with jsdom); type-check tests with `npx tsc -p tsconfig.test.json`
- **Docker**: `docker compose up -d website` (port 3000), `docker compose up -d docs` (MkDocs, port 8000)
- **Build Analysis**: `npm run build:analyze` (bundle analyzer, webpack)

## Code Patterns

- **Component Imports**: Use `@/components/ui/*` for shadcn components
- **Imports**: Always use absolute imports with `@/` prefix, never relative imports like `./` or `../`
- **Featured Projects**: `isFeaturedProject()` in `lib/utils.ts` (`order` 1-6); projects sort by `order`, then alphabetically
- **Media**: `isVideoFile()` and `getPrimaryImage()` from `lib/utils.ts`; use `next/image` with `sizes`
- **Metadata**: Use `pageMetadata()` from `lib/metadata.ts` for every page (own canonical, Open Graph and Twitter data)
- **Navigation**: Header and footer links come from `lib/navigation.ts`
- **Environment Config**: Site and author facts are hardcoded in `lib/config.ts`; only the phone number, analytics IDs and webhook come from environment variables, see `.env.example`
- **Analytics**: GA4 and GTM render from `components/meta/analytics.tsx`. `components/consent/ConsentProvider.tsx` stores the cookie choice in `localStorage` and `CookieBanner.tsx` asks for it. Known issue: `analytics.tsx` does not check consent yet, although `app/privacy/page.tsx` promises it; this is planned to be fixed separately.
- **Colors**: `text-link` for text links and icons (not `text-primary`); focus rings use a solid `ring-ring`, and green surfaces set `[--ring:var(--ring-on-primary)]`; remove outlines with `focus-visible:outline-hidden`, never `outline-none` (forced colors). `.dark` and `dark:` apply on screen only, so pages print light
- **Heavy client code**: Keep three.js out of the main bundle (`components/beams-background.tsx` loads `Beams` with `next/dynamic`, `ssr: false`); it is skipped on phones, with reduced motion and with data saving
- **Skills Table**: Uses @tanstack/react-table for sortable, filterable skills display
- **Related Projects**: Determined by shared technologies

## Conventions

- **File Naming**: Kebab-case for slugs, PascalCase for components
- **TypeScript**: Strict interfaces for data (e.g., `Project` in `lib/projects.ts`)
- **Styling**: Tailwind classes with `cn()` utility for conditional classes
- **Routing**: Dynamic routes like `app/projects/[slug]/page.tsx` (`dynamicParams = false`)
- **Git Hooks**: Husky + lint-staged auto-format on commit
- **Testing**: Jest setup in `jest.setup.js` fails tests on unexpected `console.warn`/`console.error`; shared fixtures in `tests/fixtures/`
- **CI/CD**: GitHub Actions on push/PR (lint, format, tests, build); builds the Docker image on the main-v2 branch

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
