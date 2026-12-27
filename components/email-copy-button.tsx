"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Check, Copy, X } from "lucide-react";
import { siteConfig } from "@/lib/config";

interface EmailCopyButtonProps {
  className?: string;
}

const MESSAGES = {
  idle: "Copy Email",
  copied: "Email Copied!",
  failed: "Copy failed. Please copy the address by hand.",
};
const ICONS = { idle: Copy, copied: Check, failed: X };
const RESET_DELAY_MS = 2000;

export function EmailCopyButton({ className }: EmailCopyButtonProps) {
  const [status, setStatus] = React.useState<keyof typeof MESSAGES>("idle");
  const [hovered, setHovered] = React.useState(false);
  const resetTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  const showResult = (result: "copied" | "failed") => {
    setStatus(result);
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(() => {
      setStatus("idle");
      resetTimeoutRef.current = null;
    }, RESET_DELAY_MS);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.author.email);
      showResult("copied");
    } catch {
      showResult("failed");
    }
  };

  const Icon = ICONS[status];

  return (
    // Radix closes a tooltip on click: keep it open while there is a result to show.
    <Tooltip open={hovered || status !== "idle"} onOpenChange={setHovered}>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCopyEmail}
          aria-label="Copy email address"
          className={className}
        >
          <Icon className="size-4" aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      {/* Always in the page, so screen readers announce the result. */}
      <span role="status" className="sr-only">
        {status !== "idle" && MESSAGES[status]}
      </span>
      <TooltipContent onEscapeKeyDown={() => setStatus("idle")}>
        <p>{MESSAGES[status]}</p>
      </TooltipContent>
    </Tooltip>
  );
}
