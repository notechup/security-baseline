/**
 * Content-Security-Policy template (docs/security.md section 3). Copy to src/security/csp.ts.
 *
 * Add the site's own sources (analytics, fonts, images, embeds) to the lists below.
 * Start with ENFORCE_NONCE_CSP = false (report-only), check the browser console on every
 * page, then set it to true. A nonce only works on pages rendered per request: turn off
 * Cache Components, or accept that prerendered pages cannot carry a nonce.
 */
export const ENFORCE_NONCE_CSP = false;

/** HSTS (next.config.ts) forces HTTPS, so there is no upgrade-insecure-requests here: it
 * would also rewrite http://localhost in local and e2e runs. */

/** Always enforced: no framing, no plugins, no <base> hijack, forms post only to us. */
export const BASELINE_CSP = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    // React needs eval only in development, for its error overlays.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
