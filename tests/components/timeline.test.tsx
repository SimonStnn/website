import { fireEvent, render, screen, within } from "@testing-library/react";
import type { MockProps } from "@/tests/fixtures/mock-props";
import { Timeline, TimelineItem } from "@/components/timeline";

/* eslint-disable react/display-name, @next/next/no-img-element */

// Mock Next.js components
jest.mock("next/link", () => {
  return ({ children, href, target, rel, className }: MockProps) => (
    <a href={href} target={target} rel={rel} className={className}>
      {children}
    </a>
  );
});

jest.mock("next/image", () => {
  return ({ src, alt, width, height, className }: MockProps) => (
    <img src={src} alt={alt} width={width} height={height} className={className} />
  );
});

// Mock lucide icons
jest.mock("lucide-react", () => ({
  ArrowRight: () => <span data-testid="arrow-right" />,
  ChevronDown: () => <span data-testid="chevron-down" />,
  ExternalLink: () => <span data-testid="external-link" />,
}));

// Mock UI components
jest.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    asChild,
    className,
    onClick,
    ref,
    "aria-expanded": expanded,
  }: MockProps & { ref?: React.Ref<HTMLButtonElement> }) =>
    asChild ? (
      children
    ) : (
      <button ref={ref} className={className} onClick={onClick} aria-expanded={expanded}>
        {children}
      </button>
    ),
}));

const mockItem = {
  year: "2023",
  title: "Software Engineer",
  company: "Example Corp",
  description: "Developed web apps",
  logo: "/logo.png",
  projectLink: "https://project.com",
  companyUrl: "https://company.com",
};

describe("TimelineItem", () => {
  it("renders title, company, and description", () => {
    render(<TimelineItem {...mockItem} />);
    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("Example Corp")).toBeInTheDocument();
    expect(screen.getByText("Developed web apps")).toBeInTheDocument();
  });

  it("renders year", () => {
    render(<TimelineItem {...mockItem} />);
    expect(screen.getByText("2023")).toBeInTheDocument();
  });

  it("renders the logo as a decorative image, because the company name is next to it", () => {
    const { container } = render(<TimelineItem {...mockItem} />);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", "/logo.png");
    expect(img).toHaveAttribute("alt", "");
  });

  it("renders marker when no logo", () => {
    const itemNoLogo = { ...mockItem, logo: undefined };
    const { container } = render(<TimelineItem {...itemNoLogo} />);
    // The marker is a div, hard to test specifically, but ensure no img
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("names an external project link after the role and says it opens a new tab", () => {
    render(<TimelineItem {...mockItem} />);
    const link = screen.getByRole("link", {
      name: "View Project for Software Engineer at Example Corp (opens in a new tab)",
    });
    expect(within(link).getByTestId("external-link")).toBeInTheDocument();
  });

  it.each(["https://project.com", "https://github.com/me/project"])(
    "opens project link %s on another site in a new tab",
    (projectLink) => {
      render(<TimelineItem {...mockItem} projectLink={projectLink} />);
      expect(screen.getByRole("link", { name: /^View/ })).toHaveAttribute("target", "_blank");
    }
  );

  it("says when a project link goes to GitHub", () => {
    render(<TimelineItem {...mockItem} projectLink="https://github.com/me/project" />);
    expect(screen.getByRole("link", { name: /^View on GitHub for/ })).toBeInTheDocument();
  });

  it("opens an internal project link in the same window, without the external-link icon", () => {
    render(<TimelineItem {...mockItem} projectLink="/projects/example" />);
    const link = screen.getByRole("link", { name: /^View Project/ });
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveTextContent("new tab");
    expect(within(link).getByTestId("arrow-right")).toBeInTheDocument();
    expect(within(link).queryByTestId("external-link")).not.toBeInTheDocument();
  });

  it("renders company as link when companyUrl provided", () => {
    render(<TimelineItem {...mockItem} />);
    const link = screen.getByText("Example Corp");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "https://company.com");
  });

  it("renders company as text when no companyUrl", () => {
    const itemNoUrl = { ...mockItem, companyUrl: undefined };
    render(<TimelineItem {...itemNoUrl} />);
    expect(screen.getByText("Example Corp")).toBeInTheDocument();
    // Should not be a link
    expect(screen.getByText("Example Corp").tagName).not.toBe("A");
  });

  it("formats future dates to Present with smartDates", () => {
    const futureItem = { ...mockItem, year: "Jan. 2023 - Dec. 2030", smartDates: true };
    render(<TimelineItem {...futureItem} />);
    expect(screen.getByText("Jan. 2023 - Present")).toBeInTheDocument();
  });
});

describe("Timeline", () => {
  it("renders multiple items", () => {
    const items = [mockItem, { ...mockItem, title: "Another Role" }];
    render(<Timeline items={items} />);
    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("Another Role")).toBeInTheDocument();
  });

  it("is a list with one item per entry", () => {
    render(<Timeline items={[mockItem, mockItem]} />);
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
  });

  describe("with initialCount", () => {
    const items = ["One", "Two", "Three", "Four"].map((title) => ({ ...mockItem, title }));

    it("shows the first items and reveals the rest on request", () => {
      render(<Timeline items={items} initialCount={3} />);
      expect(screen.getByText("Three")).toBeVisible();
      expect(screen.getByText("Four")).not.toBeVisible();

      const button = screen.getByRole("button", { name: "Show 1 more" });
      expect(button).toHaveAttribute("aria-expanded", "false");
      fireEvent.click(button);
      expect(screen.getByText("Four")).toBeVisible();
      // Keyboard and screen reader users continue at the first new item.
      expect(screen.getByText("Four").closest("li")).toHaveFocus();

      fireEvent.click(screen.getByRole("button", { name: "Show less", expanded: true }));
      expect(screen.getByText("Four")).not.toBeVisible();
    });

    it("previews each hidden company once, only while collapsed", () => {
      const logos = ["/a.png", "/b.png", "/c.png", "/c.png"];
      const withLogos = items.map((item, i) => ({ ...item, logo: logos[i] }));
      render(<Timeline items={withLogos} initialCount={2} itemsLabel="roles" />);
      const button = screen.getByRole("button", { name: "Show 2 more roles" });
      expect(button.querySelectorAll("img")).toHaveLength(1);
      expect(button.querySelector("img")).toHaveAttribute("src", "/c.png");
      fireEvent.click(button);
      expect(button.querySelector("img")).not.toBeInTheDocument();
    });

    it("keeps the button in place on the screen when collapsing", () => {
      const scrollBy = jest.spyOn(window, "scrollBy").mockImplementation(() => {});
      render(<Timeline items={items} initialCount={3} />);
      const button = screen.getByRole("button", { name: "Show 1 more" });
      fireEvent.click(button);
      expect(scrollBy).not.toHaveBeenCalled();

      jest
        .spyOn(button, "getBoundingClientRect")
        .mockReturnValueOnce({ top: 700 } as DOMRect)
        .mockReturnValueOnce({ top: 100 } as DOMRect);
      fireEvent.click(button);
      expect(scrollBy).toHaveBeenCalledWith({ top: -600, behavior: "instant" });
      scrollBy.mockRestore();
    });

    it("shows a hidden item when find in page matches it", () => {
      render(<Timeline items={items} initialCount={3} />);
      const item = screen.getByText("Four").closest("li")!;
      expect(item).toHaveAttribute("hidden", "until-found");
      expect(item).toHaveAttribute("aria-hidden", "true");
      fireEvent(item, new Event("beforematch"));
      expect(screen.getByText("Four")).toBeVisible();
      expect(screen.getByRole("button", { name: "Show less" })).toBeInTheDocument();
    });

    it("has no button when everything already fits", () => {
      render(<Timeline items={items} initialCount={4} />);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.getByText("Four")).toBeVisible();
    });
  });
});
