"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// three.js + react-three-fiber are large: load them in a separate chunk, client-only,
// so they never block the first render of the page.
const Beams = dynamic(() => import("@/components/Beams"), { ssr: false });

type BeamsBackgroundProps = React.ComponentProps<typeof Beams>;

/**
 * Decorative animated background for the hero.
 * - Skipped entirely when the visitor prefers reduced motion.
 * - Stops rendering frames while scrolled out of view.
 * - Fades in after its first frame. The canvas always loads later than the page and its base color
 *   is the page background, so the light seems to come up slowly instead of popping in.
 */
export function BeamsBackground(props: BeamsBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-20 h-[600px] w-full [mask-image:linear-gradient(to_bottom,black_0%,black_40%,transparent_100%)]"
    >
      {reducedMotion === false && (
        <div
          className={cn(
            "h-full w-full transition-opacity duration-[2000ms] ease-in-out",
            ready ? "opacity-100" : "opacity-0"
          )}
        >
          <Beams {...props} paused={!inView} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
