import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { matchesSkill, SkillsDataTable } from "@/components/skills-data-table";
import { makeSkill, makeSkillProject } from "@/tests/fixtures/project";

// With the real table library: the other test file mocks it.
const skills = ["Go", "Rust", "C", "Java", "Bash", "Lua"].map((name, index) =>
  makeSkill({
    id: name,
    name,
    projects: Array.from({ length: index + 1 }, (_, i) => makeSkillProject({ slug: `p${i}` })),
  })
);

const header = (name: string) => screen.getByRole("columnheader", { name });

describe("SkillsDataTable behavior", () => {
  it("exposes the sorted column and its direction", () => {
    render(<SkillsDataTable data={skills} />);
    expect(header("Projects")).toHaveAttribute("aria-sort", "descending");
    expect(header("Skill")).toHaveAttribute("aria-sort", "none");

    fireEvent.click(screen.getByRole("button", { name: "Skill" }));
    expect(header("Skill")).toHaveAttribute("aria-sort", "ascending");
    expect(header("Projects")).toHaveAttribute("aria-sort", "none");

    fireEvent.click(screen.getByRole("button", { name: "Skill" }));
    expect(header("Skill")).toHaveAttribute("aria-sort", "descending");
  });

  it("announces page changes and search results", async () => {
    render(<SkillsDataTable data={skills} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Page 1 of 2 - 6 skills");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(status).toHaveTextContent("Page 2 of 2 - 6 skills");

    const search = screen.getByPlaceholderText("Search skills...");
    fireEvent.change(search, { target: { value: "rust" } });
    // The table goes back to the first page just after the search.
    await waitFor(() => expect(status).toHaveTextContent("Page 1 of 1 - 1 of 6 skills"));

    fireEvent.change(search, { target: { value: "zzz" } });
    expect(status).toHaveTextContent(/^0 of 6 skills$/);
    expect(screen.getByRole("cell")).toHaveTextContent("No skills match “zzz”.");
  });

  it("names the project menu of each row and the column above it", () => {
    render(<SkillsDataTable data={skills} />);
    expect(screen.getByRole("button", { name: "Projects with Lua" })).toBeInTheDocument();
    expect(header("Links to the projects")).toBeInTheDocument();
  });

  it("keeps the focus on Next on the last page", () => {
    render(<SkillsDataTable data={skills} />);
    const next = screen.getByRole("button", { name: "Next" });
    next.focus();
    fireEvent.click(next);
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(next);
    expect(screen.getByRole("status")).toHaveTextContent("Page 2 of 2");
  });

  it("clears the search and returns to the field", () => {
    render(<SkillsDataTable data={skills} />);
    const search = screen.getByRole("searchbox", { name: "Search skills" });
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "rust" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("6 skills");
  });

  it.each([
    ["Next.js", "nextjs", true],
    ["Next.js", "next js", true],
    ["React", "react.js", true],
    ["REST API", "rest-api", true],
    ["Python", "", true],
    ["C#", "c++", false],
    ["React", "js", false],
  ])("matches %s with %j: %s", (name, query, expected) => {
    expect(matchesSkill(name, query)).toBe(expected);
  });
});
