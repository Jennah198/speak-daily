/**
 * YouTube's own embedded player, shown directly on the page so you can watch
 * and practise without leaving the site. Players further down the page load
 * only when you scroll to them (loading="lazy"). Uses the privacy-enhanced
 * youtube-nocookie.com domain. Videos are streamed by YouTube, never copied.
 */
export function YouTubeEmbed({ id, title, start }: { id: string; title: string; start?: number }) {
  const params = new URLSearchParams({ rel: "0", playsinline: "1", modestbranding: "1" });
  if (start) params.set("start", String(start));
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
      title={title}
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="bg-muted aspect-video w-full rounded-xl"
    />
  );
}
