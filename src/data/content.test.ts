// JSON has no compiler: this is what catches a typo in a content file.
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { CASE_READINGS } from '@/lib/businessCase';
import { RATES } from '@/lib/funnel';
import { REVIEW_RESULTS } from '@/lib/leitner';
import { ENTRY_STATUSES, LETTER_IDS, MAX_SCORE } from '@/lib/meddpicc';
import { METRIC_IDS } from '@/lib/metrics';
import { MODULE_SLUGS } from './modules';

const CONTENT = join(import.meta.dirname, '../content');
const files = globSync('**/*.json', { cwd: CONTENT }).map((file) => file.replaceAll('\\', '/'));
const read = (file: string): unknown => JSON.parse(readFileSync(join(CONTENT, file), 'utf8'));

const text = z.string().trim().min(1);
const texts = z.array(text).min(1);
const letter = z.enum(LETTER_IDS);
const slug = z.enum(MODULE_SLUGS);
const value = z.literal([0, 1, 2]);

const effect = z.strictObject({
  verdict: z.enum(['good', 'partial', 'bad']),
  feedback: text,
  why: text,
  trust: z.int().optional(),
  letters: z.partialRecord(letter, z.int().positive()).optional(),
});

const sortLab = z
  .strictObject({
    title: text.optional(),
    note: text,
    labels: z.record(text, text),
    tasks: z.array(z.strictObject({ id: text, text, answer: text, near: texts.optional(), why: z.record(text, text) })),
  })
  .refine(
    ({ labels, tasks }) => {
      const options = Object.keys(labels).sort().join();
      return tasks.every(
        ({ answer, near = [], why }) =>
          Object.keys(why).sort().join() === options && [answer, ...near].every((option) => option in labels),
      );
    },
    { error: 'every task needs one reason per label, and answers that are labels' },
  );

const signals = z.array(value).length(3);
const signalTexts = z.array(z.strictObject({ label: text, why: text })).length(3);
const reading = z.strictObject({ tone: z.enum(['good', 'partial', 'bad', 'tip']), title: text, why: text });
const field = z.strictObject({
  key: text,
  label: text,
  unit: text.optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional(),
  value: z.number().optional(),
});
const rateUnit = z.enum(['sequence', 'email']);

const schemas: Record<string, z.ZodType> = {
  'case.json': z.strictObject({
    company: text,
    invoicesPerMonth: z.number().positive(),
    minutesPerInvoice: z.number().positive(),
    hourlyCostMxn: z.number().positive(),
    timeSavedPercent: z.number().min(0).max(100),
    yearOneCostMxn: z.number().positive(),
  }),
  'glossary.json': z.array(
    z.strictObject({
      id: text,
      term: text,
      spanish: text,
      aliases: texts.optional(),
      definition: text,
      module: slug,
      prompt: text.optional(),
      sourceIds: texts.optional(),
    }),
  ),
  'letters.json': z.record(
    letter,
    z.strictObject({
      mark: text,
      name: text,
      spanish: text,
      meaning: text,
      question: text,
      weak: text,
      strong: text,
    }),
  ),
  'myths.json': z.array(z.strictObject({ id: text, claim: text, reality: text, sourceIds: texts })),
  'resources.json': z.array(
    z.strictObject({
      title: text,
      author: text,
      url: z.url(),
      format: z.enum(['Artículo', 'Curso', 'Guía', 'Libro', 'Podcast']),
      language: text,
      cost: text,
      why: text,
    }),
  ),
  'route.json': z.array(
    z.strictObject({
      id: text,
      name: text,
      owner: text,
      fde: text,
      artifact: text,
      letters: z.array(letter).min(1),
      module: slug,
    }),
  ),
  'source-labels.json': z.strictObject({
    trust: z.record(z.enum(['official', 'reference', 'vendor']), z.strictObject({ label: text, meaning: text })),
    kind: z.record(z.enum(['primary', 'secondary', 'disputed']), text),
  }),
  'sources.json': z.record(
    text,
    z.strictObject({
      title: text,
      publisher: text,
      url: z.url(),
      kind: z.enum(['primary', 'secondary', 'disputed']),
      trust: z.enum(['official', 'reference', 'vendor']),
      note: text.optional(),
    }),
  ),
  'labs/champion.json': z.strictObject({
    traits: z
      .array(
        z.strictObject({
          id: z.enum(['power', 'stake', 'sells']),
          question: text,
          hint: text,
          why: z.record(z.enum(['yes', 'no', 'unknown']), text),
        }),
      )
      .length(3),
    verdicts: z.record(z.enum(['champion', 'coach', 'contact', 'unproven']), reading.extend({ next: text })),
  }),
  'labs/business-case.json': z.strictObject({
    fields: z.array(field).length(6),
    readings: z.record(z.enum(CASE_READINGS), reading),
  }),
  'labs/flashcards.json': z.strictObject({ readings: z.record(z.enum(REVIEW_RESULTS), reading) }),
  'labs/funnel.json': z.strictObject({
    fields: z.array(field.required({ value: true })).length(6),
    units: z.record(rateUnit, z.strictObject({ label: text, why: text })),
    presets: z.array(z.strictObject({ name: text, detail: text, rate: z.number().positive(), unit: rateUnit })),
    levers: z.record(z.enum(RATES), z.strictObject({ name: text, why: text })),
  }),
  'labs/revenue.json': z.strictObject({
    fields: z.array(field.required({ value: true })),
    metrics: z
      .array(
        z.strictObject({
          id: z.enum(METRIC_IDS),
          name: text,
          formula: text,
          inputs: texts,
          steps: text,
          result: text.includes('{result}'),
          digits: z.int().min(0),
          readings: z.record(text, reading),
        }),
      )
      .length(METRIC_IDS.length),
  }),
  'labs/scorecard.json': z.strictObject({
    scores: texts.length(MAX_SCORE + 1),
    statuses: z.record(z.enum(ENTRY_STATUSES), reading),
  }),
  'labs/icp-accounts.json': z.strictObject({
    signals: z.strictObject({ fit: signalTexts, intent: signalTexts }),
    advice: z.record(z.enum(['now', 'nurture', 'verify', 'skip']), reading),
    accounts: z.array(z.strictObject({ id: text, name: text, summary: text, fit: signals, intent: signals })),
  }),
  'labs/ops-tasks.json': sortLab,
  'labs/roles.json': sortLab,
  'labs/simulator.json': z.strictObject({
    first: text,
    verdicts: z.record(z.enum(['good', 'partial', 'bad']), text),
    scenes: z.array(
      z.strictObject({
        id: text,
        stage: text,
        speaker: text,
        situation: text,
        line: text,
        choices: z.array(
          effect.extend({ text, next: text, needs: z.strictObject({ letter, otherwise: effect }).optional() }),
        ),
      }),
    ),
    outcomes: z.record(z.enum(['signed', 'stalled', 'lost']), z.strictObject({ title: text, text })),
  }),
  ...Object.fromEntries(
    MODULE_SLUGS.flatMap((id) => [
      [
        `modules/${id}.json`,
        z.strictObject({
          slug: z.literal(id),
          name: text,
          headline: text,
          summary: text,
          seo: z.strictObject({ title: text, description: text }),
          outcomes: texts,
          lessons: z.array(z.strictObject({ id: text, title: text })),
          phrases: z.array(z.strictObject({ en: text, es: text })),
          mistakes: z.array(z.strictObject({ wrong: text, better: text })),
          practice: z.strictObject({ title: text, steps: texts }),
          sourceIds: texts,
        }),
      ],
      [
        `quizzes/${id}.json`,
        z.array(
          z.strictObject({
            id: text,
            prompt: text,
            options: z.array(z.strictObject({ text, why: text, correct: z.literal(true).optional() })).length(3),
            sourceIds: texts.optional(),
          }),
        ),
      ],
    ]),
  ),
};

describe('content files', () => {
  it('has a schema for every file and a file for every schema', () =>
    expect([...files].sort()).toEqual(Object.keys(schemas).sort()));
  it.each(files)('%s matches its schema', (file) => {
    const result = schemas[file].safeParse(read(file));
    expect(result.success ? '' : z.prettifyError(result.error)).toBe('');
  });
});
