import { fireEvent, render } from "@testing-library/react";
import { AutoplayVideo } from "@/components/autoplay-video";

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

describe("AutoplayVideo", () => {
  let trigger: ObserverCallback = () => {};
  const disconnect = jest.fn();
  const originalObserver = global.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;
  let reducedMotion = false;
  let play: jest.SpyInstance;
  let pause: jest.SpyInstance;

  beforeEach(() => {
    disconnect.mockClear();
    reducedMotion = false;
    window.matchMedia = jest.fn(() => ({ matches: reducedMotion })) as unknown as typeof matchMedia;
    global.IntersectionObserver = jest.fn((callback: ObserverCallback) => {
      trigger = callback;
      return { observe: jest.fn(), disconnect, unobserve: jest.fn(), takeRecords: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
    // jsdom does not implement media playback.
    play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    pause = jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });

  afterEach(() => {
    global.IntersectionObserver = originalObserver;
    window.matchMedia = originalMatchMedia;
    play.mockRestore();
    pause.mockRestore();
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

  it("observes the video at a 50% visibility threshold", () => {
    const { container } = render(<AutoplayVideo src="/v.mp4" />);

    expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
    expect(global.IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), {
      threshold: 0.5,
    });
    const observer = jest.mocked(global.IntersectionObserver).mock.results[0].value;
    expect(observer.observe).toHaveBeenCalledWith(container.querySelector("video"));
  });

  it("plays while visible and pauses when hidden", () => {
    const { container, unmount } = render(<AutoplayVideo src="/v.mp4" />);
    trigger([{ isIntersecting: true }]);
    expect(play).toHaveBeenCalledTimes(1);
    jest.spyOn(container.querySelector("video")!, "paused", "get").mockReturnValue(false);
    trigger([{ isIntersecting: false }]);
    expect(pause).toHaveBeenCalledTimes(1);

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("swallows a blocked autoplay (play() rejecting with NotAllowedError)", async () => {
    play.mockRejectedValueOnce(new DOMException("play() blocked", "NotAllowedError"));
    render(<AutoplayVideo src="/v.mp4" />);

    expect(() => trigger([{ isIntersecting: true }])).not.toThrow();
    // Flush microtasks and a macrotask: Jest fails the test on an unhandled rejection.
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(play).toHaveBeenCalledTimes(1);
  });

  it("renders without IntersectionObserver support", () => {
    // Older browsers: the video still renders (without autoplay) instead of crashing.
    // @ts-expect-error -- simulate an environment without IntersectionObserver
    delete global.IntersectionObserver;

    const { container, unmount } = render(<AutoplayVideo src="/v.mp4" />);
    expect(container.querySelector("video")).toBeInTheDocument();
    expect(play).not.toHaveBeenCalled();
    expect(() => unmount()).not.toThrow();
  });

  it("does not start by itself for visitors who prefer reduced motion", () => {
    reducedMotion = true;
    const { container } = render(<AutoplayVideo src="/v.mp4" />);
    trigger([{ isIntersecting: true }]);
    expect(play).not.toHaveBeenCalled();
    expect(container.querySelector("video")).toHaveAttribute("preload", "metadata");
  });

  it("stays paused after the visitor paused it, until they play it again", () => {
    const { container } = render(<AutoplayVideo src="/v.mp4" />);
    const video = container.querySelector("video")!;
    trigger([{ isIntersecting: true }]);
    fireEvent.pause(video);
    trigger([{ isIntersecting: false }]);
    trigger([{ isIntersecting: true }]);
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.play(video);
    trigger([{ isIntersecting: true }]);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("starts again after it was paused for being out of view", () => {
    const { container } = render(<AutoplayVideo src="/v.mp4" />);
    const video = container.querySelector("video")!;
    jest.spyOn(video, "paused", "get").mockReturnValue(false);
    trigger([{ isIntersecting: false }]);
    fireEvent.pause(video);
    trigger([{ isIntersecting: true }]);
    expect(play).toHaveBeenCalledTimes(1);
  });
});
