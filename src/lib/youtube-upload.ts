"use client";

import { useSyncExternalStore } from "react";

import { formatDay } from "./dates";
import { getMedia, getSession, updateSession, type Session } from "./db";
import { clearToken, validToken, youtubeClientId } from "./google-auth";
import { getSettings } from "./settings";

/**
 * Uploads a saved recording to the user's own YouTube channel with the official
 * YouTube Data API (videos.insert, resumable upload). The upload goes straight
 * from this browser to Google; there is no server in between.
 *
 * Uploads run in the background and keep going while you move between pages.
 */

export type Privacy = "public" | "unlisted" | "private";
export type UploadState =
  | { status: "uploading"; progress: number }
  | { status: "done"; youtubeId: string }
  | { status: "error"; error: string }
  | { status: "needs-auth" };

const states = new Map<string, UploadState>();
const listeners = new Set<() => void>();

function set(id: string, state: UploadState) {
  states.set(id, state);
  listeners.forEach((l) => l());
}

export function useUploadState(sessionId: string): UploadState | undefined {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => states.get(sessionId),
    () => undefined,
  );
}

function clean(text: string, max: number) {
  const t = text.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

function metadata(s: Session, privacy: Privacy) {
  const day = formatDay(s.date, { month: "long", day: "numeric", year: "numeric" });
  const title =
    s.kind === "checkin"
      ? `Daily English check-in, ${day}`
      : s.kind === "practice"
        ? clean(`${s.category}: ${s.title}`, 100)
        : clean(s.title, 100);
  const lines =
    s.kind === "checkin"
      ? ["My daily English speaking check-in.", "", ...(s.prompts ?? []).map((p, i) => `${i + 1}. ${p}`)]
      : s.kind === "practice"
        ? [`English pronunciation practice (${s.category.toLowerCase()}).`, "", s.title]
        : [`Daily English speaking practice. Today's topic (${s.category}):`, "", s.title];
  return {
    snippet: {
      title,
      // Line breaks are kept; YouTube only forbids angle brackets.
      description: [...lines, "", `Recorded ${day} with Speak Daily.`].join("\n").replace(/[<>]/g, "").slice(0, 4900),
      tags: ["English speaking practice", "learning English", "Speak Daily", s.category],
      categoryId: "27", // Education
    },
    status: { privacyStatus: privacy, selfDeclaredMadeForKids: false },
  };
}

/** Start an upload. Resolves when it finishes; progress is reported through useUploadState. */
export async function uploadSession(sessionId: string, privacy: Privacy = getSettings().youtubePrivacy) {
  const current = states.get(sessionId);
  if (current?.status === "uploading") return;

  const token = validToken();
  if (!token) return set(sessionId, { status: "needs-auth" });

  const [session, blob] = await Promise.all([getSession(sessionId), getMedia(sessionId)]);
  if (!session || !blob) return set(sessionId, { status: "error", error: "This recording is no longer on this device." });
  if (!session.video) return set(sessionId, { status: "error", error: "YouTube only accepts video. This is an audio-only recording." });

  set(sessionId, { status: "uploading", progress: 0 });
  const type = (blob.type || session.mimeType).split(";")[0] || "video/webm";

  try {
    const init = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(blob.size),
          "X-Upload-Content-Type": type,
        },
        body: JSON.stringify(metadata(session, privacy)),
      },
    );
    if (init.status === 401) {
      clearToken();
      return set(sessionId, { status: "needs-auth" });
    }
    if (!init.ok) throw new Error(await apiError(init));
    const location = init.headers.get("Location");
    if (!location) throw new Error("YouTube did not return an upload address.");

    const youtubeId = await new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", location);
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.setRequestHeader("Content-Type", type);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) set(sessionId, { status: "uploading", progress: e.loaded / e.total });
      };
      xhr.onload = () => {
        try {
          const body = JSON.parse(xhr.responseText) as { id?: string; error?: { message?: string } };
          if (xhr.status >= 200 && xhr.status < 300 && body.id) resolve(body.id);
          else reject(new Error(body.error?.message ?? `YouTube returned ${xhr.status}.`));
        } catch {
          reject(new Error(`YouTube returned ${xhr.status}.`));
        }
      };
      xhr.onerror = () => reject(new Error("The connection dropped during the upload."));
      xhr.send(blob);
    });

    await updateSession(sessionId, { youtubeId, youtubePrivacy: privacy });
    set(sessionId, { status: "done", youtubeId });
  } catch (e) {
    set(sessionId, { status: "error", error: e instanceof Error ? e.message : "Upload failed." });
  }
}

async function apiError(res: Response) {
  try {
    const body = (await res.json()) as { error?: { message?: string; errors?: { reason?: string }[] } };
    const reason = body.error?.errors?.[0]?.reason;
    if (reason === "quotaExceeded" || reason === "uploadLimitExceeded")
      return "YouTube's daily upload limit for this app was reached. Try again tomorrow.";
    if (reason === "youtubeSignupRequired") return "This Google account has no YouTube channel yet. Create one on youtube.com first.";
    return body.error?.message ?? `YouTube returned ${res.status}.`;
  } catch {
    return `YouTube returned ${res.status}.`;
  }
}

/** Called after a session is saved: uploads it if auto-upload is on and YouTube is set up. */
export function autoUploadAfterSave(sessionId: string, video: boolean) {
  const s = getSettings();
  if (!s.youtubeAutoUpload || !video || !youtubeClientId()) return;
  if (!validToken()) return set(sessionId, { status: "needs-auth" });
  void uploadSession(sessionId, s.youtubePrivacy);
}
