"use client";

import { useEffect, useRef } from "react";
import { takePendingFilesForTool } from "@/lib/pending-files";

/**
 * Picks up files chosen on the home page the first time a tool page mounts
 * and forwards them to the tool's own file handler.
 */
export function usePendingFilesForTool(slug: string, onFiles: (files: File[]) => void): void {
  const handlerRef = useRef(onFiles);
  handlerRef.current = onFiles;

  useEffect(() => {
    const files = takePendingFilesForTool(slug);
    if (files.length) handlerRef.current(files);
  }, [slug]);
}
