import type { Category } from "./topics";

/** Phrases for building a spoken argument. Shown on the Today page, never as a script. */
export const PHRASE_GROUPS: { title: string; phrases: string[] }[] = [
  { title: "Giving your opinion", phrases: ["In my view,", "I'd argue that", "From my point of view,", "I'm convinced that", "It seems to me that", "As far as I'm concerned,"] },
  { title: "Agreeing and partly agreeing", phrases: ["I completely agree that", "That's a fair point, but", "To some extent, I agree", "I see where they're coming from, however", "There's some truth in that"] },
  { title: "Disagreeing politely", phrases: ["I'm not sure I agree.", "I see it differently.", "That may be true, but", "I'd question whether", "The problem with that argument is"] },
  { title: "Giving examples", phrases: ["For instance,", "Take … as an example.", "A good example of this is", "In my own experience,", "I remember when"] },
  { title: "Adding and contrasting", phrases: ["On top of that,", "What's more,", "On the other hand,", "Even so,", "Despite this,", "Whereas"] },
  { title: "Buying time to think", phrases: ["That's a good question.", "Let me think about that for a second.", "How can I put this?", "What I'm trying to say is"] },
  { title: "Concluding", phrases: ["All things considered,", "To sum up,", "At the end of the day,", "So, overall, I believe"] },
];

export type VocabItem = { term: string; meaning: string; example: string };

/** A handful of useful words for each category, to save into the notebook. */
export const CATEGORY_VOCAB: Record<Category, VocabItem[]> = {
  "Politics and society": [
    { term: "policy", meaning: "a plan of action decided by a government or organisation", example: "The new housing policy helped young families." },
    { term: "inequality", meaning: "an unfair difference between groups of people", example: "Income inequality has grown in many countries." },
    { term: "accountable", meaning: "responsible and expected to explain your actions", example: "Leaders must be held accountable for their decisions." },
    { term: "grassroots", meaning: "coming from ordinary people rather than leaders", example: "It started as a grassroots movement." },
    { term: "polarised", meaning: "divided into two strongly opposing groups", example: "Public opinion is deeply polarised on this issue." },
  ],
  "Religion and spirituality": [
    { term: "faith", meaning: "strong belief, especially in God or a religion", example: "Her faith gave her strength in hard times." },
    { term: "devout", meaning: "deeply religious", example: "He comes from a devout family." },
    { term: "secular", meaning: "not connected with religion", example: "It is a secular state with many religions." },
    { term: "moral compass", meaning: "a person's sense of right and wrong", example: "His moral compass guided his decisions." },
    { term: "reflect on", meaning: "to think carefully about something", example: "I try to reflect on my day every evening." },
  ],
  "Ethics and morality": [
    { term: "dilemma", meaning: "a situation where you must choose between two difficult options", example: "Telling the truth put her in a moral dilemma." },
    { term: "integrity", meaning: "being honest and having strong moral principles", example: "People trust him because of his integrity." },
    { term: "justify", meaning: "to give a good reason for something", example: "Can you justify spending so much money?" },
    { term: "consequences", meaning: "the results of an action", example: "Every choice has consequences." },
    { term: "a grey area", meaning: "a situation that is not clearly right or wrong", example: "Lying to protect someone is a grey area." },
  ],
  "Philosophy and human behavior": [
    { term: "mindset", meaning: "a way of thinking", example: "A growth mindset helps you learn from failure." },
    { term: "instinct", meaning: "a natural way of behaving without thinking", example: "My first instinct was to run." },
    { term: "self-discipline", meaning: "the ability to make yourself do things you should do", example: "Learning a language takes self-discipline." },
    { term: "fulfilment", meaning: "a feeling of satisfaction from doing something meaningful", example: "She found fulfilment in teaching." },
    { term: "to rationalise", meaning: "to find reasons to explain behaviour, often after the fact", example: "We rationalise bad habits instead of changing them." },
  ],
  "Books and literature": [
    { term: "page-turner", meaning: "a book so exciting you want to keep reading", example: "That novel was a real page-turner." },
    { term: "plot", meaning: "the main events of a story", example: "The plot was simple but powerful." },
    { term: "thought-provoking", meaning: "making you think seriously", example: "It is a thought-provoking book about freedom." },
    { term: "to relate to", meaning: "to understand and feel connected to someone", example: "I could really relate to the main character." },
    { term: "perspective", meaning: "a particular way of seeing something", example: "The book changed my perspective on poverty." },
  ],
  "Culture and traditions": [
    { term: "heritage", meaning: "traditions and history passed down through generations", example: "Food is an important part of our heritage." },
    { term: "custom", meaning: "a traditional way of doing something", example: "It's a custom to greet elders first." },
    { term: "to pass down", meaning: "to give knowledge or traditions to younger generations", example: "My grandmother passed down her recipes." },
    { term: "identity", meaning: "who a person or group is", example: "Language is a big part of cultural identity." },
    { term: "to adapt", meaning: "to change to suit new conditions", example: "Traditions adapt as society changes." },
  ],
  "Education and personal development": [
    { term: "lifelong learning", meaning: "continuing to learn throughout your life", example: "Lifelong learning keeps your mind sharp." },
    { term: "curriculum", meaning: "the subjects taught in a school or course", example: "Financial skills should be in the curriculum." },
    { term: "to cram", meaning: "to study a lot in a short time before an exam", example: "I crammed all night and forgot everything." },
    { term: "practical skills", meaning: "abilities useful in real life", example: "School should teach more practical skills." },
    { term: "to step out of your comfort zone", meaning: "to try something unfamiliar or difficult", example: "Speaking English every day pushes me out of my comfort zone." },
  ],
  "Business and entrepreneurship": [
    { term: "startup", meaning: "a newly founded company", example: "She left her job to launch a startup." },
    { term: "risk-averse", meaning: "not willing to take risks", example: "Banks are usually risk-averse." },
    { term: "work-life balance", meaning: "a healthy division of time between work and personal life", example: "Remote work improved my work-life balance." },
    { term: "to break even", meaning: "to earn as much as you spend", example: "The shop broke even after two years." },
    { term: "job security", meaning: "the likelihood of keeping your job", example: "Many people choose job security over passion." },
  ],
  "Technology and innovation": [
    { term: "cutting-edge", meaning: "the newest and most advanced", example: "The lab uses cutting-edge equipment." },
    { term: "screen time", meaning: "time spent looking at a phone, computer or TV", example: "Parents worry about children's screen time." },
    { term: "to disrupt", meaning: "to change an industry completely", example: "Streaming disrupted the music industry." },
    { term: "double-edged sword", meaning: "something with both good and bad effects", example: "Social media is a double-edged sword." },
    { term: "obsolete", meaning: "no longer used because something newer exists", example: "Many jobs could become obsolete." },
  ],
  "Relationships and everyday life": [
    { term: "to get along with", meaning: "to have a friendly relationship", example: "I get along well with my neighbours." },
    { term: "to drift apart", meaning: "to slowly become less close", example: "We drifted apart after school." },
    { term: "compromise", meaning: "an agreement where each side gives something up", example: "Every relationship needs compromise." },
    { term: "routine", meaning: "the usual order in which you do things", example: "A morning routine helps me focus." },
    { term: "to open up", meaning: "to share your feelings honestly", example: "It took time for him to open up." },
  ],
  "History and current affairs": [
    { term: "milestone", meaning: "an important event in development or history", example: "Independence was a milestone for the country." },
    { term: "legacy", meaning: "something left behind by a person or period", example: "His legacy still shapes politics today." },
    { term: "to repeat itself", meaning: "(of history) to happen again in a similar way", example: "Some say history repeats itself." },
    { term: "turning point", meaning: "a moment of important change", example: "The war was a turning point for the region." },
    { term: "headline", meaning: "the title of a news story", example: "The story made headlines around the world." },
  ],
  "Personal experiences and opinions": [
    { term: "looking back", meaning: "thinking about the past", example: "Looking back, I made the right choice." },
    { term: "a wake-up call", meaning: "an event that makes you realise something must change", example: "Failing that exam was a wake-up call." },
    { term: "to learn the hard way", meaning: "to learn from a painful experience", example: "I learned the hard way to save money." },
    { term: "to look up to", meaning: "to admire and respect someone", example: "I've always looked up to my older sister." },
    { term: "life-changing", meaning: "having a very big effect on your life", example: "Moving abroad was a life-changing experience." },
  ],
};
