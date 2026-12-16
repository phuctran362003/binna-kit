import { detectFileKind, getCompatibleKindsForTool } from "@/lib/file-matcher";

/**
 * In-memory hand-off for files selected on the home page.
 * Lives only in RAM for the current tab (no storage, no network); a selected
 * tool consumes the files as soon as its page mounts.
 */
const PENDING_TTL_MS = 60_000;

let pendingFiles: File[] = [];
let pendingAt = 0;

export function setPendingFiles(files: File[]): void {
  pendingFiles = [...files];
  pendingAt = Date.now();
}

export function clearPendingFiles(): void {
  pendingFiles = [];
  pendingAt = 0;
}

/** Returns the files compatible with the tool, and clears the hand-off. */
export function takePendingFilesForTool(slug: string): File[] {
  const files = pendingFiles;
  const timestamp = pendingAt;
  pendingFiles = [];
  pendingAt = 0;

  if (!files.length) return [];
  if (Date.now() - timestamp > PENDING_TTL_MS) return [];

  const compatible = new Set(getCompatibleKindsForTool(slug));
  if (!compatible.size) return [];

  return files.filter((file) => compatible.has(detectFileKind(file.name)));
}
