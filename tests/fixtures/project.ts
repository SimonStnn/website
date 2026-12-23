import type { Project } from "@/lib/projects";
import type { Achievement } from "@/lib/achievements";
import type { Skill, SkillProject } from "@/lib/skills";

/** Fixed date so tests never depend on the current time. */
export const FIXTURE_DATE = new Date("2024-01-01T00:00:00.000Z");

/** Builds a fully typed `Project`; override only the fields a test cares about. */
export function makeProject(overrides: Partial<Project> = {}): Project {
  const slug = overrides.slug ?? "test-project";
  const title = overrides.title ?? "Test Project";
  const content = overrides.content ?? `Description of ${title}`;

  return {
    slug,
    lastModified: FIXTURE_DATE,
    title,
    shortDescription: `Short description of ${title}`,
    content,
    contentHtml: `<p>${content}</p>`,
    technologies: [],
    images: [],
    ...overrides,
  };
}

/** The slim project shape stored on a `Skill`. */
export function makeSkillProject(overrides: Partial<SkillProject> = {}): SkillProject {
  return { slug: "test-project", title: "Test Project", ...overrides };
}

/** Builds a `Skill`; the id defaults to a slug of the name. */
export function makeSkill(overrides: Partial<Skill> = {}): Skill {
  const name = overrides.name ?? "React";
  return {
    id: name.toLowerCase().replace(/[^\w-]/g, ""),
    name,
    projects: [],
    ...overrides,
  };
}

/** Builds a fully typed `Achievement`. */
export function makeAchievement(overrides: Partial<Achievement> = {}): Achievement {
  return {
    slug: "test-achievement",
    title: "Test Achievement",
    issuer: "Test Issuer",
    date: "2024-01-01",
    type: "certification",
    ...overrides,
  };
}
