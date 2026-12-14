"use client";

/**
 * All personal data lives in one IndexedDB database in this browser.
 * Recordings are Blobs in their own store so lists of sessions stay small and fast.
 *
 *   sessions  one row per saved speaking session (topic or practice)
 *   media     the recorded video/audio Blob for a session, same id
 *   drafts    chunks of a recording still in progress, so a crash or reload loses nothing
 *   vocab     the vocabulary notebook
 *   links     YouTube videos the user added to the library
 */

export type SessionKind = "topic" | "checkin" | "practice";

export type Correction = {
  id: string;
  original: string;
  better: string;
  note: string;
};

export type Session = {
  id: string;
  kind: SessionKind;
  /** Local YYYY-MM-DD the session was saved on. Drives the streak. */
  date: string;
  createdAt: number;
  /** Topic id, or practice item id. */
  refId: string;
  title: string;
  category: string;
  durationSec: number;
  mimeType: string;
  video: boolean;
  /** What you remember saying, typed or transcribed. Used for feedback. */
  transcript: string;
  notes: string;
  corrections: Correction[];
  /** The questions asked, for a daily check-in. */
  prompts?: string[];
  /** Set once the video has been uploaded to the user's YouTube channel. */
  youtubeId?: string;
  youtubePrivacy?: "public" | "unlisted" | "private";
};

export type VocabEntry = {
  id: string;
  term: string;
  meaning: string;
  example: string;
  createdAt: number;
  date: string;
};

export type SavedLink = {
  id: string;
  youtubeId: string;
  title: string;
  section: string;
  createdAt: number;
};

type Media = { id: string; blob: Blob };
type DraftChunk = { key: string; index: number; blob: Blob };
type DraftMeta = { key: string; mimeType: string; elapsedMs: number; video: boolean; updatedAt: number };

const DB_NAME = "speak-daily";
const VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const sessions = db.createObjectStore("sessions", { keyPath: "id" });
      sessions.createIndex("byDate", "date");
      db.createObjectStore("media", { keyPath: "id" });
      db.createObjectStore("draftMeta", { keyPath: "key" });
      const chunks = db.createObjectStore("draftChunks", { keyPath: ["key", "index"] });
      chunks.createIndex("byKey", "key");
      db.createObjectStore("vocab", { keyPath: "id" });
      db.createObjectStore("links", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function done(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function request<T>(req: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// --- change notifications --------------------------------------------------

const CHANNEL = "speak-daily-db";
const listeners = new Set<() => void>();
let channel: BroadcastChannel | null = null;

/** Tell every open page (and other tabs) that stored data changed. */
export function notifyChange() {
  listeners.forEach((l) => l());
  channel?.postMessage("change");
}

export function onChange(listener: () => void) {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => listeners.forEach((l) => l());
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function newId() {
  return crypto.randomUUID();
}

// --- sessions & media ------------------------------------------------------

export async function saveSession(session: Session, blob: Blob) {
  const db = await open();
  const tx = db.transaction(["sessions", "media"], "readwrite");
  tx.objectStore("sessions").put(session);
  tx.objectStore("media").put({ id: session.id, blob } satisfies Media);
  await done(tx);
  notifyChange();
}

export async function updateSession(id: string, patch: Partial<Omit<Session, "id">>) {
  const db = await open();
  const tx = db.transaction("sessions", "readwrite");
  const store = tx.objectStore("sessions");
  const current = (await request(store.get(id))) as Session | undefined;
  if (current) store.put({ ...current, ...patch });
  await done(tx);
  notifyChange();
}

export async function deleteSession(id: string) {
  const db = await open();
  const tx = db.transaction(["sessions", "media"], "readwrite");
  tx.objectStore("sessions").delete(id);
  tx.objectStore("media").delete(id);
  await done(tx);
  notifyChange();
}

/** Newest first. */
export async function listSessions(): Promise<Session[]> {
  const db = await open();
  const all = (await request(db.transaction("sessions").objectStore("sessions").getAll())) as Session[];
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getSession(id: string): Promise<Session | undefined> {
  const db = await open();
  return (await request(db.transaction("sessions").objectStore("sessions").get(id))) as Session | undefined;
}

export async function getMedia(id: string): Promise<Blob | undefined> {
  const db = await open();
  const row = (await request(db.transaction("media").objectStore("media").get(id))) as Media | undefined;
  return row?.blob;
}

// --- drafts (recording in progress) ---------------------------------------

export async function appendDraftChunk(key: string, index: number, blob: Blob, meta: Omit<DraftMeta, "key" | "updatedAt">) {
  const db = await open();
  const tx = db.transaction(["draftChunks", "draftMeta"], "readwrite");
  tx.objectStore("draftChunks").put({ key, index, blob } satisfies DraftChunk);
  tx.objectStore("draftMeta").put({ key, ...meta, updatedAt: Date.now() } satisfies DraftMeta);
  await done(tx);
}

export async function updateDraftMeta(key: string, meta: Omit<DraftMeta, "key" | "updatedAt">) {
  const db = await open();
  const tx = db.transaction("draftMeta", "readwrite");
  tx.objectStore("draftMeta").put({ key, ...meta, updatedAt: Date.now() } satisfies DraftMeta);
  await done(tx);
}

export async function loadDraft(key: string): Promise<{ blob: Blob; meta: DraftMeta } | null> {
  const db = await open();
  const tx = db.transaction(["draftChunks", "draftMeta"], "readonly");
  const metaReq = tx.objectStore("draftMeta").get(key);
  const chunksReq = tx.objectStore("draftChunks").index("byKey").getAll(key);
  await done(tx);
  const meta = metaReq.result as DraftMeta | undefined;
  const chunks = (chunksReq.result as DraftChunk[]).sort((a, b) => a.index - b.index);
  if (!meta || chunks.length === 0) return null;
  return { blob: new Blob(chunks.map((c) => c.blob), { type: meta.mimeType }), meta };
}

export async function clearDraft(key: string) {
  const db = await open();
  const tx = db.transaction(["draftChunks", "draftMeta"], "readwrite");
  tx.objectStore("draftMeta").delete(key);
  const req = tx.objectStore("draftChunks").index("byKey").openKeyCursor(IDBKeyRange.only(key));
  req.onsuccess = () => {
    const cursor = req.result;
    if (cursor) {
      tx.objectStore("draftChunks").delete(cursor.primaryKey);
      cursor.continue();
    }
  };
  await done(tx);
}

// --- vocabulary & links ----------------------------------------------------

export async function listVocab(): Promise<VocabEntry[]> {
  const db = await open();
  const all = (await request(db.transaction("vocab").objectStore("vocab").getAll())) as VocabEntry[];
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function putVocab(entry: VocabEntry) {
  const db = await open();
  const tx = db.transaction("vocab", "readwrite");
  tx.objectStore("vocab").put(entry);
  await done(tx);
  notifyChange();
}

export async function deleteVocab(id: string) {
  const db = await open();
  const tx = db.transaction("vocab", "readwrite");
  tx.objectStore("vocab").delete(id);
  await done(tx);
  notifyChange();
}

export async function listLinks(): Promise<SavedLink[]> {
  const db = await open();
  const all = (await request(db.transaction("links").objectStore("links").getAll())) as SavedLink[];
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function putLink(link: SavedLink) {
  const db = await open();
  const tx = db.transaction("links", "readwrite");
  tx.objectStore("links").put(link);
  await done(tx);
  notifyChange();
}

export async function deleteLink(id: string) {
  const db = await open();
  const tx = db.transaction("links", "readwrite");
  tx.objectStore("links").delete(id);
  await done(tx);
  notifyChange();
}

// --- whole-database helpers (backup / restore / reset) ---------------------

export type Dump = {
  sessions: Session[];
  vocab: VocabEntry[];
  links: SavedLink[];
};

export async function dumpData(): Promise<Dump> {
  const [sessions, vocab, links] = await Promise.all([listSessions(), listVocab(), listLinks()]);
  return { sessions, vocab, links };
}

export async function clearEverything() {
  const db = await open();
  const names = ["sessions", "media", "draftMeta", "draftChunks", "vocab", "links"];
  const tx = db.transaction(names, "readwrite");
  names.forEach((n) => tx.objectStore(n).clear());
  await done(tx);
  notifyChange();
}

/** Restore merges by id: anything in the backup overwrites the same row here. */
export async function restoreData(dump: Dump, media: Map<string, Blob>) {
  const db = await open();
  const tx = db.transaction(["sessions", "media", "vocab", "links"], "readwrite");
  dump.sessions.forEach((s) => tx.objectStore("sessions").put(s));
  media.forEach((blob, id) => tx.objectStore("media").put({ id, blob } satisfies Media));
  dump.vocab.forEach((v) => tx.objectStore("vocab").put(v));
  dump.links.forEach((l) => tx.objectStore("links").put(l));
  await done(tx);
  notifyChange();
}
