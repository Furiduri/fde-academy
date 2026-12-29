// Rules of the revenue calculators: how each metric is computed and which
// reading its result deserves. Names, labels and texts live in the content.
import * as revenue from './revenue';

export type Values = Record<string, number>;

export interface MetricRule {
  /** Every reading `assess` can return. */
  readings: readonly string[];
  compute: (values: Values) => number | null;
  /** `start` is the result with the example values. */
  assess: (result: number, values: Values, start: number) => string;
  /** Extra numbers its texts can quote. */
  derive?: (values: Values) => Values;
}

const rule = <Key extends string>(
  readings: readonly Key[],
  compute: MetricRule['compute'],
  assess: (result: number, values: Values, start: number) => Key,
): MetricRule => ({ readings, compute, assess });

const TREND = ['same', 'up', 'down'] as const;
const trend = (result: number, _values: Values, start: number): (typeof TREND)[number] =>
  result === start ? 'same' : result > start ? 'up' : 'down';

const metricRules = {
  velocity: rule(TREND, (v) => revenue.pipelineVelocity(v.opportunities, v.deal, v.win, v.days), trend),
  coverage: {
    ...rule(
      ['enough', 'short'],
      // The win rate does not change the ratio, but without it there is nothing to compare against.
      (v) => (revenue.requiredCoverage(v.win) === null ? null : revenue.pipelineCoverage(v.pipeline, v.target)),
      (result, v) => (result >= (revenue.requiredCoverage(v.win) ?? Infinity) ? 'enough' : 'short'),
    ),
    derive: (v) => ({ required: revenue.requiredCoverage(v.win) ?? NaN }),
  },
  nrr: rule(
    ['grows', 'flat', 'shrinks'],
    (v) => revenue.netRevenueRetention(v.start, v.lost, v.reduced, v.expansion),
    (result) => (result > 100 ? 'grows' : result === 100 ? 'flat' : 'shrinks'),
  ),
  grr: rule(
    ['whole', 'leaks'],
    (v) => revenue.grossRevenueRetention(v.start, v.lost, v.reduced),
    (result) => (result === 100 ? 'whole' : 'leaks'),
  ),
  cac: rule(TREND, (v) => revenue.customerAcquisitionCost(v.spend, v.customers), trend),
  payback: rule(
    ['fast', 'slow'],
    (v) => revenue.cacPayback(v.cac, v.arpa, v.margin),
    (result) => (result <= 12 ? 'fast' : 'slow'),
  ),
  ltv: rule(
    ['healthy', 'tight', 'loses'],
    (v) => {
      const value = revenue.lifetimeValue(v.arpa, v.margin, v.churnRate);
      return value !== null && v.cac > 0 ? value / v.cac : null;
    },
    (result) => (result > 3 ? 'healthy' : result >= 1 ? 'tight' : 'loses'),
  ),
  forecast: rule(
    ['exact', 'over', 'under'],
    (v) => revenue.forecastAccuracy(v.actual, v.forecast),
    (_result, v) => (v.forecast === v.actual ? 'exact' : v.forecast > v.actual ? 'over' : 'under'),
  ),
} satisfies Record<string, MetricRule>;

export type MetricId = keyof typeof metricRules;
export const METRIC_IDS = Object.keys(metricRules) as MetricId[];
export const ruleOf = (id: MetricId): MetricRule => metricRules[id];
