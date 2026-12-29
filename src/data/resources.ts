import mythList from '@/content/myths.json';
import resourceList from '@/content/resources.json';
import type { SourceId } from './sources';

export interface Resource {
  title: string;
  author: string;
  url: string;
  format: 'Artículo' | 'Curso' | 'Guía' | 'Libro' | 'Podcast';
  language: string;
  cost: string;
  why: string;
}

export const resources = resourceList as Resource[];

export interface Myth {
  id: string;
  claim: string;
  reality: string;
  sourceIds: SourceId[];
}

export const myths = mythList as Myth[];
