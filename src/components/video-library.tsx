"use client";

import { ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Mirror } from "@/components/mirror";
import { PracticeControls } from "@/components/practice-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { deleteLink, listLinks, newId, putLink, type SavedLink, type Session } from "@/lib/db";
import { useSettings } from "@/lib/settings";
import { useLive } from "@/lib/use-live";
import {
  fetchVideoTitle,
  parseYouTubeId,
  searchYouTube,
  SHADOW_CLIPS,
  VIDEO_SECTIONS,
  VIDEOS,
  type SearchResult,
} from "@/lib/videos";

const MY_SECTIONS = [...VIDEO_SECTIONS, "Lip-sync"] as const;

function VideoTile({ id, title, sub, onRemove }: { id: string; title: string; sub?: string; onRemove?: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      <YouTubeEmbed id={id} title={title} />
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm leading-snug">{title}</span>
          {sub && <span className="text-muted-foreground text-xs">{sub}</span>}
        </div>
        {onRemove && (
          <Button variant="ghost" size="icon-sm" title="Remove from my videos" onClick={onRemove}>
            <Trash2 />
          </Button>
        )}
      </div>
    </div>
  );
}

export function VideosTab() {
  const links = useLive(listLinks);
  const mine = (section: string) => (links ?? []).filter((l) => l.section === section);

  return (
    <div className="flex flex-col gap-10">
      <YouTubeSearch />
      {VIDEO_SECTIONS.map((section) => (
        <section key={section} className="flex flex-col gap-4">
          <SectionLabel>{section}</SectionLabel>
          <div className="grid gap-6 sm:grid-cols-2">
            {VIDEOS[section].map((v) => (
              <VideoTile key={v.id} id={v.id} title={v.title} sub={v.note ? `${v.note} · ${v.channel}` : v.channel} />
            ))}
            {mine(section).map((l) => (
              <VideoTile key={l.id} id={l.youtubeId} title={l.title} sub="Added by you" onRemove={() => deleteLink(l.id)} />
            ))}
          </div>
        </section>
      ))}
      <AddVideoForm />
    </div>
  );
}

export function LipSyncTab({ attemptsFor }: { attemptsFor: (refId: string) => Session[] }) {
  const links = useLive(listLinks);
  const mine = (links ?? []).filter((l) => l.section === "Lip-sync");

  return (
    <div className="flex flex-col gap-8">
      <div className="text-muted-foreground flex max-w-prose flex-col gap-2 text-sm leading-relaxed">
        <p>
          Lip-syncing (shadowing) means copying a speaker exactly: the sounds, the rhythm, the pauses, even the face.
          It trains your mouth and ear at the same time.
        </p>
        <ol className="list-decimal pl-5">
          <li>Watch a short part once without speaking.</li>
          <li>Play it again and move your lips with the speaker, silently.</li>
          <li>Play it again and speak out loud with them. Open the mirror to watch your mouth.</li>
          <li>Record yourself saying the line alone, then compare. Use YouTube&apos;s gear icon to slow the video down.</li>
        </ol>
      </div>
      {SHADOW_CLIPS.map((c) => (
        <article key={c.id} className="flex flex-col gap-3 border-t pt-6">
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <span className="text-muted-foreground text-xs">{c.channel}</span>
          </div>
          <YouTubeEmbed id={c.id} title={c.title} />
          <p className="text-muted-foreground text-sm">{c.how}</p>
          {c.line && <blockquote className="border-l-2 pl-4 text-lg leading-relaxed">{c.line}</blockquote>}
          <Mirror />
          {c.line && (
            <PracticeControls
              refId={`ls-${c.id}`}
              title={c.title}
              category="Lip-sync"
              text={c.line}
              attempts={attemptsFor(`ls-${c.id}`)}
            />
          )}
        </article>
      ))}
      {mine.length > 0 && (
        <section className="flex flex-col gap-4 border-t pt-6">
          <SectionLabel>Your lip-sync videos</SectionLabel>
          <div className="grid gap-6 sm:grid-cols-2">
            {mine.map((l) => (
              <VideoTile key={l.id} id={l.youtubeId} title={l.title} onRemove={() => deleteLink(l.id)} />
            ))}
          </div>
        </section>
      )}
      <AddVideoForm defaultSection="Lip-sync" />
    </div>
  );
}

function AddVideoForm({ defaultSection = "Pronunciation" }: { defaultSection?: (typeof MY_SECTIONS)[number] }) {
  const [url, setUrl] = useState("");
  const [section, setSection] = useState<string>(defaultSection);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="flex flex-col gap-2 rounded-xl border p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        const id = parseYouTubeId(url);
        if (!id) return setError("That doesn't look like a YouTube link.");
        setBusy(true);
        const title = await fetchVideoTitle(id);
        setBusy(false);
        if (!title) return setError("Couldn't find that video, or its owner doesn't allow it to be embedded.");
        await putLink({ id: newId(), youtubeId: id, title, section, createdAt: Date.now() } satisfies SavedLink);
        setUrl("");
      }}
    >
      <span className="text-sm font-medium">Add a YouTube video</span>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" aria-label="YouTube link" />
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          aria-label="Section"
          className="border-input dark:bg-input/30 h-9 rounded-lg border bg-transparent px-2 text-sm"
        >
          {MY_SECTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={busy || !url.trim()}>
          <Plus /> {busy ? "Checking…" : "Add"}
        </Button>
      </div>
      {error && <p className="text-destructive text-sm">{error}</p>}
      <p className="text-muted-foreground text-xs">Videos are embedded with YouTube&apos;s player, never downloaded.</p>
    </form>
  );
}

function YouTubeSearch() {
  const { youtubeKey } = useSettings();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [saveTo, setSaveTo] = useState<string>("Pronunciation");

  if (!youtubeKey)
    return (
      <p className="text-muted-foreground text-sm">
        Looking for something else?{" "}
        <a
          href="https://www.youtube.com/results?search_query=english+speaking+practice"
          target="_blank"
          rel="noreferrer"
          className="text-foreground inline-flex items-center gap-1 underline underline-offset-4"
        >
          Search on YouTube <ExternalLink className="size-3" />
        </a>{" "}
        and paste the link below, or add a YouTube API key in{" "}
        <Link href="/settings" className="text-foreground underline underline-offset-4">
          Settings
        </Link>{" "}
        to search from here.
      </p>
    );

  return (
    <section className="flex flex-col gap-3">
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!query.trim()) return;
          setBusy(true);
          setError(null);
          try {
            setResults(await searchYouTube(query, youtubeKey));
          } catch (err) {
            setError(err instanceof Error ? err.message : "Search failed.");
          }
          setBusy(false);
        }}
      >
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search YouTube, e.g. linking sounds in English"
            className="pl-9"
          />
        </div>
        <Button type="submit" disabled={busy}>
          {busy ? "Searching…" : "Search"}
        </Button>
      </form>
      {error && <p className="text-destructive text-sm">{error}</p>}
      {results && results.length > 0 && (
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          Save videos into
          <select
            value={saveTo}
            onChange={(e) => setSaveTo(e.target.value)}
            className="border-input dark:bg-input/30 text-foreground h-8 rounded-lg border bg-transparent px-2"
          >
            {MY_SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      )}
      {results && (
        <div className="grid gap-6 sm:grid-cols-2">
          {results.map((r) => (
            <div key={r.id} className="flex flex-col gap-2">
              <YouTubeEmbed id={r.id} title={r.title} />
              <div className="flex items-start gap-2">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm leading-snug">{r.title}</span>
                  <span className="text-muted-foreground text-xs">{r.channel}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={saved.has(r.id)}
                  onClick={async () => {
                    await putLink({ id: newId(), youtubeId: r.id, title: r.title, section: saveTo, createdAt: Date.now() });
                    setSaved(new Set(saved).add(r.id));
                  }}
                >
                  {saved.has(r.id) ? "Saved" : "Save"}
                </Button>
              </div>
            </div>
          ))}
          {results.length === 0 && <p className="text-muted-foreground text-sm">No embeddable videos found.</p>}
        </div>
      )}
    </section>
  );
}
