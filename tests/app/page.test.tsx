import React from "react";
import { render, screen, within } from "@testing-library/react";
import Home, { metadata } from "@/app/page";
import { getFeaturedProjects, getProjectBySlug } from "@/lib/projects";
import { getAchievements } from "@/lib/achievements";
import { getSkills } from "@/lib/skills";
import type { Project } from "@/lib/projects";
import type { Achievement } from "@/lib/achievements";
import type { Skill } from "@/lib/skills";
import { makeAchievement, makeProject, makeSkill } from "@/tests/fixtures/project";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Heavy client-only pieces (three.js, motion) are irrelevant for the page structure.
jest.mock("@/components/beams-background", () => ({
  BeamsBackground: () => <div data-testid="beams-background" />,
}));
jest.mock("@/components/ShinyText", () => ({
  __esModule: true,
  default: ({ text }: { text: string }) => <span>{text}</span>,
}));
jest.mock("@/components/timeline", () => ({
  __esModule: true,
  Timeline: () => <div data-testid="timeline" />,
}));

// Child components have their own tests; here we only count what the page renders.
jest.mock("@/components/project-card", () => ({
  __esModule: true,
  default: ({ project }: { project: Project }) => (
    <article data-testid="project-card">{project.title}</article>
  ),
}));
jest.mock("@/components/achievement-card", () => ({
  __esModule: true,
  default: ({ achievement }: { achievement: Achievement }) => (
    <article data-testid="achievement-card">{achievement.title}</article>
  ),
}));
jest.mock("@/components/skills-data-table", () => ({
  SkillsDataTable: ({ data }: { data: Skill[] }) => (
    <ul data-testid="skills-table">
      {data.map((skill) => (
        <li key={skill.id}>{skill.name}</li>
      ))}
    </ul>
  ),
}));

jest.mock("@/lib/projects");
jest.mock("@/lib/achievements");
jest.mock("@/lib/skills");

const mockGetFeaturedProjects = jest.mocked(getFeaturedProjects);
const mockGetAchievements = jest.mocked(getAchievements);
const mockGetSkills = jest.mocked(getSkills);

describe("Home Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetFeaturedProjects.mockResolvedValue([
      makeProject({ slug: "alpha", title: "Alpha", order: 1 }),
      makeProject({ slug: "beta", title: "Beta", order: 2 }),
      makeProject({ slug: "gamma", title: "Gamma", order: 3 }),
    ]);
    mockGetAchievements.mockResolvedValue([
      makeAchievement({ slug: "cert", title: "Some Certificate" }),
      makeAchievement({ slug: "award", title: "Some Award", type: "award" }),
    ]);
    mockGetSkills.mockResolvedValue([makeSkill({ name: "React" }), makeSkill({ name: "Python" })]);
  });

  it("renders the hero with name and calls to action", async () => {
    render(await Home());

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Simon Stijnen");
    expect(screen.getByRole("link", { name: "View My Work" })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("button", { name: "Contact Me" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Resume/ })).toBeInTheDocument();
    expect(screen.getByTestId("beams-background")).toBeInTheDocument();
  });

  it("renders the main section headings", async () => {
    render(await Home());

    for (const name of [
      "Experience",
      "Featured Projects",
      "Technical Skills",
      "About Me",
      "Certifications & Achievements",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
  });

  it("shows the projects before the work experience", async () => {
    render(await Home());

    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings.slice(0, 2)).toEqual(["Featured Projects", "Experience"]);
  });

  it("renders one card per featured project and a link to all projects", async () => {
    render(await Home());

    const cards = screen.getAllByTestId("project-card");
    expect(cards.map((card) => card.textContent)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(screen.getByRole("link", { name: "View All Projects" })).toHaveAttribute(
      "href",
      "/projects"
    );
  });

  it("renders one card per achievement", async () => {
    render(await Home());

    expect(screen.getAllByTestId("achievement-card")).toHaveLength(2);
    expect(screen.getByText("Some Certificate")).toBeInTheDocument();
  });

  it("passes the skills to the skills table", async () => {
    render(await Home());

    const table = screen.getByTestId("skills-table");
    expect(
      within(table)
        .getAllByRole("listitem")
        .map((li) => li.textContent)
    ).toEqual(["React", "Python"]);
  });

  it("renders no cards when there is no content", async () => {
    mockGetFeaturedProjects.mockResolvedValue([]);
    mockGetAchievements.mockResolvedValue([]);
    mockGetSkills.mockResolvedValue([]);

    render(await Home());

    expect(screen.queryByTestId("project-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("achievement-card")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Featured Projects" })
    ).toBeInTheDocument();
  });

  it("shows the Pop-a-loon user count from the project data", async () => {
    jest
      .mocked(getProjectBySlug)
      .mockResolvedValueOnce(makeProject({ slug: "pop-a-loon", activeUsers: 1234 }));

    render(await Home());

    expect(screen.getByText("1234 active users")).toBeInTheDocument();
  });

  it("declares the home page as canonical", () => {
    expect(metadata.alternates?.canonical).toBe("/");
  });
});
