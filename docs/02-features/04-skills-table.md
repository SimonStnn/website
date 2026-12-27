# Skills Table

**Navigation:** [Home](../index.md) → [Features & Components](./01-components-overview.md) → Skills Table

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Architecture](#architecture)
- [TanStack React Table Integration](#tanstack-react-table-integration)
- [Column Definitions](#column-definitions)
- [State Management](#state-management)
- [Sorting Implementation](#sorting-implementation)
- [Filtering & Search](#filtering--search)
- [Pagination](#pagination)
- [Actions Dropdown](#actions-dropdown)
- [Responsive Design](#responsive-design)
- [Usage Examples](#usage-examples)
- [See Also](#see-also)
- [Next Steps](#next-steps)

## Introduction

The **Skills Data Table** (`components/skills-data-table.tsx`) is an interactive, feature-rich table component that displays programming skills alongside the projects where they're used. Built with [@tanstack/react-table](https://tanstack.com/table/latest), it provides professional data management capabilities including sorting, filtering, and pagination.

### Key Capabilities

- ✅ **Sortable Columns**: Click headers to sort by skill name or project count
- ✅ **Search**: Ignores spaces, dots and dashes, with a clear button
- ✅ **Pagination**: 5 skills per page with navigation controls
- ✅ **Project Dropdown**: Quick access to project pages
- ✅ **Featured Project Grouping**: Separates featured from other projects
- ✅ **Responsive**: Adapts to mobile and desktop layouts

## Features

### Visual Overview

```mermaid
graph TB
    SkillsTable[Skills Data Table] --> Search[Search Input]
    SkillsTable --> TableView[Table Display]
    SkillsTable --> Pagination[Pagination Controls]

    TableView --> SkillCol[Skill Name Column]
    TableView --> ProjectCol[Projects Column]
    TableView --> ActionsCol[Actions Column]

    SkillCol --> Sorting[Sortable Header]
    ProjectCol --> BadgeCount[Project Count Badge]
    ProjectCol --> SortLogic[Custom Sort Logic]
    ActionsCol --> Dropdown[Projects Dropdown]

    Dropdown --> FeaturedGroup[Featured Projects]
    Dropdown --> OtherGroup[Other Projects]
    Dropdown --> ProjectLinks[Project Links]

    Search --> Filter[Column Filter State]
    Filter --> Display[Filtered Rows]

    Pagination --> PageInfo[Page Indicator]
    Pagination --> NavButtons[Prev/Next Buttons]

    style SkillsTable fill:#e1f5ff
    style TableView fill:#d4edda
    style Dropdown fill:#fff3cd
```

## Architecture

### Component Structure

```typescript
components/skills-data-table.tsx
├── Column Definitions (exported)
│   ├── name: Skill name with sort
│   ├── projects: Project count with badge
│   └── actions: Dropdown menu
├── SkillsDataTable Component
│   ├── React Table Hook
│   ├── State Management
│   ├── Search Input
│   ├── Table Rendering
│   └── Pagination Controls
```

## TanStack React Table Integration

The table uses `useTable()` with only the features it needs (`tableFeatures()`): column filtering, sorting and
pagination. All rows and columns are always available: there is no column menu and no row selection.

### Default Sorting

The table initializes with **descending sort by project count**:

```typescript
const [sorting, setSorting] = React.useState<SortingState>([{ id: "projects", desc: true }]);
```

This ensures skills used in the most projects appear first.

## Column Definitions

| Column     | Header                                     | Cell                                                   |
| ---------- | ------------------------------------------ | ------------------------------------------------------ |
| `name`     | Sort button "Skill"                        | Skill name                                             |
| `projects` | Sort button "Projects"                     | Badge with the number of projects                      |
| `actions`  | "Links to the projects" for screen readers | Menu button "Projects with {skill}" with project links |

**Featured Project Logic:**

```mermaid
graph LR
    Projects[All Projects] --> Filter{Has order 1-6?}
    Filter -->|Yes| Featured[Featured Projects]
    Filter -->|No| Other[Other Projects]
    Featured --> Group1[Group 1 in Dropdown]
    Other --> Group2[Group 2 in Dropdown]
    Group1 --> Separator[Separator]
    Separator --> Group2
```

## State Management

### State Variables

```typescript
const [sorting, setSorting] = React.useState<SortingState>([...]);
const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
```

| State           | Type                 | Purpose                                     |
| --------------- | -------------------- | ------------------------------------------- |
| `sorting`       | `SortingState`       | Tracks which column is sorted and direction |
| `columnFilters` | `ColumnFiltersState` | Stores active filter values (search)        |

### State Flow

```mermaid
graph TD
    UserAction[User Action] --> StateUpdate{Update Type?}
    StateUpdate -->|Sort| UpdateSorting[setSorting]
    StateUpdate -->|Filter| UpdateFilters[setColumnFilters]

    UpdateSorting --> TableRender[Table Re-render]
    UpdateFilters --> TableRender

    TableRender --> NewData[Display Updated Data]
```

## Sorting Implementation

### Toggle Sorting

Clicking a column header toggles between two states:

1. **Ascending**: A → Z or 0 → 9
2. **Descending**: Z → A or 9 → 0

```typescript
onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
```

### Visual Indicator

The sorted column shows `ArrowUp` or `ArrowDown`; the other sortable column shows a fainter `ArrowUpDown`. The `<th>` has the matching `aria-sort` (`ascending`, `descending` or `none`) for screen readers.

### Custom Sort Function

The projects column uses a custom sorting function to compare array lengths:

```typescript
sortFn: (rowA, rowB) => {
  const projectsA = rowA.getValue("projects") as SkillProject[];
  const projectsB = rowB.getValue("projects") as SkillProject[];
  return projectsA.length - projectsB.length;
};
```

## Filtering & Search

### Search Input

The search field sets the filter value of the `name` column. The column's `filterFn` calls `matchesSkill()`:

- Case, spaces, dots, dashes and slashes do not matter: "nextjs" and "next js" find "Next.js"
- A "js" at the end is optional: "react.js" finds "React"

The button in the field clears the search and returns the focus to the field.

### Filter Status Display

Shows either:

- "50 skills" (no filter active)
- "12 of 50 skills" (filter active)

The page number and the count are in one `role="status"` element, so screen readers announce them after a search or a page change. Without results the page number is left out and the table says which search found nothing.

## Pagination

### Pagination Controls

"Previous" and "Next" use `aria-disabled` on the first and last page, not `disabled`: a disabled button would drop
the keyboard focus.

### Page Size

Set in `initialState`:

```typescript
initialState: {
  pagination: {
    pageIndex: 0,
    pageSize: 5,  // 5 skills per page
  },
}
```

### Navigation Logic

- `table.previousPage()`: Go to previous page
- `table.nextPage()`: Go to next page
- `table.getCanPreviousPage()`: False on the first page
- `table.getCanNextPage()`: False on the last page

## Actions Dropdown

### Project Grouping Algorithm

```mermaid
flowchart TD
    Start[Get Projects for Skill] --> Split{Split Projects}
    Split --> Featured[Featured: order 1-6]
    Split --> Other[Other: No order or >6]

    Featured --> CheckBoth{Both groups exist?}
    Other --> CheckBoth

    CheckBoth -->|Yes| ShowLabel1[Show 'Featured Projects' label]
    CheckBoth -->|No| SkipLabel1[No label]

    ShowLabel1 --> RenderFeatured[Render Featured Links]
    SkipLabel1 --> RenderFeatured
    RenderFeatured --> Separator{Show separator?}

    Separator -->|Both groups| ShowSep[Show separator]
    Separator -->|One group| SkipSep[No separator]

    ShowSep --> ShowLabel2[Show 'Other Projects' label]
    SkipSep --> CheckOther{Other projects exist?}
    ShowLabel2 --> RenderOther[Render Other Links]
    CheckOther -->|Yes| RenderOther
    CheckOther -->|No| End[End]
    RenderOther --> End
```

### Dropdown UI Structure

```
┌─────────────────────────┐
│ View Projects           │ ← Label
├─────────────────────────┤
│ Featured Projects       │ ← Group Label (conditional)
│ 🔗 Project A            │ ← Featured project link
│ 🔗 Project B            │
├─────────────────────────┤ ← Separator (conditional)
│ Other Projects          │ ← Group Label (conditional)
│ 🔗 Project C            │ ← Other project link
│ 🔗 Project D            │
└─────────────────────────┘
```

## Responsive Design

### Mobile Considerations

The table uses shadcn/ui's responsive Table component which:

- Adds horizontal scroll on narrow screens
- Keeps the project menu inside the screen; long titles wrap
- Maintains column alignment
- Preserves interactive elements (buttons, dropdowns)

## Usage Examples

### Basic Usage

```typescript
import { getSkills } from "@/lib/skills";
import { SkillsDataTable } from "@/components/skills-data-table";

export default async function SkillsPage() {
  const skills = await getSkills();

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold">My Skills</h1>
      <SkillsDataTable data={skills} />
    </div>
  );
}
```

### With Section Wrapper

```typescript
<section id="skills" className="py-20">
  <div className="container mx-auto">
    <h2 className="mb-8 text-center text-4xl font-bold">Skills & Technologies</h2>
    <p className="text-muted-foreground mb-12 text-center">
      Technologies I've worked with across different projects
    </p>
    <SkillsDataTable data={skills} />
  </div>
</section>
```

## See Also

- [Skills Data Generation](../03-content/05-skills-generation.md) - How skills are extracted from projects
- [TanStack Table Docs](https://tanstack.com/table/latest) - Official documentation
- [Technology Badges](./08-technology-badges.md) - Technologies on project cards
- [Custom Components](./02-custom-components.md) - Other custom components

## Next Steps

1. **Add Filters**: Implement project count range filters (e.g., "1-3 projects", "4+ projects")
2. **Persist State**: Save filter/sort preferences to localStorage
3. **Export Function**: Add CSV/JSON export capability
4. **Keyboard Navigation**: Enhance accessibility with keyboard shortcuts

---

**Last Updated:** 2024-02-09  
**Related Docs:** [Components](./01-components-overview.md) | [Data Flow](../01-architecture/03-data-flow.md) | [Testing](../04-development/07-testing.md)
