import { act, render, screen } from "@testing-library/react";
import { BeamsBackground } from "@/components/beams-background";

let mockOnReady: (() => void) | undefined;
let mockOnSettled: (() => void) | undefined;
let mockFails = false;
jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: () =>
    function MockBeams({
      onReady,
      onSettled,
      paused,
    }: {
      onReady?: () => void;
      onSettled?: () => void;
      paused?: boolean;
    }) {
      if (mockFails) throw new Error("Error creating WebGL context.");
      mockOnReady = onReady;
      mockOnSettled = onSettled;
      return <div data-testid="beams" data-paused={paused} />;
    },
}));

/** The query asks for a wide screen without reduced motion. */
function mockMayAnimate(matches: boolean) {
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
    mockMayAnimate(true);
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

  it("does not load the animation on phones or with reduced motion", () => {
    mockMayAnimate(false);
    render(<BeamsBackground />);

    expect(screen.queryByTestId("beams")).not.toBeInTheDocument();
  });

  it("does not load the animation when the visitor saves data", () => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    });
    render(<BeamsBackground />);
    Reflect.deleteProperty(navigator, "connection");

    expect(screen.queryByTestId("beams")).not.toBeInTheDocument();
  });

  it("stops drawing frames once the beams have come to rest", () => {
    render(<BeamsBackground />);
    expect(screen.getByTestId("beams")).toHaveAttribute("data-paused", "false");
    act(() => mockOnSettled?.());
    expect(screen.getByTestId("beams")).toHaveAttribute("data-paused", "true");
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
