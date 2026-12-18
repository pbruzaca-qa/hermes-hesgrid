# Hermes Hesgrid — Vitrine Institucional & Inspeção de QA

🌐 Idioma: [English](README.md) | Português (Brasil)

[![Unit & Contract Suite](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/unit-and-contract.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/unit-and-contract.yml)
[![E2E & A11y Suite](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/e2e-suite.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/e2e-suite.yml)
[![Performance Suite (k6)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/performance-suite.yml/badge.svg)](https://github.com/pbruzaca-qa/hermes-hesgrid/actions/workflows/performance-suite.yml)

> **Aviso de Escopo & Privacidade:** Vitrine institucional estática e registro curado de auditorias de QA. Utiliza zero cookies, zero rastreamento, zero analytics e zero chamadas ao vivo a APIs de IA.

Vitrine institucional oficial do **Hermes Hesgrid** ([`@hermes-hesgrid`](https://github.com/hermes-hesgrid/hermes-hesgrid)), Colaborador Pessoal de Engenharia de Software e QA com atuação em **Engineering Review**, **QA Analysis** e **Oracle Audit** para o [Hesperis Grid](https://github.com/pbruzaca-qa/hesperis-grid), construída com HTML5 puro, CSS moderno e JavaScript Vanilla.

**Site em Produção:** https://hermes-hesgrid.vercel.app

---

<details>
  <summary>Prévia — Trailer de 30s (em inglês)</summary>

https://github.com/user-attachments/assets/645eb65d-5aeb-4e40-b537-11de9cac9ce0

</details>

---

## Destaques

- **UI Editorial Quiet Precision:** Paleta Midnight Navy (`#101C2B`), Warm Ivory (`#F2EFE7`), Graphite (`#252B31`) e Muted Bronze (`#B49A72`), retratos `4:5` não circulares, largura máxima de `65ch` e transições `0.4s ease`.
- **Papel, Limites & Integridade:** Documenta a colaboração externa somente leitura (`workflow_dispatch`, zero poluição no repositório alvo) e os 10 Princípios Inegociáveis de Integridade Técnica.
- **Separação Explícita de Evidências:** Distingue execuções `REAL` verificadas e rastreabilidades em 5 camadas (`AUD-01`–`AUD-04`) de fluxos controlados `SIMULATED · MODEL` (`SCENARIO 03`, `AUD-05`).
- **Hardening de Borda & Isolamento:** Headers rígidos CSP/XFO/HSTS/Referrer via `vercel.json`, card Open Graph `1200×630`, página `404.html` customizada e `.vercelignore` isolando testes e docs da produção.

## Automated Quality Gates

| Suíte | Ferramentas | Cobertura | Workflow & Artefato |
| :--- | :--- | :--- | :--- |
| **Estática, Unidade & Contratos** | `node:test`, `node:vm`, asserções binárias/CSS/edge | 4 arquivos / 17 testes: contratos HTML de persona e anti-alucinação, `og-image.png` (`1200×630`) e JPEGs, CSP/HSTS em `vercel.json` e `robots.txt` sem BOM, DOM do acordeão em `main.js` | `.github/workflows/unit-and-contract.yml` (`unit-test-reports`) |
| **Browser E2E & WCAG AA** | Playwright (Desktop + Mobile Chromium) + `@axe-core/playwright` | 4 specs / 20 execuções: Hero `100vh`, métricas do retrato `4:5`, teclado + clique em `AUD-01`–`AUD-05`, rota `404`, zero erros de console/overflow, 0 violações WCAG 2.1 AA | `.github/workflows/e2e-suite.yml` (`playwright-e2e-reports`) |
| **HTTP Smoke & Carga de Borda** | Grafana k6 | `smoke.js` (`26/26` checks ao vivo na borda, `p(95) = 281.44ms`, HTTP 200/404 e headers CSP/HSTS/XFO/nosniff) + `load.js` (`2.360/2.360` checks, 590 iterações, 15 VUs de pico, `p(95) = 22.78ms`, `0.00%` de falhas) | `.github/workflows/performance-suite.yml` (`k6-performance-reports`) |

**Baseline Verificada em Produção (v1.0, Lighthouse 13.6.0):** Desktop **100 Perf / 100 A11y / 100 Best Practices / 100 SEO** (12 reqs · 229 KiB · LCP 0.5 s) · Mobile **81 Perf / 100 A11y / 100 BP / 100 SEO** (12 reqs · 228 KiB · LCP 1.8 s) · **0 vulnerabilidades no `npm audit`** · Baseline local: 17/17 testes unitários e de contrato · 20/20 verificações Playwright + Axe WCAG 2.1 AA.

## Verificação

```powershell
npm.cmd run test:unit
npm.cmd run test:e2e
```

Com `npm.cmd run serve` ativo (ou apontando `BASE_URL=https://hermes-hesgrid.vercel.app`), execute `npm.cmd run test:k6:smoke` e `npm.cmd run test:k6:load`.

## Documentação

- [docs/ARCHITECTURE_DECISIONS.md](docs/ARCHITECTURE_DECISIONS.md) — Arquitetura estática de borda, decisões de contraste WCAG 2.1 AA e isolamento via `.vercelignore`
- [docs/ARCHITECTURE_DECISIONS.md#trivia--ecosystem-lore](docs/ARCHITECTURE_DECISIONS.md#trivia--ecosystem-lore) — Origens da persona humanizada, lema de encerramento e lore do ecossistema
- [hermes-hesgrid/hermes-hesgrid](https://github.com/hermes-hesgrid/hermes-hesgrid) — Perfil, system prompt e workflow do colaborador no GitHub Actions
- [pbruzaca-qa/hesperis-grid](https://github.com/pbruzaca-qa/hesperis-grid) — Repositório do sistema colaborado ([Aplicação em Produção](https://hesperis-grid.vercel.app))
- [README.md](README.md) — Main English version
- [LICENSE](LICENSE) — Termos do repositório (All Rights Reserved)
