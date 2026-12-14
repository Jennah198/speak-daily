"use client";

import { useSyncExternalStore } from "react";

import { getSettings } from "./settings";

/**
 * Sign-in for uploading to YouTube, with Google Identity Services in the browser.
 * The only permission asked for is `youtube.upload`: the site can add videos to
 * your channel, and cannot read, change or delete anything else.
 * The access token lives in sessionStorage and expires after about an hour.
 */

const SCOPE = "https://www.googleapis.com/auth/youtube.upload";
const TOKEN_KEY = "yt-token";
const CONNECTED_KEY = "yt-connected";
const EVENT = "yt-token-change";

type TokenResponse = { access_token?: string; expires_in?: number; error?: string; error_description?: string };
type TokenClient = { requestAccessToken: (o?: { prompt?: string }) => void };
type Gis = {
  accounts: {
    oauth2: {
      initTokenClient: (c: {
        client_id: string;
        scope: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type?: string; message?: string }) => void;
      }) => TokenClient;
      revoke: (token: string, done?: () => void) => void;
    };
  };
};

function gis(): Gis | undefined {
  return (window as unknown as { google?: Gis }).google;
}

export function youtubeClientId(): string {
  return getSettings().youtubeClientId.trim() || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
}

let loading: Promise<void> | null = null;

/** Load Google's sign-in script ahead of time, so the sign-in popup opens straight from a click. */
export function preloadGoogle(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (gis()?.accounts?.oauth2) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loading = null;
        reject(new Error("Couldn't load Google sign-in. Check your internet connection."));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}

function notify() {
  window.dispatchEvent(new Event(EVENT));
}

/** A token that is still valid for at least a minute, or null. */
export function validToken(): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(TOKEN_KEY) ?? "null") as { token: string; expiresAt: number } | null;
    return saved && saved.expiresAt - Date.now() > 60_000 ? saved.token : null;
  } catch {
    return null;
  }
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
  notify();
}

/** Opens Google's consent popup. Call it directly from a click, or the browser may block the popup. */
export async function connectYouTube(): Promise<string> {
  const clientId = youtubeClientId();
  if (!clientId) throw new Error("YouTube upload isn't set up yet. Add a Google OAuth client ID in Settings.");
  if (!gis()?.accounts?.oauth2) await preloadGoogle();
  const google = gis()!;
  return new Promise((resolve, reject) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (r) => {
        if (!r.access_token) return reject(new Error(r.error_description || r.error || "Google sign-in failed."));
        sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token: r.access_token, expiresAt: Date.now() + (r.expires_in ?? 3600) * 1000 }));
        localStorage.setItem(CONNECTED_KEY, "1");
        notify();
        resolve(r.access_token);
      },
      error_callback: (e) =>
        reject(new Error(e.type === "popup_closed" ? "The Google window was closed before finishing." : e.message || "Google sign-in failed.")),
    });
    client.requestAccessToken({ prompt: localStorage.getItem(CONNECTED_KEY) ? "" : "consent" });
  });
}

export function disconnectYouTube() {
  const token = validToken();
  if (token) gis()?.accounts?.oauth2?.revoke(token);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(CONNECTED_KEY);
  notify();
}

export type YouTubeAuth = { configured: boolean; connected: boolean; everConnected: boolean };

let snap: YouTubeAuth = { configured: false, connected: false, everConnected: false };
function read(): YouTubeAuth {
  const next = {
    configured: !!youtubeClientId(),
    connected: !!validToken(),
    everConnected: !!localStorage.getItem(CONNECTED_KEY),
  };
  if (next.configured !== snap.configured || next.connected !== snap.connected || next.everConnected !== snap.everConnected)
    snap = next;
  return snap;
}
const SERVER: YouTubeAuth = { configured: false, connected: false, everConnected: false };

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("settings-change", cb);
  const id = setInterval(cb, 30_000); // notice expiry
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("settings-change", cb);
    clearInterval(id);
  };
}

export function useYouTubeAuth(): YouTubeAuth {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}
