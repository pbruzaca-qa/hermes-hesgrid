import http from "k6/http";
import { check } from "k6";

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
const CHECK_EDGE_HEADERS = __ENV.CHECK_EDGE_HEADERS === "true";

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    http_req_duration: ["p(95)<500"],
    checks: ["rate==1.0"]
  }
};

export default function () {
  const routes = [
    { path: "/", type: "text/html" },
    { path: "/styles.css", type: "text/css" },
    { path: "/main.js", type: "javascript" },
    { path: "/assets/hermes-portrait.jpg", type: "image/jpeg" },
    { path: "/assets/hermes-study-analytical.jpg", type: "image/jpeg" },
    { path: "/assets/hermes-study-questioning.jpg", type: "image/jpeg" },
    { path: "/assets/og-image.png", type: "image/png" },
    { path: "/assets/favicon.svg", type: "image/svg+xml" },
    { path: "/robots.txt", type: "text/plain" },
    { path: "/sitemap.xml", type: "xml" }
  ];

  for (const r of routes) {
    const res = http.get(`${BASE_URL}${r.path}`);
    check(res, {
      [`${r.path} returns 200`]: (resp) => resp.status === 200,
      [`${r.path} content-type matches`]: (resp) =>
        (resp.headers["Content-Type"] || "").toLowerCase().includes(r.type)
    });

    if (r.path === "/" && CHECK_EDGE_HEADERS) {
      check(res, {
        "has strict CSP": (resp) => Boolean(resp.headers["Content-Security-Policy"]),
        "has X-Frame-Options DENY": (resp) => resp.headers["X-Frame-Options"] === "DENY",
        "has X-Content-Type-Options nosniff": (resp) =>
          resp.headers["X-Content-Type-Options"] === "nosniff",
        "has HSTS": (resp) => Boolean(resp.headers["Strict-Transport-Security"])
      });
    }
  }

  const res404 = http.get(`${BASE_URL}/non-existent-route-smoke-check`, {
    responseCallback: http.expectedStatuses(404)
  });
  check(res404, {
    "unknown route returns 404": (resp) => resp.status === 404,
    "404 page renders branded title": (resp) => resp.body.includes("Route Not Found")
  });
}
