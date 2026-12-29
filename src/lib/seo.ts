export const SITE_NAME = 'FDE Academy';

/** Search results cut longer texts. */
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 160;

/** The <title> of a page. Throws when search results would cut it. */
export function pageTitle(title: string): string {
  const full = `${title} | ${SITE_NAME}`;
  if (full.length > MAX_TITLE) throw new Error(`Title over ${MAX_TITLE} characters (${full.length}): ${full}`);
  return full;
}

export function pageDescription(description: string): string {
  if (description.length > MAX_DESCRIPTION)
    throw new Error(`Description over ${MAX_DESCRIPTION} characters (${description.length}): ${description}`);
  return description;
}

/** What a page says about itself in structured data (schema.org). */
export interface PageFacts {
  title: string;
  description: string;
  /** Path of the page, such as "/revops/". */
  path: string;
  /** Skills taught. Only on lesson pages. */
  teaches?: string[];
}

type Node = Record<string, unknown>;

const PUBLISHER: Node = { '@type': 'Organization', name: 'GCatcode', url: 'https://gcatcode.com' };

/** Structured data of a page. Only facts the page itself shows. */
export function structuredData({ title, description, path, teaches }: PageFacts, site: URL): Node {
  const home = new URL('/', site).href;
  const url = new URL(path, site).href;
  const website = `${home}#website`;
  const graph: Node[] = [
    { '@type': 'WebSite', '@id': website, name: SITE_NAME, url: home, inLanguage: 'es-MX', publisher: PUBLISHER },
  ];
  if (url !== home)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: home },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ],
    });
  if (teaches)
    graph.push({
      '@type': 'LearningResource',
      name: title,
      description,
      url,
      teaches,
      inLanguage: 'es-MX',
      isAccessibleForFree: true,
      isPartOf: { '@id': website },
      provider: PUBLISHER,
    });
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON that is safe inside a <script>: "<" could close the tag. */
export const toScriptJson = (data: unknown): string => JSON.stringify(data).replaceAll('<', '\\u003c');
