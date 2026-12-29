import { createSplitter } from '@/lib/terms';
import { glossary } from './glossary';

export const splitTerms = createSplitter(glossary);

/** Works without JavaScript; GlossaryDialog opens the same term in place. */
export const termPath = (id: string): string => `/glosario/#${id}`;
