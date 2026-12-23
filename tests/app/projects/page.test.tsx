import { render, screen, within } from "@testing-library/react";
import ProjectsPage, { metadata } from "@/app/projects/page";
import { getProjects } from "@/lib/projects";
import { makeProject } from "@/tests/fixtures/project";

// Mock the data fetching function
jest.mock("@/lib/projects");

const mockGetProjects = jest.mocked(getProjects);

describe("Projects Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the page title and description", async () => {
    mockGetProjects.mockResolvedValue([]);

    render(await ProjectsPage());

    expect(screen.getByRole("heading", { level: 1, name: "All Projects" })).toBeInTheDocument();
    expect(
      screen.getByText("Explore all of my projects, from featured work to experimental builds.")
    ).toBeInTheDocument();
  });

  it("splits featured (order 1-6) and other projects into sections", async () => {
    mockGetProjects.mockResolvedValue([
      makeProject({ slug: "featured-project", title: "Featured Project", order: 1 }),
      makeProject({ slug: "other-project", title: "Other Project" }),
      makeProject({ slug: "late-project", title: "Late Project", order: 7 }),
    ]);

    render(await ProjectsPage());

    // Each section is the <div> that wraps its h2 and the card grid.
    const featured = within(
      screen.getByRole("heading", { level: 2, name: "Featured Projects" }).parentElement!
    );
    const other = within(
      screen.getByRole("heading", { level: 2, name: "Other Projects" }).parentElement!
    );

    expect(featured.getByText("Featured Project")).toBeInTheDocument();
    expect(featured.queryByText("Other Project")).not.toBeInTheDocument();
    expect(featured.queryByText("Late Project")).not.toBeInTheDocument();
    expect(featured.getAllByRole("link", { name: "View Details" })).toHaveLength(1);

    expect(other.getByText("Other Project")).toBeInTheDocument();
    expect(other.getByText("Late Project")).toBeInTheDocument();
    expect(other.queryByText("Featured Project")).not.toBeInTheDocument();
    expect(other.getAllByRole("link", { name: "View Details" })).toHaveLength(2);
  });

  it("does not render sections when no projects", async () => {
    mockGetProjects.mockResolvedValue([]);

    render(await ProjectsPage());

    expect(screen.queryByText("Featured Projects")).not.toBeInTheDocument();
    expect(screen.queryByText("Other Projects")).not.toBeInTheDocument();
  });

  it("exports page metadata with a canonical URL", () => {
    expect(metadata.title).toBe("Projects");
    expect(metadata.alternates?.canonical).toBe("/projects");
  });
});
