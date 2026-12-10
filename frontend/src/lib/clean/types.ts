/** Shared types for the "Làm sạch dữ liệu Excel" tool. */

export type CleanOptions = {
  convertFont: boolean;
  trimSpaces: boolean;
  normalizeNames: boolean;
  normalizePhones: boolean;
  normalizeTaxIds: boolean;
  normalizeDates: boolean;
  removeEmptyRows: boolean;
};

export const DEFAULT_CLEAN_OPTIONS: CleanOptions = {
  convertFont: true,
  trimSpaces: true,
  normalizeNames: true,
  normalizePhones: true,
  normalizeTaxIds: true,
  normalizeDates: true,
  removeEmptyRows: true,
};

export type ChangeKind =
  | "font"
  | "spaces"
  | "name"
  | "phone"
  | "tax-id"
  | "date";

export type CellChange = {
  /** 0-based row index inside the cleaned data (header excluded). */
  row: number;
  /** 0-based column index. */
  col: number;
  before: string;
  after: string;
  kind: ChangeKind;
};

export type CleanTableInput = {
  /** First row of the pasted/loaded table. */
  headers: string[];
  rows: string[][];
};

export type CleanTableResult = {
  headers: string[];
  rows: string[][];
  changes: CellChange[];
  /** "tcvn3" | "vni" when a legacy font was found and converted. */
  charset: "tcvn3" | "vni" | null;
  removedRows: number;
  changedCellCount: number;
  changedRowCount: number;
};

export type ParsedTable = CleanTableInput & {
  /** Columns that were detected as completely empty and dropped. */
  droppedEmptyColumns: number;
};
