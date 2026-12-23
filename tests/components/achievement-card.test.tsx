import { render, screen, fireEvent } from "@testing-library/react";
import type { MockProps } from "@/tests/fixtures/mock-props";
import React from "react";
import AchievementCard, { AchievementBadge } from "@/components/achievement-card";
import { Achievement } from "@/lib/achievements";

// Mock Next.js components
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, target, rel, className, onClick }: MockProps) => (
    <a href={href} target={target} rel={rel} className={className} onClick={onClick}>
      {children}
    </a>
  ),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, width, height, className }: MockProps) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={className} />
  ),
}));

// Mock lucide icons
jest.mock("lucide-react", () => ({
  Award: () => <div data-testid="award-icon" />,
  Trophy: () => <div data-testid="trophy-icon" />,
  Calendar: () => <div data-testid="calendar-icon" />,
  ExternalLink: () => <div data-testid="external-link-icon" />,
  FileBadge: () => <div data-testid="file-badge-icon" />,
  Maximize2: () => <div data-testid="maximize-icon" />,
  XIcon: () => <svg data-testid="x-icon" />,
}));

// Mock utils
jest.mock("@/lib/utils", () => ({
  cn: (...classes: unknown[]) => classes.filter(Boolean).join(" "),
}));

// Mock UI components
jest.mock("@/components/ui/badge", () => ({
  Badge: ({ children, variant, className }: MockProps) => (
    <span className={className} data-variant={variant}>
      {children}
    </span>
  ),
}));

jest.mock("@/components/ui/button", () => ({
  // Forward all props (aria-label, onClick, aria-expanded, …) so the real Radix
  // DialogTrigger can attach its behaviour via asChild.
  Button: ({ children, asChild, variant, size, ...props }: MockProps) =>
    asChild ? (
      children
    ) : (
      <button data-variant={variant} data-size={size} {...props}>
        {children as React.ReactNode}
      </button>
    ),
}));

jest.mock("@/components/ui/card", () => ({
  Card: ({ children, className }: MockProps) => <div className={className}>{children}</div>,
  CardAction: ({ children, className }: MockProps) => <div className={className}>{children}</div>,
  CardContent: ({ children, className }: MockProps) => <div className={className}>{children}</div>,
  CardDescription: ({ children, className }: MockProps) => <p className={className}>{children}</p>,
  CardHeader: ({ children, className }: MockProps) => <div className={className}>{children}</div>,
  CardTitle: ({ children, className }: MockProps) => <h3 className={className}>{children}</h3>,
}));

// The real Radix dialog is used so the tests verify the trigger actually opens it.

const mockAchievement: Achievement = {
  slug: "test-cert",
  title: "Test Certification",
  issuer: "Test Issuer",
  date: "2023-01-01",
  type: "certification",
  description: "A test description",
  link: "https://example.com",
  image: { src: "/image.jpg", alt: "Test image" },
};

describe("AchievementBadge", () => {
  it("renders badge with correct type and icon", () => {
    render(<AchievementBadge achievement={mockAchievement} />);
    expect(screen.getByText("certification")).toBeInTheDocument();
    expect(screen.getByTestId("file-badge-icon")).toBeInTheDocument();
  });

  it("applies correct color classes for certification", () => {
    render(<AchievementBadge achievement={mockAchievement} />);
    const badge = screen.getByText("certification");
    expect(badge).toHaveClass("bg-primary/15", "text-primary");
  });

  it("renders award icon for award type", () => {
    const awardAchievement = { ...mockAchievement, type: "award" as const };
    render(<AchievementBadge achievement={awardAchievement} />);
    expect(screen.getByTestId("award-icon")).toBeInTheDocument();
  });

  it("renders trophy icon for achievement type", () => {
    const achievementType = { ...mockAchievement, type: "achievement" as const };
    render(<AchievementBadge achievement={achievementType} />);
    expect(screen.getByTestId("trophy-icon")).toBeInTheDocument();
  });
});

describe("AchievementCard", () => {
  it("exposes an accessible trigger button named after the achievement", () => {
    render(<AchievementCard achievement={mockAchievement} />);
    expect(
      screen.getByRole("button", { name: "View details of Test Certification" })
    ).toBeInTheDocument();
  });

  it("does not make the card itself the dialog trigger", () => {
    render(<AchievementCard achievement={mockAchievement} />);
    const trigger = screen.getByRole("button", { name: "View details of Test Certification" });
    // Only one interactive trigger, and it does not wrap the card content (no nesting).
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(trigger).not.toContainElement(screen.getByText("Test Issuer"));
    expect(trigger).not.toContainElement(screen.getByRole("link", { name: /Cert/ }));
  });

  it("opens the details dialog when the trigger button is clicked", () => {
    render(<AchievementCard achievement={mockAchievement} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View details of Test Certification" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("A test description")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View Certificate/ })).toHaveAttribute(
      "href",
      "https://example.com"
    );
  });

  it("keeps the certificate link above the stretched trigger and opening in a new tab", () => {
    render(<AchievementCard achievement={mockAchievement} />);
    const link = screen.getByRole("link", { name: /Cert/ });
    expect(link).toHaveClass("relative", "z-10");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    fireEvent.click(link);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
