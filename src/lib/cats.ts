/**
 * Coats and instance generation for the cats, kept out of the component file
 * so fast refresh still works there (a module exporting both a component and
 * helpers cannot be hot-replaced).
 */
export interface Coat {
  name: string;
  /** Body, tail, near legs, head, ears. */
  body: string;
  /** Far pair of legs, a shade down, which is what reads as depth. */
  legFar: string;
  /** Inner ear and nose. */
  inner: string;
  /** Chest patch and front paws, for the bicolour coats only. */
  bib?: string;
  /** Draws with a swept gradient and a glow instead of a flat fill. */
  shining?: boolean;
}

/*
 * Real cat colours rather than palette colours. The site is cool-only by
 * design — not one warm value in the whole ramp — so a ginger cat is the
 * single warmest thing that ever appears on it. That is the joke working, not
 * a token being violated: the cats are visitors, not furniture.
 */
const COATS: Coat[] = [
  { name: 'ginger', body: '#d9873a', legFar: '#a9622a', inner: '#ffb9a6' },
  { name: 'black', body: '#3a4049', legFar: '#2a2f37', inner: '#8a6b73' },
  { name: 'gray', body: '#8994a8', legFar: '#656f82', inner: '#ffb9a6' },
  { name: 'cream', body: '#ddd9cf', legFar: '#b9b4a8', inner: '#ffb9a6' },
  { name: 'tabby', body: '#8d6c4a', legFar: '#6b5038', inner: '#ffb9a6' },
  { name: 'tuxedo', body: '#33383f', legFar: '#23272d', inner: '#8a6b73', bib: '#e8ecf2' },
  { name: 'calico', body: '#e0dcd2', legFar: '#b4ad9e', inner: '#ffb9a6', bib: '#d9873a' },
];

/**
 * Not in COATS: rolled for separately, and only if that roll fails does an
 * ordinary cat get picked. `body` is the flat fallback for anyone whose
 * browser ignores the gradient; the sweep and glow live in the component.
 */
const GOLDEN: Coat = {
  name: 'golden',
  body: '#e3b23c',
  legFar: '#a87c22',
  inner: '#ffe9a8',
  shining: true,
};

const GOLDEN_ODDS = 1 / 250;

export interface CatInstance {
  id: number;
  coat: Coat;
  /** Seconds for the crossing. Varied so a group never marches in step. */
  duration: number;
  /** Multiplier on the drawn size, for a little perspective. */
  scale: number;
  /** Pixels up from the bottom edge, so overlapping cats do not merge. */
  lift: number;
  /**
   * Distance of the crossing in px, fixed at spawn.
   *
   * A concrete number because Framer Motion cannot animate a transform to a
   * `calc()` string — handed one it silently does nothing, which left every
   * cat parked at x=0 with its completion callback never firing, so they
   * accumulated instead of leaving.
   */
  travel: number;
}

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

export const makeCat = (id: number): CatInstance => ({
  id,
  coat: Math.random() < GOLDEN_ODDS ? GOLDEN : pick(COATS),
  duration: 7.5 + Math.random() * 4,
  scale: 0.82 + Math.random() * 0.4,
  lift: Math.random() * 10,
  travel: (typeof window === 'undefined' ? 1440 : window.innerWidth) + 180,
});

