import pilotToContract from '@/content/quizzes/del-piloto-al-contrato.json';
import meddpicc from '@/content/quizzes/meddpicc.json';
import prospecting from '@/content/quizzes/prospeccion.json';
import revops from '@/content/quizzes/revops.json';
import fdeRole from '@/content/quizzes/rol-fde.json';
import type { Question } from '@/lib/quiz';
import type { ModuleSlug } from './modules';
import type { SourceId } from './sources';

type Item = Question<SourceId>;

export const quizzes: Record<ModuleSlug, Item[]> = {
  'rol-fde': fdeRole as Item[],
  prospeccion: prospecting as Item[],
  revops: revops as Item[],
  meddpicc: meddpicc as Item[],
  'del-piloto-al-contrato': pilotToContract as Item[],
};

export const allQuestions: Item[] = Object.values(quizzes).flat();
