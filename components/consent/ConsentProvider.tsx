"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type ConsentState = "accepted" | "declined" | null;

interface ConsentContextValue {
  consent: ConsentState;
  accept: () => void;
  decline: () => void;
  reset: () => void;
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

function storeChoice(choice: ConsentState) {
  try {
    if (choice === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Nothing to do: see readChoice.
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(null);

  useEffect(() => {
    const stored = readChoice();
    if (stored) setConsent(stored);
  }, []);

  const choose = (choice: ConsentState) => {
    setConsent(choice);
    storeChoice(choice);
  };
  const accept = () => choose("accepted");
  const decline = () => choose("declined");
  const reset = () => choose(null);

  return (
    <ConsentContext.Provider value={{ consent, accept, decline, reset }}>
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) throw new Error("useConsent must be used within ConsentProvider");
  return context;
}
