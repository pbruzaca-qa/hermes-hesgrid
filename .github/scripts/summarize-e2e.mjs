import fs from "node:fs";
import path from "node:path";

const reportPath = path.resolve("reports/e2e-results.json");
if (!fs.existsSync(reportPath)) {
  console.error("Missing reports/e2e-results.json");
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const perFile = new Map();

function walkSuite(suite, rootFile) {
  const fileName = rootFile || path.basename(suite.file || "unknown");
  if (!perFile.has(fileName) && suite.file) {
    perFile.set(fileName, { specs: 0, passed: 0, failed: 0, flaky: 0, durationMs: 0 });
  }

  for (const spec of suite.specs || []) {
    const entry = perFile.get(fileName);
    entry.specs += 1;
    for (const t of spec.tests || []) {
      const last = (t.results || []).at(-1);
      const dur = (t.results || []).reduce((acc, r) => acc + (r.duration || 0), 0);
      entry.durationMs += dur;
      if (t.status === "expected") entry.passed += 1;
      else if (t.status === "flaky") entry.flaky += 1;
      else if (last?.status !== "skipped") entry.failed += 1;
    }
  }

  for (const child of suite.suites || []) {
    walkSuite(child, fileName);
  }
}

for (const s of report.suites || []) {
  walkSuite(s, null);
}

const totals = [...perFile.values()].reduce(
  (acc, cur) => ({
    specs: acc.specs + cur.specs,
    passed: acc.passed + cur.passed,
    failed: acc.failed + cur.failed,
    flaky: acc.flaky + cur.flaky
  }),
  { specs: 0, passed: 0, failed: 0, flaky: 0 }
);

const totalRuns = totals.passed + totals.failed + totals.flaky;
const passRate = totalRuns > 0 ? ((totals.passed / totalRuns) * 100).toFixed(1) : "0.0";
const status = totals.failed === 0 && totalRuns > 0 ? "PASSED" : "FAILED";
const durationSec = ((report.stats?.duration || 0) / 1000).toFixed(1);
const bar = "█".repeat(Math.round((Number(passRate) / 100) * 12)) + "░".repeat(12 - Math.round((Number(passRate) / 100) * 12));

const scenarios = {
  "hero-and-navigation.spec.mjs": "100vh uncluttered hero, zero chatbots/buttons, anchor links & skip-link",
  "profile-and-integrity.spec.mjs": "4:5 non-rounded portrait metrics, 3 governance rows & 10 Integrity Principles",
  "in-action-and-audit.spec.mjs": "REAL vs SIMULATED scenarios, AUD-01–AUD-05 accordion (click + Enter) & footer",
  "error-and-a11y.spec.mjs": "Zero console/overflow errors, 404 routing & 0 WCAG 2.1 AA violations (Axe)"
};

const rows = [...perFile.entries()]
  .map(([file, s]) => {
    const runs = s.passed + s.failed + s.flaky;
    const res = s.failed === 0 && runs > 0 ? "PASS" : "FAIL";
    return `| \`${file}\` | ${scenarios[file] || "Browser E2E check"} | ${s.passed}/${runs} | ${(s.durationMs / 1000).toFixed(1)}s | ${res} |`;
  })
  .join("\n");

const summaryMd = `### E2E & A11y CI (Playwright + Axe) — Execution Summary · ${status}
Browser: Chromium (Desktop \`1280×800\` + Mobile \`390×844\`) · Target: Static Test Server (\`127.0.0.1:4173\`)

| Spec Files | Total Runs | Passed | Failed | Flaky | Duration |
| :---: | :---: | :---: | :---: | :---: | :---: |
| ${perFile.size} | ${totalRuns} | ${totals.passed} | ${totals.failed} | ${totals.flaky} | ${durationSec}s |

**Execution Health**
\`${bar}\` **${passRate}%** — ${totals.passed}/${totalRuns} E2E & WCAG 2.1 AA runs passed · ${totals.failed} failed

#### Spec Breakdown
| File | Scenario | Runs | Duration | Status |
| :--- | :--- | :---: | :---: | :---: |
${rows}

#### Pipeline Stages
| Stage | Result | Scope |
| :--- | :---: | :--- |
| Install Dependencies | PASS | \`npm ci\` |
| Browser Setup | PASS | \`playwright install chromium\` |
| E2E & Axe Suite | ${status} | \`tests/e2e/*.spec.mjs\` (Desktop + Mobile) |

#### Evidence & Artifacts
Artifact: \`playwright-e2e-reports\` (\`playwright-report/\`, \`reports/e2e-results.json\`, 14d retention)
`;

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summaryMd}\n`);
}
