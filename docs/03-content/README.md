# Content Management Documentation

**Navigation**: [Documentation Home](../index.md) > Content Management

---

## Overview

All portfolio content lives in the repository; there is no database or external CMS.

| Content      | Format                      | Location                           |
| ------------ | --------------------------- | ---------------------------------- |
| Projects     | Markdown + YAML frontmatter | `content/projects/<slug>.md`       |
| Achievements | JSON                        | `content/achievements/<slug>.json` |
| Skills       | Generated                   | from project `technologies`        |
| Images       | Files                       | `public/images/`                   |
| Videos       | GitHub Release assets       | release tag `media`                |

---

## Documentation Index

| #   | Document                                               | Covers                                                                                              |
| --- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| 1   | [CMS Overview](./01-cms-overview.md)                   | Content flow, directory structure, sorting/featured/related rules. Start here.                      |
| 2   | [Content Schema](./02-json-schema.md)                  | Project frontmatter fields and the achievement JSON schema.                                         |
| 3   | [TypeScript Interfaces](./03-typescript-interfaces.md) | `Project`, `Achievement`, `Skill`, `SkillProject`, `OgImage`, helpers.                              |
| 4   | [Data Fetching API](./04-data-fetching.md)             | `getProjects()`, `getFeaturedProjects()`, `getProjectBySlug()`, `getAchievements()`, `getSkills()`. |
| 5   | [Skills Generation](./05-skills-generation.md)         | How skills are derived from technologies.                                                           |
| 6   | [Adding Projects](./06-adding-projects.md)             | Step-by-step: new project Markdown file, images, videos.                                            |
| 7   | [Adding Achievements](./07-adding-achievements.md)     | Step-by-step: new achievement JSON file and logo.                                                   |
| 8   | [Image Handling](./08-image-handling.md)               | Image locations, formats and optimisation.                                                          |
| 9   | [Video Support](./09-video-support.md)                 | Video detection and hosting.                                                                        |

---

## Content Types

### Projects

- File: `content/projects/<slug>.md` (start from `content/projects/project.md.template`)
- Images: `public/images/projects/<slug>/`
- Docs: [Adding Projects](./06-adding-projects.md),
  [Project Frontmatter](./02-json-schema.md#project-frontmatter),
  [Project Interfaces](./03-typescript-interfaces.md#project-interfaces)

### Achievements

- File: `content/achievements/<slug>.json`
- Logos: `public/images/logos/`
- Docs: [Adding Achievements](./07-adding-achievements.md),
  [Achievement Schema](./02-json-schema.md#achievement-schema),
  [Achievement Interfaces](./03-typescript-interfaces.md#achievement-interfaces)

### Skills

Generated from all project `technologies`; nothing to edit by hand.

- Docs: [Skills Generation](./05-skills-generation.md),
  [Skill Interfaces](./03-typescript-interfaces.md#skill-interfaces),
  [Skill Functions](./04-data-fetching.md#skill-functions)

---

## Common Workflows

### Adding a Project

```bash
cp content/projects/project.md.template content/projects/my-project.md
mkdir -p public/images/projects/my-project
# edit the frontmatter and body, add images
npm run dev   # check http://localhost:3000/projects/my-project
```

Details: [Adding Projects](./06-adding-projects.md)

### Adding an Achievement

```bash
# create content/achievements/my-certification.json (copy an existing one)
# optionally add a logo to public/images/logos/
npm run dev   # check the achievements section on the home page
```

Details: [Adding Achievements](./07-adding-achievements.md)

---

## Key Concepts

- **Slug**: the file name without extension (`content/projects/my-project.md` →
  `/projects/my-project`). Use lowercase kebab-case.
- **Order**: lower `order` sorts first. For projects, `order` 1–6 means **featured** (home
  page, top of `/projects`, resume); projects without `order` are sorted alphabetically.
- **Technologies**: each distinct name becomes a skill. Spell names consistently
  (`TypeScript`, not `Typescript`).

---

## Troubleshooting

| Issue                  | Likely cause                                 | See                                                        |
| ---------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| Project doesn't appear | Missing `title`, wrong extension, YAML error | [Adding Projects](./06-adding-projects.md#troubleshooting) |
| Achievement missing    | Invalid JSON                                 | [Content Schema](./02-json-schema.md#troubleshooting)      |
| Image not loading      | Wrong path                                   | [Image Handling](./08-image-handling.md)                   |
| Video not playing      | Wrong URL or unsupported extension           | [Video Support](./09-video-support.md)                     |
| Skill listed twice     | Inconsistent technology spelling             | [Skills Generation](./05-skills-generation.md)             |

---

## Related Documentation

- [Architecture Overview](../01-architecture/01-overview.md) - System architecture
- [Development Guide](../04-development/01-getting-started.md) - Development setup
- [Component Library](../02-features/01-components-overview.md) - UI components
- [Deployment Guide](../05-deployment/README.md) - Production deployment

---

**Section**: Content Management (03)
