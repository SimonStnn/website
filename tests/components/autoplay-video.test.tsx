import { render } from "@testing-library/react";
import { AutoplayVideo } from "@/components/autoplay-video";

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

describe("AutoplayVideo", () => {
  let trigger: ObserverCallback = () => {};
  const disconnect = jest.fn();
  const originalObserver = global.IntersectionObserver;

  beforeEach(() => {
    disconnect.mockClear();
    global.IntersectionObserver = jest.fn((callback: ObserverCallback) => {
      trigger = callback;
      return { observe: jest.fn(), disconnect, unobserve: jest.fn(), takeRecords: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    global.IntersectionObserver = originalObserver;
  });

  it("renders a muted, looping, inline video that is lazy by default", () => {
    const { container } = render(<AutoplayVideo src="/v.mp4" controls />);
    const video = container.querySelector("video")!;
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "none");
  });

  it("preloads metadata when eager", () => {
    const { container } = render(<AutoplayVideo src="/v.mp4" eager />);
    expect(container.querySelector("video")).toHaveAttribute("preload", "metadata");
  });

  it("plays while visible and pauses when hidden", () => {
    const play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    const { unmount } = render(<AutoplayVideo src="/v.mp4" />);
    trigger([{ isIntersecting: true }]);
    expect(play).toHaveBeenCalledTimes(1);
    trigger([{ isIntersecting: false }]);
    expect(pause).toHaveBeenCalledTimes(1);

    unmount();
    expect(disconnect).toHaveBeenCalled();
    play.mockRestore();
    pause.mockRestore();
  });
});
