// The stages of one deal, in order: the circuit line on the home page.
import content from '@/content/route.json';
import type { LetterId } from '@/lib/meddpicc';
import type { ModuleSlug } from './modules';

export interface RouteStage {
  id: string;
  name: string;
  owner: string;
  fde: string;
  artifact: string;
  letters: LetterId[];
  module: ModuleSlug;
}

export const routeStages = content as RouteStage[];
