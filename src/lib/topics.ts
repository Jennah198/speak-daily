import { BANK_QUESTIONS, CATEGORY_PROMPTS } from "./topic-bank";

export const CATEGORIES = [
  "Politics and society",
  "Religion and spirituality",
  "Ethics and morality",
  "Philosophy and human behavior",
  "Books and literature",
  "Culture and traditions",
  "Education and personal development",
  "Business and entrepreneurship",
  "Technology and innovation",
  "Relationships and everyday life",
  "History and current affairs",
  "Personal experiences and opinions",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Topic = {
  id: string;
  category: Category;
  question: string;
  /** One or two sentences to get you thinking. Never an answer. */
  intro: string;
  /**
   * Two opposing starting points. Short on purpose: a direction, not a script.
   * Only the hand-detailed topics have them; bank topics show general ways in.
   */
  sides?: [string, string];
};

type Row = [id: string, question: string, intro: string, yes: string, no: string];

const BANK: Record<Category, Row[]> = {
  "Politics and society": [
    ["pol-voting", "Should voting be compulsory?", "Some countries fine citizens who do not vote. Is that democracy at its strongest, or a contradiction?", "Everyone's voice gets counted, not just the most motivated.", "Freedom includes the freedom not to take part."],
    ["pol-social-media-harm", "Is social media doing more harm than good?", "Think about news, friendships, mental health and politics. Which effects matter most to you?", "It spreads anger, comparison and misinformation faster than truth.", "It gives ordinary people a voice and keeps families connected."],
    ["pol-age", "Should there be a maximum age for political leaders?", "We have minimum ages for office. Is a maximum age fair, or is it discrimination?", "Leaders should belong to the generation that will live with their decisions.", "Experience matters, and voters can decide for themselves."],
    ["pol-free-speech", "Should there be limits on free speech?", "Where is the line between expressing an opinion and causing harm?", "Some speech leads directly to violence and must be restricted.", "Once you allow limits, those in power decide what is acceptable."],
    ["pol-wealth-tax", "Should the very rich pay much higher taxes?", "Consider fairness, incentives and what taxes pay for.", "Extreme inequality damages society and democracy.", "People should keep what they earn; high taxes drive talent away."],
    ["pol-cities", "Are big cities better places to live than small towns?", "Think about opportunity, community, cost and quality of life.", "Cities offer jobs, diversity and ideas you will not find elsewhere.", "Small towns offer community, safety and a slower, healthier life."],
    ["pol-protest", "Is protest an effective way to change things?", "Think of protests you know about. Did they work? Why or why not?", "Most major rights were won because people took to the streets.", "Real change comes from votes, laws and institutions, not crowds."],
  ],
  "Religion and spirituality": [
    ["rel-morality", "Does religion influence how people make moral decisions?", "Think about people you know, religious or not, and how they decide right from wrong.", "Faith gives a clear moral framework and a reason to follow it.", "People are moral because of empathy and upbringing, not belief."],
    ["rel-schools", "Should religion be taught in schools?", "Teaching about religions is different from teaching a religion. Where do you stand?", "Understanding religions is essential to understanding the world.", "Faith belongs to families and communities, not the classroom."],
    ["rel-modern", "Is religion still relevant in the modern world?", "Science and technology have changed our lives. Have they changed our need for faith?", "People still need meaning, community and hope.", "Modern life answers most questions religion used to answer."],
    ["rel-ritual", "Are rituals important even if you do not fully believe in them?", "Think of fasting, prayers, holidays or family traditions.", "Rituals create discipline, belonging and calm.", "Doing something without belief is empty and even dishonest."],
    ["rel-silence", "Do people today need more silence and reflection?", "When was the last time you sat in silence without a phone?", "Constant noise stops us from knowing ourselves.", "Reflection is a luxury; most people need action, not silence."],
    ["rel-tolerance", "Can people with very different beliefs truly respect each other?", "Respecting a person and respecting their beliefs may not be the same thing.", "Shared humanity is stronger than any disagreement.", "Deep differences in belief always create tension."],
  ],
  "Ethics and morality": [
    ["eth-honesty", "Is it better to be honest even when the truth hurts?", "Think about a time someone told you a hard truth, or a time you hid one.", "Trust is built on honesty, even painful honesty.", "Kindness sometimes matters more than the full truth."],
    ["eth-animals", "Is it wrong to eat meat?", "Consider animals, health, culture and the environment.", "Animals suffer, and we no longer need meat to survive.", "Eating meat is natural and part of many cultures."],
    ["eth-lie", "Is it ever acceptable to lie to protect someone?", "Imagine a friend asks you something where the truth could hurt them.", "Protecting people is more important than rigid rules.", "Every lie, however kind, damages trust."],
    ["eth-charity", "Do rich people have a duty to give to charity?", "Is giving a moral obligation or a personal choice?", "With great wealth comes responsibility to others.", "Forced generosity is not generosity at all."],
    ["eth-punishment", "Should prisons focus on punishment or rehabilitation?", "What is the purpose of prison: justice for victims or a better future for everyone?", "Criminals must face consequences for what they did.", "Helping prisoners change reduces future crime."],
    ["eth-whistle", "Should employees report wrongdoing at their own company?", "Loyalty to an employer and duty to the public can conflict.", "The public deserves to know when harm is being done.", "Loyalty matters, and problems should be fixed from the inside."],
    ["eth-ends-means", "Do good results justify questionable methods?", "Think of a leader, company or person who broke rules for a good outcome.", "Outcomes are what matter in the real world.", "How you achieve something defines who you are."],
  ],
  "Philosophy and human behavior": [
    ["phi-discipline", "Is discipline more important than motivation?", "Motivation comes and goes. What keeps you doing hard things?", "Discipline works on the days motivation disappears.", "Without real motivation, discipline turns into misery."],
    ["phi-happiness", "Can money buy happiness?", "Think about what makes you happy, and what money has to do with it.", "Money removes stress and buys freedom and time.", "Beyond the basics, happiness comes from people and purpose."],
    ["phi-nature", "Are people naturally good?", "Look at children, strangers and crowds. What do you see?", "Most people help others when they can.", "Without rules and consequences, selfishness wins."],
    ["phi-free-will", "Do we really make our own choices?", "Upbringing, culture and biology shape us. How free are we?", "We can always choose how we respond.", "Most of our choices were decided long before we made them."],
    ["phi-failure", "Is failure necessary for success?", "Think of something you failed at. What did it teach you?", "Failure teaches lessons that success never can.", "Many people succeed by avoiding mistakes, not by making them."],
    ["phi-comparison", "Is comparing yourself to others healthy?", "Comparison can push you or crush you.", "Seeing others succeed shows what is possible.", "Comparison steals joy and ignores your own path."],
    ["phi-busy", "Has being busy become a status symbol?", "Why do people answer \"busy\" when asked how they are?", "Busyness signals importance and ambition.", "Rest and free time are the real signs of a good life."],
  ],
  "Books and literature": [
    ["lit-thinker", "Does reading books make someone a better thinker?", "Think about what reading gives you that videos or conversations do not.", "Books train focus, empathy and deep reasoning.", "Thinking comes from experience and discussion, not pages."],
    ["lit-fiction", "Is reading fiction a waste of time?", "Novels are not \"true\". Can they still teach us something real?", "Fiction builds empathy and understanding of people.", "Non-fiction teaches more useful knowledge in less time."],
    ["lit-classics", "Should everyone read the classics?", "Who decides what a classic is, and are they still relevant?", "Classics shaped how the world thinks and writes.", "People should read whatever makes them love reading."],
    ["lit-audio", "Does listening to an audiobook count as reading?", "Is the important part the eyes, or the story and ideas?", "The ideas and story reach you either way.", "Reading with your eyes builds focus and vocabulary differently."],
    ["lit-film", "Is the book always better than the film?", "Think of a story you know in both forms.", "Books let your imagination build the world.", "Films can bring a story to life in ways words cannot."],
    ["lit-favourite", "Which book changed the way you think?", "Talk about the book, what it argued and what changed in you.", "Explain the idea that stayed with you.", "Or argue that no single book can really change a person."],
  ],
  "Culture and traditions": [
    ["cul-change", "Should traditional culture change with modern society?", "Which traditions in your culture should stay, and which could go?", "Cultures survive by adapting to new realities.", "Traditions protect identity; changing them loses something precious."],
    ["cul-language", "Should children learn their parents' language before English?", "Think about identity, opportunity and family.", "Your first language connects you to your roots.", "English opens doors that should be opened early."],
    ["cul-weddings", "Are big, expensive weddings worth it?", "Weddings can be about family and community, or about showing off.", "It is a once-in-a-lifetime celebration with the whole community.", "That money could start a married life without debt."],
    ["cul-global", "Is globalisation destroying local cultures?", "Same brands, same music, same films everywhere. Is that a loss?", "Local traditions are being replaced by one global culture.", "Cultures mix and grow richer when they meet."],
    ["cul-elders", "Should young people always respect their elders' opinions?", "Respect and agreement are not the same thing.", "Elders have experience the young cannot replace.", "Respect should be earned, and the young often see things more clearly."],
    ["cul-food", "Does food tell you more about a culture than anything else?", "Describe a dish from your culture and what it says about your people.", "Food carries history, geography and family memory.", "Language, values and art reveal far more."],
  ],
  "Education and personal development": [
    ["edu-finance", "Should financial education be taught in schools?", "How much did you learn about money before you had to manage it?", "Everyone needs to manage money, so everyone should learn it.", "Schools are already overloaded; families should teach this."],
    ["edu-degree", "Can someone be successful without a university degree?", "Think of people you admire. How many needed their degree?", "Skills, curiosity and hard work matter more than certificates.", "A degree still opens doors that are otherwise closed."],
    ["edu-exams", "Are exams a good way to measure intelligence?", "What do exams actually test?", "Exams are fair, simple and the same for everyone.", "They test memory under pressure, not real understanding."],
    ["edu-online", "Is online learning as good as learning in a classroom?", "Compare a course you took online with one in person.", "It is flexible, cheap and available to anyone.", "Real learning needs people, discussion and accountability."],
    ["edu-homework", "Should homework be banned?", "Think about your own school days and evenings.", "Children need time to play, rest and be with family.", "Homework builds discipline and reinforces learning."],
    ["edu-habits", "Is it better to build one habit at a time or change everything at once?", "Think about a time you tried to improve your life.", "Small changes stick because they are manageable.", "A fresh start with big changes creates real momentum."],
    ["edu-mistakes", "Should you speak a language before you can speak it correctly?", "Is fear of mistakes the biggest obstacle in learning a language?", "Speaking early, with mistakes, is how fluency is built.", "Bad habits learned early are hard to undo later."],
  ],
  "Business and entrepreneurship": [
    ["bus-passion", "Should people prioritize financial stability over passion?", "Imagine choosing between a safe job and a risky dream.", "Stability gives you the freedom to chase passion later.", "Life is too short to spend it on work you do not care about."],
    ["bus-born", "Are entrepreneurs born or made?", "Think about the business owners you know.", "Some people are naturally risk-takers and leaders.", "Anyone can learn the skills of building a business."],
    ["bus-remote", "Is working from home better than working in an office?", "Consider productivity, loneliness, family and career growth.", "No commute, more focus and more control over your day.", "Offices build relationships, learning and team spirit."],
    ["bus-hours", "Should the working week be four days?", "Some companies have tried it. Would it work where you live?", "Rested workers are more productive and loyal.", "Less work means less output and unhappy customers."],
    ["bus-local", "Should people support local businesses even if they cost more?", "Think about the last thing you bought online.", "Local businesses keep money and jobs in the community.", "People should not pay more for less just to feel good."],
    ["bus-advertising", "Is advertising mostly harmful?", "Think about the ads you see every day. What do they want from you?", "Ads create needs people never had.", "Ads inform people and pay for free services."],
    ["bus-failure", "Should young people start a business before they get a job?", "Is it better to learn on someone else's time, or your own?", "Young people have the least to lose and the most energy.", "Experience in a job teaches you what businesses really need."],
  ],
  "Technology and innovation": [
    ["tec-intelligence", "Is technology making people less intelligent?", "We no longer remember phone numbers or directions. Is that a problem?", "We outsource thinking and lose the ability to focus.", "Technology frees our minds for more important thinking."],
    ["tec-ai-jobs", "Will automation create more jobs than it destroys?", "Think about jobs that did not exist twenty years ago.", "Every technology wave created new kinds of work.", "This time machines can do thinking work, not just physical work."],
    ["tec-children", "Should children have smartphones?", "At what age, if any, should a child have their own phone?", "Phones keep children safe and connected.", "Phones harm attention, sleep and childhood itself."],
    ["tec-privacy", "Is privacy dead in the digital age?", "How much do apps and companies know about you?", "Our data is collected everywhere, and most people accept it.", "Privacy laws and better tools can still protect us."],
    ["tec-detox", "Should everyone take a regular break from the internet?", "How would a day without the internet feel for you?", "Time offline restores focus and real relationships.", "The internet is how we work, learn and stay in touch."],
    ["tec-space", "Should countries spend money on space exploration?", "Is space exploration a luxury or an investment?", "It drives innovation that improves life on Earth.", "That money should solve problems we already have here."],
    ["tec-cash", "Should we stop using cash completely?", "Think about how you pay for things now compared to five years ago.", "Digital payments are faster, safer and easier to track.", "Cash protects privacy and the people who are not online."],
  ],
  "Relationships and everyday life": [
    ["rel-friends", "Is it better to have many friends or a few close ones?", "Think about who you would call in a crisis.", "Many friends bring more opportunities and variety.", "A few deep friendships give real support."],
    ["rel-online-love", "Can you really fall in love online?", "More couples now meet through apps than through friends.", "Connection is about minds and conversation first.", "Love needs presence, touch and shared real life."],
    ["rel-parents", "Should adult children live with their parents?", "In some cultures this is normal; in others it is unusual.", "Families support each other and save money together.", "Independence is part of becoming an adult."],
    ["rel-marriage", "Is marriage still necessary today?", "What does marriage give that a committed relationship does not?", "Marriage creates commitment, stability and legal protection.", "Love does not need a contract to be real."],
    ["rel-morning", "Are morning people more successful?", "Are you a morning person or a night person? Does it matter?", "Early hours are quiet, focused and productive.", "Success depends on consistency, not the clock."],
    ["rel-cooking", "Should everyone learn to cook?", "Is cooking a basic life skill or a hobby?", "Cooking is healthier, cheaper and builds independence.", "With busy lives, people should spend time on what they enjoy."],
    ["rel-conflict", "Is it better to avoid an argument or face it directly?", "Think about the last disagreement you had with someone close.", "Honest conflict solves problems before they grow.", "Some arguments are not worth the damage they cause."],
  ],
  "History and current affairs": [
    ["his-lessons", "Do we actually learn from history?", "If we learn from history, why do the same mistakes keep happening?", "Societies have clearly improved by learning from the past.", "Each generation repeats mistakes it thinks it is too smart to make."],
    ["his-statues", "Should statues of controversial historical figures be removed?", "History is complicated. Who should be honoured in public places?", "Public statues honour people, and some do not deserve it.", "Removing them erases history instead of teaching it."],
    ["his-news", "Is it important to follow the news every day?", "Does daily news make you better informed or just more anxious?", "Citizens need to know what is happening to make good choices.", "Most daily news is noise; deep reading once a week is better."],
    ["his-heroes", "Are national heroes always worth admiring?", "Pick a hero from your country's history. Were they perfect?", "Heroes inspire people and unite a nation.", "Heroes are often myths that hide uncomfortable truths."],
    ["his-climate", "Is climate change the biggest challenge of our time?", "Compare it with poverty, conflict and health.", "It affects every country and every future generation.", "Poverty and conflict cause more suffering right now."],
    ["his-better", "Is the world better today than it was fifty years ago?", "Think about health, freedom, technology and happiness.", "People live longer, healthier and freer lives.", "We are richer but lonelier and more anxious."],
  ],
  "Personal experiences and opinions": [
    ["per-lesson", "What is the most important lesson you learned the hard way?", "Tell the story: what happened, what you did and what you learned.", "Explain why the hard way taught you more.", "Or argue that someone could have taught you this more easily."],
    ["per-advice", "What advice would you give your younger self?", "Pick one piece of advice and defend why it matters most.", "Talk about what would have changed.", "Or argue that you would not change anything at all."],
    ["per-place", "Describe a place that changed you.", "It could be a city, a home, a school or a single room.", "Describe what it looked like and how it felt.", "Then explain what you would be like without it."],
    ["per-decision", "What was the hardest decision you have ever made?", "Walk through the options you had and why you chose as you did.", "Explain why it was the right decision.", "Or explain what you would choose differently today."],
    ["per-skill", "What skill should everyone learn, and why?", "Choose one skill and convince your listener.", "Explain how it would improve daily life.", "Then answer the strongest objection against it."],
    ["per-success", "What does success mean to you?", "Is success about money, family, freedom, impact or something else?", "Define success in your own words.", "Then explain how your definition differs from society's."],
    ["per-proud", "Talk about something you are proud of that nobody knows about.", "It does not have to be big. Small wins count.", "Describe what you did and why it mattered.", "Explain why you never told anyone."],
  ],
};

const DETAILED: Topic[] = CATEGORIES.flatMap((category) =>
  BANK[category].map(([id, question, intro, yes, no]) => ({
    id,
    category,
    question,
    intro,
    sides: [yes, no] as [string, string],
  })),
);

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .replace(/-$/, "");
}

/**
 * Bank topic ids come from the question text, so they stay the same when
 * questions are added or reordered and saved sessions keep pointing at them.
 */
const FROM_BANK: Topic[] = (() => {
  const seen = new Set(DETAILED.map((t) => t.id));
  return CATEGORIES.flatMap((category) => {
    const { prefix, questions } = BANK_QUESTIONS[category];
    const prompts = CATEGORY_PROMPTS[category];
    return questions
      .map((q) => q.trim())
      .filter(Boolean)
      .map((question, i) => {
        let id = `${prefix}-${slug(question)}`;
        for (let n = 2; seen.has(id); n++) id = `${prefix}-${slug(question)}-${n}`;
        seen.add(id);
        return { id, category, question, intro: prompts[i % prompts.length] };
      });
  });
})();

export const TOPICS: Topic[] = [...DETAILED, ...FROM_BANK];

/** General ways into any topic that has no hand-written opposing views. */
export const WAYS_IN = [
  "Argue for it, as strongly as you can.",
  "Now argue against it. What is the best point the other side has?",
  "Give one real example from your life, your city or your country.",
  "Finish with your own conclusion, and say how sure you are.",
];

export function topicById(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
