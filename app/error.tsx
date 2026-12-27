"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center"
    >
      <h1 className="mb-6 text-4xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground mb-8 max-w-md text-lg">
        This page could not be shown. Try again, or continue on another page.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Button onClick={() => retry()}>Try Again</Button>
        {/* Plain links: a full page load also gets rid of whatever broke this page. */}
        <Button asChild variant="secondary">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/projects">View Projects</a>
        </Button>
        <Button asChild variant="secondary">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Return to Home</a>
        </Button>
      </div>
    </div>
  );
}
