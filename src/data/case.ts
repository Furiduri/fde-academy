// Figures of the fictional case that runs through every module. They are
// invented for teaching: derive every number the site shows from here.
// `timeSavedPercent` is the share of the manual time the pilot removed.
import facts from '@/content/case.json';
import { businessCase } from '@/lib/businessCase';

export const caseFacts = facts;

const { invoicesPerMonth, minutesPerInvoice, hourlyCostMxn, timeSavedPercent, yearOneCostMxn } = facts;
/** The numbers alone, as the business case calculator takes them. */
export const caseFigures = { invoicesPerMonth, minutesPerInvoice, hourlyCostMxn, timeSavedPercent, yearOneCostMxn };

const result = businessCase({ ...caseFigures, realizedPercent: 100 });
if (!result?.paybackMonths) throw new Error('case.json does not describe a valid business case');

export const caseTotals = {
  hoursPerMonth: result.hoursPerMonth,
  monthlyCostMxn: result.monthlyCost,
  monthlySavingMxn: result.monthlySaving,
  yearlySavingMxn: result.yearlySaving,
  roiPercent: result.roi,
  paybackMonths: result.paybackMonths,
};
