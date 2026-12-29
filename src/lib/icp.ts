export interface Signal {
  label: string;
  /** 0 = absent, 1 = partial, 2 = clear. */
  value: 0 | 1 | 2;
}

export interface Account {
  id: string;
  name: string;
  summary: string;
  fit: Signal[];
  intent: Signal[];
}

export type Advice = 'now' | 'nurture' | 'verify' | 'skip';

export interface RankedAccount {
  account: Account;
  fit: number;
  intent: number;
  total: number;
  advice: Advice;
  strengths: string[];
  weaknesses: string[];
}

const THRESHOLD = 60;

export function signalScore(signals: Signal[]): number {
  if (signals.length === 0) return 0;
  const sum = signals.reduce((acc, signal) => acc + signal.value, 0);
  return Math.round((sum / (signals.length * 2)) * 100);
}

export function adviceFor(fit: number, intent: number): Advice {
  if (fit >= THRESHOLD) return intent >= THRESHOLD ? 'now' : 'nurture';
  return intent >= THRESHOLD ? 'verify' : 'skip';
}

/** Ranks accounts. `fitWeight` is a percentage; intent takes the rest. */
export function rankAccounts(accounts: Account[], fitWeight: number): RankedAccount[] {
  const weight = Math.min(100, Math.max(0, fitWeight)) / 100;
  return accounts
    .map((account) => {
      const fit = signalScore(account.fit);
      const intent = signalScore(account.intent);
      const signals = [...account.fit, ...account.intent];
      return {
        account,
        fit,
        intent,
        total: Math.round(fit * weight + intent * (1 - weight)),
        advice: adviceFor(fit, intent),
        strengths: signals.filter((s) => s.value === 2).map((s) => s.label),
        weaknesses: signals.filter((s) => s.value === 0).map((s) => s.label),
      };
    })
    .sort((a, b) => b.total - a.total || a.account.name.localeCompare(b.account.name, 'es'));
}
