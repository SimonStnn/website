"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// three.js + react-three-fiber are large: load them in a separate chunk, client-only,
// so they never block the first render of the page.
const Beams = dynamic(() => import("@/components/Beams"), { ssr: false });

type BeamsBackgroundProps = React.ComponentProps<typeof Beams>;

/** three.js needs WebGL 2. Browsers can block it, and some virtual machines have none. */
function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    // Give the test context back at once: browsers allow only a few at the same time.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

/** The background is decoration: when it fails, show nothing instead of the error page. */
class DecorationBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Decorative animated background for the hero.
 * - Skipped entirely when the visitor prefers reduced motion or the browser has no WebGL.
 * - Stops rendering frames while scrolled out of view.
 * - Fades in after its first frame. The canvas always loads later than the page and its base color
 *   is the page background, so the light seems to come up slowly instead of popping in.
 */
export function BeamsBackground(props: BeamsBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!query.matches && supportsWebGL());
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
      {enabled && (
        <div
          className={cn(
            "h-full w-full transition-opacity duration-[2000ms] ease-in-out",
            ready ? "opacity-100" : "opacity-0"
          )}
        >
          <DecorationBoundary>
            <Beams {...props} paused={!inView} onReady={() => setReady(true)} />
          </DecorationBoundary>
        </div>
      )}
    </div>
  );
}
