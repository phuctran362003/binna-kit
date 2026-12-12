"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Small helper for click handlers that need visible feedback.
 *
 * It keeps one pending action at a time, waits one frame so the spinner is
 * painted before heavy synchronous work starts, and clears the pending state
 * only after the resulting render, so the user never sees a frozen button.
 */
export function useClickFeedback<K extends string = string>() {
  const [pendingKey, setPendingKey] = useState<K | null>(null);
  const running = useRef(false);

  const run = useCallback(async (key: K, action: () => void | Promise<void>) => {
    if (running.current) return;
    running.current = true;
    setPendingKey(key);

    // Let the browser paint the spinner before blocking work begins.
    await new Promise<void>((resolve) => {
      if (typeof window === "undefined") {
        resolve();
        return;
      }
      window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
    });

    try {
      await action();
    } finally {
      running.current = false;
      // Keep the spinner through the next render, then release it.
      if (typeof window === "undefined") {
        setPendingKey(null);
      } else {
        window.setTimeout(() => setPendingKey(null), 0);
      }
    }
  }, []);

  const isPending = useCallback((key: K) => pendingKey === key, [pendingKey]);

  return { pendingKey, isPending, isBusy: pendingKey !== null, run };
}
