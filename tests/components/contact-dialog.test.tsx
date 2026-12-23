import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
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
    expect(screen.getByRole("link", { name: siteConfig.social.linkedin })).toHaveAttribute(
      "target",
      "_blank"
    );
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
        <button type="button" onClick={openContact}>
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
