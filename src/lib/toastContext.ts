import { createContext } from 'react';

export type ToastTone = 'ok' | 'warn';

export interface ToastRequest {
  /** Plain message. Rendered as-is; keep it to one short line. */
  message: string;
  /** Optional value set apart in the accent colour, e.g. an address. */
  value?: string;
  tone?: ToastTone;
  /** Override the dwell. Warnings hold longer, because they must be read. */
  ms?: number;
}

/**
 * Its own module so ToastProvider.tsx exports only a component — fast refresh
 * cannot hot-replace a file that exports both a component and a context.
 */
export const ToastContext = createContext<(request: ToastRequest) => void>(() => {});
