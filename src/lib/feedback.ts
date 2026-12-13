/**
 * Simple, explainable feedback on what you said. No AI and no network:
 * a list of common learner mistakes as patterns, a list of overused words with
 * stronger alternatives, and a few counts. It will miss things, and it never
 * pretends to understand meaning. Treat it as a checklist, not a teacher.
 */

export type GrammarHit = {
  /** The text as written. */
  found: string;
  /** The corrected version of that text. */
  fix: string;
  why: string;
  /** The sentence it appeared in, with the fix applied. */
  sentence: string;
  corrected: string;
};

type Rule = { re: RegExp; fix: (m: RegExpExecArray) => string; why: string };

const PAST_TO_BASE: Record<string, string> = {
  went: "go", saw: "see", came: "come", did: "do", had: "have", made: "make", took: "take",
  said: "say", got: "get", knew: "know", thought: "think", told: "tell", wrote: "write",
  ate: "eat", gave: "give", bought: "buy", found: "find", felt: "feel", left: "leave",
  understood: "understand", spoke: "speak", met: "meet", brought: "bring", began: "begin",
};

const COMPARATIVES = "better|worse|easier|harder|bigger|smaller|faster|slower|cheaper|older|younger|happier|stronger|longer|shorter|higher|lower";
const NUMBERS = "\\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a few";
const DAYS = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday";

/** Keep the capital letter of the original when the fix starts the same word. */
function matchCase(original: string, fix: string) {
  return /^[A-Z]/.test(original) ? fix.charAt(0).toUpperCase() + fix.slice(1) : fix;
}

const RULES: Rule[] = [
  { re: /\b(I|we|they|you) (am|are) agree\b/gi, fix: (m) => `${m[1]} agree`, why: "\"Agree\" is already a verb, so it does not need \"am\" or \"are\"." },
  { re: /\b(he|she|it) is agree\b/gi, fix: (m) => `${m[1]} agrees`, why: "\"Agree\" is a verb: say \"she agrees\", not \"she is agree\"." },
  { re: new RegExp(`\\b(more|most) (${COMPARATIVES})\\b`, "gi"), fix: (m) => m[2], why: "These words are already comparative. Do not add \"more\"." },
  { re: /\bmore (good)\b/gi, fix: () => "better", why: "The comparative of \"good\" is \"better\"." },
  { re: /\bmore (bad)\b/gi, fix: () => "worse", why: "The comparative of \"bad\" is \"worse\"." },
  { re: /\bdiscuss(es|ed|ing)? about\b/gi, fix: (m) => `discuss${m[1] ?? ""}`, why: "\"Discuss\" takes a direct object: discuss a topic, not discuss about it." },
  { re: /\bexplain(s|ed)? (me|him|her|us|them)\b/gi, fix: (m) => `explain${m[1] ?? ""} to ${m[2]}`, why: "You explain something to someone." },
  { re: /\bdepend(s|ed|ing)? of\b/gi, fix: (m) => `depend${m[1] ?? ""} on`, why: "In English it is \"depend on\"." },
  { re: /\b(informations|advices|furnitures|equipments|homeworks|knowledges|evidences|luggages)\b/gi, fix: (m) => m[1].slice(0, -1), why: "This noun is uncountable in English. It has no plural form." },
  { re: new RegExp(`\\bsince (${NUMBERS}) (years?|months?|weeks?|days?|hours?)\\b`, "gi"), fix: (m) => `for ${m[1]} ${m[2]}`, why: "Use \"for\" with a length of time (for three years) and \"since\" with a starting point (since 2020)." },
  { re: /\bpeople (is|was|has)\b/gi, fix: (m) => `people ${({ is: "are", was: "were", has: "have" } as Record<string, string>)[m[1].toLowerCase()]}`, why: "\"People\" is plural." },
  { re: /\b(he|she|it) don't\b/gi, fix: (m) => `${m[1]} doesn't`, why: "With he, she and it, use \"doesn't\"." },
  { re: new RegExp(`\\b(didn't|did not|don't|doesn't) (${Object.keys(PAST_TO_BASE).join("|")})\\b`, "gi"), fix: (m) => `${m[1]} ${PAST_TO_BASE[m[2].toLowerCase()]}`, why: "After did/didn't/don't the verb goes back to its base form." },
  { re: /\b(could|should|would|must) of\b/gi, fix: (m) => `${m[1]} have`, why: "It sounds like \"of\" but it is \"have\": could have, should have." },
  { re: /\ban (university|european|one|useful|user|union|unique|uniform)\b/gi, fix: (m) => `a ${m[1]}`, why: "These words start with a \"y\" or \"w\" sound, so use \"a\"." },
  { re: /\ba (hour|honest|honour|honor|heir)\b/gi, fix: (m) => `an ${m[1]}`, why: "The \"h\" is silent here, so the word starts with a vowel sound: use \"an\"." },
  { re: /\ba (apple|idea|example|opinion|important|interesting|issue|answer|argument|area|event|experience|essay|office|old)\b/gi, fix: (m) => `an ${m[1]}`, why: "Use \"an\" before a vowel sound." },
  { re: /\bmake (a|the) (photo|picture)\b/gi, fix: (m) => `take ${m[1]} ${m[2]}`, why: "In English you \"take\" a photo." },
  { re: /\bdo (a|the|many|some) (mistakes?)\b/gi, fix: (m) => `make ${m[1]} ${m[2]}`, why: "You \"make\" a mistake." },
  { re: /\bsay (me|him|her|us|them)\b/gi, fix: (m) => `tell ${m[1]}`, why: "You \"tell\" someone something, but you \"say\" something (to someone)." },
  { re: /\bmarried with\b/gi, fix: () => "married to", why: "You are married to someone." },
  { re: /\bin the other hand\b/gi, fix: () => "on the other hand", why: "The fixed expression is \"on the other hand\"." },
  { re: /\baccording to me\b/gi, fix: () => "in my opinion", why: "\"According to\" is for other sources. For yourself, say \"in my opinion\" or \"I believe\"." },
  { re: /\bI have (\d+|twenty|thirty|forty|fifty) years( old)?\b/gi, fix: (m) => `I am ${m[1]} years old`, why: "In English you \"are\" an age." },
  { re: /\b(can|could) able to\b/gi, fix: (m) => m[1], why: "\"Can\" already means \"able to\". Use one or the other." },
  { re: /\b(don't|doesn't|didn't) (have|know|want|need) nothing\b/gi, fix: (m) => `${m[1]} ${m[2]} anything`, why: "Standard English avoids double negatives: \"don't have anything\" or \"have nothing\"." },
  { re: new RegExp(`\\b[Ii]n (${DAYS})\\b`, "g"), fix: (m) => `on ${m[1]}`, why: "Use \"on\" with days of the week." },
  { re: /\bevery days\b/gi, fix: () => "every day", why: "\"Every\" is followed by a singular noun." },
  { re: /\bless (people|books|friends|things|problems|jobs|cars|mistakes)\b/gi, fix: (m) => `fewer ${m[1]}`, why: "Use \"fewer\" with things you can count, \"less\" with things you cannot." },
  { re: /\bmuch (people|books|friends|things|problems|jobs|cars|mistakes|countries)\b/gi, fix: (m) => `many ${m[1]}`, why: "Use \"many\" with countable nouns, \"much\" with uncountable ones." },
  { re: /\blook(s|ing)? forward to (see|meet|hear|work|talk|visit)\b/gi, fix: (m) => `look${m[1] ?? ""} forward to ${m[2]}ing`, why: "\"Look forward to\" is followed by a noun or an -ing verb." },
  { re: /\bone of the (\w+) (reason|problem|thing|person|way|country|book|idea|example)\b/gi, fix: (m) => `one of the ${m[1]} ${m[2]}s`, why: "\"One of the\" is followed by a plural noun." },
  { re: /\b[Tt]he (life|society|nature) (is|was|has)\b/g, fix: (m) => `${m[1]} ${m[2]}`, why: "When you talk about something in general, leave out \"the\": \"Life is short\"." },
];

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function checkGrammar(text: string): GrammarHit[] {
  const hits: GrammarHit[] = [];
  for (const sentence of splitSentences(text)) {
    const found: Omit<GrammarHit, "corrected">[] = [];
    let corrected = sentence;
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = rule.re.exec(sentence))) {
        const fix = matchCase(m[0], rule.fix(m));
        if (fix.toLowerCase() === m[0].toLowerCase()) continue;
        found.push({ found: m[0], fix, why: rule.why, sentence });
      }
    }
    // The corrected sentence carries every fix found in it, not just one.
    for (const f of found) corrected = corrected.replace(f.found, f.fix);
    hits.push(...found.map((f) => ({ ...f, corrected })));
  }
  return hits;
}

// --- vocabulary ------------------------------------------------------------

export type Upgrade = { word: string; count: number; alternatives: string[]; tip: string };

const UPGRADES: { match: RegExp; word: string; alternatives: string[]; tip: string; min?: number }[] = [
  { match: /\bvery good\b/gi, word: "very good", alternatives: ["excellent", "outstanding", "impressive", "valuable"], tip: "One strong word beats \"very\" + a weak word." },
  { match: /\bvery bad\b/gi, word: "very bad", alternatives: ["terrible", "harmful", "damaging", "disastrous"], tip: "Say exactly how bad, and in what way." },
  { match: /\bvery important\b/gi, word: "very important", alternatives: ["essential", "crucial", "vital", "fundamental"], tip: "These carry the \"very\" inside them." },
  { match: /\bvery big\b/gi, word: "very big", alternatives: ["huge", "enormous", "massive", "significant"], tip: "For ideas or effects, \"significant\" or \"major\" sounds natural." },
  { match: /\bvery (happy)\b/gi, word: "very happy", alternatives: ["delighted", "thrilled", "overjoyed"], tip: "Pick the word that matches the strength of the feeling." },
  { match: /\bvery (sad)\b/gi, word: "very sad", alternatives: ["heartbroken", "devastated", "miserable"], tip: "Pick the word that matches the strength of the feeling." },
  { match: /\bvery (hard|difficult)\b/gi, word: "very hard", alternatives: ["challenging", "demanding", "exhausting", "tough"], tip: "Say what makes it hard: demanding takes effort, exhausting takes energy." },
  { match: /\bgood\b/gi, word: "good", alternatives: ["beneficial", "effective", "positive", "worthwhile"], tip: "Ask yourself: good in what way?", min: 2 },
  { match: /\bbad\b/gi, word: "bad", alternatives: ["harmful", "negative", "unfair", "ineffective"], tip: "Ask yourself: bad for whom, and why?", min: 2 },
  { match: /\bimportant\b/gi, word: "important", alternatives: ["significant", "essential", "key", "central"], tip: "\"Key\" and \"central\" work well for arguments: \"the key point is…\"." },
  { match: /\bI think\b/gi, word: "I think", alternatives: ["I believe", "I'd argue that", "In my view", "I'm convinced that", "It seems to me that"], tip: "Vary how you introduce opinions. Match the phrase to how sure you are." },
  { match: /\b(a lot of|lots of)\b/gi, word: "a lot of", alternatives: ["many", "much", "a great deal of", "plenty of", "countless"], tip: "\"Many\" for things you count, \"a great deal of\" for things you do not." },
  { match: /\bthings?\b/gi, word: "thing", alternatives: ["issue", "aspect", "factor", "idea", "point"], tip: "Name the thing. An \"issue\", a \"factor\" and a \"point\" are all more precise.", min: 2 },
  { match: /\bstuff\b/gi, word: "stuff", alternatives: ["things", "material", "belongings", "matters"], tip: "Fine in casual speech, but vague in an argument." },
  { match: /\b(get|gets|got|getting)\b/gi, word: "get", alternatives: ["obtain", "receive", "become", "earn", "achieve"], tip: "\"Get\" has dozens of meanings. Say which one you mean.", min: 2 },
  { match: /\breally\b/gi, word: "really", alternatives: ["truly", "genuinely", "extremely", "deeply"], tip: "Often you can drop it completely.", min: 2 },
  { match: /\bnice\b/gi, word: "nice", alternatives: ["pleasant", "kind", "enjoyable", "thoughtful"], tip: "Nice person → kind, thoughtful. Nice day → pleasant." },
  { match: /\binteresting\b/gi, word: "interesting", alternatives: ["fascinating", "thought-provoking", "intriguing", "eye-opening"], tip: "Say why it caught your attention." },
  { match: /\bproblems?\b/gi, word: "problem", alternatives: ["challenge", "issue", "obstacle", "drawback", "concern"], tip: "A drawback is a disadvantage; an obstacle stands in the way." },
  { match: /\b(show|shows|showed)\b/gi, word: "show", alternatives: ["demonstrate", "prove", "reveal", "illustrate", "suggest"], tip: "\"Prove\" is strong; \"suggest\" is careful. Choose honestly." },
  { match: /\b(big)\b/gi, word: "big", alternatives: ["large", "major", "significant", "considerable"], tip: "For problems and changes, \"major\" or \"significant\"." },
  { match: /\b(so)\b/gi, word: "so", alternatives: ["therefore", "as a result", "that's why", "consequently"], tip: "Vary how you link cause and effect.", min: 2 },
  { match: /\b(but)\b/gi, word: "but", alternatives: ["however", "on the other hand", "even so", "although"], tip: "Contrast words help the listener follow your argument.", min: 2 },
];

const FILLERS = ["um", "uh", "erm", "like", "you know", "basically", "actually", "literally", "kind of", "sort of", "I mean"];

const STOP = new Set(
  "the a an and or but so to of in on at for with from by as is are was were be been being it this that these those i you he she we they them his her their our my your me us not no do does did have has had can could would should will just than then there here what which who when where why how all any some more most very really also because about into over out up if".split(" "),
);

export function suggestUpgrades(text: string): Upgrade[] {
  const out: Upgrade[] = [];
  let remaining = text;
  for (const u of UPGRADES) {
    const count = (remaining.match(u.match) ?? []).length;
    // "very good" should not also be counted as "good".
    remaining = remaining.replace(u.match, " ");
    if (count < (u.min ?? 1)) continue;
    out.push({ word: u.word, count, alternatives: u.alternatives, tip: u.tip });
  }
  return out.sort((a, b) => b.count - a.count);
}

export type TextStats = {
  words: number;
  sentences: number;
  avgSentence: number;
  fillers: { word: string; count: number }[];
  repeated: { word: string; count: number }[];
  /** Different words / total words. Higher means more varied vocabulary. */
  variety: number;
};

export function textStats(text: string): TextStats {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const sentences = splitSentences(text).length;
  const fillers = FILLERS.map((f) => ({
    word: f,
    count: (text.match(new RegExp(`\\b${f}\\b`, "gi")) ?? []).length,
  })).filter((f) => f.count > 0);
  const counts = new Map<string, number>();
  for (const w of words) if (w.length > 3 && !STOP.has(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
  const repeated = [...counts]
    .filter(([, c]) => c >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));
  return {
    words: words.length,
    sentences,
    avgSentence: sentences ? Math.round(words.length / sentences) : 0,
    fillers,
    repeated,
    variety: words.length ? new Set(words).size / words.length : 0,
  };
}
