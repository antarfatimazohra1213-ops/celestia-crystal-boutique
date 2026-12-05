import { en, ar } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export type FaqContent = Record<string, { en: string; ar: string; visible: boolean }>;

export const FAQ_DEFAULTS = en.faq.items.map((item, index) => ({
  questionKey: `faq.q${index}`,
  answerKey: `faq.a${index}`,
  question: { en: item.q, ar: ar.faq.items[index]?.q ?? item.q },
  answer: { en: item.a, ar: ar.faq.items[index]?.a ?? item.a },
}));

export function resolveFaq(content: FaqContent, lang: Lang): Array<{ q: string; a: string }> {
  return FAQ_DEFAULTS.map((item) => ({
    q: content[item.questionKey]?.[lang].trim() || item.question[lang],
    a: content[item.answerKey]?.[lang].trim() || item.answer[lang],
  }));
}