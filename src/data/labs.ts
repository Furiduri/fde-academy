// Fictional exercises. Nothing here is a sourced claim.
import businessCaseContent from '@/content/labs/business-case.json';
import champion from '@/content/labs/champion.json';
import flashcards from '@/content/labs/flashcards.json';
import funnel from '@/content/labs/funnel.json';
import icp from '@/content/labs/icp-accounts.json';
import opsTasks from '@/content/labs/ops-tasks.json';
import revenue from '@/content/labs/revenue.json';
import roles from '@/content/labs/roles.json';
import scorecard from '@/content/labs/scorecard.json';
import type { CaseInput, CaseReading } from '@/lib/businessCase';
import type { Answer, ContactKind, Trait } from '@/lib/champion';
import type { Rate, RateUnit } from '@/lib/funnel';
import type { Account, Advice, Signal } from '@/lib/icp';
import type { ReviewResult } from '@/lib/leitner';
import type { EntryStatus } from '@/lib/meddpicc';
import type { MetricId } from '@/lib/metrics';
import type { Reading } from '@/lib/verdict';
import { caseFigures } from './case';

/** A "who owns this?" exercise. Labels are keyed by option id. */
export interface SortLab {
  title?: string;
  note: string;
  labels: Record<string, string>;
  tasks: SortTask[];
}

export interface SortTask {
  id: string;
  text: string;
  answer: string;
  /** Options that are partly right. */
  near?: string[];
  /** Why each option fits or does not. */
  why: Record<string, string>;
}

export const rolesLab: SortLab = roles;
export const opsLab: SortLab = opsTasks;

export interface ChampionLab {
  traits: { id: Trait; question: string; hint: string; why: Record<Answer, string> }[];
  verdicts: Record<ContactKind, Reading & { next: string }>;
}

export const championLab = champion as ChampionLab;

export interface IcpLab {
  signals: Record<'fit' | 'intent', { label: string; why: string }[]>;
  advice: Record<Advice, Reading>;
  accounts: Account[];
}

// The file stores each signal once; accounts only carry the values.
const withLabels = (signals: { label: string }[], values: number[]): Signal[] =>
  signals.map(({ label }, i) => ({ label, value: values[i] as Signal['value'] }));

export const icpLab: IcpLab = {
  signals: icp.signals,
  advice: icp.advice as IcpLab['advice'],
  accounts: icp.accounts.map((account) => ({
    ...account,
    fit: withLabels(icp.signals.fit, account.fit),
    intent: withLabels(icp.signals.intent, account.intent),
  })),
};

/** One number the person can change. */
export interface Field<Key extends string = string> {
  key: Key;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Starting value. */
  value: number;
}

export interface FunnelLab {
  fields: Field<Rate | 'deals' | 'messagesPerContact'>[];
  units: Record<RateUnit, { label: string; why: string }>;
  presets: { name: string; detail: string; rate: number; unit: RateUnit }[];
  levers: Record<Rate, { name: string; why: string }>;
}

export const funnelLab = funnel as FunnelLab;

export interface RevenueMetric {
  id: MetricId;
  name: string;
  formula: string;
  /** Keys of the fields it uses. */
  inputs: string[];
  /** The formula with a `{field}` in place of each number. */
  steps: string;
  result: string;
  digits: number;
  readings: Record<string, Reading>;
}

export interface RevenueLab {
  /** Shared by the metrics: a change in one carries over to the others. */
  fields: Field[];
  metrics: RevenueMetric[];
}

export const revenueLab = revenue as unknown as RevenueLab;

export interface BusinessCaseLab {
  fields: Field<keyof CaseInput>[];
  readings: Record<CaseReading, Reading>;
}

// Fields without a value start with the figures of the fictional case.
const startingValues: Partial<Record<string, number>> = caseFigures;

export const businessCaseLab = {
  readings: businessCaseContent.readings,
  fields: businessCaseContent.fields.map((field) => ({ ...field, value: field.value ?? startingValues[field.key] })),
} as BusinessCaseLab;

export const reviewReadings = flashcards.readings as Record<ReviewResult, Reading>;
export interface ScorecardLab {
  /** Name of each score, from 0 up. */
  scores: string[];
  statuses: Record<EntryStatus, Reading>;
}

export const scorecardLab = scorecard as ScorecardLab;
