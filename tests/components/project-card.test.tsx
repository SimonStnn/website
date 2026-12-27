import { render, screen } from "@testing-library/react";
import React from "react";
import ProjectCard from "@/components/project-card";
import { makeProject } from "@/tests/fixtures/project";

type Props = { children?: React.ReactNode; className?: string };

// Mock Next.js components
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  ),
}));

// Mock child components
jest.mock("@/components/ui/button", () => ({
  Button: ({ children, className }: Props) => <button className={className}>{children}</button>,
}));

jest.mock("@/components/ui/card", () => ({
  Card: ({ children, className }: Props) => <div className={className}>{children}</div>,
  CardHeader: ({ children, className }: Props) => <div className={className}>{children}</div>,
  CardContent: ({ children, className }: Props) => <div className={className}>{children}</div>,
  CardDescription: ({ children, title, className }: Props & { title?: string }) => (
    <p title={title} className={className}>
      {children}
    </p>
  ),
  CardFooter: ({ children, className }: Props) => <div className={className}>{children}</div>,
}));

jest.mock("@/components/technology-badges", () => ({
  __esModule: true,
  default: ({ technologies }: { technologies: string[] }) => <div>{technologies.join(", ")}</div>,
}));

const mockProject = makeProject({
  slug: "test-project",
  title: "Test Project",
  shortDescription: "A test project",
  technologies: ["React", "TypeScript"],
  images: [{ src: "/image.jpg", alt: "Test image" }],
});

function expectDecorativePlaceholder() {
  expect(document.querySelector("img")).not.toBeInTheDocument();
  expect(document.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
}

describe("ProjectCard", () => {
  it("renders project title", () => {
    render(<ProjectCard project={mockProject} />);
    expect(screen.getByText("Test Project")).toBeInTheDocument();
  });

  it("renders project description", () => {
    render(<ProjectCard project={mockProject} />);
    expect(screen.getByText("A test project")).toBeInTheDocument();
  });

  it("renders technologies", () => {
    render(<ProjectCard project={mockProject} />);
    expect(screen.getByText("React, TypeScript")).toBeInTheDocument();
  });

  it("renders image when available", () => {
    render(<ProjectCard project={mockProject} />);
    const img = screen.getByAltText("Test image");
    expect(img).toHaveAttribute("src", "/image.jpg");
  });

  it("prefers the cover over the first image", () => {
    const cover = { src: "/cover.webp", alt: "Cover" };
    render(<ProjectCard project={{ ...mockProject, cover }} />);
    expect(screen.getByAltText("Cover")).toHaveAttribute("src", "/cover.webp");
    expect(screen.queryByAltText("Test image")).not.toBeInTheDocument();
  });

  it("renders placeholder when no images", () => {
    const projectNoImage = { ...mockProject, images: [] };
    render(<ProjectCard project={projectNoImage} />);
    expectDecorativePlaceholder();
  });

  it("filters out video files for hero image", () => {
    const projectWithVideo = makeProject({
      images: [
        { src: "/video.mp4", alt: "Video" },
        { src: "/image.jpg", alt: "Image" },
      ],
    });
    render(<ProjectCard project={projectWithVideo} />);
    expect(screen.getByAltText("Image")).toBeInTheDocument();
    expect(screen.queryByAltText("Video")).not.toBeInTheDocument();
  });

  it("renders placeholder when all images are videos", () => {
    const projectAllVideos = makeProject({
      images: [
        { src: "/video1.mp4", alt: "Video1" },
        { src: "/video2.webm", alt: "Video2" },
      ],
    });
    render(<ProjectCard project={projectAllVideos} />);
    expectDecorativePlaceholder();
  });

  it("handles missing title gracefully", () => {
    const projectNoTitle = { ...mockProject, title: "" };
    render(<ProjectCard project={projectNoTitle} />);
    const title = screen.getByRole("heading", { level: 3 });
    expect(title).toHaveTextContent("");
  });

  it("exposes one link, named after the project, to assistive technology", () => {
    render(<ProjectCard project={mockProject} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAccessibleName("Test Project");
    expect(link).toHaveAttribute("href", "/projects/test-project");
    expect(screen.getByText("View Details")).toHaveAttribute("tabindex", "-1");
  });

  it("links to the project detail page", () => {
    render(<ProjectCard project={mockProject} />);
    expect(screen.getByText("View Details").closest("a")).toHaveAttribute(
      "href",
      "/projects/test-project"
    );
  });

  it("handles empty technologies", () => {
    const projectNoTech = { ...mockProject, technologies: [] };
    render(<ProjectCard project={projectNoTech} />);
    // The mocked badges render an empty div
    expect(screen.queryByText("React, TypeScript")).not.toBeInTheDocument();
  });
});
