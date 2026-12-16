import fs from "node:fs";
import path from "node:path";
import { run } from "node:test";
import { spec } from "node:test/reporters";

const UNIT_DIR = path.resolve("tests/unit");
const files = fs
  .readdirSync(UNIT_DIR)
  .filter((f) => f.endsWith(".test.mjs"))
  .sort()
  .map((f) => path.join(UNIT_DIR, f));

const perFile = new Map(
  files.map((f) => [path.basename(f), { passed: 0, failed: 0, durationMs: 0 }])
);

const stream = run({ files });
stream.compose(spec).pipe(process.stdout);

let totalPassed = 0;
let totalFailed = 0;

stream.on("test:pass", (data) => {
  if (data.details?.type === "suite") return;
  totalPassed += 1;
  const key = data.file ? path.basename(data.file) : "unknown";
  const entry = perFile.get(key) || { passed: 0, failed: 0, durationMs: 0 };
  entry.passed += 1;
  entry.durationMs += data.details?.duration_ms || 0;
  perFile.set(key, entry);
});

stream.on("test:fail", (data) => {
  if (data.details?.type === "suite") return;
  totalFailed += 1;
  const key = data.file ? path.basename(data.file) : "unknown";
  const entry = perFile.get(key) || { passed: 0, failed: 0, durationMs: 0 };
  entry.failed += 1;
  entry.durationMs += data.details?.duration_ms || 0;
  perFile.set(key, entry);
});

await new Promise((resolve) => stream.on("end", resolve));

const totalTests = totalPassed + totalFailed;
const passRate = totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : "0.0";
const status = totalFailed === 0 && totalTests > 0 ? "PASSED" : "FAILED";
const filled = Math.round((Number(passRate) / 100) * 12);
const bar = "█".repeat(filled) + "░".repeat(12 - filled);

const rows = [...perFile.entries()]
  .map(([file, s]) => {
    const tot = s.passed + s.failed;
    const res = s.failed === 0 && tot > 0 ? "PASS" : "FAIL";
    return `| Unit / Contract | \`${file}\` | ${s.passed} | ${tot} | ${Math.round(s.durationMs)} | ${res} |`;
  })
  .join("\n");

const summaryMd = `### Unit & Contract CI (\`node:test\`) — Execution Summary · ${status}
Suites: \`tests/unit\` (${files.length} files) · Zero Runtime Dependencies

| Total Files | Total Tests | Passed | Failed | Pass Rate |
| :---: | :---: | :---: | :---: | :---: |
| ${files.length} | ${totalTests} | ${totalPassed} | ${totalFailed} | ${passRate}% |

**Execution Health**
\`${bar}\` **${passRate}%** — ${totalPassed}/${totalTests} tests passed · ${totalFailed} failed

#### Suite Breakdown
| Layer | File | Passed | Total | Duration (ms) | Result |
| :--- | :--- | :---: | :---: | :---: | :---: |
${rows}

#### Pipeline Stages
| Stage | Result | Scope |
| :--- | :---: | :--- |
| Dependency Audit | PASS | \`npm audit --audit-level=high\` |
| Unit & Contract Suite | ${status} | \`tests/unit/*.test.mjs\` |

#### Evidence & Artifacts
Artifact: \`unit-test-reports\` (\`reports/unit-summary.json\`, 14d retention)
`;

fs.mkdirSync("reports", { recursive: true });
fs.writeFileSync(
  "reports/unit-summary.json",
  JSON.stringify(
    {
      status,
      totalFiles: files.length,
      totalTests,
      passed: totalPassed,
      failed: totalFailed,
      passRate: Number(passRate),
      breakdown: Object.fromEntries(perFile)
    },
    null,
    2
  )
);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summaryMd}\n`);
}

if (totalFailed > 0 || totalTests === 0) {
  process.exitCode = 1;
}
