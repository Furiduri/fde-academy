import { INTERVALS, type CardState } from './leitner';
import { emptyScorecard, LETTER_IDS, MAX_SCORE, VARIANTS, type Scorecard, type Variant } from './meddpicc';

export const STORE_KEY = 'fde-academy';
export const STORE_VERSION = 1;

export interface StoreState {
  version: typeof STORE_VERSION;
  /** Best quiz result per module, 0-100. */
  quizBest: Record<string, number>;
  cards: Record<string, CardState>;
  deal: { name: string; variant: Variant; card: Scorecard };
}

export function emptyStore(): StoreState {
  return {
    version: STORE_VERSION,
    quizBest: {},
    cards: {},
    deal: { name: '', variant: 'MEDDPICC', card: emptyScorecard() },
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isIntegerIn = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** Reads saved data field by field: what is valid survives, the rest resets. */
export function parseStore(raw: string | null): StoreState {
  const store = emptyStore();
  let data: unknown;
  try {
    data = JSON.parse(raw ?? '');
  } catch {
    return store;
  }
  if (!isRecord(data) || data.version !== STORE_VERSION) return store;

  if (isRecord(data.quizBest)) {
    for (const [id, best] of Object.entries(data.quizBest)) if (isIntegerIn(best, 0, 100)) store.quizBest[id] = best;
  }
  if (isRecord(data.cards)) {
    for (const [id, card] of Object.entries(data.cards)) {
      if (!isRecord(card) || !isIntegerIn(card.box, 1, INTERVALS.length)) continue;
      if (typeof card.due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(card.due)) continue;
      store.cards[id] = { box: card.box, due: card.due };
    }
  }
  if (isRecord(data.deal)) {
    const { name, variant, card } = data.deal;
    if (typeof name === 'string') store.deal.name = name;
    if (VARIANTS.includes(variant as Variant)) store.deal.variant = variant as Variant;
    if (isRecord(card)) {
      for (const id of LETTER_IDS) {
        const entry = card[id];
        if (!isRecord(entry)) continue;
        if (isIntegerIn(entry.score, 0, MAX_SCORE)) store.deal.card[id].score = entry.score;
        if (typeof entry.evidence === 'string') store.deal.card[id].evidence = entry.evidence;
      }
    }
  }
  return store;
}
