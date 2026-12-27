import React from "react";
import { render, screen } from "@testing-library/react";
import { useTable } from "@tanstack/react-table";
import { SkillsDataTable, columns } from "@/components/skills-data-table";
import type { SkillProject } from "@/lib/skills";
import { makeSkill, makeSkillProject } from "@/tests/fixtures/project";

type Props = { children?: React.ReactNode; className?: string; asChild?: boolean };

// Mock Next.js components
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, target }: React.ComponentProps<"a">) => (
    <a href={href} target={target}>
      {children}
    </a>
  ),
}));

// Mock lucide icons
jest.mock("lucide-react", () => ({
  ArrowDown: () => <div data-testid="arrow-down" />,
  ArrowUp: () => <div data-testid="arrow-up" />,
  ArrowUpDown: () => <div data-testid="arrow-up-down" />,
  ChevronDown: () => <div data-testid="chevron-down" />,
  ExternalLink: () => <div data-testid="external-link" />,
  MoreHorizontal: () => <div data-testid="more-horizontal" />,
}));

// Mock UI components
jest.mock("@/components/ui/button", () => ({
  Button: ({ children, className, onClick, disabled }: React.ComponentProps<"button">) => (
    <button className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));

jest.mock("@/components/ui/dropdown-menu", () => ({
  DropdownMenu: ({ children }: Props) => <div>{children}</div>,
  DropdownMenuCheckboxItem: ({
    children,
    checked,
    onCheckedChange,
  }: Props & { checked?: boolean; onCheckedChange: (checked: boolean) => void }) => (
    <label>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onCheckedChange(e.target.checked)}
      />
      {children}
    </label>
  ),
  DropdownMenuContent: ({ children }: Props) => <div>{children}</div>,
  DropdownMenuItem: ({ children, asChild }: Props) => (asChild ? children : <div>{children}</div>),
  DropdownMenuLabel: ({ children, className }: Props) => (
    <div className={className}>{children}</div>
  ),
  DropdownMenuSeparator: () => <hr />,
  DropdownMenuTrigger: ({ children, asChild }: Props) =>
    asChild ? children : <div>{children}</div>,
}));

jest.mock("@/components/ui/input", () => ({
  Input: ({ placeholder, value, onChange, className }: React.ComponentProps<"input">) => (
    <input placeholder={placeholder} value={value} onChange={onChange} className={className} />
  ),
}));

jest.mock("@/components/ui/table", () => ({
  Table: ({ children, className }: Props) => <table className={className}>{children}</table>,
  TableBody: ({ children }: Props) => <tbody>{children}</tbody>,
  TableCell: ({ children, colSpan, className }: Props & { colSpan?: number }) => (
    <td colSpan={colSpan} className={className}>
      {children}
    </td>
  ),
  TableHead: ({ children, className }: Props) => <th className={className}>{children}</th>,
  TableHeader: ({ children }: Props) => <thead>{children}</thead>,
  TableRow: ({ children, className }: Props) => <tr className={className}>{children}</tr>,
}));

jest.mock("@/components/ui/badge", () => ({
  Badge: ({ children, variant }: Props & { variant?: string }) => (
    <span data-variant={variant}>{children}</span>
  ),
}));

// Mock TanStack Table
jest.mock("@tanstack/react-table", () => ({
  columnFilteringFeature: {},
  columnVisibilityFeature: {},
  createColumnHelper: () => ({
    accessor: (accessorKey: string, column: object) => ({ accessorKey, ...column }),
    display: (column: object) => column,
    columns: (columns: object[]) => columns,
  }),
  createFilteredRowModel: jest.fn(),
  createPaginatedRowModel: jest.fn(),
  createSortedRowModel: jest.fn(),
  filterFn_includesString: jest.fn(),
  flexRender: jest.fn((component: unknown, props: unknown) => {
    if (typeof component === "function") {
      return component(props);
    }
    return component;
  }),
  rowPaginationFeature: {},
  rowSelectionFeature: {},
  rowSortingFeature: {},
  tableFeatures: jest.fn(() => ({})),
  useTable: jest.fn(() => ({
    getHeaderGroups: () => [
      {
        id: "header",
        headers: [
          {
            id: "name",
            isPlaceholder: false,
            getContext: () => ({}),
            column: {
              columnDef: { header: "Skill" },
              getCanSort: (): boolean => true,
              getIsSorted: (): boolean => false,
            },
          },
          {
            id: "projects",
            isPlaceholder: false,
            getContext: () => ({}),
            column: {
              columnDef: { header: "Projects" },
              getCanSort: (): boolean => true,
              getIsSorted: (): boolean => false,
            },
          },
          {
            id: "actions",
            isPlaceholder: false,
            getContext: () => ({}),
            column: {
              columnDef: { header: null },
              getCanSort: (): boolean => false,
              getIsSorted: (): boolean => false,
            },
          },
        ],
      },
    ],
    getRowModel: () => ({
      rows: [
        {
          id: "row1",
          getVisibleCells: () => [
            { id: "cell1", getContext: () => ({}), column: { columnDef: { cell: "React" } } },
            {
              id: "cell2",
              getContext: () => ({}),
              column: { columnDef: { cell: <span>2 projects</span> } },
            },
            {
              id: "cell3",
              getContext: () => ({}),
              column: { columnDef: { cell: <button>Actions</button> } },
            },
          ],
        },
      ],
    }),
    getColumn: () => ({
      getFilterValue: () => "",
      setFilterValue: jest.fn(),
    }),
    getAllColumns: () => [],
    state: { pagination: { pageIndex: 0 } },
    getPageCount: () => 1,
    getFilteredRowModel: () => ({ rows: [] }),
    previousPage: jest.fn(),
    nextPage: jest.fn(),
    getCanPreviousPage: () => false,
    getCanNextPage: () => false,
  })),
}));

const mockSkills = [
  makeSkill({
    name: "React",
    projects: [
      makeSkillProject({ slug: "proj1", title: "Project 1" }),
      makeSkillProject({ slug: "proj2", title: "Project 2" }),
    ],
  }),
];

/**
 * With TanStack mocked, `columns` are the plain column definitions from the component.
 * Render a column's cell for a row whose `projects` value is `projects`.
 */
type CellColumn = {
  cell: (ctx: { row: { getValue: (key: string) => unknown } }) => React.ReactNode;
};
function renderCell(index: number, projects: SkillProject[]) {
  const column = (columns as unknown as CellColumn[])[index];
  return render(<>{column.cell({ row: { getValue: () => projects } })}</>);
}

describe("SkillsDataTable", () => {
  it("renders the table with skills data", () => {
    render(<SkillsDataTable data={mockSkills} />);
    expect(screen.getByText("Skill")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("renders search input", () => {
    render(<SkillsDataTable data={mockSkills} />);
    expect(screen.getByPlaceholderText("Search skills...")).toBeInTheDocument();
  });

  it("renders columns dropdown", () => {
    render(<SkillsDataTable data={mockSkills} />);
    expect(screen.getByText("Columns")).toBeInTheDocument();
  });

  it("renders pagination controls", () => {
    render(<SkillsDataTable data={mockSkills} />);
    expect(screen.getByText("Previous")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
  });

  it("shows five skills per page", () => {
    render(<SkillsDataTable data={mockSkills} />);
    expect(useTable).toHaveBeenCalledWith(
      expect.objectContaining({
        initialState: {
          pagination: { pageIndex: 0, pageSize: 5 },
        },
      })
    );
  });

  describe("projects column", () => {
    it.each([
      [0, "0 projects"],
      [1, "1 project"],
      [3, "3 projects"],
    ])("shows %i as '%s'", (count, label) => {
      const projects = Array.from({ length: count }, (_, i) => makeSkillProject({ slug: `p${i}` }));
      renderCell(1, projects);
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  describe("actions column", () => {
    it("lists all projects as links when none are featured", () => {
      renderCell(2, [
        makeSkillProject({ slug: "a", title: "Project A" }),
        makeSkillProject({ slug: "b", title: "Project B" }),
      ]);

      expect(screen.getByText("Project A").closest("a")).toHaveAttribute("href", "/projects/a");
      expect(screen.getByText("Project B").closest("a")).toHaveAttribute("href", "/projects/b");
      expect(screen.queryByText("Featured Projects")).not.toBeInTheDocument();
      expect(screen.queryByText("Other Projects")).not.toBeInTheDocument();
    });

    it("groups featured (order 1-6) and other projects", () => {
      renderCell(2, [
        makeSkillProject({ slug: "f", title: "Featured One", order: 1 }),
        makeSkillProject({ slug: "o", title: "Other One", order: 9 }),
      ]);

      const labels = ["Featured Projects", "Featured One", "Other Projects", "Other One"];
      const text = document.body.textContent ?? "";
      const positions = labels.map((label) => text.indexOf(label));
      expect(positions.every((p) => p >= 0)).toBe(true);
      expect([...positions].sort((x, y) => x - y)).toEqual(positions);
    });
  });
});
