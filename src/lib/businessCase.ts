import { returnOnInvestment } from './revenue';

export interface CaseInput {
  invoicesPerMonth: number;
  minutesPerInvoice: number;
  hourlyCostMxn: number;
  timeSavedPercent: number;
  /** Share of the saved time that someone turns into money. */
  realizedPercent: number;
  yearOneCostMxn: number;
}

export interface CaseResult {
  hoursPerMonth: number;
  monthlyCost: number;
  monthlySaving: number;
  yearlySaving: number;
  roi: number;
  /** Null when there is no saving to pay the cost back. */
  paybackMonths: number | null;
}

/** Returns null when an input makes no sense. */
export function businessCase(input: CaseInput): CaseResult | null {
  const valid = Object.values(input).every((value) => Number.isFinite(value) && value >= 0);
  if (!valid || input.timeSavedPercent > 100 || input.realizedPercent > 100) return null;

  const hoursPerMonth = (input.invoicesPerMonth * input.minutesPerInvoice) / 60;
  const monthlyCost = hoursPerMonth * input.hourlyCostMxn;
  const monthlySaving = (monthlyCost * input.timeSavedPercent * input.realizedPercent) / 10_000;
  const yearlySaving = monthlySaving * 12;
  const roi = returnOnInvestment(yearlySaving, input.yearOneCostMxn);
  if (roi === null) return null;
  return {
    hoursPerMonth,
    monthlyCost,
    monthlySaving,
    yearlySaving,
    roi,
    paybackMonths: monthlySaving > 0 ? input.yearOneCostMxn / monthlySaving : null,
  };
}

/** The bad scenario: only half of the expected saving becomes money. */
export const stressed = (input: CaseInput): CaseInput => ({ ...input, realizedPercent: input.realizedPercent / 2 });

export const CASE_READINGS = ['solid', 'fragile', 'loss', 'nothing'] as const;
export type CaseReading = (typeof CASE_READINGS)[number];

export function assessCase(result: CaseResult, worst: CaseResult): CaseReading {
  if (result.monthlySaving === 0) return 'nothing';
  if (result.roi < 0) return 'loss';
  return worst.roi < 0 ? 'fragile' : 'solid';
}
