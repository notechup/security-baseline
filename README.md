# security-baseline

Shared security setup for Kim's Vercel sites.

- `.github/workflows/security.yml` is a reusable workflow: dependency scans (OSV-Scanner, pnpm audit, uv audit), an optional row-level security check for Supabase sites, and a GitHub issue labelled `security` when a scheduled or main-branch run fails.
- `templates/` holds the files each site copies and adjusts: the caller workflow, Dependabot, pnpm supply-chain rules, security headers, Content-Security-Policy, the default-deny RLS migration and check, Claude Code settings, the security-reviewer agent and the master `security.md`.
- [SITE-SETUP.md](SITE-SETUP.md) is the checklist for adding a site.

## Rules for this repo

- It holds workflows and templates only. Never put secrets, keys or site data here.
- Actions are pinned to full commit SHAs. Dependabot proposes updates; merge them here, then each site's Dependabot bumps its pin.
- Tag releases (`v1`, `v1.1`, ...). Sites pin to the tag's commit SHA, never to `main`.
- The repo is public so that a site's repository can call the workflow whoever owns it. Everything here is readable by anyone, which is one more reason it holds no secrets and names no site. A calling repo's runs and logs stay in that repo, visible only to people who can see it.

## Releasing a change

1. Change the workflow in a pull request; test it by pointing one site's caller at the branch's commit SHA.
2. Merge, then tag: `git tag v1.1 && git push origin v1.1`.
3. Each site's Dependabot (github-actions) opens a PR moving its pin. A breaking change gets a new major tag (`v2`) and a note in the release.
