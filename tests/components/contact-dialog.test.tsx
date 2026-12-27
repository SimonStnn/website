import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  ContactButton,
  ContactDialogProvider,
  useContactDialog,
} from "@/components/contact-dialog";
import { siteConfig } from "@/lib/config";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// jsdom has no ResizeObserver; Radix's tooltip (on the copy button) measures with it.
beforeAll(() => {
  global.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function renderWithProvider(ui: React.ReactNode) {
  return render(<ContactDialogProvider>{ui}</ContactDialogProvider>);
}

describe("ContactDialogProvider / ContactButton", () => {
  it("keeps the dialog closed initially", () => {
    renderWithProvider(<ContactButton>Contact Me</ContactButton>);

    expect(screen.getByRole("button", { name: "Contact Me" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the shared dialog when the ContactButton is clicked", () => {
    renderWithProvider(<ContactButton>Contact Me</ContactButton>);

    fireEvent.click(screen.getByRole("button", { name: "Contact Me" }));

    const dialog = screen.getByRole("dialog", { name: "Get in touch" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("link", { name: siteConfig.author.email })).toHaveAttribute(
      "href",
      `mailto:${siteConfig.author.email}`
    );
    const linkedin = screen.getByRole("link", {
      name: siteConfig.social.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    });
    expect(linkedin).toHaveAttribute("href", siteConfig.social.linkedin);
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("button", { name: "Copy email address" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Email me" })).toHaveAttribute(
      "href",
      `mailto:${siteConfig.author.email}`
    );
  });

  it("passes button props through to the button", () => {
    renderWithProvider(
      <ContactButton variant="secondary" className="font-bold" disabled>
        Contact Me
      </ContactButton>
    );

    const button = screen.getByRole("button", { name: "Contact Me" });
    expect(button).toHaveClass("font-bold");
    expect(button).toBeDisabled();
  });

  it("exposes the dialog state like a DialogTrigger", () => {
    renderWithProvider(<ContactButton>Contact Me</ContactButton>);
    const button = screen.getByRole("button", { name: "Contact Me" });

    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).not.toHaveAttribute("aria-controls");

    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("aria-controls", screen.getByRole("dialog").id);
  });

  it("returns focus to the button that opened the dialog when it closes", async () => {
    renderWithProvider(<ContactButton>Contact Me</ContactButton>);
    const button = screen.getByRole("button", { name: "Contact Me" });

    button.focus();
    fireEvent.click(button);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    await waitFor(() => expect(button).toHaveFocus());
  });

  it("closes the dialog with Escape", () => {
    renderWithProvider(<ContactButton>Contact Me</ContactButton>);
    fireEvent.click(screen.getByRole("button", { name: "Contact Me" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lets any descendant open the dialog through useContactDialog", () => {
    function CustomTrigger() {
      const { openContact } = useContactDialog();
      return (
        <button type="button" onClick={() => openContact()}>
          Custom
        </button>
      );
    }
    renderWithProvider(<CustomTrigger />);

    fireEvent.click(screen.getByRole("button", { name: "Custom" }));

    expect(screen.getByRole("dialog", { name: "Get in touch" })).toBeInTheDocument();
  });

  it("renders a harmless button outside the provider", () => {
    render(<ContactButton>Contact Me</ContactButton>);

    fireEvent.click(screen.getByRole("button", { name: "Contact Me" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
