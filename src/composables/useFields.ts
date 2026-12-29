import { reactive } from 'vue';
import type { Field } from '@/data/labs';

/** Editable values for a set of fields, starting from the ones they declare. */
export const useFields = <Key extends string>(fields: Field<Key>[]): Record<Key, number> =>
  reactive(Object.fromEntries(fields.map(({ key, value }) => [key, value]))) as Record<Key, number>;
