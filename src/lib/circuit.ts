// Geometry of the brand "circuit line": a horizontal line that steps up and
// down between evenly spaced nodes. Coordinates live in a (count * 100) x 100
// box that the UI stretches to any width.
export const HIGH = 30;
export const LOW = 70;

export const nodeY = (index: number): number => (index % 2 === 0 ? LOW : HIGH);

/** Horizontal centre of a node as a percentage of the whole line. */
export const nodeX = (index: number, count: number): number => ((index + 0.5) / count) * 100;

export function circuitPath(count: number): string {
  if (count < 1) return '';
  let path = `M0 ${nodeY(0)}`;
  for (let i = 1; i < count; i++) path += ` H${i * 100} V${nodeY(i)}`;
  return `${path} H${count * 100}`;
}
