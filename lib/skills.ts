import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";

/** Minimal project info a skill needs; keeps markdown/HTML out of client payloads. */
export type SkillProject = Pick<Project, "slug" | "title" | "order">;

export interface Skill {
  id: string;
  name: string;
  projects: SkillProject[];
}

export function generateSkillId(skillName: string): string {
  return skillName
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // Remove special characters except hyphens
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .replace(/^-|-$/g, ""); // Remove leading/trailing hyphens
}

export async function getSkills(): Promise<Skill[]> {
  const projects = await getProjects();

  // Create a map to collect unique skills and their projects
  const skillsMap = new Map<string, Skill>();

  projects.forEach((project) => {
    const skillProject: SkillProject = {
      slug: project.slug,
      title: project.title,
      order: project.order,
    };

    project.technologies.forEach((tech) => {
      const skillId = generateSkillId(tech);

      if (skillsMap.has(skillId)) {
        // Add project to existing skill
        const existingSkill = skillsMap.get(skillId)!;
        if (!existingSkill.projects.some((p) => p.slug === project.slug)) {
          existingSkill.projects.push(skillProject);
        }
      } else {
        // Create new skill
        skillsMap.set(skillId, {
          id: skillId,
          name: tech,
          projects: [skillProject],
        });
      }
    });
  });

  // Convert to array and sort by name
  return Array.from(skillsMap.values()).sort((a, b) => {
    return a.name.localeCompare(b.name);
  });
}
