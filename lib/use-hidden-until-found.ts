import { useEffect, useRef } from "react";

/**
 * Hides an element but keeps its text reachable for the browser's "find in page": a match calls
 * `onFound`, which should show the element. Put the returned ref on an element that also gets
 * `hidden={hidden}`. React only knows `hidden` as a boolean, so the "until-found" value is set
 * here. Browsers without support treat it as a normal `hidden`.
 */
export function useHiddenUntilFound<T extends HTMLElement>(hidden: boolean, onFound: () => void) {
  const ref = useRef<T>(null);
  const onFoundRef = useRef(onFound);

  useEffect(() => {
    onFoundRef.current = onFound;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !hidden) return;

    const handleMatch = () => onFoundRef.current();
    element.setAttribute("hidden", "until-found");
    element.addEventListener("beforematch", handleMatch);
    return () => element.removeEventListener("beforematch", handleMatch);
  }, [hidden]);

  return ref;
}
