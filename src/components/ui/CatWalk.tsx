import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { Coat, CatInstance } from '../../lib/cats';

const Cat = ({ coat, id, animate }: { coat: Coat; id: number; animate: boolean }) => {
  // Unique per instance: two shining cats on screen at once would otherwise
  // share one gradient node and one filter.
  const gradientId = `cat-gold-${id}`;
  const glowId = `cat-glow-${id}`;
  const paint = coat.shining ? `url(#${gradientId})` : coat.body;

  return (
  <svg
    viewBox="0 0 72 44"
    className="w-[68px] h-[42px]"
    aria-hidden="true"
    style={coat.shining ? { overflow: 'visible' } : undefined}
  >
    {coat.shining && (
      <defs>
        {/*
          A highlight travelling along the body. SMIL rather than CSS because
          gradientTransform is not animatable from a stylesheet, and the whole
          effect is three stops sliding across — no JS, no extra elements.
        */}
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c08f1c" />
          <stop offset="30%" stopColor="#f0c24a" />
          <stop offset="47%" stopColor="#fffaf0" />
          <stop offset="53%" stopColor="#fffaf0" />
          <stop offset="70%" stopColor="#f0c24a" />
          <stop offset="100%" stopColor="#c08f1c" />
          {animate && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-1 0; 1 0"
              dur="1.6s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
        <filter id={glowId} x="-70%" y="-70%" width="240%" height="240%">
          {/* Two passes: a tight hot core and a wide halo. One alone reads as
              a blur; the pair reads as something emitting light. */}
          <feDropShadow dx="0" dy="0" stdDeviation="1.6" floodColor="#fff4cf" floodOpacity="1" />
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#ffc93f" floodOpacity="0.85" />
        </filter>
      </defs>
    )}
    <g filter={coat.shining ? `url(#${glowId})` : undefined}>
    {/* Tail first, so the body covers where it joins the haunch. */}
    <path
      d="M16 27 C 6 29, 2 20, 5 12 C 7 7, 11 5, 13.5 7.5"
      fill="none"
      stroke={paint}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Far pair of legs, behind the body. */}
    <g fill={coat.legFar}>
      <path d="M26 27 l-1 11 q0 2 2 2 h1.6 q2 0 2-2 l-.6-11 z" />
      <path d="M50 27 l-1 11 q0 2 2 2 h1.6 q2 0 2-2 l-.6-11 z" />
    </g>
    <g fill={paint}>
      <path d="M18 30 C 11.5 30, 10.5 22.5, 14 18.5 C 18.5 13.5, 27 12.6, 35 12.8 C 43 13, 50 14.2, 54.5 17 C 58.5 19.6, 58 29, 51.5 30 Z" />
      <path d="M48.5 11 L46.8 1.6 L56.4 7.2 Z" />
      <path d="M67.4 11 L68.4 1.6 L59.2 7.2 Z" />
      <circle cx="57.6" cy="15.4" r="10.4" />
      <path d="M20 27 l-1 11 q0 2 2 2 h1.6 q2 0 2-2 l-.6-11 z" />
      <path d="M44 27 l-1 11 q0 2 2 2 h1.6 q2 0 2-2 l-.6-11 z" />
    </g>
    {/* Chest patch sits against the front of the body, under the jaw — an
        earlier version floated it mid-torso, where it read as a white blob. */}
    {coat.bib && (
      <>
        <ellipse cx="52.6" cy="26" rx="3.6" ry="4.4" fill={coat.bib} />
        <g fill={coat.bib}>
          <rect x="19" y="36" width="5.6" height="4" rx="2" />
          <rect x="43" y="36" width="5.6" height="4" rx="2" />
        </g>
      </>
    )}
    <path d="M50.4 9.6 L49.2 4.2 L54.6 7.4 Z" fill={coat.inner} />
    <path d="M65.6 9.6 L66.6 4.2 L61.2 7.4 Z" fill={coat.inner} />
    <circle cx="62.4" cy="14.6" r="1.15" fill="#0c0e12" />
    <circle cx="66.6" cy="17.6" r="1" fill={coat.inner} />
    {coat.shining &&
      /* Glints, four-pointed, twinkling out of phase so the coat never looks
         like it is pulsing in one piece. */
      [
        { x: 30, y: 19, r: 2.6, delay: '0s' },
        { x: 44, y: 24, r: 2, delay: '0.5s' },
        { x: 55, y: 13, r: 1.7, delay: '1.1s' },
        { x: 21, y: 25, r: 1.5, delay: '1.7s' },
      ].map((g) => (
        <path
          key={`${g.x}-${g.y}`}
          d={`M${g.x} ${g.y - g.r} Q${g.x + g.r * 0.22} ${g.y - g.r * 0.22} ${g.x + g.r} ${g.y} Q${g.x + g.r * 0.22} ${g.y + g.r * 0.22} ${g.x} ${g.y + g.r} Q${g.x - g.r * 0.22} ${g.y + g.r * 0.22} ${g.x - g.r} ${g.y} Q${g.x - g.r * 0.22} ${g.y - g.r * 0.22} ${g.x} ${g.y - g.r} Z`}
          fill="#fffdf6"
        >
          {animate && (
            <animate
              attributeName="opacity"
              values="0; 1; 0"
              dur="2.2s"
              begin={g.delay}
              repeatCount="indefinite"
            />
          )}
        </path>
      ))}
    </g>
  </svg>
  );
};

/** Dwell before a reduced-motion cat leaves, in ms. */
const SIT_MS = 2400;

interface WalkingCatProps {
  cat: CatInstance;
  onDone: (id: number) => void;
  onCaught: (id: number, origin: { x: number; y: number }) => void;
  reduced: boolean;
}

/**
 * One cat, which retires itself.
 *
 * The lifetime is a timer rather than Framer's `onAnimationComplete`. That
 * callback never fired here and every cat stayed in the DOM for good; a timer
 * matched to the same duration is simpler to reason about and independent of
 * how the animation is driven. `onDone` has to be stable for this to work — an
 * inline arrow would re-arm the timer on every parent render, and the cat would
 * never leave.
 */
const WalkingCat: React.FC<WalkingCatProps> = ({ cat, onDone, onCaught, reduced }) => {
  useEffect(() => {
    const lifetime = reduced ? SIT_MS : cat.duration * 1000 + 250;
    const timer = setTimeout(() => onDone(cat.id), lifetime);
    return () => clearTimeout(timer);
  }, [cat.id, cat.duration, reduced, onDone]);

  if (reduced) {
    // No traverse: it sits, then leaves. The joke survives; the object moving
    // across the field of view does not.
    return (
      <motion.div
        className="absolute bottom-1 left-1/2"
        style={{ scale: cat.scale }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
        transition={{ duration: 0.4 }}
      >
        <Cat coat={cat.coat} id={cat.id} animate={!reduced} />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="absolute"
      style={{ bottom: 4 + cat.lift, scale: cat.scale }}
      // Concrete pixels, not a calc() string: Framer silently refuses to
      // animate a transform to calc(), which left every cat parked at x=0.
      initial={{ x: -90 }}
      animate={{ x: cat.travel - 90 }}
      // The exit carries its own timing. Without it the fade inherits the
      // transition below — the whole walk duration — so a retired cat lingered
      // in the DOM for another ten seconds, slowly disappearing.
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: cat.duration, ease: 'linear' }}
    >
      {/* The bob is the only thing suggesting legs at this size. */}
      <motion.div
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/*
          Only the shining one can be caught, and only it takes pointer events
          — the layer is pointer-events-none precisely so ordinary cats never
          intercept a click meant for the page. A button rather than a click
          handler on the svg, so it is a real target with a real cursor.
        */}
        {cat.coat.shining ? (
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={(event) => {
              // Burst from where the cat actually is, not from a fixed point:
              // it is in motion, so the rect is read at the moment of the click.
              const rect = event.currentTarget.getBoundingClientRect();
              onCaught(cat.id, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            className="pointer-events-auto cursor-pointer bg-transparent border-0 p-0 block"
          >
            <Cat coat={cat.coat} id={cat.id} animate={!reduced} />
          </button>
        ) : (
          <Cat coat={cat.coat} id={cat.id} animate={!reduced} />
        )}
      </motion.div>
    </motion.div>
  );
};

interface CatWalkProps {
  cats: CatInstance[];
  onDone: (id: number) => void;
  onCaught: (id: number, origin: { x: number; y: number }) => void;
}

/**
 * Sends cats across the bottom of the viewport, one per summons.
 *
 * Fixed rather than parked in the footer so they are visible from wherever the
 * command was typed — the footer is 10,000px away if you are in the hero. Each
 * retires itself at the far edge, so the population is bounded by how fast
 * anyone can type rather than by a cap.
 *
 * aria-hidden and pointer-events-none throughout: a joke for the eyes, and it
 * must never intercept a click meant for the page.
 */
const CatWalk: React.FC<CatWalkProps> = ({ cats, onDone, onCaught }) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] h-16 overflow-hidden"
    >
      <AnimatePresence>
        {cats.map((cat) => (
          <WalkingCat
            key={cat.id}
            cat={cat}
            onDone={onDone}
            onCaught={onCaught}
            reduced={prefersReducedMotion}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default CatWalk;
