# Skills Generation System

**Navigation**: [Documentation Home](../index.md) > [Content Management](./README.md) > Skills Generation

---

## Table of Contents

- [Introduction](#introduction)
- [Data Types](#data-types)
- [Generation Algorithm](#generation-algorithm)
- [Skill IDs](#skill-ids)
- [Where Skills Are Used](#where-skills-are-used)
- [Best Practices](#best-practices)
- [Common Issues](#common-issues)
- [See Also](#see-also)

---

## Introduction

There is no separate skills file. Skills are derived at build time from the `technologies`
frontmatter field of every project in `content/projects/*.md`. Each distinct technology
becomes one skill, linked to the projects that use it. The logic lives in `lib/skills.ts`.

```yaml
# content/projects/my-project.md (frontmatter)
technologies: ["TypeScript", "React", "Docker"]
```

---

## Data Types

```typescript
// lib/skills.ts
export type SkillProject = Pick<Project, "slug" | "title" | "order">;

export interface Skill {
  id: string; // generateSkillId(name), e.g. "nextjs"
  name: string; // spelling used by the first project that lists it
  projects: SkillProject[];
}
```

A skill only carries `slug`, `title` and `order` of its projects, not the full `Project`.
This keeps the Markdown body and rendered HTML out of the payload sent to the client-side
skills table.

---

## Generation Algorithm

`getSkills()`:

1. Loads all projects with `getProjects()` (already sorted: by `order`, then by title).
2. For each technology of each project, computes `generateSkillId(tech)`.
3. If a skill with that ID exists, the project is added to it — unless a project with the
   same `slug` is already in its list (deduplication on slug, so a project that lists both
   `React` and `react` counts once).
4. Otherwise a new skill is created with `name` set to that technology string.
5. Returns all skills sorted alphabetically by `name` (`localeCompare`).

Because projects are processed in sorted order, a skill's `name` is the spelling of the
first project (in sort order) that lists it, and each skill's `projects` keep that order.

---

## Skill IDs

```typescript
export function generateSkillId(skillName: string): string {
  return skillName
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // remove special characters except hyphens
    .replace(/\s+/g, "-") // spaces → hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-|-$/g, ""); // trim leading/trailing hyphens
}
```

| Technology          | ID                 |
| ------------------- | ------------------ |
| `TypeScript`        | `typescript`       |
| `Next.js`           | `nextjs`           |
| `Machine Learning`  | `machine-learning` |
| `C`, `C++` and `C#` | `c` (all three!)   |

Names that only differ in case or punctuation get the same ID and are merged into one
skill.

---

## Where Skills Are Used

| Consumer                           | Usage                                                                                                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/page.tsx` (`#skills` section) | All skills go to `SkillsDataTable` (`components/skills-data-table.tsx`): searchable, sortable, 5 per page, sorted by project count. The row menu links to featured and other projects. |
| `app/resume/page.tsx`              | Top skills: first the ones in `suggestedSkills` (`lib/data/resume.ts`, in that order), then by project count, limited to `topSkillsCount`.                                             |
| `app/llms.txt/route.ts`            | The 25 skills with the most projects.                                                                                                                                                  |

See [Skills Table](../02-features/04-skills-table.md) for the table component.

---

## Best Practices

- Use one spelling per technology across all projects (`TypeScript`, not `Typescript` or
  `TS`). Spellings with a different ID become separate skills.
- Use the official name (`Next.js`, `Node.js`, `PostgreSQL`); it is shown as-is.
- Keep `technologies` to tools that are actually relevant to the project.

Quick check of all spellings in use:

```bash
grep -h "^technologies:" content/projects/*.md
```

---

## Common Issues

| Problem                    | Cause / fix                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Skill shows up twice       | Two spellings with different IDs (`TS` → `ts` vs `TypeScript` → `typescript`). Unify the spelling.                         |
| Unexpected skill name      | Same ID, different spelling (`Node.js` and `NodeJS` both → `nodejs`): the first project in sort order determines the name. |
| `C`, `C++` and `C#` merged | All produce the ID `c` (see [Skill IDs](#skill-ids)).                                                                      |
| Skill missing              | Project file is skipped (no `title`, YAML error): check the build/dev log.                                                 |

---

## See Also

- [Data Fetching API](./04-data-fetching.md) - `getSkills()` function details
- [TypeScript Interfaces](./03-typescript-interfaces.md) - `Skill` interface definition
- [Adding Projects](./06-adding-projects.md) - How to add technologies to projects
- [Frontmatter Schema](./02-json-schema.md) - `technologies` field specification

---

**Related Files**: `lib/skills.ts`, `lib/projects.ts`, `components/skills-data-table.tsx`,
`lib/data/resume.ts`
