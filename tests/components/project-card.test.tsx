import { render, screen } from "@testing-library/react";
import React from "react";
import ProjectCard from "@/components/project-card";
import { makeProject } from "@/tests/fixtures/project";

type Props = { children?: React.ReactNode; className?: string };

// Mock Next.js components
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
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
  CardTitle: ({ children, className }: Props) => <h3 className={className}>{children}</h3>,
}));

jest.mock("@/components/badge-overflow", () => ({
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

  it("renders placeholder when no images", () => {
    const projectNoImage = { ...mockProject, images: [] };
    render(<ProjectCard project={projectNoImage} />);
    expect(screen.getByText("[Project Image]")).toBeInTheDocument();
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
    expect(screen.getByText("[Project Image]")).toBeInTheDocument();
  });

  it("handles missing title gracefully", () => {
    const projectNoTitle = { ...mockProject, title: "" };
    render(<ProjectCard project={projectNoTitle} />);
    const title = screen.getByRole("heading", { level: 3 });
    expect(title).toHaveTextContent("");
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
    // BadgeOverflow renders empty div
    expect(screen.queryByText("React, TypeScript")).not.toBeInTheDocument();
  });
});
