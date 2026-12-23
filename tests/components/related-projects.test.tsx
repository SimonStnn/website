import { render, screen } from "@testing-library/react";
import RelatedProjects from "@/components/related-projects";
import React from "react";
import { makeProject } from "@/tests/fixtures/project";

type Props = { children?: React.ReactNode; className?: string };

// Mock Next.js components
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

// Mock UI components
jest.mock("@/components/ui/button", () => ({
  Button: ({ children, className, asChild }: Props & { asChild?: boolean }) =>
    asChild ? children : <button className={className}>{children}</button>,
}));

jest.mock("@/components/ui/card", () => ({
  Card: ({ children, className }: Props) => <div className={className}>{children}</div>,
  CardContent: ({ children, className }: Props) => <div className={className}>{children}</div>,
  CardDescription: ({ children, title, className }: Props & { title?: string }) => (
    <p title={title} className={className}>
      {children}
    </p>
  ),
  CardFooter: ({ children }: Props) => <div>{children}</div>,
  CardTitle: ({ children, className }: Props) => <h3 className={className}>{children}</h3>,
}));

const mockCurrentProject = makeProject({
  slug: "current",
  title: "Current Project",
  technologies: ["React", "TypeScript"],
});

const mockProjects = [
  makeProject({ slug: "related1", title: "Related 1", technologies: ["React", "Node.js"] }),
  makeProject({ slug: "related2", title: "Related 2", technologies: ["TypeScript", "Vue"] }),
  makeProject({ slug: "unrelated", title: "Unrelated", technologies: ["Python", "Django"] }),
  makeProject({
    slug: "another-related",
    title: "Another Related",
    technologies: ["React", "Express"],
  }),
];

describe("RelatedProjects", () => {
  it("renders related projects title", () => {
    render(<RelatedProjects currentProject={mockCurrentProject} allProjects={mockProjects} />);
    expect(screen.getByText("Related Projects")).toBeInTheDocument();
  });

  it("renders related projects that share technologies", () => {
    render(<RelatedProjects currentProject={mockCurrentProject} allProjects={mockProjects} />);
    expect(screen.getByText("Related 1")).toBeInTheDocument();
    expect(screen.getByText("Related 2")).toBeInTheDocument();
    expect(screen.getByText("Another Related")).toBeInTheDocument();
  });

  it("does not render unrelated projects", () => {
    render(<RelatedProjects currentProject={mockCurrentProject} allProjects={mockProjects} />);
    expect(screen.queryByText("Unrelated")).not.toBeInTheDocument();
  });

  it("does not render current project", () => {
    const projectsWithCurrent = [...mockProjects, mockCurrentProject];
    render(
      <RelatedProjects currentProject={mockCurrentProject} allProjects={projectsWithCurrent} />
    );
    expect(screen.queryByText("Current Project")).not.toBeInTheDocument();
  });

  it("limits to maxProjects", () => {
    render(
      <RelatedProjects
        currentProject={mockCurrentProject}
        allProjects={mockProjects}
        maxProjects={2}
      />
    );
    expect(screen.getByText("Related 1")).toBeInTheDocument();
    expect(screen.getByText("Related 2")).toBeInTheDocument();
    expect(screen.queryByText("Another Related")).not.toBeInTheDocument();
  });

  it("renders view project links", () => {
    render(<RelatedProjects currentProject={mockCurrentProject} allProjects={mockProjects} />);
    const links = screen.getAllByText("View Project");
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveAttribute("href", "/projects/related1");
  });

  it("returns null when no related projects", () => {
    const noRelated = [mockCurrentProject];
    const { container } = render(
      <RelatedProjects currentProject={mockCurrentProject} allProjects={noRelated} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("applies custom className", () => {
    render(
      <RelatedProjects
        currentProject={mockCurrentProject}
        allProjects={mockProjects}
        className="custom-class"
      />
    );
    const div = screen.getByText("Related Projects").closest("div");
    expect(div).toHaveClass("custom-class");
  });
});
