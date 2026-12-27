# Content Management System Overview

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > CMS Overview

---

## Table of Contents

- [Introduction](#introduction)
- [Content Flow](#content-flow)
- [Directory Structure](#directory-structure)
- [Content Types](#content-types)
- [Key Behaviour](#key-behaviour)
- [Build-Time Generation](#build-time-generation)
- [See Also](#see-also)

---

## Introduction

The portfolio has no database or headless CMS. All content lives in the repository:

- **Projects**: Markdown files with YAML frontmatter in `content/projects/<slug>.md`
- **Achievements**: JSON files in `content/achievements/<slug>.json`
- **Skills**: not stored anywhere; generated from the `technologies` of all projects

The file name (without extension) is the slug. Data access functions in `lib/` read these
files on the server and return typed objects to the pages.

---

## Content Flow

```mermaid
graph LR
    A["content/projects/*.md"] -->|gray-matter + remark/rehype| B["lib/projects.ts<br/>getProjects()"]
    C["content/achievements/*.json"] -->|JSON.parse| D["lib/achievements.ts<br/>getAchievements()"]
    B --> E["lib/skills.ts<br/>getSkills()"]
    B --> F[Pages]
    D --> F
    E --> F
    F --> G[Static HTML at build time]
```

1. `getProjects()` reads every `.md` file in `content/projects/`, parses the frontmatter with
   `gray-matter` and renders the Markdown body to HTML (`remark-gfm`, `remark-emoji`,
   `remark-smartypants`, `rehype-raw`, `rehype-pretty-code`).
2. `getAchievements()` reads every `.json` file in `content/achievements/`.
3. `getSkills()` derives skills from the project technologies.
4. Server components in `app/` call these functions; Next.js pre-renders the pages at build
   time.

---

## Directory Structure

```
content/
├── projects/
│   ├── project.md.template   # copy this to start a new project
│   ├── pop-a-loon.md
│   └── ...
└── achievements/
    ├── ccna-1.json
    └── ...

public/images/
├── projects/<slug>/          # project images (videos are GitHub Release assets)
└── logos/                    # achievement logos

lib/
├── projects.ts               # Project, ProjectImage, getProjects(), ...
├── achievements.ts           # Achievement, AchievementImage, getAchievements()
├── skills.ts                 # Skill, SkillProject, getSkills(), generateSkillId()
├── utils.ts                  # isVideoFile(), isFeaturedProject(), getPrimaryImage()
└── metadata.ts               # pageMetadata(), defaultOgImage
```

---

## Content Types

### Projects

Markdown body = the full project description; frontmatter = metadata (`title`,
`shortDescription`, `technologies`, `images`, `cover`, `demoUrl`, `githubUrl`, `order`,
`activeUsers`). Files without a `title` are skipped. See [Adding Projects](./06-adding-projects.md) and the
[frontmatter reference](./02-json-schema.md#project-frontmatter).

Used on: home page (featured only), `/projects`, `/projects/[slug]`, `/resume`, sitemap and
`/llms.txt`.

### Achievements

JSON with `title`, `issuer`, `date`, `type` (`certification` | `award` | `achievement`) and
optional `description`, `link`, `image`, `order`. See
[Adding Achievements](./07-adding-achievements.md) and the
[achievement schema](./02-json-schema.md#achievement-schema).

Used on: home page, `/resume` and `/llms.txt`.

### Skills (generated)

Every distinct technology name becomes a `Skill` with the projects that use it. Shown in the
skills table on the home page; `/resume` shows a selection of top skills. See [Skills Generation](./05-skills-generation.md).

---

## Key Behaviour

| Behaviour            | Where                                | Rule                                                                                       |
| -------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------ |
| Slug                 | `lib/projects.ts`, `achievements.ts` | File name without `.md` / `.json`.                                                         |
| Project sorting      | `getProjects()`                      | Projects with `order` first (ascending), then the rest alphabetically by title.            |
| Featured projects    | `isFeaturedProject()`                | `order` between 1 and 6.                                                                   |
| Achievement sorting  | `getAchievements()`                  | Achievements with `order` first (ascending), then the rest by `date`, newest first.        |
| Related projects     | `components/related-projects.tsx`    | Up to 3 other projects sharing at least one technology, in `getProjects()` order.          |
| Videos               | `isVideoFile()`                      | `src` ending in `.mp4`, `.webm` or `.mov`; hosted as assets of the GitHub release `media`. |
| Social / JSON-LD img | `getPrimaryImage()`                  | First non-video image of a project; falls back to `defaultOgImage` (`/images/og.jpg`).     |
| Last modified        | `getProjects()`                      | File modification time of the `.md` file (used in the sitemap).                            |

---

## Build-Time Generation

`app/projects/[slug]/page.tsx` exports `generateStaticParams()` (one page per project) and
`dynamicParams = false`, so an unknown slug is a 404. Adding or renaming a content file
therefore requires a rebuild in production; in `npm run dev` restart the dev server if a new
file does not show up.

`getProjects()` is wrapped in React `cache()`, so the files are read and rendered once per
render pass even when several functions (`getFeaturedProjects()`, `getProjectBySlug()`,
`getSkills()`) call it.

---

## See Also

- [Frontmatter & JSON Schema](./02-json-schema.md)
- [TypeScript Interfaces](./03-typescript-interfaces.md)
- [Data Fetching API](./04-data-fetching.md)
- [Adding Projects](./06-adding-projects.md)
- [Adding Achievements](./07-adding-achievements.md)

---

**Related Files**: `content/`, `lib/projects.ts`, `lib/achievements.ts`, `lib/skills.ts`,
`lib/utils.ts`
