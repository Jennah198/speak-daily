"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/**
 * YouTube's own embedded player, loaded only when you press play, so a page
 * of videos stays light and YouTube is not contacted until you choose a video.
 * Uses the privacy-enhanced youtube-nocookie.com domain.
 */
export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  const [on, setOn] = useState(false);

  if (on)
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded-xl"
      />
    );

  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      className="group bg-muted relative aspect-video w-full overflow-hidden rounded-xl"
      aria-label={`Play ${title}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-black/70 text-white">
          <Play className="size-5 fill-white" />
        </span>
      </span>
    </button>
  );
}
