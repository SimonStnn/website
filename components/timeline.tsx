"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHiddenUntilFound } from "@/lib/use-hidden-until-found";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

interface TimelineItemProps {
  year: string;
  title: string;
  company: string;
  description: string;
  logo?: string;
  projectLink?: string;
  companyUrl?: string;
  /**
   * If true, formats date ranges to replace future end dates with "Present".
   */
  smartDates?: boolean;
  hidden?: boolean;
  /** Called when "find in page" matches text in this item while it is hidden. */
  onFound?: () => void;
}

function formatDateRange(year: string): string {
  // Handle date ranges like "Jan. 2026 - Jun. 2026"
  if (year.includes(" - ")) {
    const [start, end] = year.split(" - ").map((s) => s.trim());

    // Parse end date to check if it's in the future
    // Create a proper date from "Mon. YYYY" format for cross-browser compatibility
    const monthYearRegex = /([A-Za-z]+)\.\s(\d{4})/;
    const match = end.match(monthYearRegex);

    if (match) {
      const [, monthStr, yearStr] = match;
      // Create date with the first day of the month to ensure it's valid
      const endDate = new Date(`${monthStr} 1, ${yearStr}`);
      const today = new Date();

      // If end date is in the future, replace with "Present"
      if (endDate > today) {
        return `${start} - Present`;
      }
    }
  }
  return year;
}

function DateDisplay({ year, smartDates = false }: { year: string; smartDates?: boolean }) {
  const [displayYear, setDisplayYear] = useState(year);

  useEffect(() => {
    if (smartDates) {
      setDisplayYear(formatDateRange(year));
    }
  }, [year, smartDates]);

  return (
    <div className="text-muted-foreground mb-2 text-sm @xl:col-start-2 @xl:row-start-1 @xl:mb-0 @xl:whitespace-nowrap">
      {displayYear}
    </div>
  );
}

function OpensInNewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}

export function TimelineItem({
  year,
  title,
  company,
  companyUrl,
  description,
  logo,
  projectLink,
  smartDates = false,
  hidden = false,
  onFound = () => {},
}: TimelineItemProps) {
  const ref = useHiddenUntilFound<HTMLLIElement>(hidden, onFound);
  const isExternalProject = projectLink?.startsWith("http");
  const isGitHubProject = projectLink?.startsWith("https://github.com/");

  return (
    <li
      ref={ref}
      // Very narrow or with strongly enlarged text: no line, and the logo above the text.
      className={cn(
        "relative ml-5 pl-10 @max-[12rem]:ml-0 @max-[12rem]:pl-0 @max-[12rem]:break-words @max-[12rem]:hyphens-auto",
        // An item hidden "until found" keeps its padding, which would interrupt the line.
        { "last:pb-5": !hidden }
      )}
      hidden={hidden}
      // An item hidden "until found" would be announced as an empty list item.
      aria-hidden={hidden || undefined}
      // Focusable from script: see `toggle` in Timeline.
      tabIndex={-1}
    >
      {/* Vertical line */}
      <div className="bg-border absolute top-0 bottom-0 left-0 w-px @max-[12rem]:hidden"></div>

      {/* Company logo or circle marker */}
      {logo ? (
        <div className="bg-card absolute top-7 -left-6 h-12 w-12 rounded-full border-[1.5px] p-0.5 @max-[12rem]:static @max-[12rem]:mt-5 @xl:top-5">
          <Image
            src={logo}
            // Decorative: the company name is in the text next to it.
            alt=""
            width={48}
            height={48}
            className="h-full w-full rounded-full object-contain text-xs"
          />
        </div>
      ) : (
        <div className="bg-accent ring-background absolute top-7 left-[-3.5px] mt-5 h-2 w-2 rounded-full ring-2 @max-[12rem]:hidden @xl:top-5"></div>
      )}

      {/* Content. Wide: the date is at the right on the line of the title. Narrow: below the
          company, next to the logo, so it clearly belongs to this entry. */}
      <div className="pt-7 @xl:grid @xl:grid-cols-[1fr_auto] @xl:items-baseline @xl:gap-x-6 @xl:pt-5">
        <div className="flex flex-wrap items-baseline gap-x-4 @xl:col-start-1 @xl:row-start-1">
          <h3 className="text-lg font-semibold">{title}</h3>
          {projectLink && (
            <Button
              variant="link"
              size="sm"
              // Touch: the area around the link reacts too, up to 44px high.
              className="-my-0.5 !px-0 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-top-3.5 pointer-coarse:after:bottom-0"
              asChild
            >
              {/* Projects on this site open in the same window, other sites in a new tab. */}
              <Link
                href={projectLink}
                target={isExternalProject ? "_blank" : undefined}
                rel={isExternalProject ? "noopener noreferrer" : undefined}
              >
                {isGitHubProject ? "View on GitHub" : "View Project"}{" "}
                <span className="sr-only">
                  for {title} at {company}
                </span>
                {isExternalProject ? (
                  <>
                    <OpensInNewTab />
                    <ExternalLink className="size-4" />
                  </>
                ) : (
                  <ArrowRight className="size-4" />
                )}
              </Link>
            </Button>
          )}
        </div>
        <p className="text-muted-foreground @xl:col-span-2 @xl:mb-2">
          {companyUrl ? (
            <Link
              href={companyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:decoration-accent relative inline-block rounded-sm underline decoration-transparent underline-offset-4 transition-[text-decoration-color] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-0 pointer-coarse:after:-bottom-5"
            >
              {company}
              <ExternalLink className="ml-1 inline size-3 align-baseline" />
              <OpensInNewTab />
            </Link>
          ) : (
            company
          )}
        </p>
        <DateDisplay year={year} smartDates={smartDates} />
        <p className="text-pretty @xl:col-span-2">{description}</p>
      </div>
    </li>
  );
}

interface TimelineProps {
  items: TimelineItemProps[];
  /**
   * If true, formats date ranges to replace future end dates with "Present".
   */
  smartDates?: boolean;
  /** Show only the first items, with a button for the rest. Shows everything when omitted. */
  initialCount?: number;
  /** What the entries are, for the button text: "Show 4 more roles". */
  itemsLabel?: string;
}

export function Timeline({
  items,
  smartDates = false,
  initialCount,
  itemsLabel = "items",
}: TimelineProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const collapsible = initialCount !== undefined && items.length > initialCount;
  const hiddenItems = collapsible && !expanded ? items.slice(initialCount) : [];
  const hiddenLogos = [...new Set(hiddenItems.flatMap((item) => item.logo ?? []))].slice(0, 4);

  const toggle = () => {
    const button = buttonRef.current;
    if (!expanded || !button) {
      flushSync(() => setExpanded(true));
      // Continue at the first new item, which is now where the button was.
      const firstNewItem = listRef.current?.children[initialCount ?? 0] as HTMLElement | undefined;
      firstNewItem?.focus({ preventScroll: true });
      return;
    }
    // Collapsing removes items above the button. Scroll along, so the button stays where it was
    // pressed and the visitor does not end up in a later section.
    const before = button.getBoundingClientRect().top;
    flushSync(() => setExpanded(false));
    const shift = button.getBoundingClientRect().top - before;
    if (shift) window.scrollBy({ top: shift, behavior: "instant" });
  };

  return (
    <div className="@container">
      {/* role: Safari drops the list semantics of lists without markers. */}
      <ol id={listId} ref={listRef} role="list">
        {items.map((item, index) => (
          <TimelineItem
            key={index}
            {...item}
            smartDates={smartDates}
            hidden={collapsible && !expanded && index >= initialCount}
            onFound={() => setExpanded(true)}
          />
        ))}
      </ol>
      {collapsible && (
        <div className={cn("relative pb-6", { "pt-6": !expanded })}>
          {/* The line runs on into the button: the timeline is not finished here. */}
          {!expanded && (
            <div className="bg-border absolute top-0 left-5 h-6 w-px @max-[12rem]:hidden"></div>
          )}
          <Button
            ref={buttonRef}
            variant="secondary"
            className="h-auto min-h-12 w-full gap-3 whitespace-normal"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={toggle}
          >
            {hiddenLogos.length > 0 && (
              <span className="flex shrink-0 gap-1 @max-[12rem]:hidden">
                {hiddenLogos.map((logo) => (
                  <Image
                    key={logo}
                    src={logo}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7 rounded-full border bg-white object-contain"
                  />
                ))}
              </span>
            )}
            {expanded
              ? "Show less"
              : `Show ${hiddenItems.length} more${hiddenItems.length > 1 ? ` ${itemsLabel}` : ""}`}
            <ChevronDown
              className={cn("transition-transform motion-reduce:transition-none", {
                "rotate-180": expanded,
              })}
            />
          </Button>
        </div>
      )}
    </div>
  );
}

export default Timeline;
