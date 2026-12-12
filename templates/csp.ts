/**
 * Content-Security-Policy template (docs/security.md section 3). Copy to src/security/csp.ts.
 *
 * Add the site's own sources (analytics, fonts, images, embeds) to the lists below.
 * Start with ENFORCE_NONCE_CSP = false (report-only), check the browser console on every
 * page, then set it to true. A nonce only works on pages rendered per request: turn off
 * Cache Components, or accept that prerendered pages cannot carry a nonce.
 *
 * While ENFORCE_NONCE_CSP is false, browsers enforce none of this policy and only report
 * what it would block. There is deliberately no separate enforced baseline meanwhile: a
 * second CSP header breaks the nonce (templates/proxy.ts says why). The directives a
 * baseline would hold (frame-ancestors, object-src, base-uri, form-action) are in the policy
 * below and take effect when it is enforced; X-Frame-Options keeps framing blocked until then.
 */
export const ENFORCE_NONCE_CSP = false;

/** HSTS (next.config.ts) forces HTTPS, so there is no upgrade-insecure-requests here: it
 * would also rewrite http://localhost in local and e2e runs. */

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
