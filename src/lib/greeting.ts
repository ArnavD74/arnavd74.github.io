/**
 * A note in the console, for whoever opens it.
 *
 * One line. Everything factual — the name, the role, the email, the links — is
 * already on the page a few hundred pixels away, and repeating it here helps
 * nobody. What the console can do that the page cannot is acknowledge that
 * someone went looking.
 *
 * Two earlier drafts got this wrong in the same direction: one explained why
 * the ":]" ships its own two-glyph font, the other restated the contact
 * details. Both were the author talking to himself.
 */
const HELLO = 'color:#00d4ff;font:600 15px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace';

export const printGreeting = () => {
  // console is absent in some embedded webviews, and a crash here would take
  // the whole app down before it mounts.
  if (typeof console === 'undefined' || typeof console.log !== 'function') return;

  console.log('%chey — what are you doing in here?  :]', HELLO);
};
