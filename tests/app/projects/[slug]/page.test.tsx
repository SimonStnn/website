import React from "react";
import { render, screen, within } from "@testing-library/react";
import ProjectPage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from "@/app/projects/[slug]/page";
import { getProjectBySlug, getProjects } from "@/lib/projects";
import { defaultOgImage } from "@/lib/metadata";
import { makeProject } from "@/tests/fixtures/project";
import type { Project } from "@/lib/projects";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Render a plain <img> and expose the Next-specific props as data attributes.
jest.mock("next/image", () => ({
  __esModule: true,
  default: ({
    src,
    alt,
    sizes,
    preload,
  }: {
    src: string;
    alt: string;
    sizes?: string;
    preload?: boolean;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} data-sizes={sizes} data-preload={String(Boolean(preload))} />
  ),
}));

jest.mock("@/lib/projects");
jest.mock("next/navigation", () => ({
  notFound: jest.fn(() => {
    throw new Error("Not found");
  }),
}));

// Embla needs browser APIs jsdom lacks; a structural stand-in is enough here.
jest.mock("@/components/ui/carousel", () => ({
  Carousel: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="carousel">{children}</div>
  ),
  CarouselContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  CarouselCounter: () => <p>1 / 3</p>,
  CarouselItem: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="carousel-item">{children}</div>
  ),
  CarouselNext: () => <button type="button">Next</button>,
  CarouselPrevious: () => <button type="button">Prev</button>,
}));
jest.mock("@/components/meta/project-structured-data", () => ({
  __esModule: true,
  default: () => <div data-testid="project-structured-data" />,
}));
jest.mock("@/components/related-projects", () => ({
  __esModule: true,
  default: ({ allProjects }: { allProjects: Project[] }) => (
    <div data-testid="related-projects" data-count={allProjects.length} />
  ),
}));

const mockGetProjects = jest.mocked(getProjects);
const mockGetProjectBySlug = jest.mocked(getProjectBySlug);

/** Sets up the data layer with `project` as the requested one and renders the page. */
async function renderProject(project: Project, others: Project[] = []) {
  mockGetProjectBySlug.mockResolvedValue(project);
  mockGetProjects.mockResolvedValue([project, ...others]);
  return render(await ProjectPage({ params: Promise.resolve({ slug: project.slug }) }));
}

describe("Project Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls notFound for non-existing project", async () => {
    mockGetProjectBySlug.mockResolvedValue(null);
    mockGetProjects.mockResolvedValue([]);

    await expect(
      ProjectPage({ params: Promise.resolve({ slug: "non-existing" }) })
    ).rejects.toThrow("Not found");
  });

  it("renders title, content, technologies and a back link", async () => {
    await renderProject(
      makeProject({
        slug: "alpha",
        title: "Alpha",
        contentHtml: "<p>Alpha body text</p>",
        technologies: ["React", "TypeScript"],
      }),
      [makeProject({ slug: "beta", title: "Beta" })]
    );

    expect(screen.getByRole("heading", { level: 1, name: "Alpha" })).toBeInTheDocument();
    expect(screen.getByText("Alpha body text")).toBeInTheDocument();
    const techList = screen.getByRole("heading", { name: "Technologies Used" })
      .nextElementSibling as HTMLElement;
    expect(
      within(techList)
        .getAllByRole("listitem")
        .map((li) => li.textContent)
    ).toEqual(["React", "TypeScript"]);
    expect(screen.getByRole("link", { name: /Back to All Projects/ })).toHaveAttribute(
      "href",
      "/projects"
    );
    expect(screen.getByTestId("related-projects")).toHaveAttribute("data-count", "2");
  });

  it("renders a single image without carousel, preloaded and with sizes", async () => {
    await renderProject(makeProject({ images: [{ src: "/img/one.jpg", alt: "One screenshot" }] }));

    expect(screen.queryByTestId("carousel")).not.toBeInTheDocument();
    const img = screen.getByRole("img", { name: "One screenshot" });
    expect(img).toHaveAttribute("src", "/img/one.jpg");
    expect(img).toHaveAttribute("data-preload", "true");
    expect(img.getAttribute("data-sizes")).toBeTruthy();
    // Caption below the image
    expect(screen.getByText("One screenshot", { selector: "p" })).toBeInTheDocument();
  });

  it("falls back to a generated alt text for a single image without alt", async () => {
    await renderProject(makeProject({ title: "Alpha", images: [{ src: "/a.jpg", alt: "" }] }));

    expect(screen.getByRole("img", { name: "Screenshot of Alpha" })).toBeInTheDocument();
  });

  it("renders multiple media in a carousel; only the first slide preloads", async () => {
    const { container } = await renderProject(
      makeProject({
        title: "Alpha",
        images: [
          { src: "/media/intro.mp4", alt: "Intro video" },
          { src: "/media/shot.jpg", alt: "Screenshot" },
          { src: "/media/demo.webm", alt: "" },
        ],
      })
    );

    expect(screen.getByTestId("carousel")).toBeInTheDocument();
    expect(screen.getAllByTestId("carousel-item")).toHaveLength(3);

    const videos = Array.from(container.querySelectorAll("video"));
    expect(videos.map((v) => v.getAttribute("src"))).toEqual([
      "/media/intro.mp4",
      "/media/demo.webm",
    ]);
    // Playback is driven by visibility (AutoplayVideo), not by the autoplay attribute.
    expect(videos.every((v) => !v.autoplay && v.muted && v.loop)).toBe(true);
    expect(videos[0]).toHaveAttribute("preload", "metadata");
    expect(videos[1]).toHaveAttribute("preload", "none");

    const img = screen.getByRole("img", { name: "Screenshot" });
    expect(img).toHaveAttribute("data-preload", "false");

    // Media without alt gets a numbered caption
    expect(screen.getByText("Alpha screenshot 3")).toBeInTheDocument();
  });

  it("renders demo and GitHub links that open in a new tab", async () => {
    await renderProject(
      makeProject({ demoUrl: "https://demo.example.com", githubUrl: "https://github.com/x/y" })
    );

    const demo = screen.getByRole("link", { name: /Live Demo/ });
    expect(demo).toHaveAttribute("href", "https://demo.example.com");
    expect(demo).toHaveAttribute("target", "_blank");
    expect(demo).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: /View Code/ })).toHaveAttribute(
      "href",
      "https://github.com/x/y"
    );
  });

  it("omits action links when there is no demo or GitHub URL", async () => {
    await renderProject(makeProject());

    expect(screen.queryByRole("link", { name: /Live Demo/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /View Code/ })).not.toBeInTheDocument();
  });
});

describe("generateMetadata", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const metadataFor = (slug: string) => generateMetadata({ params: Promise.resolve({ slug }) });

  it("returns a not-found title for an unknown project", async () => {
    mockGetProjectBySlug.mockResolvedValue(null);

    expect(await metadataFor("missing")).toEqual({ title: "Project Not Found" });
  });

  it("uses the project title (without suffix), description and canonical path", async () => {
    mockGetProjectBySlug.mockResolvedValue(
      makeProject({ slug: "alpha", title: "Alpha", shortDescription: "Alpha in short" })
    );

    const metadata = await metadataFor("alpha");

    expect(metadata).toMatchObject({
      title: "Alpha",
      description: "Alpha in short",
      alternates: { canonical: "/projects/alpha" },
      openGraph: { url: "/projects/alpha" },
    });
  });

  it("falls back to a generated description", async () => {
    mockGetProjectBySlug.mockResolvedValue(makeProject({ title: "Alpha", shortDescription: "" }));

    expect((await metadataFor("alpha")).description).toBe("Details about Alpha.");
  });

  it("uses the first non-video media as og:image", async () => {
    mockGetProjectBySlug.mockResolvedValue(
      makeProject({
        images: [
          { src: "/media/intro.mp4", alt: "Video" },
          { src: "/media/first.jpg", alt: "First image" },
          { src: "/media/second.jpg", alt: "Second image" },
        ],
      })
    );

    const metadata = await metadataFor("test-project");

    expect(metadata.openGraph?.images).toEqual([{ url: "/media/first.jpg", alt: "First image" }]);
    expect(metadata.twitter?.images).toEqual(["/media/first.jpg"]);
  });

  it("uses the default og-image when the project only has videos", async () => {
    mockGetProjectBySlug.mockResolvedValue(
      makeProject({ images: [{ src: "/media/intro.mp4", alt: "Video" }] })
    );

    const metadata = await metadataFor("test-project");

    expect(metadata.openGraph?.images).toEqual([defaultOgImage]);
  });
});

describe("generateStaticParams", () => {
  it("returns slugs for all projects", async () => {
    mockGetProjects.mockResolvedValue([
      makeProject({ slug: "project1" }),
      makeProject({ slug: "project2" }),
    ]);

    expect(await generateStaticParams()).toEqual([{ slug: "project1" }, { slug: "project2" }]);
  });

  it("disables dynamic params so unknown slugs 404", () => {
    expect(dynamicParams).toBe(false);
  });
});
