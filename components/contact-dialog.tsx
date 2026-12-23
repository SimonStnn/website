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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteConfig } from "@/lib/config";

interface ContactDialogContextValue {
  open: boolean;
  dialogId: string;
  openContact: () => void;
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
      onClick={openContact}
    />
  );
}

export function ContactDialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  // The dialog has no DialogTrigger, so Radix cannot return focus on close by itself:
  // remember the element that opened it and focus that again.
  const openerRef = useRef<HTMLElement | null>(null);

  const openContact = useCallback(() => {
    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ open, dialogId, openContact }), [open, dialogId, openContact]);

  return (
    <ContactDialogContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          id={dialogId}
          className="max-w-md"
          onCloseAutoFocus={(event) => {
            const opener = openerRef.current;
            if (opener?.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>Get in touch</DialogTitle>
            <DialogDescription>
              I&apos;m happy to discuss projects, collaboration or internships.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-3">
            <div>
              <strong>Email:</strong>{" "}
              <Link className="text-primary underline" href={`mailto:${siteConfig.author.email}`}>
                {siteConfig.author.email}
              </Link>
            </div>
            <div>
              <strong>LinkedIn:</strong>{" "}
              <Link
                className="text-primary underline"
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                {siteConfig.social.linkedin}
              </Link>
            </div>
          </div>
          <DialogFooter>
            <div className="flex w-full justify-end gap-2">
              <Button asChild>
                <Link href={`mailto:${siteConfig.author.email}`}>Email me</Link>
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ContactDialogContext.Provider>
  );
}
