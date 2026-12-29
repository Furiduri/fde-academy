import content from '@/content/letters.json';
import type { LetterId } from '@/lib/meddpicc';

export interface Letter {
  mark: string;
  name: string;
  spanish: string;
  meaning: string;
  /** Next best question while the letter is still weak. */
  question: string;
  weak: string;
  strong: string;
}

export const letters: Record<LetterId, Letter> = content;
