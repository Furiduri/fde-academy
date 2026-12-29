// Finds glossary terms, both inside a text and from a search box.
import { normalize } from './text';

export interface TermEntry {
  id: string;
  /** "ICP (Ideal Customer Profile)" and "SDR / BDR" hold two names each. */
  term: string;
  spanish: string;
  definition: string;
  /** Other ways the texts of the site write it. */
  aliases?: string[];
}

/** Every way to write a term. The first one is its short name. */
export function namesOf({ term, aliases = [] }: Pick<TermEntry, 'term' | 'aliases'>): string[] {
  const [, main, inside] = /^(.+?) \((.+)\)$/.exec(term) ?? [undefined, term];
  return [...main.split(' / '), ...(inside ? [inside] : []), ...aliases];
}

export interface Segment {
  text: string;
  /** Present when the text names a glossary term. */
  termId?: string;
}

/** Splits a text at the terms it names. Names already in `seen` are not marked again. */
export type Splitter = (text: string, seen?: Set<string>) => Segment[];

export function createSplitter(terms: Pick<TermEntry, 'id' | 'term' | 'aliases'>[]): Splitter {
  const byName = new Map(terms.flatMap((term) => namesOf(term).map((name) => [name.toLowerCase(), { name, term }])));
  // Longest first, so "CAC payback" wins over "CAC".
  const names = [...byName.keys()]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&'));
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})(?:e?s)?(?![\\p{L}\\p{N}])`, 'giu');

  return (text, seen = new Set()) => {
    const segments: Segment[] = [];
    let end = 0;
    for (const match of text.matchAll(pattern)) {
      const { name, term } = byName.get(match[1].toLowerCase())!;
      // An acronym is only itself in capitals: "MAP" is not "map".
      const isOtherWord = name === name.toUpperCase() && match[1] !== name;
      if (isOtherWord || seen.has(name)) continue;
      seen.add(name);
      if (match.index > end) segments.push({ text: text.slice(end, match.index) });
      segments.push({ text: match[0], termId: term.id });
      end = match.index + match[0].length;
    }
    if (end < text.length) segments.push({ text: text.slice(end) });
    return segments;
  };
}

// Whole islands and scripts first, then single tags, then the text between them.
const HTML_TOKEN = /<!--[\s\S]*?-->|<(script|style|astro-island)\b[\s\S]*?<\/\1>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/gi;
/** A link inside these would be invalid or would get in the way. */
const NO_LINKS = /^<(\/?)(?:a|button|sup|h[1-6]|svg)\b/i;

/** Links the first mention of each name in rendered HTML. */
export function linkTerms(html: string, split: Splitter, link: (segment: Required<Segment>) => string): string {
  const seen = new Set<string>();
  let closed = 0;
  return html.replace(HTML_TOKEN, (token) => {
    if (token.startsWith('<')) {
      const tag = NO_LINKS.exec(token);
      if (tag) closed += tag[1] ? -1 : 1;
      return token;
    }
    if (closed > 0) return token;
    return split(token, seen)
      .map(({ text, termId }) => (termId ? link({ text, termId }) : text))
      .join('');
  });
}

/** 0 is the best match; undefined is no match. */
function rank(term: TermEntry, query: string): number | undefined {
  const names = namesOf(term).map(normalize);
  if (names.includes(query)) return 0;
  if (names.some((name) => name.startsWith(query))) return 1;

  const words = query.split(/\s+/);
  const inNames = (word: string): boolean => names.some((name) => name.includes(word));
  if (words.every(inNames)) return 2;
  // Whole word starts only: otherwise "AE" would find "traer".
  const text = ` ${normalize(`${term.spanish} ${term.definition}`).replace(/[^\p{L}\p{N}]+/gu, ' ')}`;
  return words.every((word) => inNames(word) || text.includes(` ${word}`)) ? 3 : undefined;
}

/** Terms that match, the closest first. An empty query returns them all. */
export function searchTerms<T extends TermEntry>(terms: T[], query: string): T[] {
  const wanted = normalize(query);
  if (!wanted) return terms;
  return terms
    .map((term) => ({ term, rank: rank(term, wanted) }))
    .filter((row): row is { term: T; rank: number } => row.rank !== undefined)
    .sort((a, b) => a.rank - b.rank)
    .map(({ term }) => term);
}
