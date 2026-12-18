# Hermes Hesgrid — Institutional Showcase & QA Inspection

🌐 Language: English | [Português (Brasil)](README.pt-BR.md)

[![Unit & Contract Suite](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/unit-and-contract.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/unit-and-contract.yml)
[![E2E & A11y Suite](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/e2e-suite.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/e2e-suite.yml)
[![Performance Suite (k6)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/performance-suite.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/performance-suite.yml)

> **Scope & Privacy Notice:** Static institutional showcase and curated QA audit ledger. Uses zero cookies, zero tracking, zero analytics, and zero live AI API calls.

Official institutional showcase for **Hermes Hesgrid** ([`@hermes-hesgrid`](https://github.com/hermes-hesgrid/hermes-hesgrid)), a Personal AI Software Engineering & QA Collaborator operating across **Engineering Review**, **QA Analysis**, and **Oracle Audit** for [Hesperis Grid](https://github.com/pbruzaca-qa/hesperis-grid), built with pure HTML5, modern CSS, and Vanilla JavaScript.

**Live Production Site:** https://hermes-hesgrid.vercel.app

---

<details>
<summary>Preview — 30s Trailer</summary>
  
https://github.com/user-attachments/assets/973237e6-c929-42d2-bd80-a341647db70f

</details>

---

## Highlights

- **Quiet Precision Editorial UI:** Midnight Navy (`#101C2B`), Warm Ivory (`#F2EFE7`), Graphite (`#252B31`), and Muted Bronze (`#B49A72`) palette with `4:5` non-circular portraits, `65ch` prose cap, and `0.4s ease` transitions.
- **Role, Boundaries & Integrity:** Documents read-only external collaboration (`workflow_dispatch`, zero target-repo pollution) and the 10 Non-Negotiable Principles of Technical Integrity.
- **Explicit Evidence Separation:** Distinguishes verified `REAL` GitHub runs and 5-layer Oracle Audit traceabilities (`AUD-01`–`AUD-04`) from controlled `SIMULATED · MODEL` flows (`SCENARIO 03`, `AUD-05`).
- **Edge Hardening & Isolation:** Strict CSP/XFO/HSTS/Referrer headers via `vercel.json`, `1200×630` Open Graph card, custom `404.html`, and `.vercelignore` keeping test tooling and docs out of production bundles.

## Automated Quality Gates

| Suite | Tooling | Coverage | Workflow & Artifact |
| :--- | :--- | :--- | :--- |
| **Static, Unit & Contracts** | `node:test`, `node:vm`, binary/CSS/edge assertions | 4 files / 17 tests: HTML persona & anti-hallucination contracts, `og-image.png` (`1200×630`) & JPEG bounds, `vercel.json` CSP/HSTS & BOM-free `robots.txt`, `main.js` accordion DOM | `.github/workflows/unit-and-contract.yml` (`unit-test-reports`) |
| **Browser E2E & WCAG AA** | Playwright (Desktop + Mobile Chromium) + `@axe-core/playwright` | 4 specs / 20 runs: `100vh` hero, `4:5` portrait metrics, keyboard + click `AUD-01`–`AUD-05` accordion, `404` routing, zero console/overflow errors, 0 WCAG 2.1 AA violations | `.github/workflows/e2e-suite.yml` (`playwright-e2e-reports`) |
| **HTTP Smoke & Edge Load** | Grafana k6 | `smoke.js` (`26/26` live edge checks, `p(95) = 281.44ms`, HTTP 200/404 & CSP/HSTS/XFO/nosniff headers) + `load.js` (`2,360/2,360` checks, 590 iterations, 15 peak VUs, `p(95) = 22.78ms`, `0.00%` error SLA) | `.github/workflows/performance-suite.yml` (`k6-performance-reports`) |

**Verified Production Baseline (v1.0, Lighthouse 13.6.0):** Desktop **100 Perf / 100 A11y / 100 Best Practices / 100 SEO** (12 reqs · 229 KiB · LCP 0.5 s) · Mobile **81 Perf / 100 A11y / 100 BP / 100 SEO** (12 reqs · 228 KiB · LCP 1.8 s) · **0 npm audit vulnerabilities** · Local baseline: 17/17 unit & contract tests · 20/20 Playwright + Axe WCAG 2.1 AA checks.

## Verification

```powershell
npm.cmd run test:unit
npm.cmd run test:e2e
```

With `npm.cmd run serve` running (or against `BASE_URL=https://hermes-hesgrid.vercel.app`), execute `npm.cmd run test:k6:smoke` and `npm.cmd run test:k6:load`.

## Documentation

- [docs/ARCHITECTURE_DECISIONS.md](docs/ARCHITECTURE_DECISIONS.md) — Static edge architecture, WCAG 2.1 AA contrast decisions, and `.vercelignore` isolation
- [docs/ARCHITECTURE_DECISIONS.md#trivia--ecosystem-lore](docs/ARCHITECTURE_DECISIONS.md#trivia--ecosystem-lore) — Humanized persona origins, closing motto, and ecosystem lore
- [hermes-hesgrid/hermes-hesgrid](https://github.com/hermes-hesgrid/hermes-hesgrid) — Collaborator profile, system prompt, and GitHub Actions workflow
- [pbruzaca-qa/hesperis-grid](https://github.com/pbruzaca-qa/hesperis-grid) — Collaborated system repository ([Production App](https://hesperis-grid.vercel.app))
- [README.pt-BR.md](README.pt-BR.md) — Versão em Português (Brasil)
- [LICENSE](LICENSE) — Repository terms (All Rights Reserved)
