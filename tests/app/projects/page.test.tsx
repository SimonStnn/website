import { render, screen } from "@testing-library/react";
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

    expect(screen.getByRole("heading", { name: "Featured Projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Other Projects" })).toBeInTheDocument();
    expect(screen.getByText("Featured Project")).toBeInTheDocument();
    expect(screen.getByText("Other Project")).toBeInTheDocument();
    expect(screen.getByText("Late Project")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "View Details" })).toHaveLength(3);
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
