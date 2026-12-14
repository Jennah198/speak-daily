<div align="center">

# Speak Daily

**Practise speaking English for a few minutes every day.**
Get a topic, think about it, record yourself, watch it back and fix your mistakes. Then come back tomorrow.

[**Open the app →**](https://speak-daily-three.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![No backend](https://img.shields.io/badge/backend-none-2ea043)
![No account](https://img.shields.io/badge/account-not%20needed-2ea043)

<img src="docs/today.png" alt="Today's topic page" width="820" />

</div>

---

## Why

Most speaking apps want an account, a subscription or an AI tutor. This one wants five minutes of your day. It's a quiet place to talk, listen back to yourself and get a little better each time.

- **No sign-up.** Open the page and start talking.
- **Private by default.** Recordings stay in your browser. Nothing is sent anywhere unless you connect your own YouTube channel.
- **No AI.** The grammar check is a transparent list of rules you can read and extend.
- **Host it anywhere.** It's a fully static site, with no server or database to run.

## Features

### 🗣️ A new debate topic every day
3,000 topics across 12 categories: politics, religion, ethics, philosophy, books, culture, education, business, technology, relationships, history and personal growth. Everyone gets the same topic on the same day, and none repeats until all 3,000 have come up (about eight years). If you get stuck, you can open opposing views, ways in, useful words and phrases for building an argument.

### 💬 Daily check-in
Three friendly questions, the kind a friend would ask: *How was your day? Tell me about something you love. Introduce me to a friend. What's your plan for next year? Tell me a story.* There are 113 questions in all. Answer them in one recording and press **Next question** as you go.

<img src="docs/check-in.png" alt="Daily check-in page" width="820" />

### 🎥 Record, pause, watch back
Record with the camera or audio only, with pause, resume, a timer and an optional daily target. The recording is saved every second while you talk, so a crash or a closed tab doesn't lose it.

### ✍️ Check your English
Type what you said, or turn on live captions, and press **Check my English**. You get fixes for about 30 common learner mistakes, stronger alternatives to overused words, a filler-word count and your speaking speed. You can save corrections and notes for next time.

<img src="docs/feedback.png" alt="Grammar feedback on a transcript" width="820" />

### 🔥 Streaks and progress
Current and longest streak, minutes spoken, a GitHub-style activity graph for the past year and your full history of topics, check-ins and drills.

<img src="docs/progress.png" alt="Progress page with streak and activity graph" width="820" />

### 👄 Practice library
- **Pronunciation drills:** th, ship/sheep, v/w, r/l, -ed endings, stress, linking and intonation. The browser can read each one aloud, and you can record yourself.
- **20 tongue twisters,** with video lessons that play right on the page.
- **Lip-sync and shadowing:** 8 clips with a camera mirror beside them, so you can copy the speaker's mouth.
- **Curated YouTube lessons,** plus your own saved videos and optional search.

<img src="docs/library-dark.png" alt="Tongue twister videos in dark mode" width="820" />

### 📒 Vocabulary notebook
Save words and expressions with a meaning and an example. Search them and review them with flashcards.

### 📺 Upload to your YouTube channel (optional)
Send your video recordings to **your own** channel, automatically after each save or one at a time. Each video can be public (the default), unlisted or private. [Setup takes about 10 minutes](#youtube-upload-setup).

### 💾 Your data, your files
Back up everything (recordings included) to a single `.zip` and restore it on any device. You can also export to CSV or delete everything in one click. Light and dark themes are included.

## Getting started

```bash
git clone https://github.com/Jennah198/speak-daily.git
cd speak-daily
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Builds a fully static site into `out/` |
| `npm start` | Serves `out/` locally |
| `npm run lint` · `npm run typecheck` | Checks the code |

The build is plain HTML, CSS and JS, so you can host it anywhere: Vercel, Netlify, GitHub Pages or any static file server. Browsers only allow camera and microphone access over **HTTPS** or on `localhost`.

## YouTube upload setup

Each person uses their own Google client ID, and it's saved only in their browser. Nothing is built into the site.

1. In the [Google Cloud console](https://console.cloud.google.com/projectcreate), create a project and enable the [**YouTube Data API v3**](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
2. Under **Google Auth Platform → Branding**, fill in an app name and your email. Choose **External** when asked.
3. Under **Audience → Test users**, add your own Google account. If you skip this, sign-in fails with *"Access blocked: has not completed the Google verification process"*.
4. Under **Clients → Create client**, choose **Web application**. Under *Authorized JavaScript origins*, add the site's address, for example `https://speak-daily-three.vercel.app` or `http://localhost:3000`.
5. Copy the client ID (it ends in `.apps.googleusercontent.com`), paste it into **Settings → YouTube upload**, and press **Connect YouTube**.

> **Good to know:** these limits come from YouTube, not from this app.
> - Until a Google Cloud project passes YouTube's API audit, the videos it uploads are set to **private**. You can make them public in YouTube Studio.
> - The free quota allows about **6 uploads a day** per project.
> - A browser-only sign-in lasts about an hour. After that, one click on **Reconnect** signs you in again.

If you host your own copy and want one client ID for all its visitors, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` when you build.

## Privacy

| What | Where it goes |
| --- | --- |
| Recordings, sessions, vocabulary, notes | **IndexedDB in your browser.** Nothing else. |
| Preferences (theme, settings) | localStorage |
| YouTube lessons | Embedded from `youtube-nocookie.com`, YouTube's privacy-enhanced player |
| Live captions *(off by default)* | Your browser's speech recognition. In Chrome and Edge this goes through the browser maker's speech service. |
| YouTube upload *(off until you connect)* | Straight from your browser to your own channel. The only permission requested is `youtube.upload`. |

There is no server, analytics or tracking. API keys and client IDs are never included in backups.

## How it works

- **Daily topic.** The 3,000 topics are put in a fixed shuffled order. Each date maps to one slot in that order, so everyone gets the same topic on the same day without a server.
- **Storage.** IndexedDB holds sessions, recordings (as Blobs), vocabulary and saved videos. Video is about 7–8 MB per minute, and audio about 0.5 MB per minute. Settings shows how much space you're using and can ask the browser to keep your data permanently.
- **Feedback.** `src/lib/feedback.ts` holds two lists: `RULES` (pattern, fix and a one-line reason) and `UPGRADES` (overused word and better options). It's a checklist rather than a tutor, so it misses things. To add a rule, add one entry.

<details>
<summary><b>Project structure</b></summary>

```
src/app/              pages: today, check-in, progress, session, library, vocabulary, settings
src/components/       recorder, media player, activity graph, review panel, video library, YouTube upload…
src/lib/topics.ts     80 detailed topics, merged with the topic bank
src/lib/topic-bank/   2,920 more questions, one file per category
src/lib/checkin.ts    daily check-in questions
src/lib/daily.ts      which topic belongs to which date
src/lib/db.ts         IndexedDB storage
src/lib/streak.ts     streaks and activity graph data
src/lib/feedback.ts   grammar and vocabulary rules
src/lib/library.ts    pronunciation drills, tongue twisters and their videos
src/lib/videos.ts     curated YouTube lessons and shadowing clips
src/lib/google-auth.ts / youtube-upload.ts   optional YouTube upload
src/lib/backup.ts     zip backup and restore
```

</details>

## Credits

- The layout, neutral palette and activity graph are inspired by [ml-road-map](https://github.com/Kidyoh/ml-road-map).
- Videos belong to their creators (BBC Learning English, Oxford Online English, Pronunciation with Emma, Rachel's English, TED and others) and are embedded only, never copied. Every video ID was checked against YouTube when it was added.
