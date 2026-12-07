import { useState, useEffect, useRef } from 'react';

interface FPSCounterProps {
  visible: boolean;
}

/**
 * Frame-rate readout, summoned by typing "fps" (bound in Commands).
 *
 * Previously bound to a bare "f", which was why it could not ship: a single
 * letter is pressed by accident and collides with extensions that bind it
 * (Vimium's link hints), so visitors could summon an unexplained readout with
 * no idea what it was. A three-letter sequence is only ever typed on purpose.
 *
 * The rAF loop starts only once visible, so while hidden this costs nothing.
 */
const FPSCounter: React.FC<FPSCounterProps> = ({ visible }) => {
  const [fps, setFps] = useState(0);
  const frameCount = useRef(0);
  // Seeded in the effect, not here — performance.now() during render is impure.
  const lastTime = useRef(0);

  useEffect(() => {
    if (!visible) return;

    let animationFrameId: number;

    const updateFPS = () => {
      frameCount.current++;
      const currentTime = performance.now();
      const elapsed = currentTime - lastTime.current;

      if (elapsed >= 1000) {
        setFps(Math.round((frameCount.current * 1000) / elapsed));
        frameCount.current = 0;
        lastTime.current = currentTime;
      }

      animationFrameId = requestAnimationFrame(updateFPS);
    };

    lastTime.current = performance.now();
    frameCount.current = 0;
    animationFrameId = requestAnimationFrame(updateFPS);

    return () => cancelAnimationFrame(animationFrameId);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      // Bottom-left, not top-left: the skip link materialises at top-4 left-4
      // when focused, and a z-9999 overlay sitting on it would hide the first
      // thing a keyboard user reaches.
      className="fixed bottom-4 left-4 z-[9999] px-3 py-1.5 bg-obsidian/90 backdrop-blur-sm rounded border border-zinc/30"
    >
      <span className="font-mono text-xs text-cyan">{fps}</span>
      <span className="font-mono text-xs text-ash ml-1">FPS</span>
    </div>
  );
};

export default FPSCounter;
