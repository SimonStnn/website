# Directory Structure

**Navigation:** [Documentation Home](../index.md) → [Architecture](./README.md) → Directory Structure

---

## Table of Contents

- [Overview](#overview)
- [Root Level](#root-level)
- [Application Code](#application-code)
- [Content and Assets](#content-and-assets)
- [Tests](#tests)
- [Directory Reference](#directory-reference)
- [See Also](#see-also)
- [Next Steps](#next-steps)

---

## Overview

### Directory Tree

```text
website/
├── app/                        # Next.js App Router (routes, layouts, route handlers)
│   ├── layout.tsx              # Root layout: fonts, metadata, providers, header/footer
│   ├── page.tsx                # Home page
│   ├── globals.css             # Tailwind CSS 4 + theme tokens
│   ├── error.tsx / not-found.tsx
│   ├── sitemap.ts / robots.ts  # /sitemap.xml and /robots.txt
│   ├── projects/
│   │   ├── page.tsx            # /projects
│   │   └── [slug]/page.tsx     # /projects/<slug>
│   ├── resume/                 # /resume (page.tsx + cv.css)
│   ├── privacy/page.tsx        # /privacy
│   ├── llms.txt/route.ts       # /llms.txt
│   └── api/github-banner.svg/route.ts
│
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── layout/                 # header.tsx, footer.tsx
│   ├── meta/                   # analytics.tsx, structured-data.tsx, project-structured-data.tsx
│   ├── consent/                # ConsentProvider, CookieBanner, CookieSettingsButton
│   ├── cv/                     # print-button.tsx, resume-download-button.tsx
│   ├── icons/                  # GitHub, LinkedIn, file-download icons
│   ├── Beams.tsx               # three.js background (loaded via beams-background.tsx)
│   └── *.tsx                   # project-card, achievement-card, skills-data-table, timeline, ...
│
├── lib/
│   ├── projects.ts             # Markdown projects → Project
│   ├── achievements.ts         # JSON achievements → Achievement
│   ├── skills.ts               # Skills derived from project technologies
│   ├── data/                   # experience.ts, resume.ts (CV data)
│   ├── metadata.ts             # pageMetadata(), defaultOgImage
│   ├── navigation.ts           # Header/footer navigation
│   ├── config.ts               # siteConfig, analyticsConfig, appConfig
│   ├── file-download.ts        # Download response helpers
│   └── utils.ts                # cn(), isVideoFile(), isFeaturedProject(), getPrimaryImage()
│
├── content/
│   ├── projects/               # <slug>.md + project.md.template
│   └── achievements/           # <slug>.json
│
├── public/                     # Static files (images, fonts, favicon, download/resume.pdf)
├── proxy.ts                    # Request proxy (Next.js 16 replacement for middleware.ts)
├── middleware/config.ts        # Webhook configuration used by proxy.ts
├── scripts/generate-resume-pdf.ts  # postbuild: /resume → public/download/resume.pdf
├── tests/                      # Jest tests (mirrors app/, components/, lib/)
├── __mocks__/                  # Jest stubs for the remark/rehype packages
├── docs/                       # This documentation (MkDocs)
├── config/mkdocs/              # mkdocs.yml, Dockerfile and stylesheet for the docs site
│
├── .github/workflows/          # website.build.yml, docs.build.yaml
├── .husky/                     # pre-commit, commit-msg
├── .devcontainer/ .vscode/ .claude/
├── next.config.ts  tsconfig.json  tailwind.config.ts  postcss.config.mjs
├── eslint.config.mjs  .prettierrc.json  .prettierignore  .markdownlint.json
├── jest.config.js  jest.setup.js  components.json
├── Dockerfile  docker-compose.yml  .dockerignore
├── package.json  package-lock.json  .env.example
├── README.md
└── AGENTS.md                   # Instructions for AI coding agents
```

---

## Root Level

| File                                       | Purpose                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `package.json`                             | Dependencies, npm scripts, lint-staged config                                |
| `next.config.ts`                           | Image hosts, standalone output, security headers, bundle analyzer            |
| `proxy.ts`                                 | Runs on page requests; optional webhook logging                              |
| `tsconfig.json`                            | TypeScript options and the `@/` path alias                                   |
| `tailwind.config.ts`, `postcss.config.mjs` | Tailwind CSS 4 setup                                                         |
| `eslint.config.mjs`, `.prettierrc.json`    | Linting and formatting                                                       |
| `jest.config.js`, `jest.setup.js`          | Test runner configuration                                                    |
| `components.json`                          | shadcn/ui generator settings                                                 |
| `Dockerfile`, `docker-compose.yml`         | Website image; compose services `website` (port 3000) and `docs` (port 8000) |
| `.env.example`                             | Template for environment variables                                           |
| `README.md`                                | Project overview and quick start                                             |
| `AGENTS.md`                                | Instructions for AI coding agents                                            |

Details: [Configuration Reference](./06-configuration.md).

---

## Application Code

### `app/`

Each folder is a route segment; `page.tsx` makes it a page and `route.ts` a route handler.

| Route                         | File                                 | Notes                                                   |
| ----------------------------- | ------------------------------------ | ------------------------------------------------------- |
| `/`                           | `app/page.tsx`                       | Hero, projects, experience, skills, about, achievements |
| `/projects`                   | `app/projects/page.tsx`              | All projects                                            |
| `/projects/<slug>`            | `app/projects/[slug]/page.tsx`       | Static params from `getProjects()`; unknown slugs 404   |
| `/resume`                     | `app/resume/page.tsx`                | Print-friendly CV                                       |
| `/privacy`                    | `app/privacy/page.tsx`               | Privacy policy                                          |
| `/llms.txt`                   | `app/llms.txt/route.ts`              | Static text summary for LLMs                            |
| `/api/github-banner.svg`      | `app/api/github-banner.svg/route.ts` | Dynamic SVG banner                                      |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts`    |                                                         |

See [Routing & Navigation](./04-routing-navigation.md).

### `components/`

- `ui/`: shadcn/ui primitives (badge, button, card, carousel, dialog, dropdown-menu, input,
  navigation-menu, separator, sheet, skeleton, table, tabs, tooltip).
- `layout/`: header (desktop menu + mobile sheet) and footer, both driven by
  `lib/navigation.ts`.
- `meta/`: analytics scripts and JSON-LD structured data.
- `consent/`: cookie consent state and banner.
- `cv/`: resume print and download buttons.
- Feature components at the top level: `project-card`, `related-projects`,
  `achievement-card`, `skills-data-table`, `technology-badges`, `timeline`, `contact-dialog`,
  `email-copy-button`, `social-link`, `theme-toggle`, `copyright`, `ShinyText`,
  `beams-background` + `Beams`.

### `lib/`

| File                 | Exports (main)                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `projects.ts`        | `Project`, `ProjectImage`, `getProjects()`, `getFeaturedProjects()`, `getProjectBySlug()` |
| `achievements.ts`    | `Achievement`, `getAchievements()`                                                        |
| `skills.ts`          | `Skill`, `SkillProject`, `getSkills()`, `generateSkillId()`                               |
| `data/experience.ts` | Work experience and education entries                                                     |
| `data/resume.ts`     | Bio, references, soft skills, suggested resume skills                                     |
| `metadata.ts`        | `pageMetadata()`, `defaultOgImage`, `siteName`                                            |
| `navigation.ts`      | `mainNavigation`, `footerNavigation`, `footerLegalLinks`                                  |
| `config.ts`          | `siteConfig`, `analyticsConfig`, `appConfig`                                              |
| `file-download.ts`   | `createFileDownloadResponse()`, `getContentType()`                                        |
| `utils.ts`           | `cn()`, `isVideoFile()`, `isFeaturedProject()`, `getPrimaryImage()`                       |

---

## Content and Assets

```text
content/
├── projects/
│   ├── project.md.template     # copy this to start a new project
│   └── <slug>.md               # YAML frontmatter + Markdown description
└── achievements/
    └── <slug>.json

public/
├── images/
│   ├── projects/<slug>/        # project screenshots
│   ├── logos/                  # company, school and issuer logos
│   └── hero.jpg, og.jpg, profile-meta.jpg, github-banner-portrait.webp
├── fonts/domine-latin.woff2    # used by the GitHub banner route
├── download/resume.pdf         # generated after each build
├── favicon.ico
└── site.webmanifest
```

Project videos are not in `public/`: they are assets of the GitHub release `media` (see
[Video Support](../03-content/09-video-support.md)).

---

## Tests

`tests/` mirrors the source tree: `tests/app/`, `tests/components/`, `tests/lib/`,
`tests/middleware/` and `tests/proxy.test.ts`, plus shared data in `tests/fixtures/`.
See [Testing](../04-development/07-testing.md).

---

## Directory Reference

| I want to…                      | Go to                                          |
| ------------------------------- | ---------------------------------------------- |
| Add or edit a project           | `content/projects/<slug>.md`                   |
| Add an achievement              | `content/achievements/<slug>.json`             |
| Change experience / resume data | `lib/data/`                                    |
| Change menu or footer links     | `lib/navigation.ts`                            |
| Change site name, URLs, socials | `lib/config.ts` (via `NEXT_PUBLIC_*` env vars) |
| Add a page                      | `app/<route>/page.tsx`                         |
| Add a shadcn component          | `components/ui/`                               |

**Naming**: kebab-case for slugs, routes and most component files; a few components use
PascalCase file names (`Beams.tsx`, `ShinyText.tsx`, `components/consent/*`). Always import
with the `@/` alias.

---

## See Also

Related documentation:

- **[Architecture Overview](./01-overview.md)** - High-level architecture and tech stack
- **[Data Flow](./03-data-flow.md)** - How data moves through directories
- **[Routing & Navigation](./04-routing-navigation.md)** - How `app/` directory maps to routes
- **[Conventions](./05-conventions.md)** - File naming and code standards
- **[Configuration Reference](./06-configuration.md)** - Detailed config file documentation

---

## Next Steps

1. **Understand routing**: Read [Routing & Navigation](./04-routing-navigation.md) to see how `app/` becomes routes
2. **Learn data flow**: Study [Data Flow](./03-data-flow.md) to understand content → component pipeline
3. **Add content**: Follow [Adding New Projects](../03-content/06-adding-projects.md) to create content
4. **Explore components**: Review [Component Reference](../02-features/01-components-overview.md) for component API

---

[← Back to Architecture Index](./README.md) | [Documentation Home](../index.md)
