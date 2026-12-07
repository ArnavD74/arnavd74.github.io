import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Events, Link as ScrollLink } from 'react-scroll';
import { useIsMobile } from '../../hooks/useIsMobile';
import { EASE_OUT_EXPO } from '../../lib/motion';

interface HeaderProps {
  activeSection?: string;
}

/**
 * Invisible hit area around each nav label.
 *
 * The labels are one to three monospace glyphs, so the anchor's own box is only
 * ~8px wide for "1" — far under the 24x24 CSS px that WCAG 2.5.8 asks for. This
 * grows the clickable region without touching layout: padding would widen the
 * box itself, dragging the active-section underline (`left-0 right-0`) out to
 * the padding edge instead of hugging the number.
 *
 * Each side reaches exactly half the flex gap, so neighbouring areas meet rather
 * than leaving dead strips between the numbers: every pixel of the row belongs
 * to one link or the next. Half is also the ceiling — reach any further and the
 * areas overlap, at which point whichever anchor paints last silently swallows
 * its neighbour's clicks. Desktop gap-10 (40px) gives 20px a side; mobile gap-6
 * (24px) gives 12px.
 *
 * Vertical reach is 12px, which matches the header's own py-3 when scrolled, so
 * the area never extends past the header onto the content behind it.
 */
const HIT_AREA = "before:absolute before:content-[''] before:-inset-y-3";
const HIT_AREA_X = { desktop: 'before:-inset-x-5', mobile: 'before:-inset-x-3' };

// Labels are the section index in binary, so they vary in width (0, 1, 10, 11, 100).
const NAV_ITEMS = [
  { id: 'home', label: '0', name: 'Home' },
  { id: 'about', label: '1', name: 'About' },
  { id: 'experience', label: '10', name: 'Experience' },
  { id: 'testimonials', label: '11', name: 'Testimonials' },
  { id: 'contact', label: '100', name: 'Contact' },
];

/** Entrance state resolved once, after the browser has restored scroll position. */
type Entrance = { ready: false } | { ready: true; animate: boolean };

const Header: React.FC<HeaderProps> = ({ activeSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [entrance, setEntrance] = useState<Entrance>({ ready: false });
  const isMobile = useIsMobile();

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setIsScrolled(window.scrollY > 50);
    };

    // Deferred a frame so the browser has finished restoring the scroll position
    // on a reload: a page restored mid-scroll should not replay the entrance.
    const initial = requestAnimationFrame(() => {
      setEntrance({ ready: true, animate: window.scrollY < 100 });
      measure();
    });

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(initial);
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  /*
   * Move focus with the viewport.
   *
   * react-scroll's Link prevents default and animates window.scrollTo itself,
   * so the document's focus never leaves the header anchor. A keyboard user who
   * activated `100` saw Contact on screen, then found their next Tab going to
   * the next nav item rather than into the section they had just jumped to —
   * the viewport and the focus point in different parts of the document. This
   * is the same defect as a skip link that does not move focus, applied to the
   * whole navigation.
   *
   * Registered once for every ScrollLink on the page, the hero's scroll cue
   * included. tabindex is added only to receive focus and removed on blur, so
   * the section never becomes a tab stop of its own.
   */
  useEffect(() => {
    Events.scrollEvent.register('end', (to: string) => {
      const target = typeof to === 'string' ? document.getElementById(to) : null;
      if (!target) return;
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    });
    return () => Events.scrollEvent.remove('end');
  }, []);

  // Held back one frame so the entrance animation is never played from the wrong
  // starting state. `aria-hidden` on a nav that exists for one frame is noise, so
  // rendering nothing is the right call here.
  if (!entrance.ready) return null;

  const { animate } = entrance;


  const linkClass = (id: string) =>
    `relative font-mono text-sm cursor-pointer transition-colors rounded
     focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan/70 ${
       isScrolled
         ? activeSection === id
           ? 'text-white'
           : 'text-silver hover:text-white'
         : activeSection === id
           ? 'text-frost'
           : 'text-ash hover:text-frost'
     }`;

  const renderNav = (variant: 'desktop' | 'mobile') => {
    const isDesktop = variant === 'desktop';
    const offset = isDesktop ? 20 : 10;
    const stagger = isDesktop ? 0.1 : 0.05;

    return NAV_ITEMS.map((item, index) => (
      <motion.div
        key={item.id}
        initial={animate ? { opacity: 0, y: -offset } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={
          animate
            ? { delay: 1.3 + stagger * index, duration: isDesktop ? 0.5 : 0.4 }
            : { duration: 0 }
        }
      >
        <ScrollLink
          to={item.id}
          spy={true}
          smooth={true}
          offset={-80}
          duration={800}
          href={`#${item.id}`}
          // The visible label is just a number, so the section name has to be
          // supplied for screen readers and for the browser's link preview.
          aria-label={item.name}
          aria-current={activeSection === item.id ? 'true' : undefined}
          // The only place a sighted mouse user can resolve the digit, and the
          // browser's own link preview in the status bar.
          title={item.name}
          className={`${linkClass(item.id)} ${HIT_AREA} ${
            HIT_AREA_X[variant]
          } ${isDesktop ? 'tracking-wide' : ''}`}
        >
          {item.label}
          {activeSection === item.id && (
            <motion.span
              layoutId={isDesktop ? 'activeSection' : 'activeSectionMobile'}
              className="absolute -bottom-1 left-0 right-0 h-px bg-cyan"
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          )}
        </ScrollLink>
      </motion.div>
    ));
  };

  return (
    <motion.header
      initial={animate ? { y: -100 } : false}
      animate={{ y: 0 }}
      transition={animate ? { duration: 0.6, delay: 0.95, ease: EASE_OUT_EXPO } : { duration: 0 }}
      className={`site-header fixed top-0 left-0 right-0 z-50 transition-[padding,background-color,box-shadow]
                  duration-300 ${isScrolled ? 'py-3 liquid-glass' : 'py-5 bg-transparent'}`}
    >
      {/*
        Digits only, by design. A visible legend naming the active section was
        tried here and removed: the numbers are the idea, and spelling them out
        undercuts it. The section names are still carried per link in
        `aria-label` and `title`, so screen readers announce them and desktop
        browsers show them on hover and in the status bar.

        One nav, chosen in JS, rather than two in the markup with one hidden by
        a breakpoint class. Both variants used to ship on every page load — ten
        anchors and ten motion wrappers where five are ever visible, half of
        them permanently display:none. useIsMobile reads its matchMedia
        synchronously in the state initialiser, so the first paint already has
        the right one and the breakpoint stays the same 768px as `md`.
      */}
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-center">
        <nav aria-label="Sections" className={`flex items-center ${isMobile ? 'gap-6' : 'gap-10'}`}>
          {renderNav(isMobile ? 'mobile' : 'desktop')}
        </nav>
      </div>
    </motion.header>
  );
};

export default Header;
