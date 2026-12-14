"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { connectYouTube, disconnectYouTube, preloadGoogle, useYouTubeAuth } from "@/lib/google-auth";
import { saveSettings, useSettings } from "@/lib/settings";

function Row({ label, hint, children }: { label: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="flex max-w-md flex-col gap-1">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-muted-foreground text-sm leading-relaxed">{hint}</span>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function YouTubeSettings() {
  const settings = useSettings();
  const auth = useYouTubeAuth();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const builtIn = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

  useEffect(() => {
    if (auth.configured) preloadGoogle().catch(() => {});
  }, [auth.configured]);

  return (
    <section id="youtube" className="flex scroll-mt-6 flex-col gap-4">
      <SectionLabel>YouTube upload</SectionLabel>
      <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
        Send your video recordings to your own YouTube channel. The site only asks for permission to upload: it cannot
        read, change or delete anything on your channel. Videos go straight from this browser to YouTube.
      </p>

      {!builtIn && (
        <Row
          label="Google OAuth client ID"
          hint={
            <>
              Needed once, to let this site ask Google for permission. See the steps below. The ID is not a secret.
            </>
          }
        >
          <ClientIdForm
            key={settings.youtubeClientId}
            saved={settings.youtubeClientId}
            onSaved={(v) => setMessage({ ok: true, text: v ? "Client ID saved." : "Client ID removed." })}
          />
        </Row>
      )}

      <Row
        label="Your channel"
        hint={
          !auth.configured
            ? "Add a client ID first."
            : auth.connected
              ? "Connected. Sign-in lasts about an hour; you'll be asked again after that."
              : auth.everConnected
                ? "Signed out (sign-in expires after about an hour). Reconnect to upload."
                : "Not connected yet."
        }
      >
        {auth.connected ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              disconnectYouTube();
              setMessage({ ok: true, text: "Disconnected from YouTube." });
            }}
          >
            Disconnect
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={!auth.configured}
            onClick={async () => {
              setMessage(null);
              try {
                await connectYouTube();
                setMessage({ ok: true, text: "Connected to YouTube." });
              } catch (e) {
                setMessage({ ok: false, text: e instanceof Error ? e.message : "Couldn't connect." });
              }
            }}
          >
            {auth.everConnected ? "Reconnect YouTube" : "Connect YouTube"}
          </Button>
        )}
      </Row>

      <Row label="Visibility of uploaded videos" hint="Public: anyone can find them. Unlisted: only people with the link. Private: only you.">
        {(["public", "unlisted", "private"] as const).map((p) => (
          <Button
            key={p}
            size="sm"
            variant={settings.youtubePrivacy === p ? "secondary" : "ghost"}
            onClick={() => saveSettings({ youtubePrivacy: p })}
          >
            {p[0].toUpperCase() + p.slice(1)}
          </Button>
        ))}
      </Row>

      <Row
        label="Upload automatically"
        hint="Upload each video as soon as you save a topic session or check-in. Audio-only recordings are never uploaded, because YouTube needs video."
      >
        <Button
          size="sm"
          variant={settings.youtubeAutoUpload ? "secondary" : "ghost"}
          onClick={() => saveSettings({ youtubeAutoUpload: !settings.youtubeAutoUpload })}
        >
          {settings.youtubeAutoUpload ? "On" : "Off"}
        </Button>
      </Row>

      {message && <p className={message.ok ? "text-streak text-sm" : "text-destructive text-sm"}>{message.text}</p>}

      <details className="rounded-xl border text-sm">
        <summary className="hover:bg-muted/50 cursor-pointer rounded-xl px-4 py-3 font-medium">
          How to set up YouTube upload (about 10 minutes, once)
        </summary>
        <ol className="flex list-decimal flex-col gap-2 border-t py-4 pr-4 pl-9 leading-relaxed">
          <li>
            Open the{" "}
            <a className="underline underline-offset-4" href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noreferrer">
              Google Cloud console
            </a>{" "}
            and create a project.
          </li>
          <li>
            Enable the{" "}
            <a
              className="underline underline-offset-4"
              href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
              target="_blank"
              rel="noreferrer"
            >
              YouTube Data API v3
            </a>{" "}
            for it.
          </li>
          <li>
            Set up the OAuth consent screen: choose <em>External</em>, fill in the app name and your email, and add your own
            Google account under <em>Test users</em>.
          </li>
          <li>
            Go to <em>Credentials → Create credentials → OAuth client ID</em>, choose <em>Web application</em>, and add
            this site&apos;s address under <em>Authorized JavaScript origins</em>:{" "}
            <code className="bg-muted rounded px-1">{origin}</code>
          </li>
          <li>Copy the client ID (it ends in .apps.googleusercontent.com), paste it above, and press Connect YouTube.</li>
        </ol>
        <p className="text-muted-foreground border-t px-4 py-3 leading-relaxed">
          Two limits from YouTube, not from this site: until a Google Cloud project passes YouTube&apos;s API audit,
          videos it uploads are locked to <strong className="text-foreground font-medium">private</strong> even if you
          choose public (you can make them public yourself in YouTube Studio). And each project can upload about six
          videos a day for free.
        </p>
      </details>
    </section>
  );
}

function ClientIdForm({ saved, onSaved }: { saved: string; onSaved: (v: string) => void }) {
  const [value, setValue] = useState(saved);
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        saveSettings({ youtubeClientId: value.trim() });
        onSaved(value.trim());
      }}
    >
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="1234-abc.apps.googleusercontent.com"
        className="w-56"
        aria-label="Google OAuth client ID"
      />
      <Button type="submit" size="sm" variant="outline" className="h-9">
        Save
      </Button>
    </form>
  );
}
