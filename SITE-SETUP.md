# Adding a site

About 30 minutes per site. This repo is public, so any repository can call the workflow.

## 1. Daily security check

- [ ] Copy `templates/caller-security.yml` to `.github/workflows/security.yml`.
- [ ] Replace `<SHA>` with the commit of the latest release tag of this repo (`git rev-parse v1`) and keep the `# v1` comment.
- [ ] Set `lockfiles` to every lockfile in the repo. Set `python-dir` if there is a `uv.lock`. Set `rls-check: true` for Supabase sites (step 4).
- [ ] Open a pull request and check that the run is green, then run it once by hand from the Actions tab on `main`.

## 2. Dependencies

- [ ] Copy `templates/dependabot.yml` to `.github/dependabot.yml`; delete ecosystems the site does not use.
- [ ] Merge the supply-chain settings from `templates/pnpm-workspace.yaml` into the site's `pnpm-workspace.yaml` (pnpm 11 or later). Run `pnpm install`; add any package that must run a build script to `allowBuilds`.
- [ ] Pin every GitHub Action in the site's other workflows to a full commit SHA and give each job the minimum `permissions`.

## 3. Browser security (Next.js)

- [ ] Paste the headers from `templates/next-headers.ts` into `next.config.ts`; set `poweredByHeader: false`.
- [ ] Copy `templates/csp.ts` to `src/security/csp.ts` and `templates/proxy.ts` to `src/proxy.ts` (Next.js 16; on Next.js 15 or older the file is `src/middleware.ts` and the function is `middleware`).
- [ ] Add the site's own script, style, font, image and connect sources (analytics, embeds, CDNs).
- [ ] Pages must render per request for the nonce to reach Next.js's scripts: turn off Cache Components and make the root layout dynamic (for example, have it await `connection()` from `next/server`).
- [ ] Set `htmlLimitedBots: /.*/` in `next.config.ts`. Once pages render per request, Next 16 streams `generateMetadata` output (title, description, canonical, hreflang) into `<body>` for every user agent outside its HTML-limited-bot list, and plain `Googlebot` and ordinary browsers are outside it. Google ignores a canonical or hreflang outside `<head>`. Search Console's URL Inspection and Lighthouse are on the list, so they show a correct `<head>` while the real crawler gets the streamed one. On one consuming site this hit 318 of 412 sitemap URLs. Matching every user agent is Next's documented switch for turning streaming metadata off.
- [ ] Send exactly **one** Content-Security-Policy header per page, from the proxy. Never add a second one (an enforced "baseline" in `next.config.ts`, `vercel.json` or the proxy) to pages the proxy handles. Next 16 copies proxy response headers onto the request, and reads the nonce from the request's `content-security-policy` before `content-security-policy-report-only`; a second policy without `script-src` replaces the nonce policy there and Next puts no nonce on its scripts. An earlier version of these templates did this while report-only: on a consuming site 1 of 56 scripts got a nonce under `next start`, 1 of 25 on Vercel with the baseline moved to `next.config.ts`, and 24 of 25 with one policy (the 25th was JSON-LD, which is data and needs none). While the policy is report-only nothing in it is enforced; `X-Frame-Options` keeps framing blocked meanwhile.
- [ ] Ship with `ENFORCE_NONCE_CSP = false`, check every page's browser console for CSP reports, fix them, then set it to `true`.
- [ ] Check the nonce reaches the page: on a production build (`next build && next start`), fetch a page, take the nonce from the response's CSP header and count `<script` tags against tags carrying `nonce="<that value>"`. Every script except JSON-LD (`type="application/ld+json"`) should have it. Repeat on a preview deploy: the two have broken differently.

## 4. Database (Supabase sites)

- [ ] Add `templates/rls-default-deny.sql` as a new migration. Run it after the tables exist; it covers every table in `public`.
- [ ] Copy `templates/check-rls.ts` to `scripts/check-rls.ts` and add `"db:check-rls": "tsx scripts/check-rls.ts"` (or the site's runner) to `package.json`.
- [ ] Keep the service-role key on the server only; never in a `NEXT_PUBLIC_` variable.

## 5. Claude Code

- [ ] Copy `templates/claude-settings.json` to `.claude/settings.json`; add the site's private files to `deny`.
- [ ] Copy `templates/security-reviewer.md` to `.claude/agents/security-reviewer.md`.
- [ ] Copy `templates/security.md` to `docs/security.md`, delete what does not apply and fill in "Site exceptions".
- [ ] Add to the site's CLAUDE.md: "Before every PR, run `/security-review` and the `security-reviewer` agent. Adding a dependency, running npx or pnpm dlx, or adding an MCP server needs Kim's approval."

## 6. GitHub settings (per repo, by hand)

- [ ] Settings > Advanced Security: Dependabot alerts on, Dependabot security updates on, secret scanning and push protection on, private vulnerability reporting on.
- [ ] Settings > Rules: branch ruleset for `main`: pull request required, required checks (the `security / ...` jobs and the CI jobs), block force pushes, no bypass for admins. To save clicks, export another site's ruleset as JSON and import it here, then fix the check names.
- [ ] Watch > Custom: Issues and Security alerts, so `security` issues and alerts reach your inbox.

## 7. Vercel

- [ ] Deployment protection on preview deployments.
- [ ] Firewall and bot protection on.
- [ ] Separate environment variables for preview and production; secrets marked sensitive.
