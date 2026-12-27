import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkEmoji from "remark-emoji";
import remarkSmartypants from "remark-smartypants";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import { isFeaturedProject } from "@/lib/utils";

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  slug: string;
  lastModified: Date;
  title: string;
  shortDescription: string;
  /** Raw markdown body */
  content: string;
  /** Rendered HTML of the markdown body */
  contentHtml: string;
  technologies: string[];
  images: ProjectImage[];
  /** 16:9 image for the project card; without it the card shows the first non-video image */
  cover?: ProjectImage;
  demoUrl?: string;
  githubUrl?: string;
  order?: number;
  /** Number of active users; also fills `{activeUsers}` in the description and body */
  activeUsers?: number;
}

// Path to the project files
const projectsDirectory = path.join(process.cwd(), "content/projects");

/** Replaces `{activeUsers}` with e.g. "300+", so the number is only written once per project */
function fillActiveUsers(text: string, activeUsers?: number): string {
  return activeUsers === undefined ? text : text.replaceAll("{activeUsers}", `${activeUsers}+`);
}

/** Returns the frontmatter `cover` when it has both a source and an alt text */
function parseCover(value: unknown): ProjectImage | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { src, alt } = value as Record<string, unknown>;
  return typeof src === "string" && typeof alt === "string" ? { src, alt } : undefined;
}

/** Converts a markdown string to an HTML string */
async function markdownToHtml(md: string): Promise<string> {
  const file = await remark()
    .use(remarkGfm)
    .use(remarkEmoji)
    .use(remarkSmartypants)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypePrettyCode, {
      // theme: { dark: "github-dark", light: "github-light" },
    })
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

/**
 * Reads all project data from Markdown files in the content/projects directory.
 * The filename (without .md) is used as the slug.
 * YAML frontmatter holds metadata; the body is the project description in Markdown.
 */
export const getProjects = cache(async function getProjects(): Promise<Project[]> {
  // Read all files from the projects directory
  const fileNames = fs.readdirSync(projectsDirectory);

  // Get project data from each file
  const projects = await Promise.all(
    fileNames
      .filter((fileName) => fileName.endsWith(".md"))
      .map(async (fileName): Promise<Project | null> => {
        // Get the slug from the filename (without .md extension)
        const slug = fileName.replace(/\.md$/, "");

        const filePath = path.join(projectsDirectory, fileName);

        // Read and parse frontmatter + body with error handling
        let data: Record<string, unknown>;
        let content: string;
        let activeUsers: number | undefined;
        let contentHtml: string;
        try {
          const fileContent = fs.readFileSync(filePath, "utf8");
          const parsed = matter(fileContent);
          data = parsed.data as Record<string, unknown>;
          activeUsers = typeof data?.activeUsers === "number" ? data.activeUsers : undefined;
          content = fillActiveUsers(parsed.content, activeUsers);
          contentHtml = await markdownToHtml(content);
        } catch (error) {
          console.error(`Error reading or parsing markdown for project ${slug}`, {
            error,
            fileName,
          });
          return null; // Skip invalid files
        }

        // Ensure frontmatter is an object
        if (typeof data !== "object" || data === null || Array.isArray(data)) {
          console.error(`Invalid frontmatter structure for project ${slug}`, { data });
          return null;
        }

        // Validate required frontmatter fields
        if (typeof data.title !== "string" || !data.title) {
          console.error(`Missing or invalid 'title' field for project ${slug}`, { data });
          return null;
        }

        // Return the project data with the slug, rendered content, and file modification date
        return {
          slug,
          lastModified: fs.statSync(filePath).mtime,
          title: data.title,
          shortDescription:
            typeof data.shortDescription === "string"
              ? fillActiveUsers(data.shortDescription, activeUsers)
              : "",
          technologies: Array.isArray(data.technologies) ? (data.technologies as string[]) : [],
          images: Array.isArray(data.images) ? (data.images as ProjectImage[]) : [],
          cover: parseCover(data.cover),
          demoUrl: typeof data.demoUrl === "string" ? data.demoUrl : undefined,
          githubUrl: typeof data.githubUrl === "string" ? data.githubUrl : undefined,
          order: typeof data.order === "number" ? data.order : undefined,
          activeUsers,
          content,
          contentHtml,
        };
      })
  );

  // Filter out null entries (invalid files)
  const validProjects = projects.filter((project): project is Project => project !== null);

  // Sort projects by order (if specified)
  return validProjects.sort((a, b) => {
    // If both have order, sort by order
    if (a.order !== undefined && b.order !== undefined) {
      return a.order - b.order;
    }

    // If only one has order, it comes first
    if (a.order !== undefined && b.order === undefined) return -1;
    if (a.order === undefined && b.order !== undefined) return 1;

    // If neither has order, sort alphabetically
    return a.title.localeCompare(b.title);
  });
});

/**
 * Gets featured projects for the home page (projects with order 1-6)
 */
export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter(isFeaturedProject);
}

/**
 * Gets a specific project by slug
 */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) || null;
}
