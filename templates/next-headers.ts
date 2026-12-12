// Static security headers for next.config.ts (docs/security.md section 3).
// Paste the headers() function into the site's next.config.ts. The
// Content-Security-Policy needs a per-request nonce, so it lives in src/proxy.ts
// (templates/proxy.ts and templates/csp.ts).
import type { NextConfig } from "next";

export const securityHeaders: NextConfig["headers"] = async () => [
  {
    source: "/:path*",
    headers: [
      { key: "Referrer-Policy", value: "no-referrer" }, // or strict-origin-when-cross-origin
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Frame-Options", value: "DENY" },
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

// Also set in next.config.ts: poweredByHeader: false
