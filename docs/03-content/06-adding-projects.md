# Adding Projects Guide

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > Adding Projects

---

## Table of Contents

- [Quick Start](#quick-start)
- [File Format](#file-format)
- [Frontmatter Fields](#frontmatter-fields)
- [Featured vs Regular Projects](#featured-vs-regular-projects)
- [Images](#images)
- [Videos](#videos)
- [Writing the Description](#writing-the-description)
- [Testing Your Project](#testing-your-project)
- [Troubleshooting](#troubleshooting)
- [See Also](#see-also)

---

## Quick Start

Projects are **Markdown files with YAML frontmatter** in `content/projects/`. The file name
(without `.md`) is the URL slug.

```bash
# 1. Copy the template (the file name becomes /projects/my-project)
cp content/projects/project.md.template content/projects/my-project.md

# 2. Add images
mkdir -p public/images/projects/my-project

# 3. Fill in the frontmatter and write the description, then check it locally
npm run dev   # open http://localhost:3000/projects/my-project
```

Use kebab-case for the file name: `task-manager-pro.md` → `/projects/task-manager-pro`.

---

## File Format

```markdown
---
title: "Task Manager Pro"
shortDescription: "One-sentence summary shown on the project card and in metadata."
technologies: ["TypeScript", "React", "Node.js"]
images:
  - src: /images/projects/task-manager-pro/dashboard.webp
    alt: "Dashboard with the task list and filters"
demoUrl: "https://example.com"
githubUrl: "https://github.com/SimonStnn/task-manager-pro"
order: 3
---

## Overview

The project description in full Markdown (GFM tables, code blocks, emoji shortcodes, ...).
```

The body below the frontmatter is rendered to HTML at build time by `lib/projects.ts`
(remark → rehype with `remark-gfm`, `remark-emoji`, `remark-smartypants` and
`rehype-pretty-code` for syntax highlighting).

---

## Frontmatter Fields

| Field              | Type             | Required | Notes                                                                    |
| ------------------ | ---------------- | -------- | ------------------------------------------------------------------------ |
| `title`            | string           | yes      | Files without a title are skipped (an error is logged during build).     |
| `shortDescription` | string           | no       | Card text, meta description and Open Graph description.                  |
| `technologies`     | string[]         | no       | Shown as badges and used to build the skills table and related projects. |
| `images`           | `{ src, alt }[]` | no       | Images and videos; order is the carousel order.                          |
| `demoUrl`          | string           | no       | "Live Demo" button.                                                      |
| `githubUrl`        | string           | no       | "View Code" button.                                                      |
| `order`            | number           | no       | 1–6 = featured (see below). Projects with an order sort first.           |

`lastModified` is not a frontmatter field: it is taken from the file's modification time
and used in the sitemap.

Keep technology names consistent across projects (`TypeScript`, not `Typescript`): each
distinct name becomes its own skill.

---

## Featured vs Regular Projects

A project is **featured** when `order` is between 1 and 6 (`isFeaturedProject()` in
`lib/utils.ts`). Featured projects appear on the home page, at the top of `/projects` and in
the resume. Give every featured project a unique `order`; omit `order` for the rest, which
are then sorted alphabetically.

---

## Images

- Put files in `public/images/projects/<slug>/` and reference them as
  `/images/projects/<slug>/<file>`.
- Prefer WebP and scale screenshots down before committing (about 1600–2000 px wide is
  plenty; `next/image` generates smaller variants, but the source size still affects build
  time and repository size).
- Always write a meaningful `alt`: it is also shown as the caption under the image.
- The first non-video item is used as the project's Open Graph / JSON-LD image
  (`getPrimaryImage()` in `lib/utils.ts`). Without one, `/images/og.jpg` is used.
- Optional: add a `cover` (16:9, about 960 px wide) that shows the work itself at card size. Without
  it the card shows the first non-video image.
- External images need their host in `images.remotePatterns` in `next.config.ts`.

---

## Videos

Videos are **not stored in the repository**. They are uploaded as assets of the GitHub
release with tag `media` and referenced by URL, like in `content/projects/final-project.md`:

```yaml
images:
  - src: https://github.com/SimonStnn/website/releases/download/media/website-demo.mp4
    alt: "What the video shows"
```

Any `src` ending in `.mp4`, `.webm` or `.mov` is rendered as a `<video>` (`isVideoFile()` in
`lib/utils.ts`) by `components/autoplay-video.tsx`: each video is muted and looped, plays while at
least 50% of it is visible and pauses otherwise. Only the first media item preloads metadata; the
others use `preload="none"` and load when they are played.

To add a video: upload it to the `media` release on GitHub (Releases → `media` → Edit →
attach file), then use the download URL in the frontmatter.

---

## Writing the Description

- Start with a short `## Overview`, then features, technical details and lessons learned
  (see `project.md.template`).
- Raw HTML is allowed in the body, but prefer plain Markdown.
- Code blocks get syntax highlighting; add the language after the opening fence.

---

## Testing Your Project

```bash
npm run dev       # check /projects/<slug>, the home page and the skills table
npm test          # unit tests
npm run build     # also regenerates the resume PDF
```

Frontmatter or Markdown errors do **not** fail the build: `getProjects()` logs a `console.error`
(for example `Missing or invalid 'title' field for project <slug>`) and skips the file. Check the
dev server or build log, and check that the project appears on `/projects`.

---

## Troubleshooting

| Problem                   | Cause / fix                                                                    |
| ------------------------- | ------------------------------------------------------------------------------ |
| Project does not appear   | File must end in `.md` and have a `title`. Check the build/dev log for errors. |
| 404 on `/projects/<slug>` | Slug = file name. Restart `npm run dev` after adding a file.                   |
| Image not shown           | Path must start with `/images/...` and exist in `public/`.                     |
| YAML error                | Quote strings containing `:` or `#`; indent list items consistently.           |
| Skill shows up twice      | Technology spelled differently in two projects.                                |

---

## See Also

- [Image Handling Guide](./08-image-handling.md)
- [Video Support Guide](./09-video-support.md)
- [Skills Generation](./05-skills-generation.md)
- [Data Fetching API](./04-data-fetching.md)

---

**Related Files**: `content/projects/`, `content/projects/project.md.template`,
`public/images/projects/`, `lib/projects.ts`
