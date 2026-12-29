import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { businessCase, type CaseInput } from '@/lib/businessCase';
import { fill, formatNumber } from '@/lib/format';
import { planFunnel, type FunnelInput } from '@/lib/funnel';
import { LETTER_IDS } from '@/lib/meddpicc';
import { ruleOf } from '@/lib/metrics';
import { namesOf, searchTerms } from '@/lib/terms';
import {
  applyEffect,
  END,
  graphProblems,
  initialState,
  outcomeOf,
  resolveChoice,
  type DealState,
  type Outcome,
} from '@/lib/simulator';
import { caseTotals } from './case';
import { glossary, reviewCards } from './glossary';
import { businessCaseLab, funnelLab, opsLab, revenueLab, rolesLab, type Field } from './labs';
import { MODULE_SLUGS, modules, moduleList } from './modules';
import { allQuestions, quizzes } from './quizzes';
import { myths, resources } from './resources';
import { routeStages } from './route';
import { simulatorLab } from './simulator';
import { sources } from './sources';

const { first: FIRST_SCENE, scenes } = simulatorLab;
const SRC = join(import.meta.dirname, '..');
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(ts|vue|astro|css|json)$/.test(file))
  .map((file) => ({ file, text: readFileSync(join(SRC, file), 'utf8') }));
const page = (slug: string): string => readFileSync(join(SRC, 'pages', `${slug}.astro`), 'utf8');
const citedIn = (text: string): string[] =>
  [...text.matchAll(/<Cite[^>]*?ids=\{\[([^\]]*)\]\}/g)].flatMap((m) =>
    [...m[1].matchAll(/'([^']+)'/g)].map((id) => id[1]),
  );

const unique = (ids: string[]): void => expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);

// Low quality or anonymous sites that must never back a claim here.
const BLOCKED = [
  'thesellerreport',
  'rework.com',
  'paraform.com',
  'supered.io',
  'dealhub.io',
  'klipfolio.com',
  'revenuegrid.com',
  'saleshood.com',
  'dock.us',
  'builtin.com',
  'wikipedia.org',
];

describe('sources', () => {
  const cited = [
    ...allQuestions.flatMap((q) => q.sourceIds ?? []),
    ...glossary.flatMap((t) => t.sourceIds ?? []),
    ...myths.flatMap((m) => m.sourceIds),
    ...moduleList.flatMap((m) => m.sourceIds),
    ...files.flatMap(({ text }) => citedIn(text)),
  ];

  it('resolves every cited id', () => expect(cited.filter((id) => !(id in sources))).toEqual([]));
  it('has no source that nobody cites', () =>
    expect(Object.keys(sources).filter((id) => !cited.includes(id as never))).toEqual([]));
  it('uses unique https urls', () => {
    const urls = Object.values(sources).map((s) => s.url);
    unique(urls);
    expect([...urls, ...resources.map((r) => r.url)].filter((url) => !url.startsWith('https://'))).toEqual([]);
  });

  it('has no blocked domain and no pending source anywhere in src', () => {
    const pending = ['TODO', 'SOURCE'].join('-');
    const hits = files
      .filter(({ file }) => !file.endsWith('data.test.ts'))
      .flatMap(({ file, text }) =>
        [...BLOCKED, pending].filter((bad) => text.includes(bad)).map((bad) => `${file}: ${bad}`),
      );
    expect(hits).toEqual([]);
  });
});

describe('module pages', () => {
  it.each(MODULE_SLUGS)('%s cites exactly the sources it lists', (slug) => {
    expect([...new Set(citedIn(page(slug)))].sort()).toEqual([...modules[slug].sourceIds].sort());
  });
  it.each(MODULE_SLUGS)('%s renders every lesson once, in order', (slug) => {
    const rendered = [...page(slug).matchAll(/<Lesson[^>]*? id="([^"]+)"/g)].map((m) => m[1]);
    expect(rendered).toEqual(modules[slug].lessons.map((lesson) => lesson.id));
  });
});

describe('quizzes', () => {
  it('has unique ids and 5 or 6 questions per module', () => {
    unique(allQuestions.map((q) => q.id));
    for (const slug of MODULE_SLUGS) expect([5, 6]).toContain(quizzes[slug].length);
  });
  it('has exactly one correct option and explains all of them', () => {
    for (const q of allQuestions) {
      expect(
        q.options.filter((o) => o.correct),
        q.id,
      ).toHaveLength(1);
      expect(
        q.options.every((o) => o.text && o.why),
        q.id,
      ).toBe(true);
    }
  });
  it('spreads the correct answer over all positions', () => {
    for (const slug of MODULE_SLUGS) {
      expect(new Set(quizzes[slug].map((q) => q.options.findIndex((o) => o.correct))).size, slug).toBe(3);
    }
  });
});

describe('simulator', () => {
  /** Every complete way to play: final state and number of decisions. */
  const plays: { state: DealState; steps: number; mistakes: number; chance: number }[] = [];
  const walk = (id: string, state: DealState, steps: number, mistakes: number, chance: number): void => {
    if (id === END) {
      plays.push({ state, steps, mistakes, chance });
      return;
    }
    const { choices } = scenes.find((s) => s.id === id)!;
    for (const choice of choices) {
      const effect = resolveChoice(state, choice);
      const missed = effect.verdict === 'good' ? 0 : 1;
      walk(choice.next, applyEffect(state, effect), steps + 1, mistakes + missed, chance / choices.length);
    }
  };
  walk(FIRST_SCENE, initialState(), 0, 0, 1);
  const signed = plays.filter((p) => outcomeOf(p.state, LETTER_IDS) === 'signed');

  it('is playable from start to end', () => expect(graphProblems(scenes, FIRST_SCENE)).toEqual([]));
  it('takes 6 to 8 decisions and reaches every outcome', () => {
    const steps = plays.map((p) => p.steps);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(6);
    expect(Math.max(...steps)).toBeLessThanOrEqual(8);
    const outcomes = new Set<Outcome>(plays.map((p) => outcomeOf(p.state, LETTER_IDS)));
    expect([...outcomes].sort()).toEqual(['lost', 'signed', 'stalled']);
  });
  it('lets a player earn all eight letters', () =>
    expect(plays.some((p) => LETTER_IDS.every((id) => (p.state.letters[id] ?? 0) > 0))).toBe(true));
  it('forgives one mistake but not careless play', () => {
    expect(signed.filter((p) => p.mistakes <= 1)).toHaveLength(plays.filter((p) => p.mistakes <= 1).length);
    expect(signed.reduce((sum, p) => sum + p.chance, 0)).toBeLessThan(0.05);
  });
  it('never gives the answer away by position or length', () => {
    const goodIndexes = scenes.map((s) => s.choices.findIndex((c) => c.verdict === 'good'));
    expect(new Set(goodIndexes)).toEqual(new Set([0, 1, 2]));
    const longest = scenes.filter((s) => {
      const length = Math.max(...s.choices.map((c) => c.text.length));
      return s.choices.some((c) => c.verdict === 'good' && c.text.length === length);
    });
    expect(longest.length).toBeLessThanOrEqual(scenes.length / 3);
  });
  it('explains every option and agrees with its own verdict', () => {
    const effects = scenes.flatMap((s) => s.choices.flatMap((c) => [c, ...(c.needs ? [c.needs.otherwise] : [])]));
    expect(effects.filter((e) => e.why.length < 40)).toEqual([]);
    expect(effects.filter((e) => e.verdict === 'good' && (e.trust ?? 0) < 1)).toEqual([]);
    expect(effects.filter((e) => e.verdict === 'bad' && (e.trust ?? 0) > 0)).toEqual([]);
    expect(scenes.filter((s) => s.choices.filter((c) => c.verdict === 'good').length !== 1)).toEqual([]);
  });
});

describe('sorting labs', () => {
  const tasks = [...opsLab.tasks, ...rolesLab.tasks];
  it('gives every option its own reason', () => {
    const reasons = tasks.flatMap((t) => Object.values(t.why));
    unique(reasons);
    expect(reasons.filter((why) => why.length < 40)).toEqual([]);
  });
  it('never marks the answer as partly right', () =>
    expect(tasks.filter((t) => t.near?.includes(t.answer))).toEqual([]));
});

describe('calculators', () => {
  const startOf = (fields: Field[]) => Object.fromEntries(fields.map(({ key, value }) => [key, value]));
  const values = startOf(revenueLab.fields);

  it.each(revenueLab.metrics)('$id has a result and a text for every reading', ({ id, inputs, steps, readings }) => {
    const rule = ruleOf(id);
    const used = Object.fromEntries(inputs.map((key) => [key, values[key]]));
    const quotable = Object.keys({ ...used, ...rule.derive?.(used) });
    const shown = Object.fromEntries(quotable.map((key) => [key, '1']));
    const result = rule.compute(used);
    expect(result, 'its inputs are enough to compute it').not.toBeNull();
    expect(Object.keys(readings).sort()).toEqual([...rule.readings].sort());
    expect(rule.readings).toContain(rule.assess(result!, used, result!));
    for (const text of [steps, ...Object.values(readings).map(({ why }) => why)])
      expect(fill(text, shown)).not.toMatch(/[{}]/);
  });

  it('starts every calculator with values that work', () => {
    expect(planFunnel({ ...startOf(funnelLab.fields), replyUnit: 'sequence' } as FunnelInput)).not.toBeNull();
    expect(businessCase(startOf(businessCaseLab.fields) as unknown as CaseInput)?.roi).toBe(caseTotals.roiPercent);
  });

  it('shows in each preset the rate it applies', () => {
    for (const { detail, rate } of funnelLab.presets) expect(detail).toContain(`${formatNumber(rate, 2)} %`);
  });
});

describe('other content', () => {
  it('has unique ids', () => {
    unique(glossary.map((t) => t.id));
    unique(opsLab.tasks.map((t) => t.id));
    unique(rolesLab.tasks.map((t) => t.id));
    unique(myths.map((m) => m.id));
    unique(routeStages.map((s) => s.id));
  });
  it('keeps the glossary in alphabetical order', () => {
    const terms = glossary.map((t) => t.term);
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b, 'es')));
  });
  it('gives each name to a single term, and finds the term by it', () => {
    unique(glossary.flatMap(namesOf).map((name) => name.toLowerCase()));
    for (const term of glossary)
      for (const name of namesOf(term)) expect(searchTerms(glossary, name)[0].id, name).toBe(term.id);
  });
  it('defines every acronym the site uses', () => {
    const known = new Set([
      ...glossary.flatMap(namesOf).flatMap((name) => name.split(/[^A-Z0-9]+/)),
      // Companies and institutions, and words nobody needs to look up.
      ...['AWS', 'IBM', 'IA', 'TI', 'CE', 'EE', 'UU', 'PDF', 'MXN', 'II'],
    ]);
    const isText = (file: string): boolean => /^(pages|content)\b/.test(file) && !/sources\.json|robots/.test(file);
    const acronyms = files
      .filter(({ file }) => isText(file))
      .flatMap(({ file, text }) =>
        // Page code, comments and tags are not text.
        [...text.replace(/^---[\s\S]*?---|<[^>]*>|\{\/\*.*?\*\/\}/g, ' ').matchAll(/\b[A-Z]{2,}\b/g)]
          .filter(([acronym]) => !known.has(acronym))
          .map(([acronym]) => `${file}: ${acronym}`),
      );
    expect([...new Set(acronyms)]).toEqual([]);
  });
  it('has review cards for every module', () =>
    expect(new Set(reviewCards.map((c) => c.module)).size).toBe(MODULE_SLUGS.length));
  it('covers all eight letters along the route', () =>
    expect(new Set(routeStages.flatMap((s) => s.letters)).size).toBe(LETTER_IDS.length));
  it('matches the case figures quoted in the simulator and the quizzes', () =>
    expect(caseTotals).toMatchObject({ hoursPerMonth: 800, monthlyCostMxn: 144_000, yearlySavingMxn: 1_036_800 }));
});
