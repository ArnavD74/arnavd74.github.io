import Home from './pages/Home';
import Commands from './components/ui/Commands';
import ToastProvider from './components/ui/ToastProvider';

/**
 * Single-page site: there is nothing to route.
 *
 * Unknown paths are served GitHub Pages' static `404.html` by the host before any
 * JavaScript loads, so the React catch-all route it used to carry was never
 * reachable in production — it only cost every visitor the router bundle.
 */
function App() {
  return (
    <ToastProvider>
      {/* The typed-command layer: help panel, resume shortcut, frame-rate
          readout, cat. Renders nothing until something is summoned. */}
      <Commands />
      <Home />
    </ToastProvider>
  );
}

export default App;
