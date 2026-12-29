export type Answer = 'yes' | 'no' | 'unknown';
export type Trait = 'power' | 'stake' | 'sells';
export type ContactKind = 'champion' | 'coach' | 'contact' | 'unproven';

/**
 * A champion has power, a personal stake and sells for you. A coach only lacks
 * the power. Anyone missing more than that is still just a contact.
 */
export function assessContact(answers: Record<Trait, Answer>): ContactKind {
  if (answers.stake === 'no' || answers.sells === 'no') return 'contact';
  if (Object.values(answers).includes('unknown')) return 'unproven';
  return answers.power === 'yes' ? 'champion' : 'coach';
}
