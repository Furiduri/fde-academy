export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_KEY = 'fde-academy-theme';

/** What a stored value means; anything unknown is no choice. */
export const parseTheme = (value: string | null | undefined): Theme | null =>
  THEMES.find((theme) => theme === value) ?? null;

/** The choice after pressing the button. Null follows the system again. */
export function toggleTheme(choice: Theme | null, system: Theme): Theme | null {
  const next: Theme = (choice ?? system) === 'dark' ? 'light' : 'dark';
  return next === system ? null : next;
}
