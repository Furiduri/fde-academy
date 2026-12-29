/** How well an answer or a decision holds up. */
export type Verdict = 'good' | 'partial' | 'bad';

/** A verdict, or advice that judges nothing. */
export type Tone = Verdict | 'tip';

/** What a result means, ready to show. */
export interface Reading {
  tone: Tone;
  title: string;
  why: string;
}
