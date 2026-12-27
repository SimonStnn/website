import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import BadgeOverflow from "@/components/badge-overflow";

type Props = { children?: React.ReactNode };

// Mock UI components
jest.mock("@/components/ui/badge", () => ({
  Badge: ({ children }: Props) => <>{children}</>,
}));

jest.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: Props) => <>{children}</>,
  TooltipContent: ({ children }: Props) => <div data-testid="tooltip-content">{children}</div>,
  TooltipTrigger: ({ children }: Props) => <>{children}</>,
}));

const BADGE_WIDTH = 40; // + 8px gap = 48px per badge

function rect(width: number): DOMRect {
  return { width, height: 20, top: 0, left: 0, bottom: 20, right: width, x: 0, y: 0 } as DOMRect;
}

/** Gives the <ul> container `containerWidth` and every badge a fixed width. */
function mockLayout(containerWidth: number) {
  return jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
    this: Element
  ) {
    return rect(this.tagName === "UL" ? containerWidth : BADGE_WIDTH);
  });
}

const countBadge = () => document.querySelector("[data-count]");

describe("BadgeOverflow", () => {
  let layoutSpy: jest.SpyInstance;

  beforeEach(() => {
    layoutSpy = mockLayout(1000);
  });

  afterEach(() => {
    // Restore only our own spy: jest.restoreAllMocks() would also undo the
    // console guards installed in jest.setup.js.
    layoutSpy.mockRestore();
  });

  it("renders all technologies as badges", () => {
    render(<BadgeOverflow technologies={["React", "TypeScript", "Next.js"]} />);
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    render(<BadgeOverflow technologies={["React"]} className="custom-class" />);
    expect(screen.getByRole("list")).toHaveClass("custom-class");
  });

  it("keeps the count badge hidden when everything fits", async () => {
    render(<BadgeOverflow technologies={["React", "TypeScript"]} />);

    // Wait for the measuring pass (requestAnimationFrame) to run.
    await waitFor(() => expect(screen.getByText("React")).toHaveStyle({ display: "inline-block" }));
    expect(countBadge()).toHaveStyle({ display: "none" });
  });

  it("hides overflowing badges and shows a '+N more' count", async () => {
    layoutSpy.mockRestore();
    layoutSpy = mockLayout(200); // 200 - 60 reserved = room for 2 badges of 48px

    render(<BadgeOverflow technologies={["React", "TypeScript", "Next.js", "Node.js"]} />);

    expect(await screen.findByText("+2 more")).toBeVisible();
    expect(screen.getByText("React")).toBeVisible();
    expect(screen.getByText("TypeScript")).toBeVisible();
    expect(screen.getByText("Next.js")).not.toBeVisible();
    expect(screen.getByText("Node.js")).not.toBeVisible();
  });

  it("lists the hidden technologies in the tooltip", async () => {
    layoutSpy.mockRestore();
    layoutSpy = mockLayout(150); // room for 1 badge

    render(<BadgeOverflow technologies={["React", "TypeScript", "Next.js"]} />);

    expect(await screen.findByText("+2 more")).toBeInTheDocument();
    expect(screen.getByTestId("tooltip-content")).toHaveTextContent("TypeScript, Next.js");
  });

  it("contains only list items and names the hidden technologies for screen readers", async () => {
    layoutSpy.mockRestore();
    layoutSpy = mockLayout(150);
    render(<BadgeOverflow technologies={["React", "TypeScript", "Next.js"]} />);
    await screen.findByText("+2 more");
    const list = screen.getByRole("list");
    expect([...list.children].every((child) => child.tagName === "LI")).toBe(true);
    expect(countBadge()).not.toHaveAttribute("role");
    expect(countBadge()?.querySelector(".sr-only")).toHaveTextContent(": TypeScript, Next.js");
  });

  it("re-measures on window resize", async () => {
    render(<BadgeOverflow technologies={["React", "TypeScript", "Next.js"]} />);
    await waitFor(() => expect(screen.getByText("React")).toHaveStyle({ display: "inline-block" }));
    expect(screen.queryByText(/more$/)).not.toBeInTheDocument();

    layoutSpy.mockRestore();
    layoutSpy = mockLayout(150);
    act(() => {
      fireEvent(window, new Event("resize"));
    });

    expect(await screen.findByText("+2 more")).toBeVisible();
  });
});
