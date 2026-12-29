import pilotToContract from '@/content/modules/del-piloto-al-contrato.json';
import meddpicc from '@/content/modules/meddpicc.json';
import prospecting from '@/content/modules/prospeccion.json';
import revops from '@/content/modules/revops.json';
import fdeRole from '@/content/modules/rol-fde.json';
import type { SourceId } from './sources';

export const MODULE_SLUGS = ['rol-fde', 'prospeccion', 'revops', 'meddpicc', 'del-piloto-al-contrato'] as const;
export type ModuleSlug = (typeof MODULE_SLUGS)[number];

export interface Phrase {
  en: string;
  es: string;
}

export interface Mistake {
  wrong: string;
  better: string;
}

export interface Module {
  slug: ModuleSlug;
  /** Name used in navigation. */
  name: string;
  headline: string;
  summary: string;
  /** Title and description for search results. */
  seo: { title: string; description: string };
  outcomes: string[];
  lessons: { id: string; title: string }[];
  phrases: Phrase[];
  mistakes: Mistake[];
  practice: { title: string; steps: string[] };
  sourceIds: SourceId[];
}

export const modules: Record<ModuleSlug, Module> = {
  'rol-fde': fdeRole as Module,
  prospeccion: prospecting as Module,
  revops: revops as Module,
  meddpicc: meddpicc as Module,
  'del-piloto-al-contrato': pilotToContract as Module,
};

export const moduleList: Module[] = MODULE_SLUGS.map((slug) => modules[slug]);
export const modulePath = (slug: ModuleSlug): string => `/${slug}/`;
