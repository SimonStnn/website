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

// Always open, with the real radio semantics.
jest.mock("@/components/ui/dropdown-menu", () => {
  const { createContext, useContext } = jest.requireActual<typeof import("react")>("react");
  const Group = createContext<{ value?: string; onValueChange?: (value: string) => void }>({});
  return {
    DropdownMenu: ({ children }: Props) => <div>{children}</div>,
    DropdownMenuTrigger: ({ children }: Props) => <div>{children}</div>,
    DropdownMenuContent: ({ children }: Props) => <div>{children}</div>,
    DropdownMenuRadioGroup: ({
      children,
      value,
      onValueChange,
    }: Props & { value?: string; onValueChange?: (value: string) => void }) => (
      <Group.Provider value={{ value, onValueChange }}>{children}</Group.Provider>
    ),
    DropdownMenuRadioItem: function RadioItem({ children, value }: Props & { value: string }) {
      const group = useContext(Group);
      return (
        <div
          role="menuitemradio"
          aria-checked={group.value === value}
          onClick={() => group.onValueChange?.(value)}
        >
          {children}
        </div>
      );
    },
  };
});

jest.mock("lucide-react", () => ({
  Sun: () => <svg data-testid="sun-icon" />,
  Moon: () => <svg data-testid="moon-icon" />,
  Monitor: () => <svg data-testid="monitor-icon" />,
}));

const toggleButton = () => screen.getByRole("button", { name: "Change theme" });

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
    expect(screen.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
  });

  it("calls setTheme when option clicked", () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it.each(["light", "dark", "system"])("marks only the current theme (%s) as checked", (theme) => {
    mockTheme = theme;
    render(<ThemeToggle />);
    expect(screen.getByRole("menuitemradio", { checked: true })).toHaveTextContent(
      new RegExp(`^${theme}$`, "i")
    );
  });
});
