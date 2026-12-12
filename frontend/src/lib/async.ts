/**
 * Small scheduling helpers for heavy client-side work.
 *
 * Every tool processes files 100% in the browser, so long loops must yield to
 * the main thread regularly; otherwise the page freezes while a big batch runs.
 * These helpers are DOM-aware by design (like `download.ts`), everything else in
 * `src/lib` stays pure.
 */

export type ChunkOptions = {
  /** Items handled before yielding to the browser. */
  chunkSize?: number;
  /** Called after each chunk with the number of processed items. */
  onProgress?: (done: number, total: number) => void;
  /** Stop early when the caller no longer needs the result (new file dropped). */
  signal?: AbortSignal;
};

/** Resolve after the browser has painted, so spinners stay alive. */
export function yieldToMain(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  return new Promise<void>((resolve) => {
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
      return;
    }
    window.setTimeout(resolve, 0);
  });
}

export class AbortedError extends Error {
  constructor() {
    super("aborted");
    this.name = "AbortedError";
  }
}

/**
 * Run a synchronous handler over `items`, yielding between chunks.
 * Stops early when `signal` is aborted (the caller usually ignores the error).
 */
export async function forEachInChunks<T>(
  items: readonly T[],
  handler: (item: T, index: number) => void,
  options: ChunkOptions = {},
): Promise<void> {
  const { chunkSize = 200, onProgress, signal } = options;
  const total = items.length;

  for (let index = 0; index < total; index += chunkSize) {
    if (signal?.aborted) throw new AbortedError();

    const end = Math.min(index + chunkSize, total);
    for (let cursor = index; cursor < end; cursor += 1) {
      handler(items[cursor], cursor);
    }

    onProgress?.(end, total);

    if (end < total) await yieldToMain();
  }
}

/** Async variant of `Array.prototype.map` that yields between chunks. */
export async function mapInChunks<T, R>(
  items: readonly T[],
  handler: (item: T, index: number) => R,
  options: ChunkOptions = {},
): Promise<R[]> {
  const { chunkSize = 200, onProgress, signal } = options;
  const total = items.length;
  const output: R[] = new Array(total);

  for (let index = 0; index < total; index += chunkSize) {
    if (signal?.aborted) throw new AbortedError();

    const end = Math.min(index + chunkSize, total);
    for (let cursor = index; cursor < end; cursor += 1) {
      output[cursor] = handler(items[cursor], cursor);
    }

    onProgress?.(end, total);

    if (end < total) await yieldToMain();
  }

  return output;
}

/** Let the UI paint once before a single unavoidable synchronous step. */
export async function nextPaint(): Promise<void> {
  await yieldToMain();
}
