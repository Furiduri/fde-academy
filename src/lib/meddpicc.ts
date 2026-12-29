export const LETTER_IDS = [
  'metrics',
  'economicBuyer',
  'decisionCriteria',
  'decisionProcess',
  'paperProcess',
  'identifyPain',
  'champion',
  'competition',
] as const;

export type LetterId = (typeof LETTER_IDS)[number];

export const VARIANTS = ['MEDDIC', 'MEDDICC', 'MEDDPICC'] as const;
export type Variant = (typeof VARIANTS)[number];

export interface Entry {
  score: number;
  evidence: string;
}

export type Scorecard = Record<LetterId, Entry>;

export const MAX_SCORE = 3;

const EXCLUDED: Record<Variant, LetterId[]> = {
  MEDDIC: ['paperProcess', 'competition'],
  MEDDICC: ['paperProcess'],
  MEDDPICC: [],
};

export const lettersOf = (variant: Variant): LetterId[] => LETTER_IDS.filter((id) => !EXCLUDED[variant].includes(id));

export function emptyScorecard(): Scorecard {
  return Object.fromEntries(LETTER_IDS.map((id) => [id, { score: 0, evidence: '' }])) as Scorecard;
}

/** A score without written evidence is an opinion, so it counts as zero. */
export const effectiveScore = (entry: Entry): number => (entry.evidence.trim() === '' ? 0 : entry.score);

export const ENTRY_STATUSES = ['unsupported', 'hint', 'confirmed', 'proven'] as const;
export type EntryStatus = (typeof ENTRY_STATUSES)[number];

/** How solid a letter is, or undefined while it has no score. */
export function statusOf(entry: Entry): EntryStatus | undefined {
  if (entry.score === 0) return undefined;
  if (effectiveScore(entry) === 0) return 'unsupported';
  return entry.score === MAX_SCORE ? 'proven' : entry.score === 1 ? 'hint' : 'confirmed';
}

export interface Summary {
  percent: number;
  /** Letters below 2, weakest first. */
  gaps: LetterId[];
  /** Letters scored above zero with no evidence behind them. */
  unsupported: LetterId[];
}

export function summarize(card: Scorecard, variant: Variant): Summary {
  const letters = lettersOf(variant);
  const total = letters.reduce((acc, id) => acc + effectiveScore(card[id]), 0);
  return {
    percent: Math.round((total / (letters.length * MAX_SCORE)) * 100),
    gaps: letters
      .filter((id) => effectiveScore(card[id]) < 2)
      .sort((a, b) => effectiveScore(card[a]) - effectiveScore(card[b])),
    unsupported: letters.filter((id) => card[id].score > 0 && card[id].evidence.trim() === ''),
  };
}

export interface LetterText {
  name: string;
  question: string;
}

export interface ReportRow {
  id: LetterId;
  name: string;
  /** The score that counts, such as "2/3, Confirmado". */
  score: string;
  evidence: string;
  /** What to ask next; absent once the letter is solid. */
  question?: string;
}

export interface Report {
  title: string;
  /** Framework and evidence gathered. */
  summary: string;
  rows: ReportRow[];
}

/** The scorecard ready to share. The Markdown copy and the printed page both use it. */
export function reportOf(
  card: Scorecard,
  variant: Variant,
  dealName: string,
  texts: Record<LetterId, LetterText>,
  scoreNames: string[],
): Report {
  const { percent, gaps } = summarize(card, variant);
  return {
    title: dealName.trim() || 'Oportunidad sin nombre',
    summary: `Marco: ${variant}. Evidencia reunida: ${percent} %.`,
    rows: lettersOf(variant).map((id) => {
      const score = effectiveScore(card[id]);
      return {
        id,
        name: texts[id].name,
        score: `${score}/${MAX_SCORE}, ${scoreNames[score]}`,
        evidence: card[id].evidence.trim() || 'Sin evidencia',
        question: gaps.includes(id) ? texts[id].question : undefined,
      };
    }),
  };
}

export function toMarkdown({ title, summary, rows }: Report): string {
  // Pipes and line breaks would split the table cell.
  const cell = (text: string): string => text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
  const questions = rows.filter(({ question }) => question).map(({ name, question }) => `- ${name}: ${question}`);
  return [
    `# ${title}`,
    '',
    summary,
    '',
    '| Elemento | Puntaje | Evidencia |',
    '| --- | --- | --- |',
    ...rows.map(({ name, score, evidence }) => `| ${name} | ${score} | ${cell(evidence)} |`),
    '',
    '## Siguientes preguntas',
    '',
    ...(questions.length > 0 ? questions : ['- Sin huecos abiertos.']),
    '',
  ].join('\n');
}
