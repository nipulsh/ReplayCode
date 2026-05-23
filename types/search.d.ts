export interface SearchMatch {
  line: number;
  column: number;
  lineText: string;
  matchStart: number;
  matchEnd: number;
  matchText: string;
}

export interface SearchFileResult {
  path: string;
  fileName: string;
  matches: SearchMatch[];
}

export interface SearchOptions {
  query: string;
  matchCase?: boolean;
  matchWholeWord?: boolean;
  useRegex?: boolean;
}

export type SearchInWorkspaceResult =
  | { success: true; data: SearchFileResult[]; totalMatches: number }
  | { success: false; error: string };
