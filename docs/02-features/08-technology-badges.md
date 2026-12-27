# Technology Badges

**Navigation:** [Home](../index.md) → [Features & Components](./01-components-overview.md) → Technology Badges

`components/technology-badges.tsx` shows the technologies of a project on its card.

- The first five technologies are badges that wrap to a next line, also with enlarged text.
- The rest is plain text: "+3 more". Screen readers hear the names; on screen, the project page lists them all.
- With exactly six technologies all six are shown, because "+1 more" takes as much room as the badge.

It is a server component without measuring or tooltips, so the cards look the same before and after
JavaScript loads and a click on "+3 more" opens the project like the rest of the card.

```tsx
import TechnologyBadges from "@/components/technology-badges";

<TechnologyBadges technologies={project.technologies} />;
```

To show more or fewer badges, change `MAX_BADGES`. Put the most important technologies first in the
frontmatter of the project.

## See Also

- [Custom Components](./02-custom-components.md)
- [Adding Projects](../03-content/06-adding-projects.md)
