import { useEffect, useRef } from 'react';

export interface TypedCommand {
  /** The literal sequence to watch for, lower-case. */
  keys: string;
  run: () => void;
  /**
   * Fire as soon as the buffer ends with `keys`, instead of waiting for the
   * typist to stop. Only safe for a sequence that is not a prefix of another —
   * the binary section indices are not, since "1" opens "10", "11" and "100".
   */
  immediate?: boolean;
  /**
   * Swallow the keystroke that completed the sequence. Needed for "/", which
   * Firefox otherwise hands to its own Quick Find bar.
   */
  preventDefault?: boolean;
}

/**
 * Watches for short typed sequences, the way a game cheat code does.
 *
 * Deliberately not a keyboard shortcut: no modifier, no single letter. A bare
 * letter binding is what made the old FPS overlay a nuisance — `f` collides
 * with the browser's own extensions, Vimium's link hints among them, so a
 * visitor could summon an unexplained readout by accident. A multi-character
 * sequence can only be typed on purpose.
 *
 * Ambiguous prefixes resolve on a pause rather than greedily. Typing "1" could
 * still become "10", "11" or "100", so non-immediate commands wait `idleMs`
 * after the last keystroke and then match the whole buffer at once.
 */
export const useTypedCommand = (commands: TypedCommand[], idleMs = 500) => {
  // Held in a ref so a caller passing a fresh array each render does not
  // detach and reattach the listener on every render. Synced in an effect
  // rather than during render, which React forbids — a render can be thrown
  // away, and a ref written during one keeps the discarded value.
  const commandsRef = useRef(commands);
  useEffect(() => {
    commandsRef.current = commands;
  });

  // One immediate sequence being a suffix of another is unresolvable: the
  // shorter fires first and clears the buffer, so the longer is unreachable.
  // Caught here rather than discovered as a command that silently does the
  // wrong thing. Dev only — it is a authoring mistake, not a runtime one.
  if (import.meta.env.DEV) {
    for (const a of commands) {
      for (const z of commands) {
        if (a !== z && a.immediate && z.keys !== a.keys && z.keys.endsWith(a.keys)) {
          console.error(
            `useTypedCommand: "${a.keys}" is a suffix of "${z.keys}", so "${z.keys}" can never fire. Rename one.`
          );
        }
      }
    }
  }

  useEffect(() => {
    let buffer = '';
    let timer: ReturnType<typeof setTimeout> | undefined;

    const resolveOnPause = () => {
      timer = undefined;
      const hit = commandsRef.current.find((c) => !c.immediate && c.keys === buffer);
      buffer = '';
      hit?.run();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      // A chord means something else to the browser; leave it alone.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Never take keystrokes from somewhere the visitor is writing.
      const target = event.target as HTMLElement | null;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      // Printable characters only: length 1 excludes Tab, Shift, arrows, Enter.
      if (event.key.length !== 1) return;

      // Bounded, so holding a key cannot grow it without limit.
      buffer = (buffer + event.key.toLowerCase()).slice(-12);

      /*
       * Longest match wins. `endsWith` alone lets a short sequence swallow a
       * longer one it is a suffix of — `in` inside `vinyl` did exactly that,
       * firing on v-i-n and clearing the buffer so `vinyl` never completed.
       * Preferring length is not a complete fix on its own (the short one
       * still fires first in real time), which is why the guard below rejects
       * such pairs outright; this makes the resolution deterministic.
       */
      const immediate = commandsRef.current
        .filter((c) => c.immediate && buffer.endsWith(c.keys))
        .sort((a, z) => z.keys.length - a.keys.length)[0];
      if (immediate) {
        if (immediate.preventDefault) event.preventDefault();
        if (timer !== undefined) clearTimeout(timer);
        timer = undefined;
        buffer = '';
        immediate.run();
        return;
      }

      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(resolveOnPause, idleMs);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [idleMs]);
};
