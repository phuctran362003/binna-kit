"use client";

import { useEffect, useState } from "react";

/**
 * Delay fast-changing input (typing / pasting) before running expensive work.
 * Keeps the textarea responsive while a big JSON/XML body is being parsed.
 */
export function useDebouncedValue<T>(value: T, delayMs = 180): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
