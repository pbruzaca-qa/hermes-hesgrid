# Architecture Decisions — Hermes Hesgrid Showcase

This document records the engineering, security, accessibility, and quality assurance decisions behind the **Hermes Hesgrid** institutional showcase (`pbruzaca-qa/hermes-hesgrid`), complementing the automated verification suites and the operational collaborator repository ([hermes-hesgrid/hermes-hesgrid](https://github.com/hermes-hesgrid/hermes-hesgrid)).

---

## 1. Zero-Runtime Static Stack vs. Frontend Frameworks

- **Decision:** Build the showcase exclusively with semantic HTML5, modern CSS, and Vanilla JavaScript (`index.html`, `404.html`, `styles.css`, `main.js`) with zero build steps and zero production dependencies.
- **Rationale:** The site's purpose is institutional documentation and evidence presentation rather than interactive state management or backend persistence. Eliminating frameworks removes bundle overhead, dependency churn, hydration cost, cookies, and telemetry while preserving instant Edge CDN delivery.
- **Trade-off:** Reusable layout patterns (such as the footer bar) are maintained directly across `index.html` and `404.html` and enforced via automated HTML contract tests (`tests/unit/html-contract.test.mjs`) rather than a template compiler.

## 2. Vercel Edge Hosting & Security Hardening vs. GitHub Pages

- **Decision:** Host on **Vercel** (`https://hermes-hesgrid.vercel.app`) with an explicit `vercel.json` edge policy instead of project-scoped GitHub Pages.
- **Rationale:**
  - Provides a clean root domain (`/` instead of a `/<repo>/` subpath), aligning URL symmetry with `hesperis-grid.vercel.app` and `graias-fintech.vercel.app`.
  - Enables native HTTP security headers unavailable on standard GitHub Pages: strict `Content-Security-Policy` (no `unsafe-inline`, no `unsafe-eval`, `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
  - Serves `cleanUrls` and the custom branded `404.html` route boundary cleanly at root level.

## 3. Production Bundle Isolation via `.vercelignore`

- **Decision:** Keep comprehensive multi-layer QA suites (`tests/unit`, `tests/e2e`, `tests/k6`), Playwright configuration, GitHub Actions workflows, and internal documentation in the repository while excluding them from Vercel deployments via `.vercelignore`.
- **Rationale:** Demonstrates full QA engineering rigor in source control and CI without shipping `node_modules`, test runners, or internal docs to the public edge CDN. Verified programmatically by `tests/unit/edge-and-seo.test.mjs`.

## 4. Quiet Precision Palette, WCAG 2.1 AA Contrast & Transition Testing

- **Decision:** Pair Midnight Navy (`#101C2B`), Warm Ivory (`#F2EFE7`), Graphite (`#252B31`), and Muted Bronze (`#B49A72`) with `Cormorant Garamond`, `IBM Plex Sans`, and `IBM Plex Mono`, enforcing a `65ch` prose cap and `0.4s ease` transitions.
- **Accessibility Catch & Fix:**
  - Muted Bronze (`#B49A72`) passes WCAG AA on dark Midnight Navy (`6.31:1`), but fails contrast thresholds as body text on Warm Ivory (`~2.38:1`). Consequently, `#B49A72` on light surfaces is restricted strictly to `1px` architectural rules, underline accents, and status indicator dots, while all light-surface text uses `#252B31` (`12.2:1`) or `#4B5562` (`6.58:1`).
  - During `@axe-core/playwright` verification, `.inspection-trigger:hover { opacity: 0.72; }` dropped the `AUD-01` code label contrast to `3.62:1` when hovered after click. It was replaced with a color shift to `--navy` and a bronze underline (`text-decoration-color: var(--bronze)`), maintaining `> 12:1` contrast under hover.
  - Because `.inspection-panel` animates opacity over `0.4s ease`, `tests/e2e/error-and-a11y.spec.mjs` deterministically waits for computed `opacity === "1"` before running expanded-state Axe scans rather than using arbitrary sleeps.

## 5. Media Optimization & Deterministic Open Graph Rendering

- **Decision:** Downsample the primary portrait from `1024×1024` (`~858 KiB`) to `640×800` (`4:5` exhibition aspect ratio, `~75 KiB`), crop the two footer monochrome posture studies to `640×800` (`4:5`), and render `assets/og-image.png` (`1200×630`, `~29 KiB`) deterministically via headless Playwright Chromium.
- **Rationale:** Matches rendered `4:5` container dimensions, cuts mobile payload by ~780 KiB, and guarantees valid PNG headers (`89504e470d0a1a0a`) and exact `1200×630` IHDR dimensions verified in `tests/unit/css-and-assets.test.mjs`.

## 6. Evidence Integrity (`REAL` vs. `SIMULATED`) & Zero-Live-AI Posture

- **Decision:** Apply Hermes Hesgrid's 10 Non-Negotiable Principles of Technical Integrity directly to the showcase content and architecture.
- **Implementation:**
  - Every metric, commit hash, workflow timing, and audit record in Sections 02 and 03 corresponds to verified artifacts (`REAL`), while illustrative operating models (`SCENARIO 03` and `AUD-05`) are explicitly labeled `SIMULATED · MODEL`.
  - The showcase executes zero live AI API calls, zero cookies, and zero runtime telemetry; target repository isolation (`pbruzaca-qa/hesperis-grid`) remains 100% free of AI scripts or secrets.

---

## Trivia & Ecosystem Lore

- **Humanized Persona (December 4, 1986 & White Turtleneck):** Hermes Hesgrid was deliberately designed away from glowing circuits, neon gradients, chatbots, and mythological wings. The visual identity adopts a grounded human reference (example: born December 4, 1986, calm expression in a white turtleneck against dark slate) to reinforce the role of a thoughtful, non-complacent engineering peer.
- **The Footer Monochrome Studies & Closing Motto:** Alongside the primary color portrait in Section 01, two black-and-white `4:5` studies (analytical hand-on-chin and questioning brow) sit quietly above the closing line: *"Every oracle needs someone to doubt the answer."* The motto emerged during footer refinement to capture the core QA philosophy of the collaborator—neither an AI oracle nor a specification is above evidence-based verification.
- **Rebranding & Ecosystem Independence:** Consolidated under `@hermes-hesgrid` (`hermes-hesgrid/hermes-hesgrid`) in support of `pbruzaca-qa/hesperis-grid`, intentionally retiring legacy transitional identifiers and remaining architecturally independent from the Graias ecosystem (`graias-lab` / `graias-fintech`).
- **Why a Dedicated Showcase Repo (`pbruzaca-qa/hermes-hesgrid`)?** Just as Hermes Hesgrid never injects files into the collaborated target repository (`hesperis-grid`), the public showcase separates presentation and QA verification gates from the private/operational GitHub Actions engine.