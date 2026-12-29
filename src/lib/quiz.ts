export interface Option {
  text: string;
  why: string;
  correct?: boolean;
}

export interface Question<Source extends string = string> {
  id: string;
  prompt: string;
  options: Option[];
  sourceIds?: Source[];
}

export const PASS_PERCENT = 80;

export const correctIndex = (question: Question): number => question.options.findIndex((option) => option.correct);

export function scorePercent(questions: Question[], answers: Record<string, number>): number {
  if (questions.length === 0) return 0;
  const hits = questions.filter((question) => answers[question.id] === correctIndex(question)).length;
  return Math.round((hits / questions.length) * 100);
}

/** Fisher-Yates over a copy. `random` is injected so tests are deterministic. */
export function sample<T>(items: readonly T[], size: number, random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size);
}
