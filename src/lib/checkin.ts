import { dayNumber } from "./dates";

/**
 * Daily check-in: short, personal, conversational questions, the kind a friend
 * would ask. Each day gets one "how was today" opener and two more questions
 * from different groups, the same for everyone on the same date.
 */

export type CheckinGroup = { id: string; label: string; prompts: string[] };

export const OPENERS: string[] = [
  "How was your day?",
  "What did you do today, from the moment you woke up until now?",
  "What was the best moment of your day?",
  "What was the hardest part of your day?",
  "Who did you talk to today, and what about?",
  "How are you feeling right now, honestly?",
  "What surprised you today?",
  "What did you learn today?",
  "What made you smile today?",
  "What did you eat today, and was it good?",
  "If you could replay today, what would you do differently?",
  "Describe where you are right now and what you can see around you.",
  "What is on your mind right now?",
  "Was today a normal day or a special one? Why?",
  "What did you do today that you are proud of?",
  "What annoyed you today?",
  "How did you spend your free time today?",
  "What are you going to do for the rest of the day?",
];

export const GROUPS: CheckinGroup[] = [
  {
    id: "love",
    label: "Things you love",
    prompts: [
      "Tell me about something you love.",
      "Tell me about a small, everyday thing that makes you happy.",
      "What food could you eat every day and never get bored of?",
      "Tell me about a place you love and why.",
      "Tell me about a song you love and when you listen to it.",
      "What is a smell or a sound you love?",
      "What do you love about the city or town where you live?",
      "Tell me about a hobby you love and how you started it.",
      "What is something you used to hate but now love?",
      "Tell me about your favourite time of the year.",
      "What is the best thing you own?",
      "Tell me about a film or series you love and why someone should watch it.",
    ],
  },
  {
    id: "hate",
    label: "Things you can't stand",
    prompts: [
      "Tell me about something you hate.",
      "What is a habit of other people that annoys you?",
      "What is a food you really don't like? Why?",
      "What is a job or chore you hate doing?",
      "What is something popular that you don't understand?",
      "What makes you lose your patience?",
      "Tell me about something in your city you would like to change.",
      "What is the worst advice you have ever received?",
      "What is a word or phrase people use that you can't stand?",
      "What is something you hate but do anyway?",
    ],
  },
  {
    id: "believe",
    label: "What you believe",
    prompts: [
      "Tell me about something you believe.",
      "What is something you believe that many people disagree with?",
      "What do you believe makes a person successful?",
      "Do you believe in luck? Why or why not?",
      "What is a value you try to live by?",
      "What is a belief you had as a child that you no longer have?",
      "What do you believe about money?",
      "What do you believe is the most important thing in a friendship?",
      "Do you believe people can really change?",
      "What do you believe the world needs more of?",
      "What is a rule you always follow?",
      "What do you believe is the secret to a happy life?",
    ],
  },
  {
    id: "people",
    label: "Your people",
    prompts: [
      "Introduce me to your friends.",
      "Introduce me to your best friend. How did you meet?",
      "Introduce me to your family.",
      "Tell me about a friend who always makes you laugh.",
      "Tell me about someone you admire and why.",
      "Tell me about someone you miss.",
      "Introduce me to someone you work or study with.",
      "Tell me about a neighbour or someone you see every day.",
      "Tell me about the person you talk to most.",
      "Who would you call first with good news? Introduce them.",
      "Tell me about a teacher or mentor who helped you.",
      "Describe a friend of yours to someone who has never met them.",
    ],
  },
  {
    id: "work",
    label: "Work and study",
    prompts: [
      "What do you do for work or study?",
      "Describe a normal day at your work or school.",
      "Explain your job or your studies to a ten-year-old.",
      "What do you like most about your work or studies?",
      "What would you change about your job or school if you could?",
      "What are you working on this week?",
      "What skills does your work or study need?",
      "What was your first job, and what did it teach you?",
      "What is your dream job, and how far are you from it?",
      "Tell me about a problem you solved at work or school.",
      "Who do you work or study with, and what are they like?",
      "How did you choose your job or field of study?",
    ],
  },
  {
    id: "plans",
    label: "Plans and dreams",
    prompts: [
      "What is your plan for next year?",
      "What are your plans for this weekend?",
      "What is one goal you have for this month?",
      "Where do you see yourself in five years?",
      "What is something you want to learn this year?",
      "Tell me about a trip you want to take.",
      "What is a habit you want to start, and how will you start it?",
      "What is something you want to stop doing?",
      "What is a big dream you have never told anyone?",
      "Where would you like to live in the future, and why?",
      "What would you do with a whole free month?",
      "What do you want your English to be like a year from now?",
    ],
  },
  {
    id: "story",
    label: "Tell me a story",
    prompts: [
      "Tell me a story.",
      "Tell me a funny story from your childhood.",
      "Tell me a story your parents or grandparents used to tell.",
      "Tell me about a time you got lost.",
      "Tell me a story about a mistake you made and what happened next.",
      "Tell me the story of your favourite film as if you were telling it to a child.",
      "Make up a short story that starts with: \"I never expected to see…\"",
      "Tell me about the most interesting person you have ever met.",
      "Tell me about a time a stranger surprised you.",
      "Tell me a story about a journey you will never forget.",
      "Tell me about a time something went completely wrong, but it ended well.",
      "Make up a story about an animal that wanted to be human.",
      "Tell me the story of how you started learning English.",
      "Tell me about a celebration you remember well.",
    ],
  },
  {
    id: "you",
    label: "About you",
    prompts: [
      "Introduce yourself as if we have just met.",
      "Describe your personality in three words, and explain each one.",
      "What are you good at?",
      "What would you like to improve about yourself?",
      "Describe your room or your home.",
      "Describe your morning routine.",
      "What do you do to relax?",
      "What is something most people don't know about you?",
      "What did you want to be when you were a child?",
      "How have you changed in the last few years?",
      "What makes you feel confident?",
      "What are you grateful for today?",
    ],
  },
];

export type CheckinSet = { opener: string; questions: { group: string; prompt: string }[] };

/** Three questions for a date. `skip` gives a different set for the same day. */
export function checkinForDate(key: string, skip = 0): CheckinSet {
  const n = dayNumber(key) + skip * 101;
  const opener = OPENERS[mod(n, OPENERS.length)];
  // Walk the groups so consecutive days use different ones.
  const g1 = GROUPS[mod(n, GROUPS.length)];
  const g2 = GROUPS[mod(n + 3, GROUPS.length)];
  return {
    opener,
    questions: [g1, g2].map((g, i) => ({
      group: g.label,
      prompt: g.prompts[mod(Math.floor(n / GROUPS.length) * 7 + i * 5 + n, g.prompts.length)],
    })),
  };
}

function mod(a: number, b: number) {
  return ((a % b) + b) % b;
}

const SKIP_KEY = "checkin-skip";

export function readCheckinSkip(key: string): number {
  try {
    const saved = JSON.parse(localStorage.getItem(SKIP_KEY) ?? "null") as { date: string; skip: number } | null;
    return saved?.date === key ? saved.skip : 0;
  } catch {
    return 0;
  }
}

export function writeCheckinSkip(key: string, skip: number) {
  try {
    localStorage.setItem(SKIP_KEY, JSON.stringify({ date: key, skip }));
  } catch {}
}
