/**
 * Cycles the accent colour for the session.
 *
 * Everything accented on this site resolves through `--color-cyan` — Tailwind
 * v4 compiles `text-cyan`, `border-cyan/30` and the rest to `var(--color-cyan)`
 * — so one inline property on <html> outranks the `:root` rule the theme emits
 * and the whole page follows. The handful of derived tokens are set alongside
 * it, because those carry baked alpha values rather than a reference.
 *
 * Every hue here was checked against the three surfaces text sits on before
 * being included; the weakest, violet, measures 7.31:1 on the timeline card
 * against a 4.5:1 requirement. An accent that fails contrast is not a joke.
 *
 * Deliberately not persisted. It lasts until reload, which is the right
 * lifetime for something nobody asked for.
 */
export interface Hue {
  name: string;
  /** Space-separated sRGB channels, for building both rgb() and rgba(). */
  rgb: string;
}

const HUES: Hue[] = [
  { name: 'cyan', rgb: '0, 212, 255' },
  { name: 'amber', rgb: '255, 176, 46' },
  { name: 'violet', rgb: '180, 140, 255' },
  { name: 'mint', rgb: '52, 226, 168' },
  { name: 'rose', rgb: '255, 127, 163' },
];

/** Not in the cycle. Reachable one way only. */
const GOLD: Hue = { name: 'gold', rgb: '255, 209, 102' };

let index = 0;

const apply = ({ name, rgb }: Hue): string => {
  const root = document.documentElement.style;

  root.setProperty('--color-cyan', `rgb(${rgb})`);
  root.setProperty('--edge-accent-soft', `rgba(${rgb}, 0.12)`);
  root.setProperty('--edge-accent', `rgba(${rgb}, 0.15)`);
  root.setProperty('--grid-line', `rgba(${rgb}, 0.03)`);
  root.setProperty('--glow-accent', `rgba(${rgb}, 0.25)`);
  root.setProperty('--ring-accent', `rgba(${rgb}, 0.7)`);

  return name;
};

export const cycleAccent = (): string => {
  index = (index + 1) % HUES.length;
  return apply(HUES[index]);
};

export const applyGoldAccent = (): string => apply(GOLD);
