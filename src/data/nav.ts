import { moduleList, modulePath } from './modules';

export interface NavLink {
  href: string;
  label: string;
}

export const toolLinks: NavLink[] = [
  { href: '/simulador/', label: 'Simulador' },
  { href: '/repaso/', label: 'Repaso' },
  { href: '/glosario/', label: 'Glosario' },
  { href: '/recursos/', label: 'Recursos' },
];

export const navLinks: NavLink[] = [
  ...moduleList.map(({ slug, name }) => ({ href: modulePath(slug), label: name })),
  ...toolLinks,
];

/** Compares paths with or without the trailing slash. */
export const samePath = (a: string, b: string): boolean => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');
