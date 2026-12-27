"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuContent,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu, Mail } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { Separator } from "@/components/ui/separator";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { useContactDialog } from "@/components/contact-dialog";
import { mainNavigation } from "@/lib/navigation";

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openContact } = useContactDialog();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const handleMobileContactClick = () => {
    setMobileMenuOpen(false);
    // The menu item is gone by the time the dialog closes: return focus to the menu button.
    openContact(menuButtonRef.current);
  };

  return (
    <header
      className={cn(
        // Racing green bar with a gold hairline; deep carbon green in the dark theme.
        "bg-primary/95 text-primary-foreground border-accent/40 @container flex w-full justify-between gap-2 border-b px-5 py-3 [--ring:var(--ring-on-primary)]",
        "supports-[backdrop-filter]:bg-primary/90 backdrop-blur",
        "dark:bg-background/90 dark:supports-[backdrop-filter]:bg-background/70",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/" className="text-xl font-bold sm:whitespace-nowrap">
          {siteConfig.name}
        </Link>
      </div>

      {/* Desktop navigation: from lg, because all links plus the theme button do not fit at 768px */}
      <NavigationMenu className="hidden lg:flex lg:w-full lg:grow lg:justify-end" viewport={false}>
        <NavigationMenuList>
          {mainNavigation.map((item) => (
            <NavigationMenuItem key={item.label}>
              {item.href ? (
                // Simple link
                <NavigationMenuLink asChild>
                  <Button variant="link" asChild>
                    <Link
                      href={item.href}
                      className="text-primary-foreground/90 hover:text-primary-foreground capitalize"
                    >
                      {item.label}
                    </Link>
                  </Button>
                </NavigationMenuLink>
              ) : item.action === "contact" ? (
                // Contact action — opens dialog
                <NavigationMenuLink asChild>
                  <Button
                    variant="link"
                    onClick={() => openContact()}
                    className="text-primary-foreground/90 hover:text-primary-foreground capitalize"
                  >
                    {item.label}
                  </Button>
                </NavigationMenuLink>
              ) : (
                // Dropdown menu
                <>
                  <NavigationMenuTrigger className="text-primary-foreground/90 hover:text-primary-foreground capitalize">
                    {item.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-xs">
                      {item.items?.map((subItem) => (
                        <li key={subItem.href}>
                          <NavigationMenuLink asChild>
                            <Link
                              href={subItem.href}
                              className="text-popover-foreground hover:bg-accent/15 focus:bg-accent/15 data-[active=true]:bg-accent/15 transition-colors select-none focus-visible:outline-hidden"
                            >
                              <span className="text-sm leading-none font-medium">
                                {subItem.label}
                              </span>
                              {subItem.description && (
                                <p className="text-muted-foreground line-clamp-2 text-sm leading-snug">
                                  {subItem.description}
                                </p>
                              )}
                            </Link>
                          </NavigationMenuLink>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </>
              )}
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>

      <div className="flex items-center gap-2">
        <ThemeToggle />

        {/* Mobile Menu Sheet */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button
              ref={menuButtonRef}
              variant="ghost"
              size="icon"
              aria-label="Toggle menu"
              className="text-primary-foreground/90 hover:text-primary-foreground lg:hidden"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            // The whole sheet scrolls, so low screens show more than a sliver of the links.
            className="flex flex-col gap-0 overflow-y-auto p-0"
            // Start at the first link. Radix skips links here and would focus "Contact".
            onOpenAutoFocus={(event) => {
              const firstLink = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
                "nav a"
              );
              if (!firstLink) return;
              event.preventDefault();
              firstLink.focus();
            }}
          >
            <SheetHeader className="px-6 pt-6 pb-4">
              <SheetTitle className="text-xl font-bold">{siteConfig.name}</SheetTitle>
              <p className="text-muted-foreground text-sm">{siteConfig.person.jobTitle}</p>
            </SheetHeader>
            <Separator />
            <nav className="shrink-0 grow px-3 py-4">
              <div className="flex flex-col gap-0.5">
                {mainNavigation.map((item) => (
                  <div key={item.label}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium",
                          "text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                        )}
                      >
                        {item.icon &&
                          React.createElement(item.icon, {
                            className: "text-muted-foreground size-5 shrink-0",
                          })}
                        {item.label}
                      </Link>
                    ) : item.action === "contact" ? (
                      <button
                        onClick={handleMobileContactClick}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium",
                          "text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                        )}
                      >
                        {item.icon &&
                          React.createElement(item.icon, {
                            className: "text-muted-foreground size-5 shrink-0",
                          })}
                        {item.label}
                      </button>
                    ) : (
                      <div className="flex flex-col">
                        <div className="flex items-center gap-3 px-3 py-2.5">
                          {item.icon &&
                            React.createElement(item.icon, {
                              className: "text-muted-foreground size-5 shrink-0",
                            })}
                          <span className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
                            {item.label}
                          </span>
                        </div>
                        <div className="ml-[1.1rem] flex flex-col gap-0.5 border-l pl-4">
                          {item.items?.map((subItem) => (
                            <Link
                              key={subItem.href}
                              href={subItem.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                                "text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                              )}
                            >
                              {subItem.icon &&
                                React.createElement(subItem.icon, {
                                  className: "text-muted-foreground size-4 shrink-0",
                                })}
                              {subItem.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </nav>
            <Separator />
            <div className="flex items-center gap-1 px-4 py-4">
              <a
                href={siteConfig.social.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-2 transition-colors"
              >
                <GitHubIcon className="size-5" />
              </a>
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-2 transition-colors"
              >
                <LinkedInIcon className="size-5" />
              </a>
              <a
                href={`mailto:${siteConfig.author.email}`}
                aria-label="Email"
                className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-md p-2 transition-colors"
              >
                <Mail className="size-5" />
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export default Header;
