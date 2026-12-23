# Data Fetching Functions API

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > Data Fetching

---

## Table of Contents

- [Introduction](#introduction)
- [Project Functions](#project-functions)
- [Achievement Functions](#achievement-functions)
- [Skill Functions](#skill-functions)
- [Metadata Helpers](#metadata-helpers)
- [Error Handling](#error-handling)
- [Caching and Build Time](#caching-and-build-time)
- [Usage in Pages](#usage-in-pages)
- [See Also](#see-also)

---

## Introduction

All content is read from the file system with Node's `fs`, so these functions only run on
the server (server components, route handlers, `generateStaticParams`, `generateMetadata`).
All of them are `async`.

| Function                | File                  | Returns                    |
| ----------------------- | --------------------- | -------------------------- |
| `getProjects()`         | `lib/projects.ts`     | `Promise<Project[]>`       |
| `getFeaturedProjects()` | `lib/projects.ts`     | `Promise<Project[]>`       |
| `getProjectBySlug()`    | `lib/projects.ts`     | `Promise<Project \| null>` |
| `getAchievements()`     | `lib/achievements.ts` | `Promise<Achievement[]>`   |
| `getSkills()`           | `lib/skills.ts`       | `Promise<Skill[]>`         |
| `generateSkillId()`     | `lib/skills.ts`       | `string` (sync)            |

---

## Project Functions

### `getProjects()`

```typescript
export const getProjects = cache(async function getProjects(): Promise<Project[]> { ... });
```

1. Lists `content/projects/` and keeps files ending in `.md` (so `project.md.template` is
   ignored).
2. Per file: `gray-matter` splits frontmatter and body; the body is rendered to HTML with
   `remark-gfm`, `remark-emoji`, `remark-smartypants`, `remark-rehype`, `rehype-raw`,
   `rehype-pretty-code` and `rehype-stringify`.
3. Skips files that fail to parse or have no `title` (logged with `console.error`); other
   fields fall back to defaults when missing or of the wrong type.
4. Sorts: projects with `order` first (ascending), then the rest alphabetically by `title`.

Wrapped in React `cache()`, so repeated calls within one render reuse the result.

### `getFeaturedProjects()`

```typescript
export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter(isFeaturedProject);
}
```

Projects with `order` 1–6, in sorted order. Used by the home page, `/resume` and `/llms.txt`.

### `getProjectBySlug()`

```typescript
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) || null;
}
```

Returns `null` for an unknown slug; the project page then calls `notFound()`.

---

## Achievement Functions

### `getAchievements()`

```typescript
export async function getAchievements(): Promise<Achievement[]>;
```

1. Returns `[]` if `content/achievements/` does not exist.
2. Reads every `.json` file and `JSON.parse`s it; invalid JSON or a non-object is logged and
   skipped.
3. Returns `{ slug, ...data }` per file (no per-field validation).
4. Sorts: achievements with `order` first (ascending), then the rest by `date`, newest first.

Not wrapped in `cache()`.

---

## Skill Functions

### `getSkills()`

```typescript
export async function getSkills(): Promise<Skill[]>;
```

Builds one `Skill` per distinct `generateSkillId(technology)` across all projects. Each skill
lists the projects using it as `SkillProject` (`slug`, `title`, `order`), in
`getProjects()` order. The result is sorted by `name`. See
[Skills Generation](./05-skills-generation.md).

### `generateSkillId()`

```typescript
export function generateSkillId(skillName: string): string;
```

Lowercases, strips characters other than letters, digits, `_`, whitespace and `-`, turns
whitespace into hyphens and collapses/trims hyphens:

| Input          | Output         |
| -------------- | -------------- |
| `Next.js`      | `nextjs`       |
| `C++`          | `c`            |
| `Tailwind CSS` | `tailwind-css` |

Because `C++` and `C` produce the same id, they would be merged into one skill.
`/resume` also uses `generateSkillId()` to match the configured suggested skills.

---

## Metadata Helpers

`lib/metadata.ts` is not a data loader, but pages combine it with the functions above:

```typescript
export function pageMetadata({ title, description, path, image }: PageMetadataOptions): Metadata;
```

Returns `title`, `description`, a canonical URL (`path`), and Open Graph / Twitter metadata.
Without `image` it uses `defaultOgImage` (`/images/og.jpg`, 1200×630). Example from
`app/projects/[slug]/page.tsx`:

```typescript
const primaryImage = getPrimaryImage(project.images);

return pageMetadata({
  title: project.title,
  description: project.shortDescription || `Details about ${project.title}.`,
  path: `/projects/${project.slug}`,
  image: primaryImage
    ? { url: primaryImage.src, alt: primaryImage.alt || `${project.title} screenshot` }
    : undefined,
});
```

---

## Error Handling

- Invalid content files are skipped, never thrown: the build continues and the item is
  simply missing. Look for `Error reading or parsing markdown for project ...`,
  `Missing or invalid 'title' field ...` or `Error parsing JSON for achievement ...` in the
  build/dev log.
- A missing `content/projects/` directory throws (`fs.readdirSync`); a missing
  `content/achievements/` directory returns `[]`.

---

## Caching and Build Time

- `app/projects/[slug]/page.tsx` pre-renders every project via `generateStaticParams()` and
  sets `dynamicParams = false` (unknown slugs are a 404).
- Content is read at build time; changing content in production requires a new build.
- In development, restart `npm run dev` if a newly added file does not appear.

---

## Usage in Pages

| Consumer                       | Functions                                                   |
| ------------------------------ | ----------------------------------------------------------- |
| `app/page.tsx` (home)          | `getFeaturedProjects()`, `getAchievements()`, `getSkills()` |
| `app/projects/page.tsx`        | `getProjects()` (split with `isFeaturedProject`)            |
| `app/projects/[slug]/page.tsx` | `getProjects()`, `getProjectBySlug()`                       |
| `app/resume/page.tsx`          | `getFeaturedProjects()`, `getAchievements()`, `getSkills()` |
| `app/sitemap.ts`               | `getProjects()` (uses `lastModified`)                       |
| `app/llms.txt/route.ts`        | all four loaders                                            |

The project page fetches in parallel and passes everything to the related-projects
component, which picks up to 3 projects sharing a technology:

```typescript
const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjects()]);
```

---

## See Also

- [TypeScript Interfaces](./03-typescript-interfaces.md)
- [Content Schema](./02-json-schema.md)
- [Skills Generation](./05-skills-generation.md)
- [CMS Overview](./01-cms-overview.md)

---

**Related Files**: `lib/projects.ts`, `lib/achievements.ts`, `lib/skills.ts`,
`lib/metadata.ts`
