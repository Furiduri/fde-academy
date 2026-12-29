import content from '@/content/glossary.json';
import type { ModuleSlug } from './modules';
import type { SourceId } from './sources';

export interface Term {
  id: string;
  term: string;
  spanish: string;
  /** Other ways the texts write it, so they get linked too. */
  aliases?: string[];
  definition: string;
  module: ModuleSlug;
  /** When present, the term is also a review card with this front side. */
  prompt?: string;
  sourceIds?: SourceId[];
}

export const glossary = content as Term[];

export type ReviewCard = Term & { prompt: string };
export const reviewCards = glossary.filter((term): term is ReviewCard => Boolean(term.prompt));
