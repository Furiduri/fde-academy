// Every factual claim on the site points here by id. Titles are descriptive
// when the page has no stable title of its own.
import labels from '@/content/source-labels.json';
import content from '@/content/sources.json';

export type Trust = 'official' | 'reference' | 'vendor';
export type Kind = 'primary' | 'secondary' | 'disputed';

export interface Source {
  title: string;
  publisher: string;
  url: string;
  kind: Kind;
  trust: Trust;
  note?: string;
}

/** Day every URL below was opened and read. */
export const ACCESSED = '2026-12-28';

export const TRUST_LABELS: Record<Trust, { label: string; meaning: string }> = labels.trust;
export const KIND_LABELS: Record<Kind, string> = labels.kind;

export const sources = content;

export type SourceId = keyof typeof sources;

export function getSource(id: SourceId): Source {
  const source = sources[id] as Source | undefined;
  if (!source) throw new Error(`Unknown source id: ${id}`);
  return source;
}
