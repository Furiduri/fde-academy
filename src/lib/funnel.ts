/** What a published reply rate was divided by. */
export type RateUnit = 'email' | 'sequence';

export interface FunnelInput {
  deals: number;
  /** Percentages, 0 < rate <= 100. */
  winRate: number;
  meetingToOpportunity: number;
  replyToMeeting: number;
  replyRate: number;
  replyUnit: RateUnit;
  messagesPerContact: number;
}

export interface FunnelPlan {
  deals: number;
  opportunities: number;
  meetings: number;
  replies: number;
  contacts: number;
  emails: number;
}

const isRate = (value: number): boolean => Number.isFinite(value) && value > 0 && value <= 100;

// Rounding first removes floating point noise such as 40.00000000000001,
// which would otherwise add one phantom unit.
const divideUp = (amount: number, percent: number): number => Math.ceil(Number(((amount * 100) / percent).toFixed(6)));

/** Works backwards from the target. Returns null when an input makes no sense. */
export function planFunnel(input: FunnelInput): FunnelPlan | null {
  const { deals, messagesPerContact, replyUnit } = input;
  const rates = [input.winRate, input.meetingToOpportunity, input.replyToMeeting, input.replyRate];
  if (!Number.isInteger(deals) || deals < 1) return null;
  if (!Number.isInteger(messagesPerContact) || messagesPerContact < 1) return null;
  if (!rates.every(isRate)) return null;

  const opportunities = divideUp(deals, input.winRate);
  const meetings = divideUp(opportunities, input.meetingToOpportunity);
  const replies = divideUp(meetings, input.replyToMeeting);
  const base = divideUp(replies, input.replyRate);
  const contacts = replyUnit === 'sequence' ? base : Math.ceil(base / messagesPerContact);
  const emails = replyUnit === 'sequence' ? base * messagesPerContact : base;
  return { deals, opportunities, meetings, replies, contacts, emails };
}

export const RATES = ['winRate', 'meetingToOpportunity', 'replyToMeeting', 'replyRate'] as const;
export type Rate = (typeof RATES)[number];

export interface Lever {
  rate: Rate;
  emailsBefore: number;
  emailsAfter: number;
}

/** The rate that saves the most emails when it improves one percentage point. */
export function bestLever(input: FunnelInput): Lever | null {
  const before = planFunnel(input);
  if (!before) return null;
  const levers = RATES.flatMap((rate): Lever[] => {
    const after = planFunnel({ ...input, [rate]: Math.min(100, input[rate] + 1) });
    return after ? [{ rate, emailsBefore: before.emails, emailsAfter: after.emails }] : [];
  });
  const best = levers.reduce((a, b) => (b.emailsAfter < a.emailsAfter ? b : a));
  return best.emailsAfter < best.emailsBefore ? best : null;
}
