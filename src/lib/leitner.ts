export interface CardState {
  box: number;
  /** Local calendar day, YYYY-MM-DD. */
  due: string;
}

/** Days until the next review, by box (box 1 is the first item). */
export const INTERVALS = [1, 2, 4, 8, 16] as const;

export function toDay(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  // Calendar arithmetic, so a daylight saving change never shifts the day.
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** A hit moves the card up one box; a miss sends it back to the first. */
export function review(state: CardState | undefined, remembered: boolean, today: Date): CardState {
  const box = remembered ? Math.min((state?.box ?? 0) + 1, INTERVALS.length) : 1;
  return { box, due: toDay(addDays(today, INTERVALS[box - 1])) };
}

export const isDue = (state: CardState | undefined, today: Date): boolean => !state || state.due <= toDay(today);

export const REVIEW_RESULTS = ['missed', 'retried', 'started', 'raised'] as const;
export type ReviewResult = (typeof REVIEW_RESULTS)[number];

/** What an answer did to the card, given the box it ended in. */
export function reviewResult(remembered: boolean, isRetry: boolean, box: number): ReviewResult {
  if (!remembered) return 'missed';
  if (isRetry) return 'retried';
  return box === 1 ? 'started' : 'raised';
}
