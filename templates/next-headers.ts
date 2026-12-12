// Static security headers for next.config.ts (docs/security.md section 3).
// Paste the headers() function into the site's next.config.ts. The
// Content-Security-Policy needs a per-request nonce, so it lives in src/proxy.ts
// (templates/proxy.ts and templates/csp.ts).
//
// Do NOT add a Content-Security-Policy header here for pages the proxy handles, not even a
// small enforced baseline: it reaches the request ahead of the proxy's policy and Next then
// puts no nonce on its scripts (templates/proxy.ts says why). X-Frame-Options below is what
// keeps framing blocked while the proxy's policy is still report-only.
import type { NextConfig } from "next";

export const securityHeaders: NextConfig["headers"] = async () => [
  {
    source: "/:path*",
    headers: [
      { key: "Referrer-Policy", value: "no-referrer" }, // or strict-origin-when-cross-origin
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Frame-Options", value: "DENY" }, // match the CSP's frame-ancestors
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      {
        key: "Permissions-Policy",
        value:
          "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), " +
          "accelerometer=(), gyroscope=(), magnetometer=(), browsing-topics=(), interest-cohort=()",
      },
    ],
  },
];

// Also set in next.config.ts:
//   poweredByHeader: false,
//   // Pages render per request for the nonce, and Next 16 then streams generateMetadata
//   // output into <body> for every user agent outside its HTML-limited-bot list, plain
//   // Googlebot included. Google ignores a canonical or hreflang outside <head>.
//   // Matching every user agent switches streaming metadata off (SITE-SETUP.md step 3).
//   htmlLimitedBots: /.*/,
