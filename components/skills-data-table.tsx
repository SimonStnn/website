"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  ColumnVisibilityState,
  RowSelectionState,
  SortingState,
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ExternalLink,
  MoreHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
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

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnVisibilityFeature,
  rowSelectionFeature,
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
    enableHiding: false,
    cell: ({ row }) => {
      const projects = row.getValue("projects") as SkillProject[];
      const featuredProjects = projects.filter(isFeaturedProject);
      const nonFeaturedProjects = projects.filter((project) => !isFeaturedProject(project));

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="size-8">
              <span className="sr-only">Open menu</span>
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
  const [columnVisibility, setColumnVisibility] = React.useState<ColumnVisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const table = useTable({
    features,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 5, // Show 5 skills per page
      },
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const query = ((table.getColumn("name")?.getFilterValue() as string) ?? "").trim();
  const resultCount = table.getFilteredRowModel().rows.length;

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Search skills..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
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
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      // className={cell.column.id === "actions" ? "text-right" : ""}
                    >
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
      <div className="flex items-center justify-between space-x-2 py-4">
        {/* Announced by screen readers after a search or a page change. */}
        <div role="status" className="text-muted-foreground flex flex-1 gap-2 text-sm">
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
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
