"use client";

import { BookmarkPlus, Check } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { dateKey } from "@/lib/dates";
import { newId, putVocab } from "@/lib/db";
import { CATEGORY_VOCAB, PHRASE_GROUPS, type VocabItem } from "@/lib/phrases";
import type { Category } from "@/lib/topics";

/** Collapsed helpers under the topic: words for this category and phrases for arguing. */
export function TopicHelp({ category }: { category: Category }) {
  return (
    <div className="flex flex-col gap-2">
      <details className="group rounded-xl border">
        <summary className="hover:bg-muted/50 cursor-pointer list-none rounded-xl px-4 py-3 text-sm font-medium">
          Useful words for this topic
        </summary>
        <ul className="divide-y border-t">
          {CATEGORY_VOCAB[category].map((v) => (
            <VocabRow key={v.term} item={v} />
          ))}
        </ul>
      </details>
      <details className="group rounded-xl border">
        <summary className="hover:bg-muted/50 cursor-pointer list-none rounded-xl px-4 py-3 text-sm font-medium">
          Phrases for building an argument
        </summary>
        <div className="grid gap-4 border-t px-4 py-4 sm:grid-cols-2">
          {PHRASE_GROUPS.map((g) => (
            <div key={g.title} className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">{g.title}</span>
              <span className="text-sm leading-relaxed">{g.phrases.join(" · ")}</span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

export function VocabRow({ item }: { item: VocabItem }) {
  const [saved, setSaved] = useState(false);
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
        <span>
          <span className="font-medium">{item.term}</span>
          <span className="text-muted-foreground"> — {item.meaning}</span>
        </span>
        <span className="text-muted-foreground italic">{item.example}</span>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={saved}
        title="Save to vocabulary notebook"
        onClick={async () => {
          await putVocab({ id: newId(), ...item, createdAt: Date.now(), date: dateKey() });
          setSaved(true);
        }}
      >
        {saved ? <Check className="text-streak" /> : <BookmarkPlus />}
        <span className="sr-only">Save to notebook</span>
      </Button>
    </li>
  );
}
