"use client";

import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { newId, updateSession, type Correction, type Session } from "@/lib/db";
import { checkGrammar, suggestUpgrades, textStats } from "@/lib/feedback";

/**
 * After a session: write down what you said (or the sentences you are unsure
 * of), get simple rule-based feedback, and keep your own corrections.
 */
export function ReviewPanel({ session }: { session: Session }) {
  const [transcript, setTranscript] = useState(session.transcript);
  const [checked, setChecked] = useState(session.transcript);
  const [notes, setNotes] = useState(session.notes);

  const grammar = useMemo(() => checkGrammar(checked), [checked]);
  const upgrades = useMemo(() => suggestUpgrades(checked), [checked]);
  const stats = useMemo(() => textStats(checked), [checked]);

  async function check() {
    setChecked(transcript);
    await updateSession(session.id, { transcript });
  }

  async function addCorrection(c: Omit<Correction, "id">) {
    await updateSession(session.id, { corrections: [...session.corrections, { id: newId(), ...c }] });
  }

  const wpm = stats.words > 0 && session.durationSec > 20 ? Math.round(stats.words / (session.durationSec / 60)) : null;

  return (
    <>
      <section className="flex flex-col gap-3 border-t pt-6">
        <SectionLabel>Review what you said</SectionLabel>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Watch your recording and write down what you said, or just the sentences you are unsure about. The check
          looks for common mistakes and overused words. It runs on this device and can miss things.
        </p>
        <Textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="I think social media is more worse for teenagers because…"
          className="min-h-32"
        />
        <div>
          <Button onClick={check} disabled={!transcript.trim()}>
            Check my English
          </Button>
        </div>
      </section>

      {checked.trim() && (
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {[
              ["Words", stats.words],
              ["Avg. sentence", `${stats.avgSentence} words`],
              ["Fillers", stats.fillers.reduce((n, f) => n + f.count, 0)],
              ["Words per minute", wpm ?? "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1 border-t pt-3">
                <span className="text-muted-foreground text-xs">{label}</span>
                <span className="text-lg font-semibold tabular-nums">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Grammar</h3>
            {grammar.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No common mistakes found. That does not mean there are none: read it aloud once more and listen.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {grammar.map((g, i) => (
                  <li key={i} className="flex flex-col gap-1.5 rounded-xl border p-3 text-sm">
                    <span>
                      <span className="text-destructive line-through">{g.found}</span>
                      <ArrowRight className="text-muted-foreground mx-1.5 inline size-3.5" />
                      <span className="text-streak font-medium">{g.fix}</span>
                    </span>
                    <span className="text-muted-foreground">{g.why}</span>
                    <span className="italic">{g.corrected}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="self-start"
                      onClick={() => addCorrection({ original: g.sentence, better: g.corrected, note: g.why })}
                    >
                      <Plus /> Keep in my corrections
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {upgrades.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-medium">Try a stronger word</h3>
              <ul className="divide-y rounded-xl border">
                {upgrades.map((u) => (
                  <li key={u.word} className="flex flex-col gap-1 px-3 py-2.5 text-sm">
                    <span>
                      <span className="font-medium">&ldquo;{u.word}&rdquo;</span>
                      <span className="text-muted-foreground"> used {u.count}×</span>
                      <span className="text-muted-foreground"> → </span>
                      {u.alternatives.join(", ")}
                    </span>
                    <span className="text-muted-foreground">{u.tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(stats.fillers.length > 0 || stats.repeated.length > 0) && (
            <div className="flex flex-col gap-2 text-sm">
              {stats.fillers.length > 0 && (
                <p>
                  <span className="font-medium">Fillers: </span>
                  {stats.fillers.map((f) => `${f.word} (${f.count})`).join(", ")}.{" "}
                  <span className="text-muted-foreground">A short pause sounds more confident than a filler.</span>
                </p>
              )}
              {stats.repeated.length > 0 && (
                <p>
                  <span className="font-medium">Repeated a lot: </span>
                  {stats.repeated.map((f) => `${f.word} (${f.count})`).join(", ")}.{" "}
                  <span className="text-muted-foreground">Look for a synonym or a pronoun.</span>
                </p>
              )}
            </div>
          )}
        </section>
      )}

      <Corrections session={session} onAdd={addCorrection} />

      <section className="flex flex-col gap-3 border-t pt-6">
        <SectionLabel>Notes for next time</SectionLabel>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== session.notes && updateSession(session.id, { notes })}
          placeholder="Slow down at the start. Give one concrete example. Stop saying 'basically'."
        />
      </section>
    </>
  );
}

function Corrections({ session, onAdd }: { session: Session; onAdd: (c: Omit<Correction, "id">) => Promise<void> }) {
  const [original, setOriginal] = useState("");
  const [better, setBetter] = useState("");
  const [note, setNote] = useState("");

  return (
    <section className="flex flex-col gap-3 border-t pt-6">
      <SectionLabel>My corrections</SectionLabel>
      <p className="text-muted-foreground text-sm">
        Write a sentence you said, then a better way to say it. Look things up, ask a friend, or trust your ear.
      </p>
      {session.corrections.length > 0 && (
        <ul className="flex flex-col gap-2">
          {session.corrections.map((c) => (
            <li key={c.id} className="flex items-start gap-3 rounded-xl border p-3 text-sm">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-muted-foreground line-through">{c.original}</span>
                <span className="font-medium">{c.better}</span>
                {c.note && <span className="text-muted-foreground">{c.note}</span>}
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                title="Remove"
                onClick={() =>
                  updateSession(session.id, { corrections: session.corrections.filter((x) => x.id !== c.id) })
                }
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-col gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!original.trim() || !better.trim()) return;
          await onAdd({ original: original.trim(), better: better.trim(), note: note.trim() });
          setOriginal("");
          setBetter("");
          setNote("");
        }}
      >
        <Input value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="What I said" aria-label="What I said" />
        <Input value={better} onChange={(e) => setBetter(e.target.value)} placeholder="A better way to say it" aria-label="Better version" />
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why (optional)" aria-label="Why" />
        <Button type="submit" variant="outline" size="sm" className="self-start" disabled={!original.trim() || !better.trim()}>
          <Plus /> Add correction
        </Button>
      </form>
    </section>
  );
}
