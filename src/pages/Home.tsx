import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { scroller } from 'react-scroll';
import { useTypedCommand } from '../hooks/useTypedCommand';
import { Header, Footer } from '../components/layout';
import { Hero, About, Experience, Testimonials, Contact } from '../components/sections';
import WaveBackground from '../components/visualization/WaveBackground';

const SECTION_IDS = ['home', 'about', 'experience', 'testimonials', 'contact'] as const;

/** Matches react-scroll's `offset={-80}` and html's `scroll-padding-top`. */
const HEADER_OFFSET = 80;

/** Repeat period of the noise tile, in px. */
const NOISE_TILE = 360;

const NOISE_URL =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 360 360' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='5' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

const Home: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('home');
  /**
   * Gate on the address-bar writer below. The deep-link restore runs across
   * several frames, and the writer's first synchronous measurement happens
   * before any of them — so without this it overwrote the requested `#contact`
   * with `#home` and the restore then faithfully scrolled to the top.
   */
  const restored = useRef(false);
  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  /** True for one animation after the bar first reaches the end. */
  const [scrollComplete, setScrollComplete] = useState(false);

  // Latched with hysteresis: it arms again only after the reader has gone
  // back up past 90%, so jitter at the very bottom cannot retrigger it.
  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (value) => {
      if (value >= 0.999) setScrollComplete(true);
      else if (value < 0.9) setScrollComplete(false);
    });
    return unsubscribe;
  }, [scrollYProgress]);

  /*
   * Type a section's binary index to jump to it: "11" for Testimonials, "100"
   * for Contact. The nav already labels the sections in binary, so this makes
   * that readable as an address rather than only as decoration — and it is the
   * one shortcut on the site a visitor can guess from what is on screen.
   *
   * Routed through react-scroll's `scroller` rather than window.scrollTo so a
   * typed jump is indistinguishable from a clicked one: same easing, same
   * offset, and it emits the same `end` event the header listens for to move
   * keyboard focus into the destination.
   */
  useTypedCommand(
    SECTION_IDS.map((id, index) => ({
      keys: index.toString(2),
      run: () => scroller.scrollTo(id, { smooth: true, offset: -HEADER_OFFSET, duration: 800 }),
    }))
  );

  // Parallax the noise by transform, wrapped to the tile period. The old version
  // animated backgroundPositionY, which repaints the whole viewport every frame
  // and cannot be composited; a transform on a tile-aligned offset is visually
  // identical and runs on the compositor.
  const noiseY = useTransform(scrollY, (v) => -((v * 0.15) % NOISE_TILE));

  /*
   * Deep links.
   *
   * The app is client-rendered, so the browser resolves the fragment against a
   * document that holds only an empty #root and never retries once React has
   * mounted the target — `/#contact` landed at scrollY 0 with the section
   * 10,550px down the page, and `scroll-padding-top` never got the chance to
   * apply. Every shared or bookmarked section URL was dead, and so was every
   * link on the project's own 404 page, all of which point at these fragments.
   */
  useEffect(() => {
    let cancelled = false;
    let userScrolled = false;
    // Captured at mount. Reading it live inside the retries would race the
    // writer below, which starts reporting the section the page is currently
    // parked on the moment it is allowed to run.
    const requested = window.location.hash;

    const scrollTo = (hash: string) => {
      const id = decodeURIComponent(hash.slice(1));
      if (!id) return;
      const element = document.getElementById(id);
      if (!element) return;
      window.scrollTo({
        top: element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET,
        behavior: 'instant',
      });
    };

    const jump = () => {
      if (cancelled || userScrolled) return;
      scrollTo(requested);
    };

    // Deliberate scroll input wins outright, so a late correction below can
    // never yank the page out from under someone who has started reading. It
    // also hands the address bar straight back to the writer.
    const release = () => {
      userScrolled = true;
      restored.current = true;
    };

    // Back/forward, or a hash typed into the address bar. Reads live, because
    // by then the restore is long finished.
    const onHashChange = () => scrollTo(window.location.hash);

    let frame = 0;
    let guard: ReturnType<typeof setTimeout> | undefined;

    if (!requested) {
      // Nothing to restore, so the writer can start immediately.
      restored.current = true;
    } else {
      // Three passes, widening. Immediately (layout is committed by the time an
      // effect runs), on the next frame, and once the webfonts have reflowed —
      // every section below the hero is sized by text wrapping, so a pre-font
      // measurement lands short on all of them.
      jump();
      frame = requestAnimationFrame(jump);
      const finish = () => {
        if (cancelled) return;
        jump();
        restored.current = true;
      };
      document.fonts?.ready.then(finish);
      // Never strand the writer if that promise never settles.
      guard = setTimeout(finish, 2500);
    }

    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchmove', release, { passive: true });
    window.addEventListener('keydown', release);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelled = true;
      if (frame !== 0) cancelAnimationFrame(frame);
      if (guard !== undefined) clearTimeout(guard);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchmove', release);
      window.removeEventListener('keydown', release);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      // A third of the way down the viewport is "what the reader is looking at".
      const probe = window.innerHeight / 3;

      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        const { top, bottom } = element.getBoundingClientRect();
        if (probe >= top && probe < bottom) {
          setActiveSection(id);
          // Keep the address bar honest so a section can be linked or
          // bookmarked. replaceState rather than pushState: this fires on
          // scroll, and a history entry per section would make Back unusable.
          // It also does not emit `hashchange`, so the restore effect above
          // cannot be re-triggered by our own write.
          const next = `#${id}`;
          // At the very top, leave a clean `/` alone rather than appending
          // `#home` to a URL the visitor never asked to qualify.
          if (
            restored.current &&
            window.location.hash !== next &&
            !(id === 'home' && !window.location.hash)
          ) {
            history.replaceState(null, '', next);
          }
          return;
        }
      }
    };

    // Coalesce to one measurement per frame; scroll fires far more often than
    // that, and each pass reads layout for five sections.
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-obsidian">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200]
                   focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate focus:text-ice
                   focus:outline-2 focus:outline-cyan focus:font-mono focus:text-xs"
      >
        Skip to content
      </a>

      {/* Scroll progress */}
      <motion.div
        className={`scroll-progress${scrollComplete ? ' scroll-progress--complete' : ''}`}
        style={{ scaleX }}
      />

      {/* Noise texture with scroll parallax — behind main (z-10), blocked by hero's bg-obsidian */}
      <div
        aria-hidden="true"
        className="noise-field fixed inset-0 pointer-events-none overflow-hidden z-[1]"
      >
        <motion.div
          className="absolute inset-x-0 top-0"
          style={{
            // Extra height absorbs the wrapped parallax travel so the tiled
            // texture never runs out at the bottom edge.
            height: `calc(100% + ${NOISE_TILE}px)`,
            // 0.035 put the grain at roughly 9->17 on a 0-255 scale over
            // obsidian — about 3% of range, which read as absent on most
            // displays. 0.05 lands it near 9->21.
            opacity: 0.05,
            backgroundImage: NOISE_URL,
            backgroundSize: `${NOISE_TILE}px ${NOISE_TILE}px`,
            backgroundRepeat: 'repeat',
            // Deliberately no will-change here. Hinting it pins this
            // full-viewport tiled texture into its own layer for the life of the
            // page, and measured ~2x worse scroll jank than letting the
            // compositor decide (33% vs 17% of frames over 32ms).
            y: noiseY,
          }}
        />
      </div>

      <WaveBackground />
      <Header activeSection={activeSection} />
      <main className="relative z-10">
        <Hero />
        <About />
        <Experience />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
