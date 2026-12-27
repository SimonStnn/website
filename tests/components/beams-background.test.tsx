import { act, render, screen } from "@testing-library/react";
import { BeamsBackground } from "@/components/beams-background";

let mockOnReady: (() => void) | undefined;
jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: () =>
    function MockBeams({ onReady }: { onReady?: () => void }) {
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

describe("BeamsBackground", () => {
  it("stays invisible until the first frame is drawn, then fades in", () => {
    mockReducedMotion(false);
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
});
