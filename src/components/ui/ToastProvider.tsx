import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { ToastContext, type ToastRequest } from '../../lib/toastContext';


const OK_MS = 2600;
/** Long enough to read and act on an address that has to be copied by hand. */
const WARN_MS = 7000;

interface ToastState extends ToastRequest {
  /** Bumped per request, so an identical message re-arms the timer. */
  key: number;
}

/**
 * One toast for the whole page.
 *
 * It began inside Contact, next to the copy button that raised it. Then the
 * typed `email` command needed the same confirmation from anywhere on the
 * page, and two copies of a notification is how two notifications end up on
 * screen at once. Lifted here, portalled to body so no section's stacking
 * context can trap it — the first version was trapped under the footer because
 * `main` carries z-10 and opens a context that captured its z-120.
 */
const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastState | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const show = useCallback((request: ToastRequest) => {
    setToast({ ...request, key: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const dwell = toast.ms ?? (toast.tone === 'warn' ? WARN_MS : OK_MS);
    const timer = setTimeout(() => setToast(null), dwell);
    return () => clearTimeout(timer);
  }, [toast]);

  const api = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        // role="status" sits on the wrapper, which stays mounted, so the text
        // arriving inside it is what gets announced. On the toast itself the
        // live region would be inserted and announced in the same moment,
        // which screen readers drop.
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 z-[120] flex justify-center
                     px-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
        >
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.key}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0, transition: { duration: 0.2 } }
                    : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.22 } }
                }
                transition={{ duration: prefersReducedMotion ? 0.15 : 0.32, ease: EASE_OUT_EXPO }}
                className="liquid-glass-panel pointer-events-auto flex items-center gap-3
                           rounded-xl border border-white/10 px-4 py-3 max-w-[min(30rem,100%)]"
              >
                {toast.tone === 'warn' ? (
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 shrink-0 text-frost"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 shrink-0 text-cyan"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                <p className="font-mono text-xs text-frost leading-relaxed">
                  {toast.message}
                  {toast.value && (
                    <>
                      {' '}
                      <span className="text-cyan select-all break-all">{toast.value}</span>
                    </>
                  )}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};

export default ToastProvider;
