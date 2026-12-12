import { NextResponse, type NextRequest } from "next/server";
import { buildCsp, ENFORCE_NONCE_CSP, BASELINE_CSP } from "@/security/csp";

/**
 * Security headers that need a fresh value per request (docs/security.md section 3).
 * Static headers (HSTS, Permissions-Policy and the rest) are in next.config.ts.
 *
 * Every page gets a new nonce. Next.js reads it from the request's Content-Security-Policy
 * header and puts it on its own scripts when a page is rendered for the request.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (ENFORCE_NONCE_CSP) {
    response.headers.set("Content-Security-Policy", csp);
  } else {
    // Until the nonce policy is enforced, browsers apply the baseline (frames, plugins,
    // base URL, form targets) and only report what the full policy would block.
    response.headers.set("Content-Security-Policy", BASELINE_CSP);
    response.headers.set("Content-Security-Policy-Report-Only", csp);
  }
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
