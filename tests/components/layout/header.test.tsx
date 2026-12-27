import { render, screen, fireEvent, within } from "@testing-library/react";
import { Header } from "@/components/layout/header";
import { mainNavigation } from "@/lib/navigation";

const mockOpenContact = jest.fn();
jest.mock("@/components/contact-dialog", () => ({
  useContactDialog: () => ({ openContact: mockOpenContact }),
}));

// Mock the config
jest.mock("@/lib/config", () => ({
  siteConfig: {
    name: "Test Site",
    person: {
      jobTitle: "Software Engineer",
    },
    social: {
      github: "https://github.com/test",
      linkedin: "https://linkedin.com/in/test",
    },
    author: {
      email: "test@example.com",
    },
  },
}));

describe("Header", () => {
  it("renders the site name", () => {
    render(<Header />);

    expect(screen.getByText("Test Site")).toBeInTheDocument();
  });

  it("renders navigation items", () => {
    render(<Header />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("About")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
  });

  it("renders theme toggle", () => {
    render(<Header />);

    // Assuming ThemeToggle has some identifiable element, like a button
    expect(screen.getByRole("button", { name: /theme/i })).toBeInTheDocument();
  });

  it("renders mobile menu button", () => {
    render(<Header />);

    expect(screen.getByRole("button", { name: "Toggle menu" })).toBeInTheDocument();
  });

  it("renders all top-level items from the shared navigation", () => {
    render(<Header />);

    for (const item of mainNavigation) {
      expect(screen.getByText(item.label)).toBeInTheDocument();
    }
  });

  it("opens the contact dialog from the desktop Contact item", () => {
    mockOpenContact.mockClear();
    render(<Header />);

    fireEvent.click(screen.getByRole("button", { name: "Contact" }));
    expect(mockOpenContact).toHaveBeenCalledTimes(1);
  });

  it("opens the contact dialog from the mobile menu and closes the menu", () => {
    mockOpenContact.mockClear();
    render(<Header />);

    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    const sheet = screen.getByRole("dialog");
    fireEvent.click(within(sheet).getByRole("button", { name: "Contact" }));

    // The menu item is gone when the dialog closes, so focus must return to the menu button.
    expect(mockOpenContact.mock.calls).toEqual([
      [screen.getByRole("button", { name: "Toggle menu", hidden: true })],
    ]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("starts at the first link of the mobile menu", () => {
    render(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(within(screen.getByRole("dialog")).getByRole("link", { name: "Home" })).toHaveFocus();
  });
});
