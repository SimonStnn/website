"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type ConsentState = "accepted" | "declined" | null;

interface ConsentContextValue {
  consent: ConsentState;
  accept: () => void;
  decline: () => void;
  /** True while the banner should be visible: no choice yet, or opened from the footer. */
  isAsking: boolean;
  /** Ask again. The current choice stays valid until the visitor makes a new one. */
  openSettings: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

const STORAGE_KEY = "cookie-consent";

/**
 * Browsers that block site data throw on every use of `localStorage`. The choice then only
 * lasts until the page is reloaded, but the site keeps working.
 */
function readChoice(): ConsentState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "accepted" || stored === "declined" ? stored : null;
  } catch {
    return null;
  }
}

function storeChoice(choice: "accepted" | "declined") {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Nothing to do: see readChoice.
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(null);

  const [isAsking, setIsAsking] = useState(false);

  // The server cannot know the choice. Ask only after reading it, so that the banner does not
  // flash for visitors who already chose.
  useEffect(() => {
    const stored = readChoice();
    setConsent(stored);
    setIsAsking(stored === null);
  }, []);

  const choose = (choice: "accepted" | "declined") => {
    setConsent(choice);
    setIsAsking(false);
    storeChoice(choice);
  };
  const accept = () => choose("accepted");
  const decline = () => choose("declined");
  const openSettings = () => setIsAsking(true);

  return (
    <ConsentContext.Provider value={{ consent, isAsking, accept, decline, openSettings }}>
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) throw new Error("useConsent must be used within ConsentProvider");
  return context;
}
