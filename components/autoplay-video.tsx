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
 */
export function AutoplayVideo({ eager = false, children, ...props }: AutoplayVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // play() rejects when the browser blocks autoplay; the controls still work.
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={ref} muted loop playsInline preload={eager ? "metadata" : "none"} {...props}>
      {children}
    </video>
  );
}
