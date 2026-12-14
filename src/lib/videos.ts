/**
 * Hand-picked YouTube videos, embedded with YouTube's own player and never
 * downloaded. Every id was checked against YouTube's oEmbed endpoint
 * (title and channel below are what it returned) on 2026-12-13 and 2026-12-14.
 */

export type Video = { id: string; title: string; channel: string; note?: string };

export const VIDEO_SECTIONS = ["Pronunciation", "Everyday conversations", "English expressions", "Speaking with confidence"] as const;
export type VideoSection = (typeof VIDEO_SECTIONS)[number];

export const VIDEOS: Record<VideoSection, Video[]> = {
  Pronunciation: [
    { id: "fdRmGvmeY1U", title: "Improve your pronunciation: the 44 sounds of English (introduction)", channel: "BBC Learning English" },
    { id: "j35WqKeQk2c", title: "How to pronounce 'th' words, 'ough' words and more", channel: "BBC Learning English" },
    { id: "I-nMqycHubU", title: "Pronouncing '-ed' endings", channel: "BBC Learning English" },
    { id: "zash7H0eMQ4", title: "Welcome to Rachel's English: American pronunciation", channel: "Rachel's English" },
    { id: "G_OQjKLvt0E", title: "How to make the R consonant", channel: "Rachel's English" },
    { id: "cvd9pUEqg3A", title: "Heteronyms and homophones", channel: "Rachel's English" },
  ],
  "Everyday conversations": [
    { id: "sN7XGlqwi_Y", title: "Speaking practice by shadowing: daily conversations", channel: "English Easy Practice" },
    { id: "iSCGH19zGIo", title: "105 daily life conversations, shadowing (A2–B1)", channel: "English Podcast: Easy English Talks" },
    { id: "IwD_kIyg3DU", title: "99 must-know phrases for daily conversation (A2–B1)", channel: "English Podcast: Easy English Talks" },
    { id: "baiacRy-4L8", title: "99 small talk phrases for daily conversation (A2–B1)", channel: "English Podcast: Easy English Talks" },
  ],
  "English expressions": [
    { id: "OCWl5vcEiJY", title: "50 phrases to share your opinions confidently", channel: "JForrest English" },
    { id: "4Vb_dIl-fRA", title: "7 expressions to give your opinion (intermediate)", channel: "Teacher Prix" },
    { id: "ms4BENrmvTY", title: "How to give and ask for opinions", channel: "English with Jennifer" },
  ],
  "Speaking with confidence": [
    { id: "Ge7c7otG2mk", title: "Learning a language? Speak it like you're playing a video game", channel: "TEDx Talks", note: "Marianna Pascal" },
    { id: "NcX2AwH3cG8", title: "Three secrets you need to know about spoken English", channel: "TEDx Talks", note: "Judy Thompson" },
    { id: "bsxJVgb6Kls", title: "The trick to powerful public speaking", channel: "TED", note: "Lawrence Bernstein" },
    { id: "k9fmJ5xQ_mc", title: "3 ways to speak English", channel: "TED", note: "Jamila Lyiscott" },
  ],
};

export type ShadowClip = { id: string; title: string; channel: string; line?: string; how: string };

/** Videos to lip-sync and shadow: copy the speaker's sounds, rhythm and mouth. */
export const SHADOW_CLIPS: ShadowClip[] = [
  {
    id: "tsP_0F-09AQ",
    title: "\"Ask not…\" — John F. Kennedy (1961)",
    channel: "The History Place",
    line: "And so, my fellow Americans: ask not what your country can do for you, ask what you can do for your country.",
    how: "Find the famous line. Notice the pauses and how \"ask not\" is stressed. Say it with him, then without him.",
  },
  {
    id: "1MbsafElUL4",
    title: "Shadowing English with a TED talk",
    channel: "Mocha & Learn",
    how: "Play a sentence, pause, repeat it exactly: the same speed, the same stress, the same melody.",
  },
  {
    id: "M3droovmtXg",
    title: "Tongue twisters for clear speech, part 2 (B1–B2 shadowing)",
    channel: "Coffee English",
    how: "Speak along with the host. Watch the lips on p, b and f.",
  },
  {
    id: "-Lf2E_tsuCM",
    title: "British English pronunciation: shadowing exercises (listen and repeat)",
    channel: "Pronunciation with Emma",
    how: "Repeat each sentence straight after Emma. Copy her mouth shape and the way her voice rises and falls.",
  },
  {
    id: "mw0SaUMZsaM",
    title: "British accent shadowing: To the Lighthouse by Virginia Woolf",
    channel: "Ashley Howard",
    how: "A slow literary passage. Read along, then speak with her, matching every pause.",
  },
  {
    id: "NrC-78d4SaU",
    title: "Shadowing English for pronunciation practice",
    channel: "Confident English with Kirsty",
    how: "Follow the step-by-step method in the video: listen, mouth the words, then speak with her.",
  },
  {
    id: "xzfd55HiyWE",
    title: "300 English shadowing sentences (A1–C2)",
    channel: "JForrest English",
    how: "Pick a level that feels a little hard. Pause after each sentence and say it back at the same speed.",
  },
  {
    id: "sN7XGlqwi_Y",
    title: "Speaking practice by shadowing: daily conversations",
    channel: "English Easy Practice",
    how: "Take one speaker's part. Pause before their line and say it first, then check.",
  },
];

/** Pulls the 11-character id out of any normal YouTube link, or a bare id. */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const url = new URL(s);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?]+)/)?.[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Title from YouTube's public oEmbed endpoint. No key needed; also proves the video exists. */
export async function fetchVideoTitle(id: string): Promise<string | null> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string };
    return data.title ?? null;
  } catch {
    return null;
  }
}

export type SearchResult = { id: string; title: string; channel: string };

/** Optional search through the official YouTube Data API v3, with the user's own key. */
export async function searchYouTube(query: string, key: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoEmbeddable: "true",
    safeSearch: "strict",
    relevanceLanguage: "en",
    maxResults: "12",
    q: query,
    key,
  });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? `YouTube returned ${res.status}`);
  }
  const data = (await res.json()) as {
    items: { id: { videoId: string }; snippet: { title: string; channelTitle: string } }[];
  };
  const decode = (s: string) => new DOMParser().parseFromString(s, "text/html").documentElement.textContent ?? s;
  return data.items.map((i) => ({ id: i.id.videoId, title: decode(i.snippet.title), channel: i.snippet.channelTitle }));
}
