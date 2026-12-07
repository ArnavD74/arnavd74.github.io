import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTypedCommand } from '../../hooks/useTypedCommand';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { COMMANDS } from '../../lib/commands';
import { contact } from '../../data/contact';
import { EASE_OUT_EXPO } from '../../lib/motion';
import CatWalk from './CatWalk';
import Vinyl from './Vinyl';
import Confetti, { type BurstOrigin } from './Confetti';
import { makeCat, type CatInstance } from '../../lib/cats';
import { applyGoldAccent, cycleAccent } from '../../lib/accent';
import { copyText } from '../../lib/clipboard';
import { rerollWaves } from '../../lib/waves';
import { useToast } from '../../hooks/useToast';
import FPSCounter from './FPSCounter';

/**
 * The typed-command layer: the help panel, the resume shortcut and the cat.
 *
 * Owns the state for the frame-rate overlay too, so every binding that is not
 * tied to a particular section lives in one place and the help panel has one
 * list to render. Section jumps stay in Home, which owns the scroller.
 */
const Commands: React.FC = () => {
  const [helpOpen, setHelpOpen] = useState(false);
  const [showFps, setShowFps] = useState(false);
  const [cats, setCats] = useState<CatInstance[]>([]);
  const [vinylOn, setVinylOn] = useState(false);
  const [burst, setBurst] = useState<BurstOrigin | null>(null);
  const toast = useToast();
  /** Monotonic, so two cats summoned in the same tick never share a key. */
  const nextCatId = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const panelRef = useRef<HTMLDivElement>(null);
  /** Where focus was before the panel opened, to put it back on close. */
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const closeHelp = useCallback(() => setHelpOpen(false), []);
  // Stable identity: WalkingCat arms its retirement timer against this, and an
  // inline arrow would reset that timer on every render of this component.
  const removeCat = useCallback(
    (id: number) => setCats((current) => current.filter((cat) => cat.id !== id)),
    []
  );

  /*
   * Catching the rare one. It leaves, and the site keeps its colour for the
   * rest of the session — the only way to reach that particular accent, and
   * the only thing on the page that changes because of something you did
   * rather than something you asked for.
   */
  const catchCat = useCallback(
    (id: number, origin: BurstOrigin) => {
      removeCat(id);
      applyGoldAccent();
      setBurst(origin);
    },
    [removeCat]
  );

  useTypedCommand([
    {
      keys: '/',
      immediate: true,
      // Firefox hands a bare "/" to Quick Find; without this the panel opens
      // behind the browser's own search bar.
      preventDefault: true,
      run: () => setHelpOpen((open) => !open),
    },
    { keys: 'fps', immediate: true, run: () => setShowFps((v) => !v) },
    {
      keys: 'cv',
      immediate: true,
      // Opened from inside a keydown, so it counts as a user gesture and is
      // not treated as a pop-up.
      run: () => window.open(contact.resumeUrl, '_blank', 'noopener,noreferrer'),
    },
    // Every summons adds another, whatever is already on screen. Each removes
    // itself at the far edge, so the population is bounded by typing speed.
    {
      keys: 'cat',
      immediate: true,
      run: () => setCats((current) => [...current, makeCat(nextCatId.current++)]),
    },
    { keys: '?', immediate: true, preventDefault: true, run: () => setHelpOpen((open) => !open) },
    {
      keys: 'email',
      immediate: true,
      run: async () => {
        const copied = await copyText(contact.email);
        toast(
          copied
            ? { message: 'copied', value: contact.email }
            : {
                message: 'couldn’t reach the clipboard — copy it manually:',
                value: contact.email,
                tone: 'warn',
              }
        );
      },
    },
    {
      keys: 'gh',
      immediate: true,
      run: () => window.open(`https://${contact.github}`, '_blank', 'noopener,noreferrer'),
    },
    {
      // `li`, not `in`: `in` is a suffix of `vinyl`, so typing v-i-n fired
      // this and cleared the buffer before `vinyl` could ever complete.
      keys: 'li',
      immediate: true,
      run: () => window.open(`https://${contact.linkedin}`, '_blank', 'noopener,noreferrer'),
    },
    // The field is already randomised per load; this makes that legible as a
    // choice rather than something only a reload reveals.
    { keys: 'wave', immediate: true, run: () => rerollWaves() },
    // No confirmation: the entire page changing colour is the confirmation.
    {
      keys: 'hue',
      immediate: true,
      run: () => {
        cycleAccent();
      },
    },
    { keys: 'vinyl', immediate: true, run: () => setVinylOn(true) },
    {
      keys: 'reset',
      immediate: true,
      // Clears what the site remembers about you, which is one flag: whether
      // the hero hint has been shown. Useful for seeing a first visit again.
      run: () => {
        try {
          localStorage.removeItem('hero-click-hint-shown');
          toast({ message: 'first-visit state cleared — reload to see it' });
        } catch {
          toast({ message: 'storage is blocked in this browser', tone: 'warn' });
        }
      },
    },
  ]);

  // The record retires itself, like the cats do.
  useEffect(() => {
    if (!vinylOn) return;
    const timer = setTimeout(() => setVinylOn(false), 9000);
    return () => clearTimeout(timer);
  }, [vinylOn]);

  // Escape closes, as it should for anything modal.
  useEffect(() => {
    if (!helpOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeHelp();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [helpOpen, closeHelp]);

  // Move focus into the panel while it is open and give it back afterwards, so
  // a keyboard user is not left tabbing the page behind an open dialog.
  useEffect(() => {
    if (helpOpen) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      panelRef.current?.focus();
      return;
    }
    restoreFocusRef.current?.focus?.();
    restoreFocusRef.current = null;
  }, [helpOpen]);

  return (
    <>
      <FPSCounter visible={showFps} />
      <CatWalk cats={cats} onDone={removeCat} onCaught={catchCat} />
      <AnimatePresence>{vinylOn && <Vinyl />}</AnimatePresence>
      {burst && (
        <Confetti
          // Keyed on the position so a second catch restarts the burst rather
          // than reusing the first one's already-finished pieces.
          key={`${burst.x}-${burst.y}`}
          origin={burst}
          onDone={() => setBurst(null)}
        />
      )}

      {createPortal(
        <AnimatePresence>
          {helpOpen && (
            <motion.div
              className="fixed inset-0 z-[150] flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              {/* Click-away. A button so it is not an invisible div swallowing
                  pointer events with no keyboard equivalent — Escape above is
                  the keyboard path, and this is labelled for screen readers. */}
              <button
                type="button"
                aria-label="Close"
                onClick={closeHelp}
                className="absolute inset-0 bg-obsidian/60 cursor-default"
              />

              <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Keyboard commands"
                tabIndex={-1}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.99 }}
                transition={{ duration: prefersReducedMotion ? 0.14 : 0.26, ease: EASE_OUT_EXPO }}
                className="liquid-glass-panel relative w-full max-w-md rounded-xl border border-white/10
                           px-6 py-5 focus:outline-none"
              >
                {/* No heading. The panel only ever opens because someone
                    pressed "/", so a label telling them what they just asked
                    for is a line of furniture. */}
                <ul className="space-y-2.5">
                  {COMMANDS.map((command) => (
                    <li key={command.keys} className="flex items-baseline gap-4">
                      <kbd
                        className="font-mono text-xs text-cyan shrink-0 w-28 tracking-wide"
                        // Not a real <kbd> cluster per key: these are typed
                        // sequences, not chords, so one run of characters is
                        // the honest representation.
                      >
                        {command.keys}
                      </kbd>
                      <span className="font-body text-sm text-frost leading-snug">
                        {command.label}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-[10px] text-ash mt-5">esc to close</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default Commands;
