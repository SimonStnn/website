import { act, fireEvent, render, screen } from "@testing-library/react";
import { EmailCopyButton } from "@/components/email-copy-button";

// With the real tooltip: Radix closes it on click, which used to hide the result at once.
describe("EmailCopyButton result", () => {
  const writeText = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    Object.assign(navigator, { clipboard: { writeText } });
    global.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });
  afterEach(() => jest.useRealTimers());

  it.each([
    ["copied", () => Promise.resolve(), "Email Copied!"],
    ["refused", () => Promise.reject(new Error("denied")), "Copy failed"],
  ])("keeps the result visible for 2 seconds when %s", async (_, result, message) => {
    writeText.mockImplementationOnce(result);
    render(<EmailCopyButton />);
    const button = screen.getByRole("button", { name: "Copy email address" });

    fireEvent.pointerDown(button);
    await act(async () => {
      fireEvent.click(button);
    });
    act(() => jest.advanceTimersByTime(1900));
    expect(screen.getByRole("status")).toHaveTextContent(message);
    expect(screen.getByRole("tooltip")).toHaveTextContent(message);

    act(() => jest.advanceTimersByTime(200));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
