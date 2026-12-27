"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useConsent } from "@/components/consent/ConsentProvider";

/** Read in globals.css, so the page keeps its content and the focused element clear of the banner. */
const HEIGHT_VARIABLE = "--cookie-banner-height";

export function CookieBanner() {
  const { consent, accept, decline } = useConsent();
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty(HEIGHT_VARIABLE, `${banner.offsetHeight}px`);
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(banner);
    return () => {
      observer?.disconnect();
      root.style.removeProperty(HEIGHT_VARIABLE);
    };
  }, [consent]);

  if (consent !== null) return null;

  return (
    <div
      ref={bannerRef}
      className="border-border bg-background/95 fixed right-0 bottom-0 left-0 z-50 border-t backdrop-blur-sm print:hidden"
    >
      <div className="container mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8 sm:py-4">
        <p className="text-muted-foreground text-xs sm:text-sm">
          This site uses Google Analytics to understand visitor behaviour. No personal profiles are
          built.{" "}
          <Link href="/privacy" className="hover:text-foreground underline transition-colors">
            Privacy policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <Button variant="outline" size="sm" onClick={decline}>
            Decline
          </Button>
          <Button size="sm" onClick={accept}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CookieBanner;
