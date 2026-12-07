import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface BurstOrigin {
  x: number;
  y: number;
}

/** Gold family, with a couple of near-whites so the burst has highlights. */
const COLORS = ['#ffd166', '#f5c542', '#e3b23c', '#ffb02e', '#fff3c9', '#fffdf6'];

const COUNT = 34;
/** Seconds for the whole burst. */
const LIFE = 1.5;

interface Piece {
  id: number;
  color: string;
  /** Horizontal travel, px. */
  dx: number;
  /** Apex of the arc, px (negative is up). */
  peak: number;
  /** Where it ends up, px below the origin. */
  fall: number;
  spin: number;
  w: number;
  h: number;
  round: boolean;
  delay: number;
}

const buildPieces = (): Piece[] =>
  Array.from({ length: COUNT }, (_, id) => {
    // Launch angles across the upper hemisphere, so the burst opens upward and
    // outward rather than spraying evenly in a ring.
    const angle = (-170 + Math.random() * 160) * (Math.PI / 180);
    const speed = 70 + Math.random() * 150;
    return {
      id,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      dx: Math.cos(angle) * speed,
      peak: Math.sin(angle) * speed,
      fall: 120 + Math.random() * 180,
      spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 540),
      w: 4 + Math.random() * 5,
      h: 7 + Math.random() * 7,
      round: Math.random() < 0.25,
      delay: Math.random() * 0.08,
    };
  });

interface ConfettiProps {
  origin: BurstOrigin;
  onDone: () => void;
}

/**
 * A burst of gold at a point on screen.
 *
 * Each piece arcs: out and up to an apex, then down past it, which is what
 * separates confetti from a radial explosion. The fall is faked with a
 * three-stop keyframe rather than a physics step — for 1.5 seconds and
 * thirty-odd pieces, integrating gravity would be more code and no more
 * convincing.
 *
 * Fixed and pointer-events-none, above the cats and below the toast.
 */
const Confetti: React.FC<ConfettiProps> = ({ origin, onDone }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  // Built once per burst; regenerating on re-render would restart every piece.
  const pieces = useMemo(() => buildPieces(), []);

  if (prefersReducedMotion) {
    // A single pulse at the point instead of debris in flight.
    return (
      <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden" aria-hidden="true">
        <motion.div
          className="absolute rounded-full"
          style={{
            left: origin.x,
            top: origin.y,
            width: 18,
            height: 18,
            marginLeft: -9,
            marginTop: -9,
            background: 'radial-gradient(circle, #ffe9a8 0%, rgba(255,209,102,0) 70%)',
          }}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 6, opacity: [0, 1, 0] }}
          transition={{ duration: 0.7 }}
          onAnimationComplete={onDone}
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden" aria-hidden="true">
      {pieces.map((piece, index) => (
        <motion.div
          key={piece.id}
          className="absolute"
          style={{
            left: origin.x,
            top: origin.y,
            width: piece.w,
            height: piece.round ? piece.w : piece.h,
            borderRadius: piece.round ? '50%' : 1,
            background: piece.color,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{
            x: [0, piece.dx * 0.6, piece.dx],
            y: [0, piece.peak, piece.fall],
            rotate: [0, piece.spin * 0.5, piece.spin],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: LIFE,
            delay: piece.delay,
            ease: 'easeOut',
            times: [0, 0.35, 1],
          }}
          // Only the last piece reports, so the parent clears the burst once.
          onAnimationComplete={index === pieces.length - 1 ? onDone : undefined}
        />
      ))}
    </div>
  );
};

export default Confetti;
