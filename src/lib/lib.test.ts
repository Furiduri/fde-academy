import { describe, expect, it } from 'vitest';
import { assessCase, businessCase, stressed, type CaseInput } from './businessCase';
import { assessContact } from './champion';
import { circuitPath, nodeX } from './circuit';
import { fill, formatMxn } from './format';
import { bestLever, planFunnel, type FunnelInput } from './funnel';
import { rankAccounts, type Account } from './icp';
import { isDue, review, reviewResult, toDay } from './leitner';
import {
  emptyScorecard,
  LETTER_IDS,
  lettersOf,
  reportOf,
  statusOf,
  summarize,
  toMarkdown,
  type LetterId,
  type LetterText,
} from './meddpicc';
import { ruleOf, type MetricId, type Values } from './metrics';
import { sample, scorePercent } from './quiz';
import * as revenue from './revenue';
import {
  applyEffect,
  graphProblems,
  initialState,
  outcomeOf,
  resolveChoice,
  type Choice,
  type Scene,
} from './simulator';
import { emptyStore, parseStore } from './store';
import { pageDescription, pageTitle, structuredData, toScriptJson } from './seo';
import { parseTheme, toggleTheme } from './theme';
import { createSplitter, linkTerms, namesOf, searchTerms, type TermEntry } from './terms';

describe('circuit', () => {
  it('steps between nodes and ends at the right edge', () => {
    expect(circuitPath(3)).toBe('M0 70 H100 V30 H200 V70 H300');
    expect(circuitPath(0)).toBe('');
    expect(nodeX(0, 4)).toBe(12.5);
  });
});

describe('icp', () => {
  const account = (id: string, fit: 0 | 1 | 2, intent: 0 | 1 | 2): Account => ({
    id,
    name: id,
    summary: '',
    fit: [{ label: 'fit', value: fit }],
    intent: [{ label: 'intent', value: intent }],
  });
  const accounts = [account('a', 2, 0), account('b', 0, 2), account('c', 2, 2)];

  it('reorders when the weight changes and breaks ties by name', () => {
    const order = (weight: number) => rankAccounts(accounts, weight).map((r) => r.account.id);
    expect(order(80)).toEqual(['c', 'a', 'b']);
    expect(order(20)).toEqual(['c', 'b', 'a']);
    expect(order(50)).toEqual(['c', 'a', 'b']);
  });

  it('gives advice from fit and intent, not from the weighted total', () => {
    const advice = Object.fromEntries(rankAccounts(accounts, 100).map((r) => [r.account.id, r.advice]));
    expect(advice).toEqual({ a: 'nurture', b: 'verify', c: 'now' });
  });
});

describe('funnel', () => {
  const input: FunnelInput = {
    deals: 2,
    winRate: 25,
    meetingToOpportunity: 50,
    replyToMeeting: 40,
    replyRate: 4,
    replyUnit: 'sequence',
    messagesPerContact: 3,
  };

  it('works backwards from the target', () => {
    expect(planFunnel(input)).toEqual({
      deals: 2,
      opportunities: 8,
      meetings: 16,
      replies: 40,
      contacts: 1000,
      emails: 3000,
    });
  });

  it('changes contacts, not only emails, when the denominator is emails', () => {
    expect(planFunnel({ ...input, replyUnit: 'email' })).toMatchObject({ contacts: 334, emails: 1000 });
  });

  it.each([
    { winRate: 0 },
    { replyRate: 101 },
    { deals: 0 },
    { deals: 1.5 },
    { messagesPerContact: 0 },
    { winRate: NaN },
  ])('rejects %o', (patch) => expect(planFunnel({ ...input, ...patch })).toBeNull());
});

describe('best lever', () => {
  const input: FunnelInput = {
    deals: 2,
    winRate: 25,
    meetingToOpportunity: 50,
    replyToMeeting: 40,
    replyRate: 4,
    replyUnit: 'sequence',
    messagesPerContact: 3,
  };

  it('is the rate that saves the most emails', () =>
    expect(bestLever(input)).toEqual({ rate: 'replyRate', emailsBefore: 3000, emailsAfter: 2400 }));
  it('moves to another rate when the weakest one changes', () =>
    expect(bestLever({ ...input, replyRate: 80, winRate: 3 })?.rate).toBe('winRate'));
  it('does not exist when nothing can improve or the plan is invalid', () => {
    const perfect = { winRate: 100, meetingToOpportunity: 100, replyToMeeting: 100, replyRate: 100 };
    expect(bestLever({ ...input, ...perfect })).toBeNull();
    expect(bestLever({ ...input, winRate: 0 })).toBeNull();
  });
});

describe('business case', () => {
  const input: CaseInput = {
    invoicesPerMonth: 600,
    minutesPerInvoice: 10,
    hourlyCostMxn: 100,
    timeSavedPercent: 50,
    realizedPercent: 100,
    yearOneCostMxn: 30_000,
  };
  const assess = (patch: Partial<CaseInput>) => {
    const changed = { ...input, ...patch };
    return assessCase(businessCase(changed)!, businessCase(stressed(changed))!);
  };

  it('goes from hours to payback', () =>
    expect(businessCase(input)).toEqual({
      hoursPerMonth: 100,
      monthlyCost: 10_000,
      monthlySaving: 5_000,
      yearlySaving: 60_000,
      roi: 100,
      paybackMonths: 6,
    }));

  it('judges the case by its bad scenario', () => {
    expect(assess({})).toBe('solid');
    expect(assess({ yearOneCostMxn: 30_001 })).toBe('fragile');
    expect(assess({ yearOneCostMxn: 60_001 })).toBe('loss');
    expect(assess({ timeSavedPercent: 0 })).toBe('nothing');
  });

  it.each([{ yearOneCostMxn: 0 }, { timeSavedPercent: 101 }, { realizedPercent: 101 }, { hourlyCostMxn: NaN }])(
    'rejects %o',
    (patch) => expect(businessCase({ ...input, ...patch })).toBeNull(),
  );
});

describe('metric readings', () => {
  const retention = { start: 100, lost: 5, reduced: 5 };
  const loan = { arpa: 100, margin: 100, churnRate: 10 };
  it.each<[MetricId, Values, string]>([
    ['coverage', { pipeline: 400, target: 100, win: 25 }, 'enough'],
    ['coverage', { pipeline: 399, target: 100, win: 25 }, 'short'],
    ['nrr', { ...retention, expansion: 11 }, 'grows'],
    ['nrr', { ...retention, expansion: 10 }, 'flat'],
    ['nrr', { ...retention, expansion: 9 }, 'shrinks'],
    ['grr', retention, 'leaks'],
    ['grr', { start: 100, lost: 0, reduced: 0 }, 'whole'],
    ['payback', { cac: 1200, arpa: 100, margin: 100 }, 'fast'],
    ['payback', { cac: 1201, arpa: 100, margin: 100 }, 'slow'],
    ['ltv', { ...loan, cac: 333 }, 'healthy'],
    ['ltv', { ...loan, cac: 1000 }, 'tight'],
    ['ltv', { ...loan, cac: 1001 }, 'loses'],
    ['forecast', { actual: 100, forecast: 100 }, 'exact'],
    ['forecast', { actual: 100, forecast: 101 }, 'over'],
    ['forecast', { actual: 100, forecast: 99 }, 'under'],
  ])('%s of %o is %s', (id, values, expected) => {
    const { compute, assess } = ruleOf(id);
    const result = compute(values)!;
    expect(assess(result, values, result)).toBe(expected);
  });

  it('compares with the example when there is no threshold', () => {
    const { assess } = ruleOf('cac');
    expect([assess(1, {}, 1), assess(2, {}, 1), assess(1, {}, 2)]).toEqual(['same', 'up', 'down']);
  });

  it('has no coverage to judge without a win rate', () =>
    expect(ruleOf('coverage').compute({ pipeline: 1, target: 1, win: 0 })).toBeNull());
});

describe('review result', () => {
  it.each([
    [false, true, 1, 'missed'],
    [true, true, 1, 'retried'],
    [true, false, 1, 'started'],
    [true, false, 2, 'raised'],
  ] as const)('remembered %s, retry %s, box %i is %s', (remembered, retry, box, expected) =>
    expect(reviewResult(remembered, retry, box)).toBe(expected),
  );
});

describe('format', () => {
  it('fills the known keys and leaves the rest visible', () => expect(fill('{a} y {b}', { a: '1' })).toBe('1 y {b}'));
  it('writes pesos without decimals', () => expect(formatMxn(1234.4)).toBe('$1,234 MXN'));
});

describe('revenue', () => {
  it('matches the published worked examples', () => {
    expect(revenue.pipelineVelocity(150, 40_000, 28, 75)).toBeCloseTo(22_400);
    expect(revenue.requiredCoverage(25)).toBe(4);
    expect(revenue.netRevenueRetention(100_000, 5_000, 2_000, 8_000)).toBeCloseTo(101);
    expect(revenue.grossRevenueRetention(100_000, 5_000, 2_000)).toBeCloseTo(93);
    expect(revenue.forecastAccuracy(90_000, 100_000)).toBeCloseTo(88.89, 2);
  });

  it('computes acquisition cost, payback and lifetime value', () => {
    expect(revenue.customerAcquisitionCost(300_000, 10)).toBe(30_000);
    expect(revenue.cacPayback(30_000, 5_000, 75)).toBe(8);
    expect(revenue.lifetimeValue(5_000, 75, 2)).toBe(187_500);
    expect(revenue.pipelineCoverage(900, 300)).toBe(3);
    expect(revenue.returnOnInvestment(150, 100)).toBe(50);
  });

  it('returns null instead of Infinity or NaN', () => {
    expect(revenue.pipelineVelocity(1, 1, 1, 0)).toBeNull();
    expect(revenue.pipelineCoverage(1, 0)).toBeNull();
    expect(revenue.requiredCoverage(0)).toBeNull();
    expect(revenue.netRevenueRetention(100, 90, 20, 0)).toBeNull();
    expect(revenue.cacPayback(1, 1, 0)).toBeNull();
    expect(revenue.lifetimeValue(1, 1, 0)).toBeNull();
    expect(revenue.forecastAccuracy(0, 1)).toBeNull();
    expect(revenue.forecastAccuracy(NaN, 1)).toBeNull();
    expect(revenue.returnOnInvestment(1, 0)).toBeNull();
    expect(revenue.customerAcquisitionCost(-1, 1)).toBeNull();
  });

  it('never reports a negative accuracy', () => expect(revenue.forecastAccuracy(100, 500)).toBe(0));
});

describe('meddpicc', () => {
  const texts = Object.fromEntries(LETTER_IDS.map((id) => [id, { name: id, question: `ask ${id}` }])) as Record<
    LetterId,
    LetterText
  >;

  it('drops the right letters per variant', () => {
    expect(lettersOf('MEDDIC')).toHaveLength(6);
    expect(lettersOf('MEDDICC')).toContain('competition');
    expect(lettersOf('MEDDICC')).not.toContain('paperProcess');
    expect(lettersOf('MEDDPICC')).toHaveLength(8);
  });

  it('counts a score without evidence as zero and reports it', () => {
    const card = emptyScorecard();
    card.metrics = { score: 3, evidence: '  ' };
    card.champion = { score: 3, evidence: 'introduced us' };
    const summary = summarize(card, 'MEDDIC');
    expect(summary.percent).toBe(17);
    expect(summary.unsupported).toEqual(['metrics']);
    expect(summary.gaps).toContain('metrics');
    expect(summary.gaps).not.toContain('champion');
  });

  it('says how solid each letter is', () => {
    const status = (score: number, evidence = 'x') => statusOf({ score, evidence });
    expect([0, 1, 2, 3].map((score) => status(score))).toEqual([undefined, 'hint', 'confirmed', 'proven']);
    expect(status(3, ' ')).toBe('unsupported');
  });

  const names = ['none', 'hint', 'told', 'proven'];

  it('reports the score that counts and a question for every gap', () => {
    const card = emptyScorecard();
    card.metrics = { score: 3, evidence: ' measured ' };
    card.champion = { score: 3, evidence: '' };
    const { title, summary, rows } = reportOf(card, 'MEDDIC', ' ', texts, names);
    expect(title).toBe('Oportunidad sin nombre');
    expect(summary).toBe('Marco: MEDDIC. Evidencia reunida: 17 %.');
    expect(rows).toHaveLength(6);
    expect(rows[0]).toEqual({ id: 'metrics', name: 'metrics', score: '3/3, proven', evidence: 'measured' });
    expect(rows.at(-1)).toMatchObject({ score: '0/3, none', evidence: 'Sin evidencia', question: 'ask champion' });
  });

  it('exports a table that survives pipes and line breaks', () => {
    const card = emptyScorecard();
    card.metrics = { score: 2, evidence: 'a | b\nc' };
    const markdown = toMarkdown(reportOf(card, 'MEDDPICC', 'Norte', texts, names));
    expect(markdown).toContain('# Norte');
    expect(markdown).toContain('| metrics | 2/3, told | a \\| b c |');
    expect(markdown).toContain('- champion: ask champion');
    expect(markdown).not.toContain('- metrics:');
  });
});

describe('champion', () => {
  it('separates champion, coach and contact by trait', () => {
    expect(assessContact({ power: 'yes', stake: 'yes', sells: 'yes' })).toBe('champion');
    expect(assessContact({ power: 'no', stake: 'yes', sells: 'yes' })).toBe('coach');
    expect(assessContact({ power: 'yes', stake: 'yes', sells: 'no' })).toBe('contact');
    expect(assessContact({ power: 'unknown', stake: 'yes', sells: 'yes' })).toBe('unproven');
  });
});

describe('simulator', () => {
  const scene = (id: string, ...next: string[]): Scene => ({
    id,
    stage: '',
    speaker: '',
    situation: '',
    line: '',
    choices: next.map((target) => ({ text: '', verdict: 'good', feedback: '', why: '', next: target })),
  });

  it('detects missing scenes, dead ends, cycles and orphans', () => {
    expect(graphProblems([scene('a', 'end')], 'a')).toEqual([]);
    expect(graphProblems([scene('a', 'x')], 'a')).toEqual(['missing scene: x']);
    expect(graphProblems([scene('a')], 'a')).toEqual(['dead end: a']);
    expect(graphProblems([scene('a', 'b'), scene('b', 'a')], 'a')).toEqual(['cycle: a > b > a']);
    expect(graphProblems([scene('a', 'end'), scene('b', 'end')], 'a')).toEqual(['unreachable: b']);
  });

  it('clamps effects and never mutates the previous state', () => {
    const before = initialState();
    const after = applyEffect(before, { trust: -9, letters: { metrics: 9 } });
    expect(after).toEqual({ trust: 0, letters: { metrics: 3 } });
    expect(before).toEqual({ trust: 2, letters: {} });
    expect(outcomeOf(after, LETTER_IDS)).toBe('lost');
  });

  it('falls back when a choice needs evidence the player never gathered', () => {
    const otherwise = { verdict: 'partial', feedback: '', why: '' } as const;
    const choice: Choice = {
      text: '',
      verdict: 'good',
      feedback: '',
      why: '',
      needs: { letter: 'metrics', otherwise },
      next: 'end',
    };
    expect(resolveChoice(initialState(), choice)).toBe(otherwise);
    expect(resolveChoice({ trust: 2, letters: { metrics: 1 } }, choice)).toBe(choice);
  });
});

describe('quiz', () => {
  const questions = [1, 2].map((n) => ({
    id: `q${n}`,
    prompt: '',
    options: [
      { text: '', why: '' },
      { text: '', why: '', correct: true },
    ],
  }));

  it('scores answers and treats a missing one as wrong', () => {
    expect(scorePercent(questions, { q1: 1, q2: 0 })).toBe(50);
    expect(scorePercent(questions, { q1: 1 })).toBe(50);
    expect(scorePercent([], {})).toBe(0);
  });

  it('samples without repeats or changes to the original', () => {
    const items = [1, 2, 3, 4, 5];
    expect(new Set(sample(items, 4)).size).toBe(4);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('leitner', () => {
  const today = new Date(2026, 11, 31, 23, 30);

  it('moves up on a hit, back to the first box on a miss, and crosses the year', () => {
    expect(review(undefined, true, today)).toEqual({ box: 1, due: '2027-01-01' });
    expect(review({ box: 5, due: '' }, true, today)).toEqual({ box: 5, due: '2027-01-16' });
    expect(review({ box: 4, due: '' }, false, today)).toEqual({ box: 1, due: '2027-01-01' });
  });

  it('knows what is due', () => {
    expect(isDue(undefined, today)).toBe(true);
    expect(isDue({ box: 1, due: toDay(today) }, today)).toBe(true);
    expect(isDue({ box: 1, due: '2027-01-01' }, today)).toBe(false);
  });
});

describe('terms', () => {
  const entry = (id: string, term: string, spanish = '', definition = '', aliases?: string[]): TermEntry => ({
    id,
    term,
    spanish,
    definition,
    aliases,
  });
  const terms = [
    entry('ae', 'AE (Account Executive)', 'Ejecutivo de cuenta'),
    entry('cac', 'CAC', 'Costo de adquirir un cliente'),
    entry('payback', 'CAC payback', 'Recuperación del CAC'),
    entry('buyer', 'Economic Buyer', 'Comprador económico', 'Puede traer fondos.', ['comprador económico']),
    entry('map', 'MAP', 'Plan'),
    entry('pilot', 'Pilot', 'Piloto', 'Prueba corta.', ['piloto']),
    entry('sdr', 'SDR / BDR', 'Desarrollo de ventas'),
  ];
  const split = createSplitter(terms);
  const marked = (text: string) =>
    split(text).flatMap(({ text: part, termId }) => (termId ? [`${termId}:${part}`] : []));

  it('knows every name of a term, the short one first', () => {
    expect(namesOf(terms[0])).toEqual(['AE', 'Account Executive']);
    expect(namesOf(terms[6])).toEqual(['SDR', 'BDR']);
    expect(namesOf(terms[5])).toEqual(['Pilot', 'piloto']);
  });

  it('keeps the whole text', () => {
    const text = 'El CAC payback, y los pilotos.';
    expect(
      split(text)
        .map((segment) => segment.text)
        .join(''),
    ).toBe(text);
  });

  it('prefers the longest name, takes plurals and respects word limits', () => {
    expect(marked('CAC payback y CAC')).toEqual(['payback:CAC payback', 'cac:CAC']);
    expect(marked('Los Pilotos y los BDRs')).toEqual(['pilot:Pilotos', 'sdr:BDRs']);
    expect(marked('CACAO, pilotó y opilotos')).toEqual([]);
  });

  it('needs capitals for an acronym, and marks each name once', () => {
    expect(marked('Pilot, piloto y piloto')).toEqual(['pilot:Pilot', 'pilot:piloto']);
    expect(marked('un map, el MAP y otro MAP')).toEqual(['map:MAP']);
  });

  it('links rendered HTML without touching tags, links, headings or islands', () => {
    const link = ({ text, termId }: { text: string; termId: string }) => `[${termId}|${text}]`;
    const html =
      '<h3>CAC</h3><a title="x > CAC" href="/CAC">CAC</a><p data-x="CAC">Un <b>CAC</b> y CAC.</p>' +
      '<astro-island><p>MAP</p></astro-island><script>MAP</script><!-- MAP --><p>MAP</p>';
    expect(linkTerms(html, split, link)).toBe(
      '<h3>CAC</h3><a title="x > CAC" href="/CAC">CAC</a><p data-x="CAC">Un <b>[cac|CAC]</b> y CAC.</p>' +
        '<astro-island><p>MAP</p></astro-island><script>MAP</script><!-- MAP --><p>[map|MAP]</p>',
    );
  });

  const found = (query: string) => searchTerms(terms, query).map(({ id }) => id);
  it('searches without accents, case or word order', () => {
    expect(found('ECONOMICO comprador')).toEqual(['buyer']);
    expect(found('')).toHaveLength(terms.length);
    expect(found('comprador piloto')).toEqual([]);
  });
  it('puts the closest name first and ignores the middle of other words', () => {
    expect(found('cac')).toEqual(['cac', 'payback']);
    expect(found('payback')).toEqual(['payback']);
    expect(found('ae')).toEqual(['ae']);
  });
});

describe('seo', () => {
  const site = new URL('https://example.com');
  const page = { title: 'RevOps', description: 'About RevOps', path: '/revops/' };
  const types = (data: Record<string, unknown>) => (data['@graph'] as { '@type': string }[]).map((n) => n['@type']);

  it('rejects titles and descriptions that search results would cut', () => {
    expect(pageTitle('a'.repeat(46))).toHaveLength(60);
    expect(() => pageTitle('a'.repeat(47))).toThrow('60');
    expect(pageDescription('a'.repeat(160))).toHaveLength(160);
    expect(() => pageDescription('a'.repeat(161))).toThrow('160');
  });
  it('describes the home, a tool and a lesson', () => {
    expect(types(structuredData({ ...page, path: '/' }, site))).toEqual(['WebSite']);
    expect(types(structuredData(page, site))).toEqual(['WebSite', 'BreadcrumbList']);
    const lesson = structuredData({ ...page, teaches: ['x'] }, site);
    expect(types(lesson)).toEqual(['WebSite', 'BreadcrumbList', 'LearningResource']);
    expect(JSON.stringify(lesson)).toContain('"url":"https://example.com/revops/"');
  });
  it('cannot close the script tag it is written in', () => {
    const json = toScriptJson({ a: '</script>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({ a: '</script>' });
  });
});

describe('theme', () => {
  it('switches what the person sees, and follows the system again when both match', () => {
    expect(toggleTheme(null, 'light')).toBe('dark');
    expect(toggleTheme('dark', 'light')).toBeNull();
    expect(toggleTheme(null, 'dark')).toBe('light');
    expect(toggleTheme('light', 'dark')).toBeNull();
    expect(toggleTheme('dark', 'dark')).toBe('light');
  });
  it('ignores unknown stored values', () => {
    expect(['dark', 'light', 'blue', '', null, undefined].map(parseTheme)).toEqual([
      'dark',
      'light',
      null,
      null,
      null,
      null,
    ]);
  });
});

describe('store', () => {
  it('falls back to an empty store on missing, corrupt or foreign data', () => {
    for (const raw of [null, '', '{', '[]', 'null', '{"version":99}']) expect(parseStore(raw)).toEqual(emptyStore());
  });

  it('keeps valid fields and drops invalid ones', () => {
    const store = parseStore(
      JSON.stringify({
        version: 1,
        quizBest: { revops: 80, bad: 900 },
        cards: { ok: { box: 2, due: '2026-12-30' }, bad: { box: 9, due: 'x' } },
        deal: { name: 'Norte', variant: 'NOPE', card: { metrics: { score: 7, evidence: 'e' }, champion: null } },
      }),
    );
    expect(store.quizBest).toEqual({ revops: 80 });
    expect(Object.keys(store.cards)).toEqual(['ok']);
    expect(store.deal.name).toBe('Norte');
    expect(store.deal.variant).toBe('MEDDPICC');
    expect(store.deal.card.metrics).toEqual({ score: 0, evidence: 'e' });
  });

  it('round-trips', () => {
    const store = emptyStore();
    store.quizBest.meddpicc = 100;
    expect(parseStore(JSON.stringify(store))).toEqual(store);
  });
});
