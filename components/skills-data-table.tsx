"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  SortingState,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink, MoreHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Skill, SkillProject } from "@/lib/skills";
import Link from "next/link";
import { isFeaturedProject } from "@/lib/utils";

/** "Next.js", "next js" and "NEXTJS" are the same skill. */
function normalizeSkillName(name: string) {
  return name.toLowerCase().replace(/[\s.\-_/]/g, "");
}

/** Forgiving search: ignores spaces, dots and dashes, and also finds "React" for "react.js". */
export function matchesSkill(name: string, query: string) {
  const skill = normalizeSkillName(name);
  const search = normalizeSkillName(query);
  return skill.includes(search) || (search.endsWith("js") && skill === search.slice(0, -2));
}

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

type SortDirection = false | "asc" | "desc";

function SortIcon({ direction }: { direction: SortDirection }) {
  if (direction === "asc") return <ArrowUp className="size-4" />;
  if (direction === "desc") return <ArrowDown className="size-4" />;
  return <ArrowUpDown className="size-4 opacity-60" />;
}

const ARIA_SORT = { none: "none", asc: "ascending", desc: "descending" } as const;

const columnHelper = createColumnHelper<typeof features, Skill>();

export const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="text-card-foreground !px-0"
        >
          Skill
          <SortIcon direction={column.getIsSorted()} />
        </Button>
      );
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
    filterFn: (row, columnId, query: string) => matchesSkill(row.getValue(columnId), query),
  }),
  columnHelper.accessor("projects", {
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="text-card-foreground !px-0"
        >
          Projects
          <SortIcon direction={column.getIsSorted()} />
        </Button>
      );
    },
    cell: ({ row }) => {
      const projects = row.getValue("projects") as SkillProject[];

      return (
        <Badge variant="outline">
          {projects.length} project{projects.length !== 1 ? "s" : ""}
        </Badge>
      );
    },
    sortFn: (rowA, rowB) => {
      const projectsA = rowA.getValue("projects") as SkillProject[];
      const projectsB = rowB.getValue("projects") as SkillProject[];
      return projectsA.length - projectsB.length;
    },
  }),
  columnHelper.display({
    id: "actions",
    header: () => <span className="sr-only">Links to the projects</span>,
    cell: ({ row }) => {
      const projects = row.getValue("projects") as SkillProject[];
      const featuredProjects = projects.filter(isFeaturedProject);
      const nonFeaturedProjects = projects.filter((project) => !isFeaturedProject(project));

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="size-8">
              <span className="sr-only">Projects with {row.getValue("name")}</span>
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>View Projects</DropdownMenuLabel>
            {/* Featured Projects */}
            {featuredProjects.length > 0 && (
              <>
                {nonFeaturedProjects.length > 0 && (
                  <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
                    Featured Projects
                  </DropdownMenuLabel>
                )}
                {featuredProjects.map((project, i) => (
                  <DropdownMenuItem key={project.slug + i} asChild>
                    <Link href={`/projects/${project.slug}`} target="_blank">
                      <ExternalLink className="size-4" />
                      {project.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </>
            )}
            {/* Separator */}
            {featuredProjects.length > 0 && nonFeaturedProjects.length > 0 && (
              <DropdownMenuSeparator />
            )}
            {/* Non-Featured Projects */}
            {nonFeaturedProjects.length > 0 && (
              <>
                {featuredProjects.length > 0 && (
                  <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
                    Other Projects
                  </DropdownMenuLabel>
                )}
                {nonFeaturedProjects.map((project, i) => (
                  <DropdownMenuItem key={project.slug + i} asChild>
                    <Link href={`/projects/${project.slug}`} target="_blank">
                      <ExternalLink className="size-4" />
                      {project.title}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  }),
]);

interface DataTableProps {
  data: Skill[];
}

export function SkillsDataTable({ data }: DataTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "projects", desc: true }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const table = useTable({
    features,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 5, // Show 5 skills per page
      },
    },
    state: {
      sorting,
      columnFilters,
    },
  });

  const nameColumn = table.getColumn("name");
  const search = (nameColumn?.getFilterValue() as string | undefined) ?? "";
  const query = search.trim();
  const canGoBack = table.getCanPreviousPage();
  const canGoOn = table.getCanNextPage();
  const resultCount = table.getFilteredRowModel().rows.length;

  return (
    <div className="w-full">
      <div className="relative my-4 max-w-sm">
        <Input
          ref={searchRef}
          type="search"
          aria-label="Search skills"
          placeholder="Search skills..."
          value={search}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            nameColumn?.setFilterValue(event.target.value)
          }
          // Our own clear button instead: Firefox has none.
          className="pr-10 [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0"
            onClick={() => {
              nameColumn?.setFilterValue("");
              searchRef.current?.focus();
            }}
          >
            <X />
            <span className="sr-only">Clear search</span>
          </Button>
        )}
      </div>
      <div className="rounded-md border">
        <Table className="bg-card text-card-foreground rounded-md">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-inherit">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className="w-full"
                      aria-sort={
                        header.column.getCanSort()
                          ? ARIA_SORT[header.column.getIsSorted() || "none"]
                          : undefined
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-inherit">
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  {query ? <>No skills match &ldquo;{query}&rdquo;.</> : "No results."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 py-4">
        {/* Announced by screen readers after a search or a page change. */}
        <div role="status" className="text-muted-foreground flex flex-1 flex-wrap gap-x-2 text-sm">
          {resultCount > 0 && (
            <>
              <span>
                Page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              {" - "}
            </>
          )}
          <span className="italic">
            {resultCount === data.length
              ? `${data.length} skill${data.length !== 1 ? "s" : ""}`
              : `${resultCount} of ${data.length} skills`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            // Not `disabled`: that would drop the keyboard focus on the first page.
            aria-disabled={!canGoBack}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            onClick={() => canGoBack && table.previousPage()}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-disabled={!canGoOn}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            onClick={() => canGoOn && table.nextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
