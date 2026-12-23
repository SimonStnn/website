import { getSkills, generateSkillId } from "@/lib/skills";
import { getProjects } from "@/lib/projects";
import { makeProject } from "@/tests/fixtures/project";

// Mock getProjects
jest.mock("@/lib/projects", () => ({
  getProjects: jest.fn(),
}));

const mockedGetProjects = getProjects as jest.MockedFunction<typeof getProjects>;

describe("generateSkillId", () => {
  it("converts skill name to lowercase id", () => {
    expect(generateSkillId("JavaScript")).toBe("javascript");
  });

  it("removes special characters", () => {
    expect(generateSkillId("C++")).toBe("c");
    expect(generateSkillId("C#")).toBe("c");
  });

  it("replaces spaces with hyphens", () => {
    expect(generateSkillId("Node.js")).toBe("nodejs");
  });

  it("handles multiple hyphens", () => {
    expect(generateSkillId("a--b")).toBe("a-b");
  });

  it("removes leading/trailing hyphens", () => {
    expect(generateSkillId("-test-")).toBe("test");
  });

  it("handles empty string", () => {
    expect(generateSkillId("")).toBe("");
  });
});

describe("getSkills", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("aggregates skills from projects", async () => {
    mockedGetProjects.mockResolvedValue([
      makeProject({ slug: "proj1", technologies: ["React", "TypeScript"] }),
      makeProject({ slug: "proj2", technologies: ["React", "Node.js"] }),
    ]);

    const skills = await getSkills();

    expect(skills).toHaveLength(3);
    const reactSkill = skills.find((s) => s.name === "React");
    expect(reactSkill?.id).toBe("react");
    expect(reactSkill?.projects.map((p) => p.slug)).toEqual(["proj1", "proj2"]);
  });

  it("stores only slug, title and order per project (no markdown/HTML)", async () => {
    mockedGetProjects.mockResolvedValue([
      makeProject({
        slug: "proj1",
        title: "Project 1",
        order: 2,
        technologies: ["React"],
        content: "# Big markdown body",
        contentHtml: "<h1>Big markdown body</h1>",
      }),
    ]);

    const [skill] = await getSkills();

    expect(skill.projects).toEqual([{ slug: "proj1", title: "Project 1", order: 2 }]);
  });

  it("deduplicates projects for same skill", async () => {
    mockedGetProjects.mockResolvedValue([
      makeProject({ slug: "proj1", technologies: ["React", "React"] }),
    ]);

    const skills = await getSkills();

    const reactSkill = skills.find((s) => s.name === "React");
    expect(reactSkill?.projects).toHaveLength(1);
  });

  it("merges technologies that map to the same id under the first name", async () => {
    mockedGetProjects.mockResolvedValue([
      makeProject({ slug: "proj1", technologies: ["Node.js"] }),
      makeProject({ slug: "proj2", technologies: ["NodeJS"] }),
    ]);

    const skills = await getSkills();

    expect(skills).toHaveLength(1);
    expect(skills[0]).toMatchObject({ id: "nodejs", name: "Node.js" });
    expect(skills[0].projects.map((p) => p.slug)).toEqual(["proj1", "proj2"]);
  });

  it("sorts skills alphabetically", async () => {
    mockedGetProjects.mockResolvedValue([makeProject({ slug: "proj1", technologies: ["Z", "A"] })]);

    const skills = await getSkills();

    expect(skills.map((s) => s.name)).toEqual(["A", "Z"]);
  });

  it("returns an empty list without projects", async () => {
    mockedGetProjects.mockResolvedValue([]);

    expect(await getSkills()).toEqual([]);
  });
});
