# Speak Daily

A small personal workspace for speaking English every day.

Open the site → get today's topic → think → record yourself → watch it back → fix your mistakes → keep your streak.

No accounts, no backend, no AI. Everything (recordings included) stays in your browser, unless you choose to connect your YouTube channel.

## What's in it

| Page | What it does |
| --- | --- |
| **Today** | One debate topic a day from 3,000 topics in 12 categories. Every browser gets the same topic on the same date, and no topic repeats until all 3,000 have come up (about eight years). It shows a short thinking prompt, ways in if you get stuck (80 topics have two hand-written opposing views), useful words for the category, and phrases for building an argument. Record yourself with the camera or microphone, with pause, resume, a timer and an optional time target. |
| **Check-in** | Three friendly questions a day, the kind a friend would ask: how was your day, something you love or hate, something you believe, introduce your friends, your work, your plans for next year, tell me a story. Answer them in one recording and press *Next question* as you go. A check-in counts toward your streak too. |
| **Progress** | Current streak, longest streak, number of sessions, minutes spoken, a GitHub-style activity graph for the last year, and your full history. |
| **Session** | Replay, download or delete a recording. Type what you said (or turn on captions) and press *Check my English* to get rule-based grammar fixes, stronger word choices, filler and repetition counts, and words per minute. You can keep your own corrections and notes too. |
| **Library** | Pronunciation drills (th, ship/sheep, v/w, r/l, -ed endings, word and sentence stress, linking, intonation), 20 tongue twisters, lip-sync clips with a camera mirror, and curated YouTube videos. Each drill can be read aloud by the browser and recorded. |
| **Vocabulary** | A notebook of words and expressions (meaning, example, date added), with search and flashcard review. |
| **Settings** | Camera or audio-only recording, daily target, opt-in captions, optional YouTube API key, storage usage, zip backup and restore, data-only and CSV exports, and delete-all. |

A day counts toward the streak when you save at least one daily-topic session or check-in. Practice drills are saved separately and don't count.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm start        # serves out/
```

`npm run build` produces plain static files, so any static host works (Vercel, Netlify, GitHub Pages, or a USB stick). Camera and microphone access needs HTTPS or `localhost`.

## How data is stored

- **IndexedDB** (`speak-daily`) holds sessions, recordings (as Blobs), vocabulary and saved videos. A recording in progress is written to IndexedDB one second at a time, so a crash or reload doesn't lose it; the next visit offers to save it.
- **localStorage** holds small preferences: theme, settings, and which topic you skipped to today.
- Browsers give a site a share of free disk space, usually several GB on desktop. Video is recorded at about 1 Mbps, which is roughly 7–8 MB per minute. Audio-only is about 0.5 MB per minute. Settings shows how much space you're using and can ask the browser to keep your data permanently (`navigator.storage.persist()`).
- A **backup** is one `.zip` file: `data.json` plus the recordings, stored unchanged. Restoring merges by id, so restoring the same backup twice doesn't create duplicates. The YouTube key is never included in a backup.

## What talks to the internet

- **YouTube**: thumbnails and the embedded player (from `youtube-nocookie.com`) load only when you press play. Adding a video link checks it through YouTube's public oEmbed endpoint. Search only works if you add your own YouTube Data API v3 key, and only your search text and key are sent.
- **Live captions** (off by default) use the browser's speech recognition. In Chrome and Edge this sends your voice to the browser maker's speech service, and Settings says so. The recording itself is never uploaded.
- **Read aloud** uses the browser's built-in voices.
- **YouTube upload** (optional) sends a video recording to *your own* channel with the official YouTube Data API. It's set up in Settings → YouTube upload, and the only permission it asks for is `youtube.upload`. Videos are public by default, and you can choose unlisted or private, either per video or for all of them. If you turn on *Upload automatically*, every video topic session and check-in is uploaded as soon as you save it. Audio-only recordings are never uploaded.

Nothing else leaves the device.

## About the feedback

The grammar check (`src/lib/feedback.ts`) is a list of about 30 patterns for common learner mistakes ("I am agree", "more better", "since three years", "didn't went", "discuss about"…), each with a fix and a one-line explanation. A second list suggests stronger alternatives for overused words ("very good", "I think", "a lot of", "thing"…). It can't understand meaning, so it misses a lot, and that's on purpose: it's a checklist, not a tutor. To add a rule, add an entry to `RULES` or `UPGRADES`.

## Setting up YouTube upload

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project and enable the **YouTube Data API v3**.
2. Configure the OAuth consent screen (External). Add your Google account as a test user.
3. Create an **OAuth client ID** of type *Web application*. Under *Authorized JavaScript origins*, add every address the site runs on, for example `http://localhost:3000` and `https://speak-daily-three.vercel.app`.
4. Either paste the client ID into Settings, or build it in for everyone by setting `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (on Vercel: Project → Settings → Environment Variables, then redeploy).

There are two limits on YouTube's side. Until a Google Cloud project passes YouTube's API compliance audit, videos it uploads are locked to private, whatever visibility you choose (you can make them public in YouTube Studio). And the free API quota allows about six uploads a day per project.

## Credits

- The layout, neutral palette and activity graph are modelled on [ml-road-map](https://github.com/Kidyoh/ml-road-map).
- The recorder (chunked crash recovery), the camera mirror and the tongue-twister list come from the language-journal project.
- Videos belong to their creators (BBC Learning English, Rachel's English, TED, and others) and are only embedded. Each video id was checked against YouTube when it was added.

## Project layout

```
src/app/            pages: / progress session library vocabulary settings
src/components/     recorder, media player, activity graph, review panel, video library…
src/lib/topics.ts   80 detailed topics + merges the bank
src/lib/topic-bank/ 2,920 more questions, one file per category
src/lib/daily.ts    which topic belongs to which date
src/lib/db.ts       IndexedDB storage
src/lib/streak.ts   streaks and activity graph data
src/lib/feedback.ts grammar and vocabulary checks
src/lib/library.ts  pronunciation drills and tongue twisters
src/lib/videos.ts   curated YouTube videos and the API helpers
src/lib/backup.ts   zip backup and restore
```
