import { NextResponse, type NextRequest } from "next/server";
import { buildCsp, ENFORCE_NONCE_CSP } from "@/security/csp";

/**
 * Security headers that need a fresh value per request (docs/security.md section 3).
 * Static headers (HSTS, Permissions-Policy and the rest) are in next.config.ts.
 *
 * Every page gets a new nonce. Next.js reads it from the request's Content-Security-Policy
 * header and puts it on its own scripts when a page is rendered for the request.
 *
 * ONE policy per response, and only from here. Next 16 copies proxy response headers onto
 * the request (next/dist/server/lib/router-utils/resolve-routes.js), and the renderer looks
 * for the nonce in the request's `content-security-policy` before
 * `content-security-policy-report-only` (next/dist/server/app-render/app-render.js). So a
 * second, enforced CSP without `script-src` replaces the nonce policy on the request, and
 * Next stamps no nonce on its own scripts. An earlier version of this template did exactly
 * that while report-only (an enforced BASELINE_CSP plus the full policy as report-only):
 * on a consuming site 1 of 56 scripts got a nonce. Setting that baseline from next.config.ts
 * headers() instead broke it the same way on Vercel (1 of 25). Never add another CSP header
 * to a page this proxy handles, in next.config.ts, vercel.json or here.
 *
 * Until ENFORCE_NONCE_CSP is true, nothing in the CSP is enforced. Framing is still blocked
 * meanwhile by X-Frame-Options in next.config.ts (templates/next-headers.ts).
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(
    ENFORCE_NONCE_CSP ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only",
    csp,
  );
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: skip static files, images, the favicon and link prefetches.
      source: "/((?!_next/static|_next/image|favicon.ico|robots.txt).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
