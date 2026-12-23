export type XmlFixOptions = {
  /** Escape `>` in text content / attribute values as `&gt;` (default true). */
  escapeGreaterThan?: boolean;
};

export type XmlFixStats = {
  escapedAmpersands: number;
  escapedLessThan: number;
  escapedGreaterThan: number;
  convertedHtmlEntities: number;
  removedInvalidChars: number;
  updatedEncodingDeclaration: boolean;
};

export type XmlFixResult = {
  original: string;
  fixed: string;
  changed: boolean;
  stats: XmlFixStats;
  /** Total of all character-level fixes, excluding the encoding declaration change. */
  totalFixes: number;
  validBefore: boolean;
  validAfter: boolean;
  /** Friendly Vietnamese description of the first structural issue before fixing. */
  issueBefore: string | null;
  /** Friendly Vietnamese description of the first structural issue left after fixing. */
  issueAfter: string | null;
};

export type XmlSource = {
  fileName: string;
  content: string;
  size: number;
};

export type SkippedXmlFile = {
  fileName: string;
  reason: string;
};

export type ReadXmlSourcesResult = {
  sources: XmlSource[];
  skipped: SkippedXmlFile[];
};
