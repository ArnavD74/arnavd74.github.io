/**
 * What the help panel lists.
 *
 * Display only — the handlers live with the thing they act on, because each
 * needs state the catalogue has no business holding (the section scroller, the
 * frame-rate loop, the cat). Keep this in step when a command is added; it is
 * the one list a visitor ever sees.
 */
export interface CommandEntry {
  /** Shown in the keys column, verbatim. */
  keys: string;
  label: string;
}

export const COMMANDS: CommandEntry[] = [
  { keys: '0 1 10 11 100', label: 'jump to section' },
  { keys: 'cv', label: 'open resume' },
  { keys: 'email', label: 'copy email' },
  { keys: 'gh', label: 'github' },
  { keys: 'li', label: 'linkedin' },
  { keys: 'wave', label: 'reroll background' },
  { keys: 'hue', label: 'change accent' },
  { keys: 'fps', label: 'fps info' },
  { keys: 'cat', label: 'cat' },
  { keys: 'vinyl', label: 'vinyl' },
  { keys: 'reset', label: 'clear saved state' },
  { keys: '/  ?', label: 'help' },
];
