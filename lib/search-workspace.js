const fs = require("fs/promises");
const path = require("path");

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "out",
  "build",
  "coverage",
  ".cache",
  ".turbo",
]);

const MAX_FILE_BYTES = 1024 * 1024;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchRegex(query, { matchCase, matchWholeWord, useRegex }) {
  let pattern = useRegex ? query : escapeRegex(query);

  if (matchWholeWord) {
    pattern = `\\b${pattern}\\b`;
  }

  const flags = matchCase ? "g" : "gi";

  return new RegExp(pattern, flags);
}

function findLineMatches(line, regex) {
  const matches = [];
  regex.lastIndex = 0;

  let match = regex.exec(line);

  while (match) {
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      match = regex.exec(line);
      continue;
    }

    matches.push({
      lineText: line,
      column: match.index + 1,
      matchStart: match.index,
      matchEnd: match.index + match[0].length,
      matchText: match[0],
    });

    match = regex.exec(line);
  }

  return matches;
}

async function searchFile(filePath, regex) {
  const stat = await fs.stat(filePath);

  if (!stat.isFile() || stat.size > MAX_FILE_BYTES) {
    return null;
  }

  let content;

  try {
    content = await fs.readFile(filePath, "utf-8");
  } catch {
    return null;
  }

  if (content.includes("\0")) {
    return null;
  }

  const lines = content.split(/\r?\n/);
  const matches = [];

  for (let index = 0; index < lines.length; index += 1) {
    const lineMatches = findLineMatches(lines[index], regex);

    for (const lineMatch of lineMatches) {
      matches.push({
        line: index + 1,
        ...lineMatch,
      });
    }
  }

  if (matches.length === 0) {
    return null;
  }

  return {
    path: filePath,
    fileName: path.basename(filePath),
    matches,
  };
}

async function searchDirectory(dirPath, regex, results) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;

      await searchDirectory(fullPath, regex, results);
      continue;
    }

    if (!entry.isFile()) continue;

    const fileResult = await searchFile(fullPath, regex);

    if (fileResult) {
      results.push(fileResult);
    }
  }
}

async function searchInWorkspace(rootPath, options = {}) {
  try {
    const query = options.query?.trim() ?? "";

    if (!query) {
      return { success: true, data: [], totalMatches: 0 };
    }

    let regex;

    try {
      regex = buildSearchRegex(query, {
        matchCase: Boolean(options.matchCase),
        matchWholeWord: Boolean(options.matchWholeWord),
        useRegex: Boolean(options.useRegex),
      });
    } catch {
      return { success: false, error: "Invalid regular expression" };
    }

    const results = [];

    await searchDirectory(rootPath, regex, results);

    results.sort((a, b) => a.path.localeCompare(b.path));

    const totalMatches = results.reduce(
      (sum, file) => sum + file.matches.length,
      0,
    );

    return {
      success: true,
      data: results,
      totalMatches,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Search failed",
    };
  }
}

module.exports = { searchInWorkspace };
