import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");

export const options = {
  stages: [
    { duration: "5s", target: 10 },
    { duration: "10s", target: 15 },
    { duration: "5s", target: 0 }
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<600"],
    checks: ["rate>0.99"]
  }
};

export default function () {
  const responses = http.batch([
    ["GET", `${BASE_URL}/`],
    ["GET", `${BASE_URL}/styles.css`],
    ["GET", `${BASE_URL}/main.js`],
    ["GET", `${BASE_URL}/assets/hermes-portrait.jpg`]
  ]);

  for (const res of responses) {
    check(res, {
      "status is 200": (r) => r.status === 200
    });
  }

  sleep(0.3);
}
