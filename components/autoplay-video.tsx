"use client";

import { useEffect, useRef } from "react";

type AutoplayVideoProps = Omit<
  React.ComponentProps<"video">,
  "autoPlay" | "muted" | "loop" | "playsInline"
> & {
  /** Load metadata up front (first slide) instead of only when the video becomes visible. */
  eager?: boolean;
};

/**
 * Muted, looping video that plays while at least half of it is visible and pauses otherwise.
 * In a carousel only the active slide is visible, so only that video downloads and plays.
 * It never starts by itself for visitors who prefer reduced motion, or after they paused it.
 */
export function AutoplayVideo({ eager = false, children, ...props }: AutoplayVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pausedByVisitor = false;
    // A pause event does not say who paused the video, so remember when it was this component.
    let pausing = false;

    const handlePlay = () => {
      pausedByVisitor = false;
    };
    const handlePause = () => {
      if (!pausing) pausedByVisitor = true;
      pausing = false;
    };
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (!video.paused) {
            pausing = true;
            video.pause();
          }
        } else if (reducedMotion.matches) {
          // No autoplay, but show the first frame instead of an empty player.
          video.preload = "metadata";
        } else if (!pausedByVisitor) {
          // play() rejects when the browser blocks autoplay; the controls still work.
          video.play().catch(() => {});
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  return (
    <video ref={ref} muted loop playsInline preload={eager ? "metadata" : "none"} {...props}>
      {children}
    </video>
  );
}
