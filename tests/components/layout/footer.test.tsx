import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/footer";
import { footerNavigation } from "@/lib/navigation";

// Mock consent provider so CookieSettingsButton renders without a ConsentProvider wrapper
jest.mock("@/components/consent/ConsentProvider", () => ({
  useConsent: () => ({
    consent: null,
    accept: jest.fn(),
    decline: jest.fn(),
    openSettings: jest.fn(),
  }),
}));

// Mock the config
jest.mock("@/lib/config", () => ({
  siteConfig: {
    name: "Test Site",
    social: {
      linkedin: "https://linkedin.com/test",
      github: "https://github.com/test",
    },
    author: {
      email: "test@example.com",
    },
    description: "Software Engineering & AI student building scalable software solutions.",
  },
}));

describe("Footer", () => {
  it("renders the site name and description", () => {
    render(<Footer />);

    expect(screen.getByText("Test Site")).toBeInTheDocument();
    expect(
      screen.getByText("Software Engineering & AI student building scalable software solutions.")
    ).toBeInTheDocument();
  });

  it("renders navigation links", () => {
    render(<Footer />);

    expect(screen.getByText("About")).toBeInTheDocument();
    expect(screen.getByText("Experience")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
  });

  it("renders contact links", () => {
    render(<Footer />);

    expect(screen.getByText("LinkedIn")).toBeInTheDocument();
    expect(screen.getByText("Github")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Resume")).toBeInTheDocument();
  });

  it("renders copyright", () => {
    render(<Footer />);

    // Assuming Copyright component renders something with year
    expect(screen.getByText(/©/)).toBeInTheDocument();
  });

  it("renders privacy and cookie settings links", () => {
    render(<Footer />);

    expect(screen.getByText("Privacy")).toBeInTheDocument();
    expect(screen.getByText("Cookie Settings")).toBeInTheDocument();
  });

  it("keeps the privacy and cookie links visible on phones", () => {
    render(<Footer />);

    for (const name of ["Privacy", "Cookie Settings"]) {
      expect(screen.getByText(name).closest(".hidden")).toBeNull();
    }
    expect(screen.getByText("About").closest(".hidden")).not.toBeNull();
  });

  it("renders every shared footer navigation link with its href", () => {
    render(<Footer />);

    for (const link of footerNavigation) {
      expect(screen.getByRole("link", { name: link.label })).toHaveAttribute("href", link.href);
    }
  });

  it("adds rel=noopener noreferrer to links that open in a new tab", () => {
    render(<Footer />);

    for (const name of ["Documentation", "Sitemap"]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute("target");
  });

  it("only has <li> elements as direct children of lists", () => {
    const { container } = render(<Footer />);

    container.querySelectorAll("ul").forEach((list) => {
      Array.from(list.children).forEach((child) => expect(child.tagName).toBe("LI"));
    });
  });

  it("does not open the mailto link in a new tab", () => {
    render(<Footer />);

    const email = screen.getByRole("link", { name: "Email" });
    expect(email).toHaveAttribute("href", "mailto:test@example.com");
    expect(email).not.toHaveAttribute("target");
  });
});
