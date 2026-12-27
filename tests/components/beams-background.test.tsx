import { act, render, screen } from "@testing-library/react";
import { BeamsBackground } from "@/components/beams-background";

let mockOnReady: (() => void) | undefined;
let mockFails = false;
jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: () =>
    function MockBeams({ onReady }: { onReady?: () => void }) {
      if (mockFails) throw new Error("Error creating WebGL context.");
      mockOnReady = onReady;
      return <div data-testid="beams" />;
    },
}));

function mockReducedMotion(matches: boolean) {
  window.matchMedia = jest.fn().mockReturnValue({
    matches,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  });
}

function mockWebGL(available: boolean) {
  HTMLCanvasElement.prototype.getContext = jest
    .fn()
    .mockReturnValue(available ? { getExtension: () => null } : null);
}

describe("BeamsBackground", () => {
  beforeEach(() => {
    mockFails = false;
    mockReducedMotion(false);
    mockWebGL(true);
  });

  it("stays invisible until the first frame is drawn, then fades in", () => {
    render(<BeamsBackground />);

    const layer = screen.getByTestId("beams").parentElement;
    expect(layer).toHaveClass("opacity-0", "transition-opacity");

    act(() => mockOnReady?.());
    expect(layer).toHaveClass("opacity-100");
    expect(layer).not.toHaveClass("opacity-0");
  });

  it("does not load the animation for visitors who prefer reduced motion", () => {
    mockReducedMotion(true);
    render(<BeamsBackground />);

    expect(screen.queryByTestId("beams")).not.toBeInTheDocument();
  });

  it("does not load the animation without WebGL", () => {
    mockWebGL(false);
    render(<BeamsBackground />);

    expect(screen.queryByTestId("beams")).not.toBeInTheDocument();
  });

  it("keeps the rest of the page when the animation fails", () => {
    mockFails = true;
    // React reports the error that the boundary catches.
    jest.spyOn(console, "error").mockImplementationOnce(() => {});
    render(
      <>
        <BeamsBackground />
        <p>Rest of the page</p>
      </>
    );

    expect(screen.getByText("Rest of the page")).toBeInTheDocument();
    expect(screen.queryByTestId("beams")).not.toBeInTheDocument();
  });
});
