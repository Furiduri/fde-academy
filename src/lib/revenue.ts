// Revenue formulas. Every function returns null instead of Infinity or NaN
// when an input is out of range. Percentages go in and out as 0-100.
const ok = (...values: number[]): boolean => values.every((v) => Number.isFinite(v) && v >= 0);

/** Revenue per day that the pipeline produces. */
export function pipelineVelocity(opportunities: number, deal: number, winRate: number, days: number): number | null {
  if (!ok(opportunities, deal, winRate, days) || days === 0 || winRate > 100) return null;
  return (opportunities * deal * winRate) / 100 / days;
}

export function pipelineCoverage(pipeline: number, target: number): number | null {
  return ok(pipeline, target) && target > 0 ? pipeline / target : null;
}

/** Coverage needed to hit the target at a given win rate. */
export function requiredCoverage(winRate: number): number | null {
  return ok(winRate) && winRate > 0 && winRate <= 100 ? 100 / winRate : null;
}

export function netRevenueRetention(start: number, churn: number, downgrade: number, expansion: number): number | null {
  if (!ok(start, churn, downgrade, expansion) || start === 0 || churn + downgrade > start) return null;
  return ((start - churn - downgrade + expansion) / start) * 100;
}

export function grossRevenueRetention(start: number, churn: number, downgrade: number): number | null {
  return netRevenueRetention(start, churn, downgrade, 0);
}

export function customerAcquisitionCost(spend: number, customers: number): number | null {
  return ok(spend, customers) && customers > 0 ? spend / customers : null;
}

/** Months needed to recover the acquisition cost. */
export function cacPayback(cac: number, monthlyArpa: number, grossMargin: number): number | null {
  if (!ok(cac, monthlyArpa, grossMargin) || monthlyArpa === 0 || grossMargin === 0 || grossMargin > 100) return null;
  return cac / ((monthlyArpa * grossMargin) / 100);
}

export function lifetimeValue(monthlyArpa: number, grossMargin: number, monthlyChurn: number): number | null {
  if (!ok(monthlyArpa, grossMargin, monthlyChurn) || monthlyChurn === 0) return null;
  if (grossMargin > 100 || monthlyChurn > 100) return null;
  return (monthlyArpa * grossMargin) / monthlyChurn;
}

export function forecastAccuracy(actual: number, forecast: number): number | null {
  if (!ok(actual, forecast) || actual === 0) return null;
  return Math.max(0, 100 - (Math.abs(actual - forecast) / actual) * 100);
}

export function returnOnInvestment(benefits: number, costs: number): number | null {
  return ok(benefits, costs) && costs > 0 ? ((benefits - costs) / costs) * 100 : null;
}
