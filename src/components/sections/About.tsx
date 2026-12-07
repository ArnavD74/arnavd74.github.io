import { useRef, useEffect, useState } from 'react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { revealMargin } from '../../lib/motion';
import Reveal from '../ui/Reveal';
import ScrollReveal from '../ui/ScrollReveal';
import SectionHeader from '../ui/SectionHeader';

type TechItem = { name: string; url: string };

// Manually shuffled so similar items are spread apart across both rows
const techRow1: TechItem[] = [
  { name: 'Python', url: 'https://www.python.org' },
  { name: 'AWS', url: 'https://aws.amazon.com' },
  { name: 'React', url: 'https://react.dev' },
  { name: 'Machine Learning', url: 'https://en.wikipedia.org/wiki/Machine_learning' },
  { name: 'PostgreSQL', url: 'https://www.postgresql.org' },
  { name: 'Java', url: 'https://www.java.com' },
  { name: 'Docker', url: 'https://www.docker.com' },
  { name: 'Scikit-learn', url: 'https://scikit-learn.org' },
  { name: 'Figma', url: 'https://www.figma.com' },
  { name: 'Node.js', url: 'https://nodejs.org' },
  { name: 'Cloudflare', url: 'https://www.cloudflare.com' },
  { name: 'SQL', url: 'https://en.wikipedia.org/wiki/SQL' },
  { name: 'Streamlit', url: 'https://streamlit.io' },
  { name: 'C#', url: 'https://learn.microsoft.com/en-us/dotnet/csharp/' },
  { name: 'Git', url: 'https://git-scm.com' },
  { name: 'RAG', url: 'https://en.wikipedia.org/wiki/Retrieval-augmented_generation' },
  { name: 'MongoDB', url: 'https://www.mongodb.com' },
  { name: 'Photoshop', url: 'https://www.adobe.com/products/photoshop.html' },
  { name: 'OpenAI API', url: 'https://openai.com/api' },
  { name: 'Tableau', url: 'https://www.tableau.com' },
  { name: 'Bash', url: 'https://www.gnu.org/software/bash/' },
  { name: 'FHIR HL7', url: 'https://www.hl7.org/fhir/' },
];

const techRow2: TechItem[] = [
  { name: 'TypeScript', url: 'https://www.typescriptlang.org' },
  { name: 'Tailwind', url: 'https://tailwindcss.com' },
  { name: 'Azure', url: 'https://azure.microsoft.com' },
  { name: 'Pandas', url: 'https://pandas.pydata.org' },
  { name: 'JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { name: 'DynamoDB', url: 'https://aws.amazon.com/dynamodb' },
  { name: 'Discord.js', url: 'https://discord.js.org' },
  { name: 'SHAP', url: 'https://shap.readthedocs.io' },
  { name: 'Stripe', url: 'https://stripe.com' },
  { name: 'R', url: 'https://www.r-project.org' },
  { name: 'DevOps', url: 'https://en.wikipedia.org/wiki/DevOps' },
  { name: 'Jupyter', url: 'https://jupyter.org' },
  { name: 'PHP', url: 'https://www.php.net' },
  { name: 'SQL Server', url: 'https://www.microsoft.com/en-us/sql-server' },
  { name: 'Predictive Modeling', url: 'https://en.wikipedia.org/wiki/Predictive_modelling' },
  { name: 'WordPress', url: 'https://wordpress.org' },
  { name: 'SQLite', url: 'https://www.sqlite.org' },
  { name: 'Discord API', url: 'https://discord.com/developers/docs' },
  { name: 'ServiceNow', url: 'https://www.servicenow.com' },
  { name: 'Android SDK', url: 'https://developer.android.com' },
  { name: 'VS Code', url: 'https://code.visualstudio.com' },
  { name: 'Excel', url: 'https://www.microsoft.com/en-us/microsoft-365/excel' },
];

// For mobile: split into 4 shorter rows from the combined pool
const allTech = [...techRow1, ...techRow2];
const quarter = Math.ceil(allTech.length / 4);
const mobileRows = [
  allTech.slice(0, quarter),
  allTech.slice(quarter, quarter * 2),
  allTech.slice(quarter * 2, quarter * 3),
  allTech.slice(quarter * 3),
];
const MOBILE_SPEEDS = ['60s', '66s', '57s', '63s'];

const HOVER_RATE = 0.15;
const RATE_EASE_MS = 1000;

// Defined at module level so React preserves DOM across parent re-renders
const MarqueeRow = ({
  items,
  reverse,
  speed,
  paused,
}: {
  items: TechItem[];
  reverse?: boolean;
  speed?: string;
  paused?: boolean;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  /*
   * Park the animation while the row is off screen.
   *
   * A running CSS animation costs the browser a style recalculation every
   * frame whether or not anyone can see it, and these rows ran for the whole
   * life of the page. Measured on an idle page scrolled into Experience:
   * script time is 0.42%, so there is no JS loop to blame — the per-frame work
   * is the style system servicing animations, and the marquee was the only
   * always-on contributor left. The wave strips already cull themselves with
   * content-visibility; this is the same idea via the animation itself.
   *
   * rootMargin keeps it running slightly beyond the fold so it is never caught
   * mid-start as the section scrolls in.
   */
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      rootMargin: '200px 0px',
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  /** Eases the CSS animation's playbackRate instead of snapping it. */
  const easeRate = (target: number) => {
    const track = trackRef.current;
    if (!track) return;
    cancelAnimationFrame(rafRef.current);
    const anims = track.getAnimations();
    if (anims.length === 0) return;
    const start = anims[0].playbackRate;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - t0) / RATE_EASE_MS, 1);
      const ease = 1 - (1 - t) ** 3; // cubic ease-out
      const rate = start + (target - start) * ease;
      anims.forEach((a) => {
        a.playbackRate = rate;
      });
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const slow = paused ? undefined : () => easeRate(HOVER_RATE);
  const resume = paused ? undefined : () => easeRate(1);

  return (
    <div
      ref={containerRef}
      className="marquee-container relative overflow-hidden py-1 md:py-2 mb-1.5 md:mb-3 marquee-fade"
      onMouseEnter={slow}
      onMouseLeave={resume}
      onTouchStart={slow}
      onTouchEnd={resume}
      onTouchCancel={resume}
    >
      <div
        ref={trackRef}
        className={`marquee-track flex w-max ${reverse ? 'marquee-reverse' : ''}`}
        style={{
          ...(speed ? { animationDuration: speed } : null),
          animationPlayState: onScreen ? 'running' : 'paused',
        }}
      >
        {/* The list is rendered twice so translateX(-50%) loops seamlessly — the
            two halves must stay layout-identical, hence the same element and
            classes for both. The second half is decorative, so it is hidden from
            assistive tech rather than read out twice.

            These are spans, not links. Each tag used to be an anchor to the
            technology's own marketing site, which made this one decorative
            component 44 of the page's 76 tab stops — 58% of the whole keyboard
            path, sitting between the hero and every piece of real content, and
            animating horizontally while focused so the ring jumped across the
            viewport. "Skip to content" targets #about, whose only focusables
            were these, so the link labelled "skip to content" delivered a
            keyboard user into 44 links to other companies' websites.

            Dropping the links rather than only the tab stops is the honest fix:
            a destination mouse users can reach and keyboard users cannot is the
            thing to avoid, and nobody comes to this portfolio for a route to
            python.org. Every technology name is still here, and the URLs remain
            in the data above, so restoring them is a one-line change. */}
        {[...items, ...items].map((tech, i) => {
          const duplicate = i >= items.length;
          return (
            <span
              key={`${tech.name}-${i}`}
              aria-hidden={duplicate || undefined}
              className="tag mx-1 md:mx-1.5 inline-block shrink-0 text-[10px] md:text-xs px-2 py-1 md:px-3 md:py-1.5"
            >
              {tech.name}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const About: React.FC = () => {
  const isMobile = useIsMobile();
  const prefersReducedMotion = usePrefersReducedMotion();
  const margin = revealMargin(isMobile);

  // Asymmetric padding. This section ends on the marquee, which is itself
  // mostly air, so the trailing rhythm is halved: at the full value it stacked
  // with Experience's top padding into a ~350px gap before the "Career" header.
  return (
    <section id="about" className="pt-28 md:pt-44 pb-16 md:pb-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <SectionHeader index="1" label="About" title="Background" />

        {/* Main content grid */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-7 order-2 lg:order-1">
            <Reveal margin={margin}>
              <div className="space-y-6 body-text">
                <p className="text-frost text-lg leading-relaxed">Hey, thanks for visiting my site!</p>
                <p>
                  I'm currently working as a Data Scientist while shipping software projects on
                  the side. I love to learn by building with new tools and technologies, whether
                  it be in data science, machine learning, or software
                  development<span className="font-emoticon font-medium text-[0.9167em] relative -top-[2px]">&nbsp;:]</span>
                </p>
                <p>
                  Beyond coding, some of my interests include custom computer peripheral design, PC
                  hardware, and DIY embedded systems projects. I also love Pokemon, Minecraft, vinyl
                  records, skiing, and cats!
                </p>
              </div>
            </Reveal>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-5 order-1 lg:order-2">
            <Reveal margin={margin} delay={0.1}>
              <div className="relative w-4/5 mx-auto group">
                <div className="absolute -inset-3 border border-zinc/20 rounded-lg" />
                <div className="absolute -top-3 -left-3 w-6 h-6 border-l-2 border-t-2 border-cyan" />
                <div className="absolute -bottom-3 -right-3 w-6 h-6 border-r-2 border-b-2 border-cyan" />
                <div className="relative aspect-square rounded-lg overflow-hidden bg-graphite">
                  {/* Was a single 392KB PNG — the largest asset on the site by a wide
                      margin, for a photograph. AVIF lands the same 643px image in 20KB
                      and WebP in 25KB; the JPEG is the final fallback and is also what
                      the structured data in index.html points at, crawlers being the one
                      client that cannot be assumed to decode either of the first two.
                      width/height are the real intrinsic 643, not the 512 declared
                      before — both square, so the box was always the right shape, but
                      the numbers were simply wrong. */}
                  <picture>
                    <source srcSet="/images/pfp2.avif" type="image/avif" />
                    <source srcSet="/images/pfp2.webp" type="image/webp" />
                    <img
                      src="/images/pfp2.jpg"
                      // "Arnav Dashaputra" implied a portrait, and this
                      // deliberately is not one — he is turned away, in front
                      // of a wall of framed drawings. The composition is the
                      // only art-directed choice on the page, and the old alt
                      // text gave a non-sighted visitor no sense of it.
                      alt="Arnav Dashaputra in profile, turned away from the camera toward a wall of framed drawings"
                      width={643}
                      height={643}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
                    />
                  </picture>
                  <div className="absolute inset-0 bg-obsidian/10" />
                </div>
              </div>
            </Reveal>
          </ScrollReveal>
        </div>

        {/* Tech stack marquee */}
        <ScrollReveal className="mt-14 md:mt-28">
          <Reveal>
            <h3 className="font-mono text-[10px] text-ash uppercase tracking-[0.2em] mb-4 md:mb-6 text-center">
              Technologies I Work With
            </h3>

            {/*
              One layout, chosen in JS. Both used to render on every load with
              one hidden by a breakpoint class — and because each row prints its
              list twice for the seamless loop, that was 176 tag elements in the
              DOM where 88 are ever visible. Mobile: 4 shorter rows, faster.
              Desktop: 2 long ones.
            */}
            {isMobile ? (
              mobileRows.map((row, i) => (
                <MarqueeRow
                  key={i}
                  items={row}
                  speed={MOBILE_SPEEDS[i]}
                  reverse={i % 2 === 1}
                  paused={prefersReducedMotion}
                />
              ))
            ) : (
              <>
                <MarqueeRow items={techRow1} paused={prefersReducedMotion} />
                <MarqueeRow items={techRow2} reverse paused={prefersReducedMotion} />
              </>
            )}
          </Reveal>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default About;
