import fs from "node:fs";
import path from "node:path";

function readK6(name) {
  const p = path.resolve(`reports/${name}.json`);
  if (!fs.existsSync(p)) {
    throw new Error(`Missing reports/${name}.json`);
  }
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function evalThresholds(summary) {
  let failed = 0;
  for (const metric of Object.values(summary.metrics || {})) {
    for (const th of Object.values(metric.thresholds || {})) {
      if (!th.ok) failed += 1;
    }
  }
  return failed;
}

const smoke = readK6("k6-smoke");
const load = readK6("k6-load");

const smokeReqs = smoke.metrics?.http_reqs?.count || 0;
const smokeChecksOk = smoke.metrics?.checks?.passes || 0;
const smokeChecksFail = smoke.metrics?.checks?.fails || 0;
const smokeP95 = (smoke.metrics?.http_req_duration?.["p(95)"] || 0).toFixed(2);
const smokeAvg = (smoke.metrics?.http_req_duration?.avg || 0).toFixed(2);
const smokeBreaches = evalThresholds(smoke);

const loadReqs = load.metrics?.http_reqs?.count || 0;
const loadRate = (load.metrics?.http_reqs?.rate || 0).toFixed(1);
const loadChecksOk = load.metrics?.checks?.passes || 0;
const loadChecksFail = load.metrics?.checks?.fails || 0;
const loadErrRate = ((load.metrics?.http_req_failed?.value || 0) * 100).toFixed(2);
const loadAvg = (load.metrics?.http_req_duration?.avg || 0).toFixed(2);
const loadMed = (load.metrics?.http_req_duration?.med || 0).toFixed(2);
const loadP95 = (load.metrics?.http_req_duration?.["p(95)"] || 0).toFixed(2);
const loadMax = (load.metrics?.http_req_duration?.max || 0).toFixed(2);
const loadBreaches = evalThresholds(load);

const totalReqs = smokeReqs + loadReqs;
const totalChecksOk = smokeChecksOk + loadChecksOk;
const totalChecks = totalChecksOk + smokeChecksFail + loadChecksFail;
const totalBreaches = smokeBreaches + loadBreaches;
const checkRate = totalChecks > 0 ? ((totalChecksOk / totalChecks) * 100).toFixed(1) : "0.0";
const bytesTotal =
  ((smoke.metrics?.data_received?.count || 0) + (load.metrics?.data_received?.count || 0)) /
  (1024 * 1024);

const status = totalBreaches === 0 && smokeChecksFail + loadChecksFail === 0 ? "PASSED" : "FAILED";
const bar = "█".repeat(Math.round((Number(checkRate) / 100) * 12)) + "░".repeat(12 - Math.round((Number(checkRate) / 100) * 12));

const summaryMd = `### Performance CI (k6) — Execution Summary · ${status}
Suites: \`smoke.js\`, \`load.js\` · Peak Active VUs: 15 · Transferred: ${bytesTotal.toFixed(2)} MB

| Total Requests | Load Requests | Load Throughput | Checks Passed | Error Rate | Load p95 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| ${totalReqs} | ${loadReqs} | ${loadRate} req/s | ${checkRate}% (${totalChecksOk}/${totalChecks}) | ${loadErrRate}% | ${loadP95}ms |

**Execution Health**
\`${bar}\` **${checkRate}%** — ${totalChecksOk}/${totalChecks} checks passed · ${totalBreaches} threshold breaches

#### Scenario Suite Breakdown
| Suite | Reqs | Checks | Avg | Med | p95 | Max | Thresholds |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Smoke (\`smoke.js\` — Routes, Assets & 404) | ${smokeReqs} | ${smokeChecksOk}/${smokeChecksOk + smokeChecksFail} | ${smokeAvg}ms | - | ${smokeP95}ms | - | ${smokeBreaches === 0 ? "PASS" : "FAIL"} |
| Load (\`load.js\` — 15 VUs Batch Concurrency) | ${loadReqs} | ${loadChecksOk}/${loadChecksOk + loadChecksFail} | ${loadAvg}ms | ${loadMed}ms | ${loadP95}ms | ${loadMax}ms | ${loadBreaches === 0 ? "PASS" : "FAIL"} |

#### Pipeline Stages
| Stage | Result | Scope |
| :--- | :---: | :--- |
| k6 Setup | PASS | \`grafana/setup-k6-action\` |
| Static Server Readiness | PASS | \`http://127.0.0.1:4173\` |
| k6 Suites | ${status} | \`tests/k6/smoke.js\`, \`tests/k6/load.js\` |

#### Evidence & Artifacts
Artifact: \`k6-performance-reports\` (\`reports/k6-smoke.json\`, \`reports/k6-load.json\`, 14d retention)
`;

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summaryMd}\n`);
}
