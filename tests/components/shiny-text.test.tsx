import { render } from "@testing-library/react";
import { useReducedMotion } from "motion/react";
import ShinyText from "@/components/ShinyText";

let mockFrame: (time: number, delta: number) => void = () => {};
const mockSetProgress = jest.fn();
jest.mock("motion/react", () => ({
  motion: {
    span: ({ children, className }: React.ComponentProps<"span">) => (
      <span className={className}>{children}</span>
    ),
  },
  useAnimationFrame: (callback: (time: number, delta: number) => void) => {
    mockFrame = callback;
  },
  useMotionValue: () => ({ set: mockSetProgress }),
  useReducedMotion: jest.fn(),
  useTransform: () => "150% center",
}));

const text = <ShinyText text="Name" color="green" shineColor="lime" speed={2} repeat={2} />;

/** Runs `count` frames of a tenth of a second. */
function runFrames(count: number) {
  for (let i = 1; i <= count; i++) mockFrame(i * 100, 100);
}

describe("ShinyText", () => {
  beforeEach(() => {
    mockSetProgress.mockClear();
    jest.mocked(useReducedMotion).mockReturnValue(false);
  });

  it("does not move for visitors who prefer reduced motion", () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    render(text);
    runFrames(5);
    expect(mockSetProgress).not.toHaveBeenCalled();
  });

  it("stops after the last sweep, with the shine off the text", () => {
    render(text);
    runFrames(30);
    expect(mockSetProgress).toHaveBeenCalledTimes(30);

    runFrames(30);
    expect(mockSetProgress).toHaveBeenLastCalledWith(100);
    const calls = mockSetProgress.mock.calls.length;
    runFrames(30);
    expect(mockSetProgress).toHaveBeenCalledTimes(calls);
  });
});
