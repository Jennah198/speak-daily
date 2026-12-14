"use client";

import { Download, HardDrive, Upload } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { YouTubeSettings } from "@/components/youtube-settings";
import { exportBackup, exportVocabCsv, importBackup } from "@/lib/backup";
import { clearEverything } from "@/lib/db";
import { saveSettings, useSettings } from "@/lib/settings";
import { captionsSupported } from "@/lib/use-captions";

function formatBytes(n: number) {
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(1)} GB`;
}

const noop = () => () => {};

function KeyForm({ saved, onSaved }: { saved: string; onSaved: (key: string) => void }) {
  const [key, setKey] = useState(saved);
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        saveSettings({ youtubeKey: key.trim() });
        onSaved(key.trim());
      }}
    >
      <Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="AIza…" type="password" className="w-48" aria-label="YouTube API key" />
      <Button type="submit" size="sm" variant="outline" className="h-9">
        Save
      </Button>
    </form>
  );
}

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

export default function SettingsPage() {
  const settings = useSettings();
  const [storage, setStorage] = useState<{ usage: number; quota: number; persisted: boolean } | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const canCaption = useSyncExternalStore(noop, captionsSupported, () => false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function refreshStorage() {
    if (!navigator.storage?.estimate) return;
    const [{ usage = 0, quota = 0 }, persisted] = await Promise.all([
      navigator.storage.estimate(),
      navigator.storage.persisted?.() ?? Promise.resolve(false),
    ]);
    setStorage({ usage, quota, persisted });
  }

  useEffect(() => {
    // Reading browser storage is an external system; the state update happens after it answers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshStorage();
  }, []);

  async function run(label: string, fn: () => Promise<string | void>) {
    setBusy(label);
    setMessage(null);
    try {
      const text = await fn();
      if (text) setMessage({ ok: true, text });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Something went wrong." });
    }
    setBusy(null);
    refreshStorage();
  }

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">Settings</p>
        <h1 className="text-3xl font-semibold tracking-tight">Preferences and your data</h1>
      </header>

      <section className="flex flex-col gap-4">
        <SectionLabel>Practice</SectionLabel>
        <Row label="Record with" hint="Audio-only files are about ten times smaller than video.">
          {(["video", "audio"] as const).map((m) => (
            <Button key={m} size="sm" variant={settings.mode === m ? "secondary" : "ghost"} onClick={() => saveSettings({ mode: m })}>
              {m === "video" ? "Camera and microphone" : "Microphone only"}
            </Button>
          ))}
        </Row>
        <Row label="Daily speaking target" hint="Shown while you record. Speaking longer than feels comfortable is where fluency grows.">
          {[0, 1, 2, 3, 5].map((m) => (
            <Button
              key={m}
              size="sm"
              variant={settings.targetMinutes === m ? "secondary" : "ghost"}
              onClick={() => saveSettings({ targetMinutes: m })}
            >
              {m === 0 ? "None" : `${m} min`}
            </Button>
          ))}
        </Row>
        <Row
          label="Live captions while recording"
          hint={
            canCaption ? (
              <>
                Writes down what you say so you can check it afterwards. Off by default:{" "}
                <strong className="text-foreground font-medium">
                  in Chrome and Edge your voice is sent to the browser maker&apos;s speech service to be transcribed.
                </strong>{" "}
                Your recording itself never leaves this device.
              </>
            ) : (
              "Not available in this browser. You can always type what you said on the session page."
            )
          }
        >
          <Button
            size="sm"
            variant={settings.transcribe ? "secondary" : "ghost"}
            disabled={!canCaption}
            onClick={() => saveSettings({ transcribe: !settings.transcribe })}
          >
            {settings.transcribe ? "On" : "Off"}
          </Button>
        </Row>
        <Row
          label="YouTube API key (optional)"
          hint={
            <>
              Lets you search YouTube from the Library. Create a free key for the YouTube Data API v3 in the{" "}
              <a
                href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                Google Cloud console
              </a>
              . It is stored only in this browser and only sent to YouTube.
            </>
          }
        >
          <KeyForm
            key={settings.youtubeKey}
            saved={settings.youtubeKey}
            onSaved={(k) => setMessage({ ok: true, text: k ? "YouTube key saved." : "YouTube key removed." })}
          />
        </Row>
      </section>

      <YouTubeSettings />

      <section className="flex flex-col gap-4">
        <SectionLabel>Your data</SectionLabel>
        <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
          Everything is stored in this browser only: recordings, history, streaks and your notebook. There is no account
          and no server. Clearing your browser data, or using a different browser, starts from zero, so make a backup now
          and then.
        </p>

        {storage && (
          <Row
            label="Storage used"
            hint={
              <>
                <HardDrive className="mr-1 inline size-3.5" />
                {formatBytes(storage.usage)} of about {formatBytes(storage.quota)} this browser allows.{" "}
                {storage.persisted
                  ? "Storage is marked persistent, so the browser will not clear it on its own."
                  : "The browser may clear it if the device runs low on space."}
              </>
            }
          >
            {!storage.persisted && navigator.storage?.persist && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  run("persist", async () =>
                    (await navigator.storage.persist())
                      ? "Storage is now persistent."
                      : "The browser declined. Installing the site or bookmarking it can help.",
                  )
                }
              >
                Keep my data
              </Button>
            )}
          </Row>
        )}

        <Row label="Back up everything" hint="One .zip file with your recordings, history, notebook and settings.">
          <Button size="sm" disabled={!!busy} onClick={() => run("backup", async () => void (await exportBackup(true)))}>
            <Download /> {busy === "backup" ? "Preparing…" : "Download backup"}
          </Button>
        </Row>
        <Row label="Export without recordings" hint="Just your history, notes, corrections and notebook. Small and quick.">
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => run("data", async () => void (await exportBackup(false)))}>
            <Download /> Data only
          </Button>
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => run("csv", async () => void (await exportVocabCsv()))}>
            <Download /> Vocabulary (CSV)
          </Button>
        </Row>
        <Row label="Restore from a backup" hint="Adds everything from the backup. Sessions already here are kept; the same session is not duplicated.">
          <input
            ref={fileRef}
            type="file"
            accept=".zip,application/zip"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file)
                run("restore", async () => {
                  const r = await importBackup(file);
                  return `Restored ${r.sessions} sessions (${r.media} recordings), ${r.vocab} words and ${r.links} videos.`;
                });
            }}
          />
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => fileRef.current?.click()}>
            <Upload /> {busy === "restore" ? "Restoring…" : "Choose backup file"}
          </Button>
        </Row>
        <Row label="Delete all data" hint="Removes every recording, session and saved word from this browser. This cannot be undone.">
          {confirmClear ? (
            <>
              <Button
                size="sm"
                variant="destructive"
                onClick={() =>
                  run("clear", async () => {
                    await clearEverything();
                    setConfirmClear(false);
                    return "All data deleted.";
                  })
                }
              >
                Yes, delete everything
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button size="sm" variant="destructive" onClick={() => setConfirmClear(true)}>
              Delete all data
            </Button>
          )}
        </Row>

        {message && <p className={message.ok ? "text-streak text-sm" : "text-destructive text-sm"}>{message.text}</p>}
      </section>
    </>
  );
}
