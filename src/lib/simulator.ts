import { MAX_SCORE, type LetterId } from './meddpicc';
import type { Verdict } from './verdict';

export const END = 'end';

/** What a decision causes, and the lesson behind it. */
export interface Effect {
  verdict: Verdict;
  /** What happens next in the story. */
  feedback: string;
  /** Why it helped or hurt. */
  why: string;
  trust?: number;
  letters?: Partial<Record<LetterId, number>>;
}

export interface Choice extends Effect {
  text: string;
  /** The move only works with earlier evidence; without it, `otherwise` happens. */
  needs?: { letter: LetterId; otherwise: Effect };
  next: string;
}

export interface Scene {
  id: string;
  stage: string;
  speaker: string;
  situation: string;
  line: string;
  choices: Choice[];
}

export interface DealState {
  trust: number;
  letters: Partial<Record<LetterId, number>>;
}

export type Outcome = 'signed' | 'stalled' | 'lost';

export const MAX_TRUST = 6;
/** Signing takes this much trust and at most one letter without evidence. */
export const TRUST_TO_SIGN = 5;
export const initialState = (): DealState => ({ trust: 2, letters: {} });

const clamp = (value: number, max: number): number => Math.min(max, Math.max(0, value));

/** The effect a choice really has, given the evidence gathered so far. */
export function resolveChoice(state: DealState, choice: Choice): Effect {
  return choice.needs && !state.letters[choice.needs.letter] ? choice.needs.otherwise : choice;
}

export function applyEffect(state: DealState, effect: Pick<Effect, 'trust' | 'letters'>): DealState {
  const letters = { ...state.letters };
  for (const [id, delta] of Object.entries(effect.letters ?? {}) as [LetterId, number][]) {
    letters[id] = clamp((letters[id] ?? 0) + delta, MAX_SCORE);
  }
  return { trust: clamp(state.trust + (effect.trust ?? 0), MAX_TRUST), letters };
}

export function missingLetters(state: DealState, all: readonly LetterId[]): LetterId[] {
  return all.filter((id) => (state.letters[id] ?? 0) === 0);
}

export function outcomeOf(state: DealState, all: readonly LetterId[]): Outcome {
  if (state.trust === 0) return 'lost';
  return state.trust >= TRUST_TO_SIGN && missingLetters(state, all).length <= 1 ? 'signed' : 'stalled';
}

/** Structural problems of a scene graph; an empty list means it is playable. */
export function graphProblems(scenes: Scene[], start: string): string[] {
  const problems: string[] = [];
  const byId = new Map(scenes.map((scene) => [scene.id, scene]));
  if (byId.size !== scenes.length) problems.push('duplicate scene id');

  const done = new Set<string>();
  const visit = (id: string, trail: string[]): void => {
    if (id === END || done.has(id)) return;
    if (trail.includes(id)) {
      problems.push(`cycle: ${[...trail, id].join(' > ')}`);
      return;
    }
    const scene = byId.get(id);
    if (!scene) {
      problems.push(`missing scene: ${id}`);
      return;
    }
    if (scene.choices.length === 0) problems.push(`dead end: ${id}`);
    for (const choice of scene.choices) visit(choice.next, [...trail, id]);
    done.add(id);
  };
  visit(start, []);

  for (const scene of scenes) if (!done.has(scene.id)) problems.push(`unreachable: ${scene.id}`);
  return problems;
}
