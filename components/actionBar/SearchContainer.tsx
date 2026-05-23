"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CaseSensitive,
  ChevronDown,
  ChevronRight,
  Regex,
  Replace,
  Search,
  WholeWord,
} from "lucide-react";
import { useWorkspaceStore } from "@/Store/workspace.store";
import { useOpenFile } from "@/hooks/useOpenFile";
import { searchInWorkspace } from "@/lib/search-client";
import type { SearchFileResult, SearchMatch } from "@/types/search";
import { TreeIcon } from "./explorer-icons";

function ToggleButton({
  active,
  title,
  onClick,
  children,
}: {
  active: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex size-5.5 shrink-0 items-center justify-center rounded-sm ${
        active
          ? "bg-[#007acc] text-white"
          : "text-[#c5c5c5] hover:bg-[#3c3c3c] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function HighlightedLine({
  lineText,
  matchStart,
  matchEnd,
}: {
  lineText: string;
  matchStart: number;
  matchEnd: number;
}) {
  const before = lineText.slice(0, matchStart);
  const match = lineText.slice(matchStart, matchEnd);
  const after = lineText.slice(matchEnd);

  return (
    <span className="truncate font-mono text-[13px] text-[#cccccc]">
      {before}
      <span className="rounded-sm bg-[#613214] text-[#ffffff]">{match}</span>
      {after}
    </span>
  );
}

function SearchResultLine({
  fileName,
  match,
  onOpen,
}: {
  fileName: string;
  match: SearchMatch;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-2 px-6 py-0.5 text-left hover:bg-[#2a2d2e]"
    >
      <span className="w-8 shrink-0 text-right font-mono text-[13px] text-[#858585]">
        {match.line}
      </span>
      <HighlightedLine
        lineText={match.lineText}
        matchStart={match.matchStart}
        matchEnd={match.matchEnd}
      />
      <span className="sr-only">
        {fileName} at line {match.line}
      </span>
    </button>
  );
}

function SearchFileGroup({
  result,
  defaultOpen,
  onOpenMatch,
}: {
  result: SearchFileResult;
  defaultOpen: boolean;
  onOpenMatch: (match: SearchMatch) => void;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center gap-1.5 px-2 py-0.5 text-left hover:bg-[#2a2d2e]"
      >
        {isOpen ? (
          <ChevronDown className="size-4 shrink-0 text-[#c5c5c5]" strokeWidth={1.5} />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-[#c5c5c5]" strokeWidth={1.5} />
        )}
        <TreeIcon isFolder={false} isOpen={false} name={result.fileName} />
        <span className="truncate text-[13px] text-[#cccccc]">
          {result.fileName}
        </span>
        <span className="ml-auto shrink-0 rounded-full bg-[#37373d] px-1.5 text-[11px] text-[#bbbbbb]">
          {result.matches.length}
        </span>
      </button>

      {isOpen &&
        result.matches.map((match, index) => (
          <SearchResultLine
            key={`${result.path}-${match.line}-${match.column}-${index}`}
            fileName={result.fileName}
            match={match}
            onOpen={() => onOpenMatch(match)}
          />
        ))}
    </div>
  );
}

export default function SearchContainer() {
  const currentPath = useWorkspaceStore((state) => state.currentPath);
  const { openFile } = useOpenFile();

  const [width, setWidth] = useState(260);
  const [query, setQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [showReplace, setShowReplace] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [matchWholeWord, setMatchWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [results, setResults] = useState<SearchFileResult[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isResizing = useRef(false);
  const searchRequestId = useRef(0);

  const runSearch = useCallback(async () => {
    const trimmed = query.trim();

    if (!trimmed || !currentPath) {
      setResults([]);
      setTotalMatches(0);
      setError(null);
      setIsSearching(false);
      return;
    }

    const requestId = ++searchRequestId.current;

    setIsSearching(true);
    setError(null);

    const response = await searchInWorkspace(currentPath, {
      query: trimmed,
      matchCase,
      matchWholeWord,
      useRegex,
    });

    if (requestId !== searchRequestId.current) return;

    setIsSearching(false);

    if (!response.success) {
      setResults([]);
      setTotalMatches(0);
      setError(response.error);
      return;
    }

    setResults(response.data);
    setTotalMatches(response.totalMatches);
  }, [query, currentPath, matchCase, matchWholeWord, useRegex]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void runSearch();
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [runSearch]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;

      setWidth(Math.max(180, Math.min(500, e.clientX)));
    };

    const handleMouseUp = () => {
      isResizing.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const handleOpenMatch = (result: SearchFileResult, match: SearchMatch) => {
    void openFile(
      {
        fileName: result.fileName,
        path: result.path,
      },
      {
        line: match.line,
        column: match.column,
      },
    );
  };

  const summary =
    query.trim().length === 0
      ? ""
      : isSearching
        ? "Searching..."
        : error
          ? error
          : totalMatches === 0
            ? "No results found"
            : `${totalMatches} result${totalMatches === 1 ? "" : "s"} in ${results.length} file${results.length === 1 ? "" : "s"}`;

  return (
    <div style={{ width }} className="relative flex h-full bg-[#252526]">
      <div className="flex h-full min-w-0 flex-1 flex-col text-[#cccccc]">
        <div className="flex h-8.75 shrink-0 items-center justify-between px-4 text-[11px] font-semibold uppercase tracking-wide text-[#bbbbbb]">
          <span>Search</span>
          <button
            type="button"
            title={showReplace ? "Hide replace" : "Show replace"}
            onClick={() => setShowReplace((value) => !value)}
            className="flex size-5.5 items-center justify-center rounded-sm text-[#c5c5c5] hover:bg-[#3c3c3c] hover:text-white"
          >
            <Replace className="size-3.5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-1 border-t border-[#2b2b2b] px-3 py-2">
          <div className="flex items-center gap-1">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-[#858585]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void runSearch();
                }}
                placeholder="Search"
                className="h-6.5 w-full rounded-sm border border-[#3c3c3c] bg-[#3c3c3c] py-1 pr-2 pl-7 text-[13px] text-[#cccccc] outline-none placeholder:text-[#858585] focus:border-[#007acc]"
              />
            </div>

            <ToggleButton
              active={matchCase}
              title="Match Case"
              onClick={() => setMatchCase((value) => !value)}
            >
              <CaseSensitive className="size-3.5" strokeWidth={1.75} />
            </ToggleButton>

            <ToggleButton
              active={matchWholeWord}
              title="Match Whole Word"
              onClick={() => setMatchWholeWord((value) => !value)}
            >
              <WholeWord className="size-3.5" strokeWidth={1.75} />
            </ToggleButton>

            <ToggleButton
              active={useRegex}
              title="Use Regular Expression"
              onClick={() => setUseRegex((value) => !value)}
            >
              <Regex className="size-3.5" strokeWidth={1.75} />
            </ToggleButton>
          </div>

          {showReplace && (
            <div className="relative">
              <Replace className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-[#858585]" />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Replace"
                className="h-6.5 w-full rounded-sm border border-[#3c3c3c] bg-[#3c3c3c] py-1 pr-2 pl-7 text-[13px] text-[#cccccc] outline-none placeholder:text-[#858585] focus:border-[#007acc]"
              />
            </div>
          )}

          {summary ? (
            <p
              className={`px-0.5 text-[12px] ${error ? "text-[#f48771]" : "text-[#858585]"}`}
            >
              {summary}
            </p>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto border-t border-[#2b2b2b] py-1">
          {results.map((result, index) => (
            <SearchFileGroup
              key={result.path}
              result={result}
              defaultOpen={index < 5}
              onOpenMatch={(match) => handleOpenMatch(result, match)}
            />
          ))}
        </div>
      </div>

      <div
        onMouseDown={() => {
          isResizing.current = true;
        }}
        className="absolute top-0 right-0 h-full w-1 cursor-col-resize hover:bg-[#007acc]"
      />
    </div>
  );
}
