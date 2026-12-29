export const formatNumber = (value: number, digits = 0): string =>
  value.toLocaleString('es-MX', { maximumFractionDigits: digits });

export const formatMxn = (value: number): string => `$${formatNumber(value)} MXN`;

/** Replaces every `{key}` in a text. An unknown key stays visible, so tests can find it. */
export const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
