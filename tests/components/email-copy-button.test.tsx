import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import type { MockProps } from "@/tests/fixtures/mock-props";
import { EmailCopyButton } from "@/components/email-copy-button";
import { siteConfig } from "@/lib/config";

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined),
  },
});

// Mock UI components
jest.mock("@/components/ui/button", () => ({
  Button: function Button({
    children,
    onClick,
    className,
    size,
    variant,
    "aria-label": ariaLabel,
  }: MockProps) {
    return (
      <button
        onClick={onClick}
        className={className}
        aria-label={ariaLabel}
        data-size={size}
        data-variant={variant}
      >
        {children}
      </button>
    );
  },
}));

jest.mock("@/components/ui/tooltip", () => ({
  Tooltip: function Tooltip({ children }: MockProps) {
    return <div>{children}</div>;
  },
  TooltipTrigger: function TooltipTrigger({ children }: MockProps) {
    return <div>{children}</div>;
  },
  TooltipContent: function TooltipContent({ children }: MockProps) {
    return <div>{children}</div>;
  },
}));

jest.mock("lucide-react", () => ({
  Check: () => <svg data-testid="check-icon" />,
  Copy: () => <svg data-testid="copy-icon" />,
  X: () => <svg data-testid="failed-icon" />,
}));

describe("EmailCopyButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (navigator.clipboard.writeText as jest.Mock).mockResolvedValue(undefined);
  });

  // Timer spies are restored here (before real timers come back) so a failing test cannot leak them.
  const timerSpies: jest.SpyInstance[] = [];

  afterEach(() => {
    timerSpies.splice(0).forEach((spy) => spy.mockRestore());
    jest.useRealTimers();
  });

  it("has an accessible name", () => {
    render(<EmailCopyButton />);
    expect(screen.getByRole("button", { name: "Copy email address" })).toBeInTheDocument();
  });

  it("renders copy icon", () => {
    render(<EmailCopyButton />);
    expect(screen.getByTestId("copy-icon")).toBeInTheDocument();
  });

  it("shows initial tooltip content", () => {
    render(<EmailCopyButton />);
    expect(screen.getByText("Copy Email")).toBeInTheDocument();
  });

  it("copies email to clipboard on click", async () => {
    render(<EmailCopyButton />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(siteConfig.author.email);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Email Copied!"));
  });

  it("shows an error message and no success when the clipboard write fails", async () => {
    (navigator.clipboard.writeText as jest.Mock).mockRejectedValueOnce(new Error("denied"));
    render(<EmailCopyButton />);

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
      expect(screen.getByTestId("failed-icon")).toBeInTheDocument();
    });
    expect(screen.queryByText("Email Copied!")).not.toBeInTheDocument();
  });

  it("clears the pending reset timeout on unmount", async () => {
    jest.useFakeTimers();
    timerSpies.push(jest.spyOn(global, "setTimeout"), jest.spyOn(global, "clearTimeout"));
    const [setSpy, clearSpy] = timerSpies;
    const { unmount } = render(<EmailCopyButton />);

    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Email Copied!"));

    // waitFor schedules and clears its own timers, so look up the component's 2 s reset timer.
    const resetCall = setSpy.mock.calls.findIndex(([, delay]) => delay === 2000);
    expect(resetCall).toBeGreaterThanOrEqual(0);
    const resetTimerId = setSpy.mock.results[resetCall].value;
    expect(clearSpy).not.toHaveBeenCalledWith(resetTimerId);

    unmount();
    expect(clearSpy).toHaveBeenCalledWith(resetTimerId);
    expect(jest.getTimerCount()).toBe(0);
  });

  it("changes tooltip to 'Email Copied!' after click", async () => {
    render(<EmailCopyButton />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Email Copied!");
    });
  });

  it("resets tooltip after 2 seconds", async () => {
    jest.useFakeTimers();
    render(<EmailCopyButton />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("Email Copied!");
    });

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    await waitFor(() => {
      expect(screen.getByText("Copy Email")).toBeInTheDocument();
    });
  });

  it("applies custom className", () => {
    render(<EmailCopyButton className="custom-class" />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("custom-class");
  });
});
