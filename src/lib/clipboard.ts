/**
 * Copy to clipboard, including where the modern API does not exist.
 *
 * `navigator.clipboard` is gated on a secure context — https, or the special
 * cases localhost / 127.0.0.1. Served over plain http from a LAN IP, which is
 * how the dev server is reached from another machine, the API is not merely
 * blocked: it is `undefined`, in every browser. `document.execCommand('copy')`
 * is deprecated but carries no such gate, and is the only path that works
 * there — and on anything predating the async clipboard API.
 */
const legacyCopy = (text: string): boolean => {
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  // readonly stops a mobile keyboard appearing for the instant it is focused.
  area.setAttribute('readonly', '');
  // Off-screen rather than hidden: display:none and visibility:hidden both
  // make the selection — and so the copy — fail silently.
  Object.assign(area.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '1px',
    height: '1px',
    padding: '0',
    border: 'none',
    outline: 'none',
    boxShadow: 'none',
    background: 'transparent',
    opacity: '0',
  });

  document.body.appendChild(area);
  let copied: boolean;
  try {
    area.select();
    // iOS Safari ignores select() on a readonly field without this.
    area.setSelectionRange(0, text.length);
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  area.remove();
  // Hand focus back, so a keyboard user is not dropped onto <body>.
  previous?.focus?.();
  return copied;
};

/** Resolves to whether the text actually reached the clipboard. */
export const copyText = async (text: string): Promise<boolean> => {
  // Optional-chained because the property itself is absent outside a secure
  // context — reading `.writeText` off it unguarded is the TypeError.
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission refused, or no transient activation. Fall through to the
      // legacy path rather than giving up on the first refusal.
    }
  }
  return legacyCopy(text);
};
