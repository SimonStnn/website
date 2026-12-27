import { fireEvent, render, screen } from "@testing-library/react";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";

const HEIGHT = "--cookie-banner-height";

function renderConsent() {
  return render(
    <ConsentProvider>
      <CookieBanner />
      <CookieSettingsButton />
    </ConsentProvider>
  );
}

describe("cookie consent", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.restoreAllMocks());

  it("stores the choice and can ask again", () => {
    renderConsent();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(localStorage.getItem("cookie-consent")).toBe("declined");
    expect(screen.queryByRole("button", { name: "Decline" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cookie Settings" }));
    expect(localStorage.getItem("cookie-consent")).toBeNull();
    expect(screen.getByRole("button", { name: "Accept" })).toBeInTheDocument();
  });

  it("does not show the banner after an earlier choice", () => {
    localStorage.setItem("cookie-consent", "accepted");
    renderConsent();
    expect(screen.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
  });

  it("keeps working when the browser blocks storage", () => {
    const blocked = () => {
      throw new DOMException("Access is denied for this document.", "SecurityError");
    };
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    jest.spyOn(Storage.prototype, "removeItem").mockImplementation(blocked);

    renderConsent();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.queryByRole("button", { name: "Decline" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cookie Settings" }));
    expect(screen.getByRole("button", { name: "Decline" })).toBeInTheDocument();
  });

  it("shares its height with the page only while the banner is open", () => {
    jest.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(80);
    renderConsent();
    const { style } = document.documentElement;
    expect(style.getPropertyValue(HEIGHT)).toBe("80px");

    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(style.getPropertyValue(HEIGHT)).toBe("");
  });
});
