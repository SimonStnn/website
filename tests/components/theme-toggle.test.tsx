import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = { children?: React.ReactNode; className?: string };

// Mock next-themes; `mockTheme` is set per test (jest.mock inside it() is not applied).
const mockSetTheme = jest.fn();
let mockTheme: string | undefined = "light";
jest.mock("next-themes", () => ({
  useTheme: () => ({
    theme: mockTheme,
    setTheme: mockSetTheme,
    themes: ["light", "dark", "system"],
  }),
}));

// Mock UI components
jest.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    onClick,
    className,
    "aria-label": ariaLabel,
  }: React.ComponentProps<"button">) => (
    <button onClick={onClick} className={className} aria-label={ariaLabel}>
      {children}
    </button>
  ),
}));

jest.mock("@/components/ui/dropdown-menu", () => ({
  DropdownMenu: ({ children }: Props) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: Props) => <div>{children}</div>,
  DropdownMenuContent: ({ children, align, className }: Props & { align?: string }) => (
    <div className={className} data-align={align}>
      {children}
    </div>
  ),
  DropdownMenuItem: ({ children, onClick, className }: React.ComponentProps<"div">) => (
    <div role="menuitem" onClick={onClick} className={className}>
      {children}
    </div>
  ),
}));

jest.mock("lucide-react", () => ({
  Sun: () => <svg data-testid="sun-icon" />,
  Moon: () => <svg data-testid="moon-icon" />,
  Monitor: () => <svg data-testid="monitor-icon" />,
  Check: () => <svg data-testid="check-icon" />,
}));

const toggleButton = () => screen.getByRole("button", { name: /toggle theme/i });

describe("ThemeToggle", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTheme = "light";
  });

  it.each([
    ["light", "sun-icon"],
    ["dark", "moon-icon"],
    ["system", "monitor-icon"],
    [undefined, "monitor-icon"],
  ])("shows the %s theme icon inside the toggle button", (theme, iconId) => {
    mockTheme = theme;
    render(<ThemeToggle />);

    const icons = within(toggleButton()).getAllByTestId(/-icon$/);
    expect(icons.map((icon) => icon.getAttribute("data-testid"))).toEqual([iconId]);
  });

  it("shows the button label", () => {
    render(<ThemeToggle />);
    expect(within(toggleButton()).getByText("Change theme")).toBeInTheDocument();
  });

  it("renders theme options in dropdown", () => {
    render(<ThemeToggle />);
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
  });

  it("calls setTheme when option clicked", () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("menuitem", { name: "Dark" }));
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it.each(["light", "dark", "system"])(
    "marks only the current theme (%s) with a check",
    (theme) => {
      mockTheme = theme;
      render(<ThemeToggle />);

      const checked = screen
        .getAllByRole("menuitem")
        .filter((item) => within(item).queryByTestId("check-icon"));
      expect(checked).toHaveLength(1);
      expect(checked[0]).toHaveTextContent(theme.charAt(0).toUpperCase() + theme.slice(1));
    }
  );
});
