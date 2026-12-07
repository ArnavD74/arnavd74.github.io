import { useContext } from 'react';
import { ToastContext } from '../lib/toastContext';

/**
 * Raise the page's single toast.
 *
 * Its own file so ToastProvider.tsx exports only a component — a module that
 * exports both a component and a hook cannot be hot-replaced by fast refresh.
 */
export const useToast = () => useContext(ToastContext);
