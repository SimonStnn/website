"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy } from "lucide-react";
import { siteConfig } from "@/lib/config";

interface EmailCopyButtonProps {
  className?: string;
}

const DEFAULT_TOOLTIP = "Copy Email";
const RESET_DELAY_MS = 2000;

export function EmailCopyButton({ className }: EmailCopyButtonProps) {
  const [tooltipContent, setTooltipContent] = React.useState(DEFAULT_TOOLTIP);
  const resetTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  const showTemporaryTooltip = (message: string) => {
    setTooltipContent(message);
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(() => {
      setTooltipContent(DEFAULT_TOOLTIP);
      resetTimeoutRef.current = null;
    }, RESET_DELAY_MS);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.author.email);
      showTemporaryTooltip("Email Copied!");
    } catch {
      showTemporaryTooltip("Copy failed");
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCopyEmail}
          aria-label="Copy email address"
          className={className}
        >
          <Copy className="size-4" aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p aria-live="polite">{tooltipContent}</p>
      </TooltipContent>
    </Tooltip>
  );
}
