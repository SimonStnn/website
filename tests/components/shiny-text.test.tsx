import { act, render } from "@testing-library/react";
import { useReducedMotion } from "motion/react";
import ShinyText from "@/components/ShinyText";

let mockResolvedTheme = "light";
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "system", resolvedTheme: mockResolvedTheme }),
}));

let mockFrame: (time: number) => void = () => {};
const mockSetProgress = jest.fn();
jest.mock("motion/react", () => ({
  motion: {
    span: ({ children, className }: React.ComponentProps<"span">) => (
      <span className={className}>{children}</span>
    ),
  },
  useAnimationFrame: (callback: (time: number) => void) => {
    mockFrame = callback;
  },
  useMotionValue: () => ({ set: mockSetProgress }),
  useReducedMotion: jest.fn(),
  useTransform: () => "150% center",
}));

const mockUseReducedMotion = jest.mocked(useReducedMotion);

/** Runs the animation for a moment and returns how often the shine moved. */
function countShineMoves(): number {
  mockSetProgress.mockClear();
  [0, 100, 200].forEach((time) => mockFrame(time));
  return mockSetProgress.mock.calls.length;
}

describe("ShinyText", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockResolvedTheme = "light";
    mockUseReducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("moves the shine, but not for visitors who prefer reduced motion", () => {
    const { rerender } = render(<ShinyText text="Name" />);
    expect(countShineMoves()).toBeGreaterThan(0);

    mockUseReducedMotion.mockReturnValue(true);
    rerender(<ShinyText text="Name" speed={3} />);
    expect(countShineMoves()).toBe(0);
  });

  it("resolves its colors again when the system theme switches", () => {
    const { rerender } = render(<ShinyText text="Name" />);
    act(() => jest.runAllTimers());

    const getColor = jest.spyOn(window, "getComputedStyle");
    rerender(<ShinyText text="Name" />);
    act(() => jest.runAllTimers());
    expect(getColor).not.toHaveBeenCalled();

    mockResolvedTheme = "dark";
    rerender(<ShinyText text="Name" speed={3} />);
    act(() => jest.runAllTimers());
    expect(getColor).toHaveBeenCalled();
    getColor.mockRestore();
  });
});
