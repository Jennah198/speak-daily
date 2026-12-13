"use client";

import { strFromU8, strToU8, unzip, zip, type Unzipped, type Zippable } from "fflate";

import { dateKey } from "./dates";
import { dumpData, getMedia, restoreData, type Dump } from "./db";
import { getSettings, saveSettings, type Settings } from "./settings";

/**
 * A backup is one .zip file:
 *   data.json            sessions, vocabulary, saved links and settings
 *   media/<session id>   each recording, unchanged
 * Recordings are already compressed, so they are stored, not re-compressed.
 */

const FORMAT = "speak-daily-backup";

type Manifest = Dump & {
  format: typeof FORMAT;
  version: 1;
  exportedAt: string;
  /** The YouTube key is left out on purpose: it is a secret and easy to add again. */
  settings: Omit<Settings, "youtubeKey">;
  media: Record<string, string>;
};

function download(data: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function exportBackup(withMedia = true) {
  const dump = await dumpData();
  const files: Zippable = {};
  const media: Record<string, string> = {};

  if (withMedia) {
    for (const s of dump.sessions) {
      const blob = await getMedia(s.id);
      if (!blob) continue;
      const path = `media/${s.id}`;
      files[path] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
      media[s.id] = blob.type || s.mimeType;
    }
  }

  const { youtubeKey: _secret, ...settings } = getSettings();
  void _secret;
  const manifest: Manifest = { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), settings, media, ...dump };
  files["data.json"] = strToU8(JSON.stringify(manifest, null, 2));

  const bytes = await new Promise<Uint8Array>((resolve, reject) =>
    zip(files, { level: 6 }, (err, out) => (err ? reject(err) : resolve(out))),
  );
  download(
    new Blob([bytes as BlobPart], { type: "application/zip" }),
    `speak-daily-${withMedia ? "backup" : "data"}-${dateKey()}.zip`,
  );
}

export async function importBackup(file: File): Promise<{ sessions: number; vocab: number; links: number; media: number }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const files = await new Promise<Unzipped>((resolve, reject) =>
    unzip(buf, (err, out) => (err ? reject(new Error("This is not a valid backup file.")) : resolve(out))),
  );
  const raw = files["data.json"];
  if (!raw) throw new Error("This zip has no data.json, so it is not a Speak Daily backup.");
  const manifest = JSON.parse(strFromU8(raw)) as Manifest;
  if (manifest.format !== FORMAT) throw new Error("This file is not a Speak Daily backup.");

  const media = new Map<string, Blob>();
  for (const [id, type] of Object.entries(manifest.media ?? {})) {
    const bytes = files[`media/${id}`];
    if (bytes) media.set(id, new Blob([bytes as BlobPart], { type }));
  }

  await restoreData(
    { sessions: manifest.sessions ?? [], vocab: manifest.vocab ?? [], links: manifest.links ?? [] },
    media,
  );
  if (manifest.settings) saveSettings(manifest.settings);

  return {
    sessions: manifest.sessions?.length ?? 0,
    vocab: manifest.vocab?.length ?? 0,
    links: manifest.links?.length ?? 0,
    media: media.size,
  };
}

/** The vocabulary notebook as a spreadsheet-friendly CSV. */
export async function exportVocabCsv() {
  const { vocab } = await dumpData();
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["Word or expression", "Meaning", "Example", "Date added"], ...vocab.map((v) => [v.term, v.meaning, v.example, v.date])];
  download(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }), `speak-daily-vocabulary-${dateKey()}.csv`);
}
