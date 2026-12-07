import React, { useMemo, useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  BASE_TILT,
  PERIOD_W,
  TILE_W,
  buildWaveURI,
  getWaveGeneration,
  getWaves,
  subscribeToWaves,
} from '../../lib/waves';

const WaveBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const isMobile = useIsMobile();
  const prefersReducedMotion = usePrefersReducedMotion();

  // Re-reads the layout whenever `rerollWaves` bumps the generation, so the
  // `wave` command regenerates the field in place.
  useSyncExternalStore(subscribeToWaves, getWaveGeneration, getWaveGeneration);
  const waves = getWaves(isMobile ? 'mobile' : 'desktop');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
      threshold: 0,
      rootMargin: '100px',
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Two data-URIs per wave, one per colour, built once per wave set.
  const uris1 = useMemo(
    () => waves.map((w) => buildWaveURI(w.amplitude, w.phase, w.harmonic, w.color1, w.opacity)),
    [waves]
  );
  const uris2 = useMemo(
    () => waves.map((w) => buildWaveURI(w.amplitude, w.phase, w.harmonic, w.color2, w.opacity)),
    [waves]
  );

  const keyframes = useMemo(
    () =>
      [
        // Shared crossfade — works for all waves regardless of which colors they picked
        `@keyframes showColor1 { 0%,100%{opacity:1} 50%{opacity:0} }`,
        `@keyframes showColor2 { 0%,100%{opacity:0} 50%{opacity:1} }`,
        // Per-wave drift — all translate the same distance, just at different speeds
        ...waves.map(
          (w) => `
    @keyframes waveDrift${w.id} {
      from { transform: translateX(0) translateZ(0); }
      to   { transform: translateX(-${PERIOD_W}px) translateZ(0); }
    }`
        ),
      ].join('\n'),
    [waves]
  );

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      // Classless elsewhere, but the print stylesheet needs a handle on it.
      className="wave-field"
      style={{
        position: 'absolute',
        top: '100vh',
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 1,
        overflow: 'hidden',
        contain: 'strict',
      }}
    >
      <style>{keyframes}</style>

      {/* Positioning stage — NOT rotated. Full container height (top/bottom: 0) so every
          wave renders within view — no off-page waste — which is what keeps each page
          section populated. Overhangs 2× the container width (left/right: -50%) purely to
          give the strips room: the −12° tilt is applied per-wave below, about each wave's
          own centre, so a wave's reach to the screen edges depends only on its own height —
          never on the (very tall) page height — keeping waves edge-to-edge at any ratio. */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: '-50%',
          bottom: 0,
          left: '-50%',
        }}
      >
        {isVisible &&
          waves.map((w, idx) => {
            const H = w.amplitude * 2 + 20;
            const wrapStyle: React.CSSProperties = {
              position: 'absolute',
              // Position by the wave's CENTRE (the strip draws the curve down its middle),
              // so centerY is the wave's centre — independent of the strip's height. centerY
              // is a % for free waves, or a px offset from top/bottom for the section anchors.
              top: `calc(${w.centerY} - ${(H / 2).toFixed(1)}px)`,
              left: 0,
              right: 0,
              height: `${H}px`,
              // The wave's full tilt = global −12° + its own small variance, applied here
              // about the wave's own centre (a 2W-wide strip rotated in place), so it always
              // overshoots both screen edges regardless of viewport size or page height.
              transform: `rotate(${(BASE_TILT + w.angle).toFixed(2)}deg)`,
              transformOrigin: 'center center',
              /*
               * Cull per wave, not per field. The container-level observer below
               * spans top:100vh → bottom of the page, so it is *always*
               * intersecting once you are past the hero — every strip kept
               * animating no matter where you were scrolled. Skipped subtrees
               * stop their animations outright, and only a few waves are ever
               * on screen, so this drops most of the field's live animations.
               *
               * No contain-intrinsic-size: this box is absolutely positioned
               * with left/right:0 and an explicit height, so its used size never
               * depends on its contents and size containment cannot collapse it.
               */
              contentVisibility: 'auto',
            };
            /*
             * Deliberately NO `overflow: hidden` here. It was redundant — and a
             * rotated (non-axis-aligned) clip wrapping an animating opacity is
             * exactly what pushes Firefox's WebRender into an intermediate
             * render surface per wave, resolved and resampled every frame.
             *
             * Nothing actually overflowed it. Vertically the curve spans
             * [10, 2·amp+10] and a 12px stroke widens that to [4, 2·amp+16],
             * inside the H = 2·amp+20 box. Horizontally the strip's +PERIOD_W
             * overhang already falls outside the container, which paint-clips
             * via `overflow: hidden` + `contain: strict`.
             */
            // No will-change here on purpose: a running CSS transform animation is
            // already composited, and hinting it on every strip only pins a very
            // wide background tile into its own layer ahead of time.
            const strip: React.CSSProperties = {
              position: 'absolute',
              top: 0,
              left: 0,
              width: `calc(100% + ${PERIOD_W}px)`,
              height: '100%',
              backgroundSize: `${TILE_W}px 100%`,
              backgroundRepeat: 'repeat-x',
            };

            const drift = `waveDrift${w.id} ${w.duration}s linear -${w.delay}s infinite`;
            const f1 = `showColor1 ${w.colorDuration}s ease-in-out -${w.colorDelay}s infinite`;
            const f2 = `showColor2 ${w.colorDuration}s ease-in-out -${w.colorDelay}s infinite`;

            return (
              <div key={w.id} style={wrapStyle}>
                <div style={{ ...strip, backgroundImage: uris1[idx], animation: `${drift}, ${f1}` }} />
                <div style={{ ...strip, backgroundImage: uris2[idx], animation: `${drift}, ${f2}` }} />
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default WaveBackground;
