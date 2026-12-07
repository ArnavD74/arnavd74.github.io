import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { slideInLeft, slideUpReveal } from '../../lib/motion';
import Reveal from './Reveal';

interface SectionHeaderProps {
  /** Section index in binary, shown before the label, e.g. "10" for section 2. */
  index: string;
  /** Small uppercase eyebrow, e.g. "About". */
  label: string;
  /** Large display heading, e.g. "Background". */
  title: string;
  className?: string;
}

/**
 * The index / rule / eyebrow / title block that opens every content section.
 *
 * Previously this markup was copy-pasted four times with slightly different
 * scroll ranges, which is why the section headings drifted at visibly different
 * rates. One component means one curve everywhere.
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  label,
  title,
  className = 'mb-20 md:mb-28',
}) => {
  /*
   * The ramp is anchored to the header's own box, not to the <section>.
   *
   * Driving it from the section divided progress by the section's height, so
   * the curve meant different things in different places: Experience is
   * 7,234px tall, which put the 0.15 mark where opacity reaches 1 roughly
   * 1,200px into its travel — long after the header had arrived at reading
   * position. Measured at the top of the viewport, "Career" sat at opacity
   * 0.66 and 40px low while "Background", "Kind Words" and "Get in Touch" were
   * all at 1 and 0. A header is about the same height everywhere, so measuring
   * it directly makes the curve height-independent and identical in all four.
   *
   * The ref is on a static wrapper rather than on the animated element: the
   * measurement reads layout position, and reading it off the box we are
   * translating would feed the transform back into its own input.
   */
  const headerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 0.3, 0.85, 1], [60, 0, 0, -40]);
  const opacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);

  return (
    <div ref={headerRef} className={className}>
      <motion.div style={{ y, opacity }}>
        <div className="flex items-center gap-4 mb-6">
          <Reveal
            as="span"
            variants={slideInLeft}
            className="font-mono text-xs text-cyan tracking-widest"
          >
            {index}
          </Reveal>
          <Reveal variants={slideInLeft} delay={0.15} className="w-12 h-px bg-cyan" />
          <Reveal
            as="span"
            variants={slideInLeft}
            delay={0.3}
            className="font-mono text-xs text-ash tracking-widest uppercase"
          >
            {label}
          </Reveal>
        </div>
        {/* clip-path alongside overflow-hidden: Safari ignores overflow clipping on
          an element whose child is mid-transform, which let the title bleed out. */}
        <div className="overflow-hidden" style={{ clipPath: 'inset(0)' }}>
          <Reveal as="h2" variants={slideUpReveal} delay={0.2} className="section-title text-white">
            {title}
          </Reveal>
        </div>
      </motion.div>
    </div>
  );
};

export default SectionHeader;
