/** Practice content. Everything here is static and ships with the site. */

export type Level = 1 | 2 | 3;
export const LEVEL_NAME: Record<Level, string> = { 1: "Easier", 2: "Middle", 3: "Harder" };

export type TwisterVideo = { id: string; title: string; channel: string };
export type Twister = {
  id: string;
  title: string;
  text: string;
  focus: string;
  level: Level;
  /** A YouTube video teaching this twister, or one that drills the same sounds. */
  video?: TwisterVideo;
};

// Shared with the language-journal practice list, plus a few more.
export const TWISTERS: Twister[] = [
  { id: "tw-seashells", title: "Seashells", text: "She sells seashells by the seashore.", focus: "s and sh", level: 1, video: { id: "0eY0KLWsOV8", title: "She sells seashells: can you say it as quickly as I can?", channel: "Woodward English" } },
  { id: "tw-peter-piper", title: "Peter Piper", text: "Peter Piper picked a peck of pickled peppers.", focus: "p", level: 1, video: { id: "-SNbS8cc-oE", title: "Tongue twister: Peter Piper picked a peck of pickled peppers", channel: "English Zero" } },
  { id: "tw-red-lorry", title: "Red lorry", text: "Red lorry, yellow lorry, red lorry, yellow lorry.", focus: "r and l", level: 2, video: { id: "7hXIepNcy5k", title: "Tongue twister: Red lorry, yellow lorry", channel: "English Zero" } },
  { id: "tw-big-black-bug", title: "Big black bug", text: "A big black bug bit a big black bear.", focus: "b and short vowels", level: 1 },
  { id: "tw-ice-cream", title: "Ice cream", text: "I scream, you scream, we all scream for ice cream.", focus: "linking words", level: 1 },
  { id: "tw-fred-ted", title: "Fred and Ted", text: "Fred fed Ted bread, and Ted fed Fred bread.", focus: "f, d and short e", level: 2 },
  { id: "tw-thinkers", title: "Thinkers", text: "Three thin thinkers were thinking thick, thoughtful thoughts.", focus: "th /θ/", level: 2, video: { id: "QXmqpeqoL50", title: "Tongue twisters for the th sound", channel: "Easy English" } },
  { id: "tw-weather", title: "Weather", text: "Whether the weather is warm, whether the weather is hot, we have to put up with the weather, whether we like it or not.", focus: "w and th /ð/", level: 2, video: { id: "HTIiG1Fix9s", title: "Tongue twister for the w and th sounds", channel: "Easy English" } },
  { id: "tw-victor", title: "Victor", text: "Very well, Victor, we will wait while Vivian weaves.", focus: "v and w", level: 2 },
  { id: "tw-unique-ny", title: "Unique New York", text: "Unique New York, you know you need unique New York.", focus: "y and n linking", level: 2 },
  { id: "tw-six-snails", title: "Six snails", text: "Six slippery snails slid slowly seaward.", focus: "s clusters", level: 2 },
  { id: "tw-sheep-ship", title: "Sheep and ship", text: "The sheep on the ship slept in a cheap sheet.", focus: "long ee vs short i", level: 2 },
  { id: "tw-woodchuck", title: "Woodchuck", text: "How much wood would a woodchuck chuck if a woodchuck could chuck wood?", focus: "w and short oo", level: 2, video: { id: "o1Z7ghMn3GU", title: "Can you say these 9 English tongue twisters? (woodchuck, Peter Piper and more)", channel: "Speak English with J & May" } },
  { id: "tw-cream-can", title: "Cream can", text: "How can a clam cram in a clean cream can?", focus: "k and cl / cr", level: 2 },
  { id: "tw-betty-botter", title: "Betty Botter", text: "Betty Botter bought some butter, but she said the butter's bitter.", focus: "b and t", level: 2, video: { id: "xa8nkPkWoWA", title: "Improve your accent: tongue twisters (Betty Botter and more)", channel: "English with Alex · engVid" } },
  { id: "tw-thursday", title: "Thursday thieves", text: "The thirty-three thieves thought that they thrilled the throne throughout Thursday.", focus: "th /θ/ and /ð/", level: 3, video: { id: "NAiuwpLzl-s", title: "Practise th and s with tongue twisters", channel: "Rachel Homm" } },
  { id: "tw-which-witch", title: "Which witch", text: "Which witch is which? Which wristwatch is a Swiss wristwatch?", focus: "w, ch and clusters", level: 3 },
  { id: "tw-strong-students", title: "Strong students", text: "Stressed students struggled to spread strong strategies across the street.", focus: "consonant clusters (str, spr)", level: 3 },
  { id: "tw-sixth-sheikh", title: "Sixth sheikh", text: "The sixth sick sheikh's sixth sheep's sick.", focus: "th + s clusters", level: 3, video: { id: "tNXlBt8GKHQ", title: "TH sound tongue twister, slow to fast", channel: "Easy English Boana" } },
  { id: "tw-irish-wristwatch", title: "Irish wristwatch", text: "I wish to wash my Irish wristwatch.", focus: "sh and r", level: 3 },
];

/** Longer videos with many tongue twisters, to watch and repeat. All ids checked on YouTube. */
export const TWISTER_LESSONS: TwisterVideo[] = [
  { id: "HWZ4s3Xooro", title: "30 English tongue twisters, easy to hard", channel: "English with Max & Sara" },
  { id: "yHf1PGuTs1M", title: "20 English tongue twisters: practise and improve your pronunciation", channel: "Pronunciation with Emma" },
  { id: "I4C2LeIx0OM", title: "Tongue twisters to improve your English pronunciation", channel: "Oxford Online English" },
  { id: "8bQCuqwV-SQ", title: "She sells seashells by the seashore: tongue twister challenge", channel: "BBC Learning English" },
];

export type Drill = {
  id: string;
  title: string;
  focus: string;
  /** How to make the sound or pattern. */
  how: string;
  /** Lines to read aloud. Minimal pairs are written "ship / sheep". */
  lines: string[];
};

export const DRILLS: Drill[] = [
  {
    id: "pr-th",
    title: "The two \"th\" sounds",
    focus: "/θ/ think · /ð/ this",
    how: "Put the tip of your tongue lightly between your teeth and blow air out. For /θ/ (think) there is no voice; for /ð/ (this) your throat vibrates. Do not replace it with t, d, s or z.",
    lines: ["think / sink", "three / tree", "thank / tank", "they / day", "those / doze", "I think this is the third thing they thought about.", "My brother and father thought the weather was thrilling."],
  },
  {
    id: "pr-ship-sheep",
    title: "Short i and long ee",
    focus: "/ɪ/ ship · /iː/ sheep",
    how: "For the long sound (sheep) spread your lips like a smile and hold it longer. For the short sound (ship) relax your mouth and make it quick.",
    lines: ["ship / sheep", "live / leave", "fill / feel", "sit / seat", "bit / beat", "Please sit in this seat.", "Will you leave or live here?"],
  },
  {
    id: "pr-v-w",
    title: "V and W",
    focus: "/v/ very · /w/ wet",
    how: "For v, touch your top teeth to your bottom lip and let the voice buzz. For w, round your lips like a small circle and do not touch your teeth.",
    lines: ["vest / west", "vine / wine", "very / wary", "veil / whale", "We visited a very wet village.", "Vivian wants to vote on Wednesday."],
  },
  {
    id: "pr-r-l",
    title: "R and L",
    focus: "/r/ right · /l/ light",
    how: "For l, the tip of your tongue touches the ridge behind your top teeth. For r, pull your tongue back so it touches nothing, and round your lips slightly.",
    lines: ["right / light", "rock / lock", "read / lead", "pray / play", "fry / fly", "The red lorry rolled along the long road.", "Laura really likes rice and lemons."],
  },
  {
    id: "pr-ed",
    title: "Past tense -ed endings",
    focus: "/t/ · /d/ · /ɪd/",
    how: "After voiceless sounds (p, k, s, sh, ch, f) -ed sounds like t: walked, stopped. After t or d it is a new syllable, id: wanted, needed. Everything else is d: played, called.",
    lines: ["walked · stopped · laughed · watched", "played · called · cleaned · lived", "wanted · needed · decided · started", "I wanted to call you, but I walked home and needed to sleep.", "She decided, then started, then stopped."],
  },
  {
    id: "pr-word-stress",
    title: "Word stress",
    focus: "PHO-to-graph · pho-TO-gra-pher · pho-to-GRA-phic",
    how: "In English one syllable of a word is louder, longer and higher. Getting it wrong can make a correct word hard to understand. Say the CAPITAL syllable more strongly.",
    lines: ["PHO-to-graph · pho-TO-gra-pher · pho-to-GRA-phic", "E-co-no-my · e-co-NO-mic · e-CO-no-mist", "PO-li-tics · po-LI-ti-cal · po-li-TI-cian", "a PRE-sent (noun) · to pre-SENT (verb)", "a RE-cord (noun) · to re-CORD (verb)", "de-VE-lop · de-VE-lop-ment · tech-NO-lo-gy"],
  },
  {
    id: "pr-sentence-stress",
    title: "Sentence stress and rhythm",
    focus: "stress the words that carry meaning",
    how: "Stress nouns, main verbs, adjectives and negatives. Say little words (a, the, to, of, and) quickly and softly. The meaning changes with the stressed word.",
    lines: ["I didn't SAY she stole the money.", "I didn't say SHE stole the money.", "I didn't say she stole the MONEY.", "I WANT to GO to the PARK with my FRIENDS.", "It's NOT about the MONEY, it's about the PRINCIPLE."],
  },
  {
    id: "pr-linking",
    title: "Linking words together",
    focus: "an_apple · turn_it_off",
    how: "When a word ends in a consonant and the next starts with a vowel, join them as if they were one word. Native speakers rarely stop between words.",
    lines: ["an_apple · an_hour · not_at_all", "Turn_it_off.", "Pick_it_up.", "What_are you doing_about_it?", "I'll think_about_it_and get back to you."],
  },
  {
    id: "pr-intonation",
    title: "Questions and intonation",
    focus: "rising ↗ · falling ↘",
    how: "Yes/no questions usually rise at the end. Wh- questions (what, where, why) usually fall. Statements fall. A rise on a statement can sound unsure.",
    lines: ["Are you coming? ↗", "Where are you going? ↘", "You're coming. ↘", "You're coming? ↗", "Do you want tea or coffee? ↗ ↘"],
  },
];
