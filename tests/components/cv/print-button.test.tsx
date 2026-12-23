import { fireEvent, render, screen } from "@testing-library/react";
import { PrintButton } from "@/components/cv/print-button";

describe("PrintButton", () => {
  let printSpy: jest.SpyInstance;

  beforeEach(() => {
    printSpy = jest.spyOn(window, "print").mockImplementation(() => {});
  });

  afterEach(() => {
    printSpy.mockRestore();
  });

  it("renders a button that is hidden when printing", () => {
    render(<PrintButton />);

    const button = screen.getByRole("button", { name: /Print \/ Save as PDF/ });
    expect(button).toHaveClass("print:hidden");
  });

  it("opens the browser print dialog on click", () => {
    render(<PrintButton />);

    fireEvent.click(screen.getByRole("button", { name: /Print/ }));

    expect(printSpy).toHaveBeenCalledTimes(1);
  });
});
