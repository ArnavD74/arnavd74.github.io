import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * A record, spinning in the corner.
 *
 * Same shape of joke as the cat and from the same line in the About copy. Kept
 * to the corner and behind the toast layer so it never covers anything that
 * matters, and aria-hidden throughout — there is nothing here to announce.
 *
 * 33 1/3 rpm is 1.8 seconds a revolution. It is the one number in this file
 * that is not arbitrary, so it may as well be right.
 */
const Vinyl: React.FC = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-5 right-5 z-[95]"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
      transition={{ duration: 0.4 }}
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-24 h-24"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion ? undefined : { duration: 1.8, ease: 'linear', repeat: Infinity }
        }
      >
        <circle cx="50" cy="50" r="48" fill="#0b0d11" />
        <circle cx="50" cy="50" r="48" fill="none" stroke="#2a2f3a" strokeWidth="1" />
        {/* Grooves. Spaced unevenly, the way a record's bands are. */}
        {[43, 39, 36, 32, 29, 25, 22].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#1b1f27" strokeWidth="1.4" />
        ))}
        {/* The light catching the surface — a wedge, so the spin is legible
            even though the disc is otherwise rotationally symmetric. */}
        <path d="M50 50 L92 32 A46 46 0 0 1 86 72 Z" fill="#ffffff" opacity="0.045" />
        <circle cx="50" cy="50" r="17" fill="currentColor" className="text-cyan" />
        <circle cx="50" cy="50" r="17" fill="#000" opacity="0.12" />
        <circle cx="50" cy="50" r="2.6" fill="#08090c" />
      </motion.svg>
    </motion.div>
  );
};

export default Vinyl;
