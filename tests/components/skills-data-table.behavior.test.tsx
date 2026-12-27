import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SkillsDataTable } from "@/components/skills-data-table";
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
});
