const fs = require("fs/promises");
const path = require("path");

const SESSIONS_ROOT = path.join("C:", "CodeReplay", "sessions");
const INDEX_FILE = "index.json";

function sessionFilePath(sessionId) {
  return path.join(SESSIONS_ROOT, `${sessionId}.json`);
}

function indexFilePath() {
  return path.join(SESSIONS_ROOT, INDEX_FILE);
}

async function ensureSessionsDir() {
  await fs.mkdir(SESSIONS_ROOT, { recursive: true });
}

async function readIndex() {
  await ensureSessionsDir();
  try {
    const raw = await fs.readFile(indexFilePath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.sessions) ? parsed.sessions : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeIndex(sessions) {
  await ensureSessionsDir();
  await fs.writeFile(
    indexFilePath(),
    JSON.stringify({ sessions }, null, 2),
    "utf8",
  );
}

function toSummary(session) {
  return {
    id: session.id,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    classId: session.classId,
    eventCount: Array.isArray(session.events) ? session.events.length : 0,
    hasData: true,
  };
}

async function upsertIndexEntry(session) {
  const sessions = await readIndex();
  const summary = toSummary(session);
  const index = sessions.findIndex((entry) => entry.id === session.id);

  if (index === -1) {
    sessions.push(summary);
  } else {
    sessions[index] = { ...sessions[index], ...summary };
  }

  sessions.sort((a, b) => b.startedAt - a.startedAt);
  await writeIndex(sessions);
  return summary;
}

async function listSessions() {
  const sessions = await readIndex();
  return sessions.sort((a, b) => b.startedAt - a.startedAt);
}

async function getSession(sessionId) {
  try {
    const raw = await fs.readFile(sessionFilePath(sessionId), "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function saveSession(session) {
  if (!session?.id || !session.startedAt) {
    throw new Error("Invalid session payload");
  }

  await ensureSessionsDir();
  const payload = {
    ...session,
    events: Array.isArray(session.events) ? session.events : [],
  };

  await fs.writeFile(
    sessionFilePath(session.id),
    JSON.stringify(payload, null, 2),
    "utf8",
  );
  await upsertIndexEntry(payload);

  return payload;
}

async function appendSessionEvent(sessionId, event) {
  const session = await getSession(sessionId);
  if (!session) {
    throw new Error("Session not found");
  }

  session.events = [...(session.events ?? []), event];
  return saveSession(session);
}

async function clearSessionData(sessionId) {
  const sessions = await readIndex();
  const index = sessions.findIndex((entry) => entry.id === sessionId);

  if (index !== -1) {
    sessions[index] = { ...sessions[index], hasData: false };
    await writeIndex(sessions);
  }

  try {
    await fs.unlink(sessionFilePath(sessionId));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  return { success: true };
}

module.exports = {
  SESSIONS_ROOT,
  listSessions,
  getSession,
  saveSession,
  appendSessionEvent,
  clearSessionData,
};
