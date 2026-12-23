import { fireEvent, render, screen } from "@testing-library/react";
import ResumeDownloadButton, {
  handleResumeDownloadClick,
} from "@/components/cv/resume-download-button";

describe("ResumeDownloadButton", () => {
  let openSpy: jest.SpyInstance;
  let clickSpy: jest.SpyInstance;

  beforeEach(() => {
    openSpy = jest.spyOn(window, "open").mockImplementation(() => null);
    // jsdom does not implement navigation; capture the anchor that gets clicked instead.
    clickSpy = jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  });

  afterEach(() => {
    openSpy.mockRestore();
    clickSpy.mockRestore();
  });

  it("renders a Resume button", () => {
    render(<ResumeDownloadButton />);
    expect(screen.getByRole("button", { name: /Resume/ })).toBeInTheDocument();
  });

  it("downloads the resume with a friendly filename and opens it in a new tab", () => {
    render(<ResumeDownloadButton />);

    fireEvent.click(screen.getByRole("button", { name: /Resume/ }));

    expect(clickSpy).toHaveBeenCalledTimes(1);
    const anchor = clickSpy.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.getAttribute("href")).toBe("/download/resume.pdf");
    expect(anchor.download).toBe("Stijnen Simon resume.pdf");

    expect(openSpy).toHaveBeenCalledWith("/download/resume.pdf", "_blank", "noopener,noreferrer");
  });

  it("exposes the click handler for reuse", () => {
    handleResumeDownloadClick();

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenCalledTimes(1);
  });
});
