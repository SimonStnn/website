# Data Flow

**Navigation:** [Documentation Home](../index.md) → [Architecture](./README.md) → Data Flow

---

## Table of Contents

- [Overview](#overview)
- [Content-to-Component Pipeline](#content-to-component-pipeline)
- [Data Access Layer](#data-access-layer)
- [Skills Generation Flow](#skills-generation-flow)
- [Image and Video Handling](#image-and-video-handling)
- [Detailed Sequence Diagrams](#detailed-sequence-diagrams)
- [See Also](#see-also)
- [Next Steps](#next-steps)

---

## Overview

All content lives in the repository and is read from disk by server code in `lib/` while
pages are generated at build time. There is no database and no runtime content API.

| Source                                         | Format                              | Read by                    |
| ---------------------------------------------- | ----------------------------------- | -------------------------- |
| `content/projects/<slug>.md`                   | YAML frontmatter + Markdown         | `lib/projects.ts`          |
| `content/achievements/<slug>.json`             | JSON                                | `lib/achievements.ts`      |
| Project `technologies`                         | (derived)                           | `lib/skills.ts`            |
| `lib/data/experience.ts`, `lib/data/resume.ts` | TypeScript constants                | imported directly by pages |
| `lib/config.ts`                                | `NEXT_PUBLIC_*` env vars + defaults | layout, pages, metadata    |

### Key Principles

- **File name = slug** for projects and achievements.
- **Invalid files are skipped**, not fatal: a parse error or missing `title` is logged and
  the file is left out.
- **Server-only reads**: `fs` is only used in `lib/` functions called from server
  components and route handlers; client components get plain props.

---

## Content-to-Component Pipeline

```mermaid
graph LR
    MD[content/projects/*.md] -->|gray-matter + remark/rehype| LP[getProjects]
    JSON[content/achievements/*.json] -->|JSON.parse| LA[getAchievements]
    LP --> LS[getSkills]
    LP --> Home[app/page.tsx]
    LP --> List[app/projects/page.tsx]
    LP --> Detail["app/projects/[slug]/page.tsx"]
    LP --> Other[sitemap.ts, llms.txt, resume]
    LA --> Home
    LS --> Home
    Home --> Cards[ProjectCard, AchievementCard, SkillsDataTable]
    Detail --> Media[Carousel, RelatedProjects, ProjectStructuredData]
```

### Example: Rendering a Project

1. `generateStaticParams()` in `app/projects/[slug]/page.tsx` returns one slug per `.md`
   file; with `dynamicParams = false` other slugs are a 404.
2. `generateMetadata()` calls `getProjectBySlug(slug)` and builds title, description,
   canonical URL and Open Graph image with `pageMetadata()`; the image is
   `getPrimaryImage(project.images)` or `defaultOgImage`.
3. The page fetches the project and the full list (`getProjects()`, cached), renders the
   media (carousel or single item), `contentHtml`, the action buttons, JSON-LD and related
   projects (projects sharing at least one technology, max. 3).

---

## Data Access Layer

### Projects (`lib/projects.ts`)

`getProjects()` (wrapped in React `cache()`):

1. Reads `content/projects/` and keeps files ending in `.md` (so
   `project.md.template` is ignored).
2. Parses each file with `gray-matter`; the body is converted to HTML with
   `remark` → `remark-gfm`, `remark-emoji`, `remark-smartypants` → `remark-rehype`
   (`allowDangerousHtml`) → `rehype-raw` → `rehype-pretty-code` → `rehype-stringify`.
3. Skips the file if parsing fails, the frontmatter is not an object or `title` is
   missing.
4. Builds a `Project`: optional fields get defaults (`shortDescription: ""`,
   `technologies: []`, `images: []`), `lastModified` comes from the file's mtime.
5. Sorts: projects with `order` first (ascending), then the rest by title.

```typescript
export interface Project {
  slug: string;
  lastModified: Date;
  title: string;
  shortDescription: string;
  content: string; // raw Markdown body
  contentHtml: string; // rendered HTML
  technologies: string[];
  images: ProjectImage[]; // { src, alt } — images and videos
  demoUrl?: string;
  githubUrl?: string;
  order?: number;
}
```

Helpers: `getFeaturedProjects()` (filter with `isFeaturedProject()`, i.e. `order` 1–6) and
`getProjectBySlug(slug)`.

### Achievements (`lib/achievements.ts`)

`getAchievements()` returns `[]` when the folder is missing, reads every `.json` file,
skips files that do not parse to an object, adds the `slug` and sorts by `order`, then by
`date` (newest first). Fields: `title`, `issuer`, `date`, `type`
(`"certification" | "award" | "achievement"`), optional `description`, `link`, `image`,
`order`. The JSON is not validated beyond being an object.

### Static data

`lib/data/experience.ts` (work experience and education timelines) and
`lib/data/resume.ts` (bio, references, soft skills, `suggestedSkills`, `topSkillsCount`)
are plain TypeScript modules used by the home page and `/resume`.

---

## Skills Generation Flow

```mermaid
graph LR
    P[getProjects] --> T[each technology]
    T --> ID[generateSkillId]
    ID -->|new ID| N[new Skill]
    ID -->|existing ID| A[add SkillProject unless slug already present]
    N --> S[sort by name]
    A --> S
```

Each `Skill` has an `id`, a `name` and `projects: SkillProject[]` (`slug`, `title`,
`order` only). See [Skills Generation](../03-content/05-skills-generation.md) for details.

---

## Image and Video Handling

- Project `images` entries are `{ src, alt }`; `src` is a path under `public/` or an
  absolute URL (allowed hosts in `next.config.ts`).
- `isVideoFile()` (extension `.mp4`, `.webm`, `.mov`) decides between `<video>` and
  `next/image`. Videos are GitHub Release assets (tag `media`), not repository files.
- On the project page only the first item is preloaded; videos (`AutoplayVideo`) play only
  while their slide is visible.
- Open Graph and JSON-LD use the `cover` or else the first non-video item (`getPrimaryImage()`), with
  `/images/og.jpg` as fallback. Project cards (`components/project-card.tsx`) use the
  `cover` or else the first non-video item, and show a decorative icon without either.

See [Image Handling](../03-content/08-image-handling.md) and
[Video Support](../03-content/09-video-support.md).

---

## Detailed Sequence Diagrams

### Build Time

```mermaid
sequenceDiagram
    participant Build as next build
    participant Page as app/ pages
    participant Lib as lib/projects.ts
    participant FS as content/

    Build->>Page: generateStaticParams()
    Page->>Lib: getProjects()
    Lib->>FS: read *.md
    FS-->>Lib: frontmatter + Markdown
    Lib-->>Page: Project[] (sorted, HTML rendered)
    Page-->>Build: one slug per project
    loop each route
        Build->>Page: render page + metadata
        Page->>Lib: getProjects() / getProjectBySlug() (cached)
        Page-->>Build: static HTML
    end
    Build->>Build: postbuild: generate-resume-pdf.ts → public/download/resume.pdf
```

### Home Page

```mermaid
sequenceDiagram
    participant Home as app/page.tsx
    participant Lib as lib/
    participant UI as Components

    Home->>Lib: getFeaturedProjects()
    Home->>Lib: getAchievements()
    Home->>Lib: getSkills()
    Lib-->>Home: Project[], Achievement[], Skill[]
    Home->>UI: ProjectCard per featured project
    Home->>UI: Timeline (lib/data/experience.ts)
    Home->>UI: SkillsDataTable data={skills} (client)
    Home->>UI: AchievementCard per achievement (client)
```

### Skills Table (Client-Side)

`SkillsDataTable` receives the full `Skill[]` as props. Searching, sorting (default: most
projects first) and pagination (5 per page) happen in the browser with
`@tanstack/react-table`; no further requests are made. The row menu links to
`/projects/<slug>`, split into featured and other projects.

---

## See Also

Related documentation:

- **[Architecture Overview](./01-overview.md)** - High-level architecture patterns
- **[Directory Structure](./02-directory-structure.md)** - Where data files live
- **[Routing & Navigation](./04-routing-navigation.md)** - How routes access data
- **[Adding New Projects](../03-content/06-adding-projects.md)** - Step-by-step content creation
- **[Data Access API](../03-content/04-data-fetching.md)** - Complete function reference

---

## Next Steps

1. **Add content**: Follow [Adding New Projects](../03-content/06-adding-projects.md) to create projects
2. **Understand routing**: Read [Routing & Navigation](./04-routing-navigation.md) for page generation
3. **Explore components**: See [Component Reference](../02-features/01-components-overview.md) for UI patterns
4. **Learn conventions**: Review [Conventions](./05-conventions.md) for best practices

---

[← Back to Architecture Index](./README.md) | [Documentation Home](../index.md)
