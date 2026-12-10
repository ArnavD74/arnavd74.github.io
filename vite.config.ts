import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { experiences } from './src/data/experience';

/**
 * Content-Security-Policy, injected into the built index.html only.
 *
 * - `http-equiv`, not `name`: the policy the HTML previously carried used
 *   `name="Content-Security-Policy"`, which browsers ignore entirely. It had no
 *   effect at all.
 * - Build-only: the dev server serves an inline React Refresh preamble and a
 *   websocket for HMR, both of which this policy would block.
 * - `style-src` needs 'unsafe-inline' because Framer Motion animates via inline
 *   style attributes and the wave background injects a <style> element.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  // Stylesheets come from api.fontshare.com / fonts.googleapis.com, but the font
  // files they reference are served from different hosts — cdn.fontshare.com and
  // fonts.gstatic.com. Verified against both stylesheets; missing cdn.fontshare.com
  // here silently drops the display and body typefaces.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com",
  "font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  // No frame-ancestors: browsers ignore it in a <meta> policy and log a warning.
  // It only works as a response header, which GitHub Pages cannot set.
].join('; ');

const cspPlugin = (): Plugin => ({
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
        injectTo: 'head-prepend',
      },
    ],
  },
});

/**
 * /.well-known/security.txt (RFC 9116), generated into the build output.
 *
 * Generated rather than committed to public/ because `Expires` is a required
 * field, and an expired security.txt advertises an unmaintained reporting
 * channel — worse than publishing none at all. Deriving the date here means
 * every deploy renews it, so the only way it goes stale is a year without a
 * push. (If that ever looks likely, a `schedule:` trigger on deploy.yml would
 * refresh it without needing a content change.)
 *
 * The RFC recommends an expiry *less* than a year out, hence a year minus a
 * day. Truncated to midnight UTC so rebuilds on the same day produce an
 * identical file instead of one that differs by the clock.
 *
 * Build-only, like the CSP: nothing reads this in dev, and `vite preview`
 * serves the real artifact out of dist/.
 *
 * Canonical names the apex only. The CNAME in public/ makes GitHub Pages
 * redirect arnavd74.github.io to dashaputra.net, so that is the one origin
 * this file is ever actually served from.
 */
const securityTxt = () => {
  const expires = new Date();
  expires.setUTCHours(0, 0, 0, 0);
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);
  expires.setUTCDate(expires.getUTCDate() - 1);

  return (
    [
      '# Found something? The address below reaches me directly.',
      '# There is a humans.txt for people and an llms.txt for language models.',
      '',
      'Contact: mailto:arnav@dashaputra.net',
      `Expires: ${expires.toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
      'Preferred-Languages: en',
      'Canonical: https://dashaputra.net/.well-known/security.txt',
      'Hiring: https://dashaputra.net',
    ].join('\n') + '\n'
  );
};

const securityTxtPlugin = (): Plugin => ({
  name: 'emit-security-txt',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: '.well-known/security.txt',
      source: securityTxt(),
    });
  },
});

/**
 * Dev-only preview of the no-JS fallback, at /noscript.
 *
 * A browser only renders <noscript> when scripting is *disabled*, so dropping
 * the app's script tag is not enough to reveal it — the wrappers themselves
 * have to come off. This serves the real index.html with the <noscript> tags
 * unwrapped and the app script and mount point removed, which means the
 * preview is the markup that actually ships rather than a second copy of it
 * that can drift. Serving it raw (no transformIndexHtml) keeps the dev client
 * out of the page, so what renders is what a JS-less visitor would get.
 *
 * Dev-only on purpose: the live site should not carry a duplicate of its own
 * fallback at a second URL for search engines to find.
 */
const noscriptPreviewPlugin = (): Plugin => ({
  name: 'noscript-preview',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? '').split('?')[0];
      if (path !== '/noscript' && path !== '/noscript/') return next();

      readFile(new URL('./index.html', import.meta.url), 'utf-8')
        .then((html) => {
          const unwrapped = html
            .replaceAll('<noscript>', '')
            .replaceAll('</noscript>', '')
            .replace(/<script type="module"[^>]*>\s*<\/script>/g, '')
            .replace('<div id="root"></div>', '');
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(unwrapped);
        })
        .catch(next);
    });
  },
});

/**
 * Keeps the no-JS fallback honest about the role history.
 *
 * The same facts are stated in three hand-maintained places: src/data/experience.ts
 * (the app), the <noscript> block in index.html (what a JS-less fetcher and most
 * AI crawlers see), and public/llms.txt. They have drifted before — commit
 * a86501a is "Correct the Sr Instructor date in the fallback copies" — and
 * nothing catches it, because the fallback is invisible in a normal browser.
 *
 * Generating the block was the obvious move and the wrong one: the fallback is a
 * deliberately curated subset of seven entries with its own wording, so deriving
 * it would have changed what it says. This asserts instead. Each <li> carries the
 * id of the entry it restates, and the build fails if the period shown no longer
 * matches that entry — or any of its sub-roles, since the Code Ninjas row quotes
 * a sub-role's dates rather than the company's.
 *
 * Runs in dev too, so drift surfaces the moment the data file is edited.
 */
const DASH = /&ndash;|&#8211;|–|—/g;
const normalisePeriod = (value: string) => value.replace(DASH, '-').replace(/\s+/g, ' ').trim();

const fallbackSyncPlugin = (): Plugin => ({
  name: 'check-noscript-fallback',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const rows = [...html.matchAll(/<li data-exp="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
      if (rows.length === 0) {
        throw new Error(
          'check-noscript-fallback: no <li data-exp="..."> rows found in index.html. ' +
            'The fallback role list lost its data-exp attributes, so it is no longer checked.'
        );
      }

      const problems: string[] = [];
      for (const [, id, body] of rows) {
        const entry = experiences.find((item) => item.id === id);
        if (!entry) {
          problems.push(`${id}: no entry with this id in src/data/experience.ts`);
          continue;
        }
        const shown = normalisePeriod(body.match(/<span class="ns-when">([\s\S]*?)<\/span>/)?.[1] ?? '');
        const allowed = [entry.period, ...(entry.subSections ?? []).map((sub) => sub.period)]
          .filter((value): value is string => Boolean(value))
          .map(normalisePeriod);
        if (!allowed.includes(shown)) {
          problems.push(
            `${id}: fallback says "${shown}", source says ${allowed.map((v) => `"${v}"`).join(' or ')}`
          );
        }
      }

      if (problems.length > 0) {
        throw new Error(
          'The no-JS fallback in index.html has drifted from src/data/experience.ts:\n  - ' +
            problems.join('\n  - ') +
            '\nUpdate the <noscript> block (and public/llms.txt, which is not checked).'
        );
      }
      return html;
    },
  },
});

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cspPlugin(),
    securityTxtPlugin(),
    noscriptPreviewPlugin(),
    fallbackSyncPlugin(),
  ],
  resolve: { alias: { '@': '/src' } },
  build: {
    target: 'es2022',
    // The vendor libraries are the bulk of the JS and change far less often than
    // the site content, so splitting them out keeps them cached across deploys
    // that only touch copy or styling.
    rollupOptions: {
      output: {
        manualChunks: (id: string) =>
          id.includes('node_modules') ? 'vendor' : undefined,
      },
    },
  },
  server: {
    host: true, // == 0.0.0.0
    port: 5173,
    strictPort: true,
  },
});
