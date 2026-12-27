# Architecture Overview

**Navigation:** [Documentation Home](../index.md) → [Architecture](./README.md) → Overview

---

## Table of Contents

- [Introduction](#introduction)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [High-Level Architecture](#high-level-architecture)
- [Core Patterns](#core-patterns)
- [See Also](#see-also)
- [Next Steps](#next-steps)

---

## Introduction

This is the portfolio website of **Simon Stijnen**: projects, achievements, skills,
experience and a printable resume. It is a Next.js 16 App Router application that is
almost entirely statically generated at build time from files in the repository. There
is no database or CMS: projects are Markdown files, achievements are JSON files and resume
data lives in TypeScript modules.

---

## Tech Stack

| Area          | Technology                                                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router, React Server Components), React 19, TypeScript                                                           |
| Styling       | Tailwind CSS 4 (`@tailwindcss/postcss`, `@tailwindcss/typography`), `next-themes` for dark mode                                  |
| UI components | shadcn/ui (Radix UI primitives) in `components/ui/`, `lucide-react` icons, `motion`                                              |
| Content       | `gray-matter` (YAML frontmatter), `remark`/`rehype` (GFM, emoji, smartypants, `rehype-pretty-code`)                              |
| Interactive   | `embla-carousel-react` (project media), `@tanstack/react-table` (skills table), `three` + `@react-three/fiber` (hero background) |
| Images        | `next/image` with `sharp`                                                                                                        |
| Analytics     | Google Analytics 4 / Google Tag Manager                                                                                          |
| Resume PDF    | Puppeteer (`scripts/generate-resume-pdf.ts`, runs as `postbuild`)                                                                |
| Quality       | Jest + Testing Library, ESLint 9, Prettier (Tailwind plugin), Husky + lint-staged                                                |
| Deployment    | Docker (`output: "standalone"`), GitHub Actions; documentation built with MkDocs                                                 |

`npm run dev` uses Turbopack; `npm run build:analyze` builds with webpack for the bundle
analyzer. See [Configuration Reference](./06-configuration.md) for `next.config.ts`.

---

## Key Features

- **Home page** (`app/page.tsx`): hero with animated Beams background, about, experience
  and education timelines (`lib/data/experience.ts`), featured projects, skills table,
  achievements.
- **Projects** (`/projects`, `/projects/[slug]`): all projects plus a detail page per
  Markdown file with media carousel, rendered description, related projects and JSON-LD.
- **Skills**: generated from project `technologies` (`lib/skills.ts`), no separate source.
- **Resume** (`/resume`): print-friendly CV built from the same data; exported to
  `public/download/resume.pdf` after every build.
- **SEO**: per-page metadata via `pageMetadata()` (`lib/metadata.ts`), structured data,
  `sitemap.ts`, `robots.ts` and an `/llms.txt` route.
- **GitHub banner**: `/api/github-banner.svg` renders a light/dark SVG profile banner.
- **Privacy**: cookie banner and consent state (`components/consent/`), privacy page at
  `/privacy`.
- **Request logging**: `proxy.ts` can post each page request to a webhook
  (configured in `middleware/config.ts`).

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Content (repository)"
        MD[content/projects/*.md]
        AchJSON[content/achievements/*.json]
        TSData[lib/data/experience.ts, resume.ts]
        Img[public/images/]
        Media[GitHub release 'media': videos]
    end

    subgraph "Data layer (lib/)"
        LP[projects.ts]
        LA[achievements.ts]
        LS[skills.ts]
        LM[metadata.ts / config.ts / navigation.ts]
    end

    subgraph "App Router (app/)"
        Layout[layout.tsx]
        Pages[page.tsx, projects/, resume/, privacy/]
        Routes[sitemap.ts, robots.ts, llms.txt, api/github-banner.svg]
    end

    subgraph "Components"
        Server[Server components: project card, related projects, structured data, footer]
        Client[Client components: header, timeline, achievement card, skills table, carousel, Beams, consent, analytics]
    end

    Proxy[proxy.ts] -.-> Pages
    MD --> LP
    AchJSON --> LA
    LP --> LS
    LP --> Pages
    LA --> Pages
    LS --> Pages
    TSData --> Pages
    LM --> Layout
    LM --> Pages
    Pages --> Server
    Pages --> Client
    Layout --> Client
    Routes --> LP
    Img --> Server
    Media --> Pages
```

### Request Flow

All project slugs are known at build time (`generateStaticParams`, `dynamicParams = false`),
so pages are served as prebuilt HTML and unknown slugs return 404 without rendering.

```mermaid
sequenceDiagram
    participant Browser
    participant Proxy as proxy.ts
    participant Next as Next.js server
    participant Webhook

    Browser->>Proxy: GET /projects/my-project
    Proxy-->>Webhook: POST request info (background, if configured)
    Proxy->>Next: NextResponse.next()
    alt slug generated at build time
        Next-->>Browser: prebuilt HTML
    else unknown slug
        Next-->>Browser: 404 (app/not-found.tsx)
    end
```

---

## Core Patterns

- **Server-first**: pages and data functions run on the server at build time. Only
  interactive pieces are `"use client"` components (header, timeline, achievement card,
  skills table, carousel, theme toggle, contact dialog, consent, analytics, Beams).
- **Lightweight client payloads**: the skills table receives `SkillProject` objects
  (`slug`, `title`, `order`), not full projects with their Markdown.
- **Lazy heavy code**: `components/beams-background.tsx` loads `Beams` (three.js) with
  `next/dynamic` and `ssr: false`, skips it on phones and with `prefers-reduced-motion`, stops it after 5 seconds and pauses it
  while out of view.
- **Shared helpers**: `isFeaturedProject()` (order 1–6), `getPrimaryImage()` and
  `isVideoFile()` in `lib/utils.ts`; `pageMetadata()` / `defaultOgImage` in
  `lib/metadata.ts`; header and footer links in `lib/navigation.ts`.
- **Cached reads**: `getProjects()` is wrapped in React `cache()`, so files are parsed once
  per render pass.
- **Absolute imports** with the `@/` prefix everywhere.

---

## See Also

Related documentation:

- **[Directory Structure](./02-directory-structure.md)** - Complete project file organization
- **[Data Flow](./03-data-flow.md)** - How data moves through the application
- **[Routing & Navigation](./04-routing-navigation.md)** - App Router and page structure
- **[Conventions](./05-conventions.md)** - Coding standards and best practices
- **[Configuration Reference](./06-configuration.md)** - All config files explained

---

## Next Steps

1. **Understand the structure**: Read [Directory Structure](./02-directory-structure.md) to learn how files are organized
2. **Learn data flow**: Review [Data Flow](./03-data-flow.md) to understand content management
3. **Add content**: See [Adding New Projects](../03-content/06-adding-projects.md) to contribute
4. **Development setup**: Follow [Development Guide](../04-development/02-development-workflow.md) to start coding

---

[← Back to Architecture Index](./README.md) | [Documentation Home](../index.md)
