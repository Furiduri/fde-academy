import content from '@/content/labs/simulator.json';
import type { Outcome, Scene } from '@/lib/simulator';
import type { Verdict } from '@/lib/verdict';

export interface SimulatorLab {
  first: string;
  verdicts: Record<Verdict, string>;
  /** In the order of the deal's timeline. */
  scenes: Scene[];
  outcomes: Record<Outcome, { title: string; text: string }>;
}

export const simulatorLab = content as SimulatorLab;
