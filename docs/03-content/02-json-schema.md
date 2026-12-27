# Content Schema Reference

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > Content Schema

---

## Table of Contents

- [Introduction](#introduction)
- [Project Frontmatter](#project-frontmatter)
- [Achievement Schema](#achievement-schema)
- [Validation Behaviour](#validation-behaviour)
- [Troubleshooting](#troubleshooting)
- [See Also](#see-also)

---

## Introduction

| Content      | Format                      | Location                           | Parsed by             |
| ------------ | --------------------------- | ---------------------------------- | --------------------- |
| Projects     | Markdown + YAML frontmatter | `content/projects/<slug>.md`       | `lib/projects.ts`     |
| Achievements | JSON                        | `content/achievements/<slug>.json` | `lib/achievements.ts` |

In both cases the file name without extension is the slug. There is no `slug` field in the
file itself.

---

## Project Frontmatter

### Structure

```markdown
---
title: "Project Title"
shortDescription: "One-sentence summary shown on the project card and in metadata."
technologies: ["Tech1", "Tech2", "Tech3"]
images:
  - src: /images/projects/slug/screenshot.webp
    alt: "Description of the screenshot"
demoUrl: "https://example.com"
githubUrl: "https://github.com/SimonStnn/repo"
order: 1
---

## Overview

The project description in Markdown.
```

Start from `content/projects/project.md.template`.

### Fields

| Field              | Type             | Required | Default     | Used for                                                        |
| ------------------ | ---------------- | -------- | ----------- | --------------------------------------------------------------- |
| `title`            | string           | yes      | —           | Card, page heading, metadata. Without it the file is skipped.   |
| `shortDescription` | string           | no       | `""`        | Card text, meta description, Open Graph description.            |
| `technologies`     | string[]         | no       | `[]`        | Badges, skills table, related projects.                         |
| `images`           | `{ src, alt }[]` | no       | `[]`        | Carousel (images and videos), card image, social/JSON-LD image. |
| `cover`            | `{ src, alt }`   | no       | `undefined` | 16:9 card image; default is the first non-video image.          |
| `demoUrl`          | string           | no       | `undefined` | "Live Demo" button.                                             |
| `githubUrl`        | string           | no       | `undefined` | "View Code" button.                                             |
| `order`            | number           | no       | `undefined` | Sort position; 1–6 = featured.                                  |
| `activeUsers`      | number           | no       | `undefined` | Active user count, fills `{activeUsers}` in the texts.          |

**Body**: everything after the closing `---` is the project description. It is rendered to
HTML at build time (GFM, emoji shortcodes, smart quotes, raw HTML and syntax-highlighted code
blocks) and exposed as `content` (raw) and `contentHtml` (rendered).

**Not frontmatter**: `slug` (file name) and `lastModified` (file modification time).

### `images` entries

| Key   | Notes                                                                            |
| ----- | -------------------------------------------------------------------------------- |
| `src` | `/images/projects/<slug>/<file>` for images in `public/`, or a full URL.         |
| `alt` | Required in practice: used as alt text and shown as the caption under the media. |

A `src` ending in `.mp4`, `.webm` or `.mov` is rendered as a video. Videos are hosted as
assets of the GitHub release with tag `media`:

```yaml
images:
  - src: https://github.com/SimonStnn/website/releases/download/media/website-demo.mp4
    alt: "What the video shows"
```

The first non-video item is the project's preview/social image (`getPrimaryImage()`).
External image hosts must be allowed in `images.remotePatterns` in `next.config.ts`.

### `activeUsers`

- Single source for a user count. `{activeUsers}` in `shortDescription` and the body is replaced
  by the number plus `+`, e.g. `300` becomes `300+`. The home page and `/llms.txt` read it too.

### `order`

- Lower numbers sort first; projects without `order` follow, sorted alphabetically by title.
- `order` 1–6 makes a project featured (home page, top of `/projects`, resume).
- Give featured projects unique values.

---

## Achievement Schema

### Structure

```json
{
  "title": "CCNA 2 – Switching, Routing, and Wireless Essentials",
  "issuer": "Cisco Networking Academy",
  "date": "2025",
  "type": "certification",
  "description": "Optional text shown on the card.",
  "image": {
    "src": "/images/logos/cisco-networking-academy.webp",
    "alt": "Cisco Networking Academy logo"
  },
  "link": "https://www.credly.com/badges/.../public_url",
  "order": 58
}
```

### Fields

| Field         | Type                                              | Required | Used for                                                     |
| ------------- | ------------------------------------------------- | -------- | ------------------------------------------------------------ |
| `title`       | string                                            | yes      | Card heading.                                                |
| `issuer`      | string                                            | yes      | Issuing organisation.                                        |
| `date`        | string                                            | yes      | Shown as-is; also used for sorting (parsed with `new Date`). |
| `type`        | `"certification"` \| `"award"` \| `"achievement"` | yes      | Badge label, icon and colour.                                |
| `description` | string                                            | no       | Text on the card.                                            |
| `link`        | string                                            | no       | External link (e.g. a credential page).                      |
| `image`       | `{ src, alt }`                                    | no       | Logo, usually from `public/images/logos/`.                   |
| `order`       | number                                            | no       | Sort position (lower first).                                 |

Sorting: achievements with `order` first (ascending), then the rest by `date`, newest first.
Use a year (`"2025"`) or an ISO date (`"2025-06"`, `"2025-06-15"`) so the date parses.

---

## Validation Behaviour

There is no schema validator; the loaders do a few runtime checks and skip invalid files:

| Loader              | Checks                                                                                                                                                  | On failure                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `getProjects()`     | File parses (frontmatter + Markdown), frontmatter is an object, `title` is a non-empty string. Other fields are type-checked and fall back to defaults. | `console.error`, file skipped |
| `getAchievements()` | JSON parses and is an object (not an array).                                                                                                            | `console.error`, file skipped |

Achievement fields are **not** checked individually: the parsed JSON is spread into the
object, so a missing `title` or a wrong `type` only shows up as a broken card. Check new
achievements in `npm run dev`.

---

## Troubleshooting

| Problem                        | Cause / fix                                                                   |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Project missing                | Extension must be `.md`; `title` must be set. Check the log for errors.       |
| YAML error                     | Quote strings containing `:` or `#`; indent list items consistently.          |
| Field silently ignored         | Wrong type, e.g. `order: "1"` (string) instead of `order: 1`.                 |
| Achievement missing            | Invalid JSON (trailing comma, unescaped quote) or file not ending in `.json`. |
| Achievement in the wrong place | Check `order`, or the `date` format if it has no `order`.                     |

---

## See Also

- [Adding Projects](./06-adding-projects.md)
- [Adding Achievements](./07-adding-achievements.md)
- [TypeScript Interfaces](./03-typescript-interfaces.md)
- [Data Fetching API](./04-data-fetching.md)

---

**Related Files**: `content/projects/project.md.template`, `lib/projects.ts`,
`lib/achievements.ts`
