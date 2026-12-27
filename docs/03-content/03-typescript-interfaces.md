# TypeScript Interfaces

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > TypeScript Interfaces

---

## Table of Contents

- [Introduction](#introduction)
- [Project Interfaces](#project-interfaces)
- [Achievement Interfaces](#achievement-interfaces)
- [Skill Interfaces](#skill-interfaces)
- [Metadata Types](#metadata-types)
- [Type Relationships](#type-relationships)
- [Helper Functions](#helper-functions)
- [See Also](#see-also)

---

## Introduction

| Type                              | File                  |
| --------------------------------- | --------------------- |
| `Project`, `ProjectImage`         | `lib/projects.ts`     |
| `Achievement`, `AchievementImage` | `lib/achievements.ts` |
| `Skill`, `SkillProject`           | `lib/skills.ts`       |
| `OgImage`                         | `lib/metadata.ts`     |

Import them as types with the `@/` alias:

```typescript
import type { Project } from "@/lib/projects";
import type { Achievement } from "@/lib/achievements";
import type { Skill } from "@/lib/skills";
```

---

## Project Interfaces

```typescript
export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  slug: string;
  lastModified: Date;
  title: string;
  shortDescription: string;
  /** Raw markdown body */
  content: string;
  /** Rendered HTML of the markdown body */
  contentHtml: string;
  technologies: string[];
  images: ProjectImage[];
  /** 16:9 image for the project card; without it the card shows the first non-video image */
  cover?: ProjectImage;
  demoUrl?: string;
  githubUrl?: string;
  order?: number;
  /** Number of active users; also fills `{activeUsers}` in the description and body */
  activeUsers?: number;
}
```

How each field is filled by `getProjects()`:

| Field              | Source                                                     |
| ------------------ | ---------------------------------------------------------- |
| `slug`             | File name without `.md`                                    |
| `lastModified`     | `fs.statSync(filePath).mtime`                              |
| `title`            | Frontmatter (required; file skipped otherwise)             |
| `shortDescription` | Frontmatter, `""` if missing or not a string               |
| `content`          | Markdown body below the frontmatter                        |
| `contentHtml`      | `content` rendered with remark/rehype                      |
| `technologies`     | Frontmatter, `[]` if not an array                          |
| `images`           | Frontmatter, `[]` if not an array (may contain video URLs) |
| `cover`            | Frontmatter, `undefined` without a string `src` and `alt`  |
| `demoUrl`          | Frontmatter, `undefined` if not a string                   |
| `githubUrl`        | Frontmatter, `undefined` if not a string                   |
| `order`            | Frontmatter, `undefined` if not a number                   |
| `activeUsers`      | Frontmatter, `undefined` if not a number                   |

The project page renders `contentHtml` with `dangerouslySetInnerHTML`; the content comes
only from files in the repository.

---

## Achievement Interfaces

```typescript
export interface AchievementImage {
  src: string;
  alt: string;
}

export interface Achievement {
  slug: string;
  title: string;
  issuer: string;
  date: string;
  type: "certification" | "award" | "achievement";
  description?: string;
  link?: string;
  image?: AchievementImage;
  order?: number;
}
```

`slug` comes from the file name; the other fields are spread straight from the JSON file
without per-field validation (see [Validation Behaviour](./02-json-schema.md#validation-behaviour)).

---

## Skill Interfaces

```typescript
/** Minimal project info a skill needs; keeps markdown/HTML out of client payloads. */
export type SkillProject = Pick<Project, "slug" | "title" | "order">;

export interface Skill {
  id: string;
  name: string;
  projects: SkillProject[];
}
```

- `id`: `generateSkillId(name)`, e.g. `"Next.js"` → `"nextjs"`.
- `name`: the technology name as first encountered (projects in `getProjects()` order).
- `projects`: only `slug`, `title` and `order`. Skills are passed to client components
  (`components/skills-data-table.tsx`), so the full `Project` (with `content` and
  `contentHtml`) is deliberately not included.

---

## Metadata Types

`lib/metadata.ts` exports `OgImage` and the `defaultOgImage` constant (`/images/og.jpg`,
1200×630), used by `pageMetadata()` and as fallback image for projects without a
non-video image.

```typescript
export interface OgImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}
```

---

## Type Relationships

```mermaid
classDiagram
    class Project {
        slug
        title
        technologies: string[]
        images: ProjectImage[]
        order?
    }
    class ProjectImage {
        src
        alt
    }
    class Skill {
        id
        name
        projects: SkillProject[]
    }
    class SkillProject {
        slug
        title
        order?
    }
    class Achievement {
        slug
        title
        type
        image?: AchievementImage
    }
    class AchievementImage {
        src
        alt
    }
    Project "1" *-- "*" ProjectImage
    Skill "1" *-- "*" SkillProject
    SkillProject ..> Project : Pick of
    Achievement "1" *-- "0..1" AchievementImage
```

Achievements are independent of projects and skills.

---

## Helper Functions

From `lib/utils.ts`:

```typescript
export function isVideoFile(src: string): boolean;
export function isFeaturedProject(project: { order?: number }): boolean;
export function getPrimaryImage<T extends { src: string }>(images: T[] | undefined): T | undefined;
```

| Function              | Behaviour                                                             |
| --------------------- | --------------------------------------------------------------------- |
| `isVideoFile()`       | `true` if `src` ends in `.mp4`, `.webm` or `.mov` (case-insensitive). |
| `isFeaturedProject()` | `true` if `order` is between 1 and 6. Works as a `filter` callback.   |
| `getPrimaryImage()`   | First item whose `src` is not a video, or `undefined`.                |

Example:

```typescript
const featured = projects.filter(isFeaturedProject);
const imageSrc = getPrimaryImage(project.images)?.src ?? defaultOgImage.url;
```

---

## See Also

- [Content Schema](./02-json-schema.md)
- [Data Fetching API](./04-data-fetching.md)
- [Skills Generation](./05-skills-generation.md)

---

**Related Files**: `lib/projects.ts`, `lib/achievements.ts`, `lib/skills.ts`,
`lib/metadata.ts`, `lib/utils.ts`
