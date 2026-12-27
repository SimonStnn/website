"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmailCopyButton } from "@/components/email-copy-button";
import { LinkedInIcon } from "@/components/icons";
import { siteConfig } from "@/lib/config";
import { ExternalLink, Mail } from "lucide-react";

/** "https://www.linkedin.com/in/name/" → "linkedin.com/in/name" */
function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/**
 * One way to reach me: a 1px tile whose whole surface is the link (the link's ::after
 * covers the tile), so the optional action button sits beside it and is not nested in it.
 */
function ContactRow({
  icon,
  label,
  href,
  value,
  action,
  external = false,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
  value: string;
  action?: React.ReactNode;
  external?: boolean;
}) {
  return (
    <li className="bg-card hover:border-accent/60 hover:bg-accent/5 has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-ring relative flex items-center gap-3 rounded-lg border p-3 transition-[border-color,background-color,box-shadow] has-[a:focus-visible]:ring-2">
      <span className="border-accent/40 bg-primary/10 text-link dark:text-accent flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
          {label}
        </span>
        <Link
          href={href}
          className="text-foreground text-sm font-medium wrap-anywhere after:absolute after:inset-0 after:rounded-lg focus-visible:outline-hidden"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {value}
        </Link>
      </span>
      {action}
      {external && (
        <ExternalLink aria-hidden="true" className="text-muted-foreground mr-1 size-4 shrink-0" />
      )}
    </li>
  );
}

interface ContactDialogContextValue {
  open: boolean;
  dialogId: string;
  /** @param returnFocus gets focus on close, for an opener that disappears itself. */
  openContact: (returnFocus?: HTMLElement | null) => void;
}

const ContactDialogContext = createContext<ContactDialogContextValue>({
  open: false,
  dialogId: "",
  openContact: () => {},
});

export function useContactDialog() {
  return useContext(ContactDialogContext);
}

/** Button that opens the shared contact dialog, with the same ARIA state as a DialogTrigger. */
export function ContactButton(props: Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const { open, dialogId, openContact } = useContactDialog();
  return (
    <Button
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? dialogId : undefined}
      {...props}
      onClick={() => openContact()}
    />
  );
}

export function ContactDialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  // The dialog has no DialogTrigger, so Radix cannot return focus on close by itself:
  // remember the element that opened it and focus that again.
  const openerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const openContact = useCallback((returnFocus?: HTMLElement | null) => {
    openerRef.current =
      returnFocus ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ open, dialogId, openContact }), [open, dialogId, openContact]);

  return (
    <ContactDialogContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          id={dialogId}
          ref={contentRef}
          className="gap-6 outline-none sm:max-w-md"
          // Focus the dialog itself, not its first control: that is the copy button, whose
          // tooltip would pop up on open and catch the first Escape.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            const opener = openerRef.current;
            if (opener?.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
        >
          <DialogHeader className="gap-3">
            <DialogTitle className="font-display text-3xl font-semibold tracking-tight">
              Get in touch
            </DialogTitle>
            <span
              aria-hidden="true"
              className="via-accent sm:from-accent mx-auto h-px w-16 bg-gradient-to-r from-transparent to-transparent sm:mx-0"
            />
            <DialogDescription>
              I&apos;m happy to discuss projects, ideas or collaboration.
            </DialogDescription>
          </DialogHeader>
          <ul className="grid grid-cols-1 gap-3">
            <ContactRow
              icon={<Mail className="size-4" aria-hidden="true" />}
              label="Email"
              href={`mailto:${siteConfig.author.email}`}
              value={siteConfig.author.email}
              action={<EmailCopyButton className="relative z-10 shrink-0" />}
            />
            <ContactRow
              icon={<LinkedInIcon className="size-4" />}
              label="LinkedIn"
              href={siteConfig.social.linkedin}
              value={displayUrl(siteConfig.social.linkedin)}
              external
            />
          </ul>
          <DialogFooter className="gap-2 sm:gap-2">
            <DialogClose asChild>
              <Button variant="secondary">Close</Button>
            </DialogClose>
            <Button asChild className="group">
              <Link href={`mailto:${siteConfig.author.email}`}>
                <Mail aria-hidden="true" />
                Email me
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ContactDialogContext.Provider>
  );
}
