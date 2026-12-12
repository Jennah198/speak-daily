"use client";

import { Pencil, Plus, Search, Shuffle, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { dateKey, formatDay } from "@/lib/dates";
import { deleteVocab, listVocab, newId, putVocab, type VocabEntry } from "@/lib/db";
import { useLive } from "@/lib/use-live";

export default function VocabularyPage() {
  const entries = useLive(listVocab);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<VocabEntry | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!entries || !q) return entries ?? [];
    return entries.filter((e) => `${e.term} ${e.meaning} ${e.example}`.toLowerCase().includes(q));
  }, [entries, query]);

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">Vocabulary</p>
        <h1 className="text-3xl font-semibold tracking-tight">Your notebook</h1>
        <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
          Words and expressions you want to use. Save one whenever you meet it, then try to use it in tomorrow&apos;s
          session.
        </p>
      </header>

      <EntryForm key={editing?.id ?? "new"} editing={editing} onDone={() => setEditing(null)} />

      {entries && entries.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionLabel>
              {entries.length} saved {entries.length === 1 ? "entry" : "entries"}
            </SectionLabel>
            <Button variant="outline" size="sm" onClick={() => setReviewing(!reviewing)}>
              <Shuffle /> {reviewing ? "Back to list" : "Review"}
            </Button>
          </div>

          {reviewing ? (
            <Review entries={entries} />
          ) : (
            <>
              <div className="relative">
                <Search className="text-muted-foreground absolute top-2.5 left-3 size-4" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="pl-9" />
              </div>
              <ul className="divide-y rounded-xl border">
                {filtered.map((e) => (
                  <li key={e.id} className="flex items-start gap-3 px-4 py-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                      <span className="font-medium">{e.term}</span>
                      {e.meaning && <span>{e.meaning}</span>}
                      {e.example && <span className="text-muted-foreground italic">{e.example}</span>}
                      <span className="text-muted-foreground mt-1 text-xs">
                        Added {formatDay(e.date, { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <Button variant="ghost" size="icon-sm" title="Edit" onClick={() => setEditing(e)}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon-sm" title="Delete" onClick={() => deleteVocab(e.id)}>
                      <Trash2 />
                    </Button>
                  </li>
                ))}
                {filtered.length === 0 && <li className="text-muted-foreground px-4 py-3 text-sm">Nothing matches.</li>}
              </ul>
            </>
          )}
        </section>
      )}

      {entries && entries.length === 0 && (
        <p className="text-muted-foreground text-sm">
          Nothing saved yet. Add a word above, or save one from &ldquo;Useful words for this topic&rdquo; on the Today
          page.
        </p>
      )}
    </>
  );
}

function EntryForm({ editing, onDone }: { editing: VocabEntry | null; onDone: () => void }) {
  const [term, setTerm] = useState(editing?.term ?? "");
  const [meaning, setMeaning] = useState(editing?.meaning ?? "");
  const [example, setExample] = useState(editing?.example ?? "");

  return (
    <form
      className="flex flex-col gap-2 rounded-xl border p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!term.trim()) return;
        await putVocab({
          id: editing?.id ?? newId(),
          term: term.trim(),
          meaning: meaning.trim(),
          example: example.trim(),
          createdAt: editing?.createdAt ?? Date.now(),
          date: editing?.date ?? dateKey(),
        });
        setTerm("");
        setMeaning("");
        setExample("");
        onDone();
      }}
    >
      <span className="text-sm font-medium">{editing ? "Edit entry" : "Add a word or expression"}</span>
      <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Word or expression" aria-label="Word or expression" required />
      <Input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Meaning" aria-label="Meaning" />
      <Textarea
        value={example}
        onChange={(e) => setExample(e.target.value)}
        placeholder="An example sentence, ideally your own"
        aria-label="Example sentence"
        className="min-h-12"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!term.trim()}>
          <Plus /> {editing ? "Save changes" : "Add to notebook"}
        </Button>
        {editing && (
          <Button variant="ghost" size="sm" onClick={onDone}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

/** Flashcards: see the word, say a sentence with it out loud, then check the meaning. */
function Review({ entries }: { entries: VocabEntry[] }) {
  const [order, setOrder] = useState(() => shuffle(entries.map((e) => e.id)));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const entry = entries.find((e) => e.id === order[i % order.length]);
  if (!entry) return null;

  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border p-6">
      <span className="text-muted-foreground font-mono text-xs">
        {(i % order.length) + 1} / {order.length}
      </span>
      <span className="text-2xl font-semibold">{entry.term}</span>
      <p className="text-muted-foreground text-sm">Say a sentence with it out loud before you look.</p>
      {shown ? (
        <div className="flex flex-col gap-1 text-sm">
          {entry.meaning && <span>{entry.meaning}</span>}
          {entry.example && <span className="text-muted-foreground italic">{entry.example}</span>}
        </div>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setShown(true)}>
          Show meaning
        </Button>
      )}
      <Button
        size="sm"
        onClick={() => {
          setShown(false);
          if ((i + 1) % order.length === 0) setOrder(shuffle(order));
          setI(i + 1);
        }}
      >
        Next
      </Button>
    </div>
  );
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
