import type { Category } from "../topics";
import books from "./books";
import business from "./business";
import culture from "./culture";
import education from "./education";
import ethics from "./ethics";
import history from "./history";
import personal from "./personal";
import philosophy from "./philosophy";
import politics from "./politics";
import relationships from "./relationships";
import religion from "./religion";
import technology from "./technology";

/**
 * The large question bank: plain questions, one per line in each file.
 * The 80 hand-detailed topics in topics.ts add an intro and two opposing views;
 * these get a category thinking prompt instead (see CATEGORY_PROMPTS).
 */
export const BANK_QUESTIONS: Record<Category, { prefix: string; questions: string[] }> = {
  "Politics and society": { prefix: "pol", questions: politics },
  "Religion and spirituality": { prefix: "rel", questions: religion },
  "Ethics and morality": { prefix: "eth", questions: ethics },
  "Philosophy and human behavior": { prefix: "phi", questions: philosophy },
  "Books and literature": { prefix: "lit", questions: books },
  "Culture and traditions": { prefix: "cul", questions: culture },
  "Education and personal development": { prefix: "edu", questions: education },
  "Business and entrepreneurship": { prefix: "bus", questions: business },
  "Technology and innovation": { prefix: "tec", questions: technology },
  "Relationships and everyday life": { prefix: "life", questions: relationships },
  "History and current affairs": { prefix: "his", questions: history },
  "Personal experiences and opinions": { prefix: "per", questions: personal },
};

/** Thinking prompts per category, rotated across that category's questions. Never an answer. */
export const CATEGORY_PROMPTS: Record<Category, string[]> = {
  "Politics and society": [
    "Think about who gains and who loses. Use an example from your own country.",
    "What would happen in practice if this became law tomorrow?",
    "Is this about freedom, fairness or safety? Which matters most here?",
  ],
  "Religion and spirituality": [
    "Speak from your own experience, and be respectful of views you don't share.",
    "Think about how different traditions, or people with no religion, would answer.",
    "What does this mean in everyday life, not just in theory?",
  ],
  "Ethics and morality": [
    "Imagine it happening to you. Would your answer change?",
    "Is there a clear right answer, or does it depend on the situation?",
    "What rule would you follow here, and would you want everyone to follow it?",
  ],
  "Philosophy and human behavior": [
    "Think of real people you know. Does their behaviour support your view?",
    "Start with your gut answer, then question it.",
    "Is this true for everyone, or only for some people?",
  ],
  "Books and literature": [
    "Use a specific book, writer or story as your example.",
    "Think about readers of different ages. Would they answer differently?",
    "What does reading give you here that nothing else does?",
  ],
  "Culture and traditions": [
    "Describe how it works in your culture, then compare it with another.",
    "What would be lost, and what would be gained, if this changed?",
    "Think about your grandparents' view and your own. Where do they differ?",
  ],
  "Education and personal development": [
    "Use your own school, work or learning experience as an example.",
    "What would you tell a younger student about this?",
    "Think about the long term: ten years from now, what matters?",
  ],
  "Business and entrepreneurship": [
    "Think about it from three sides: the owner, the worker and the customer.",
    "Use a real company or a business you know as an example.",
    "Is this good for profit, good for people, or both?",
  ],
  "Technology and innovation": [
    "Compare life before and after this technology.",
    "Who benefits most from this, and who is left behind?",
    "Think about children, adults and older people separately.",
  ],
  "Relationships and everyday life": [
    "Tell a short story from your own life to support your answer.",
    "Is there a difference between what people say and what they do here?",
    "Would your answer change at a different age?",
  ],
  "History and current affairs": [
    "Use a real event, past or present, as your example.",
    "How would someone from another country see this?",
    "What can the past teach us about this question?",
  ],
  "Personal experiences and opinions": [
    "Set the scene first: when, where and who. Then say why it mattered.",
    "Give details: what you saw, heard and felt.",
    "End by explaining what it taught you or how it changed you.",
  ],
};
