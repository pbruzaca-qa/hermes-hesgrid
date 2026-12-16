import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("Vercel edge hardening, SEO & governance files", () => {
  it("validates vercel.json security headers and cleanUrls configuration", () => {
    const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
    assert.equal(vercel.cleanUrls, true);
    assert.equal(vercel.trailingSlash, false);

    const globalRule = vercel.headers.find((h) => h.source === "/(.*)");
    assert.ok(globalRule, "Global header rule must exist");

    const map = Object.fromEntries(globalRule.headers.map((h) => [h.key, h.value]));
    assert.equal(map["X-Frame-Options"], "DENY");
    assert.equal(map["X-Content-Type-Options"], "nosniff");
    assert.equal(map["Referrer-Policy"], "strict-origin-when-cross-origin");
    assert.match(map["Strict-Transport-Security"], /max-age=63072000/);
    assert.match(map["Content-Security-Policy"], /default-src 'self'/);
    assert.match(map["Content-Security-Policy"], /frame-ancestors 'none'/);
    assert.doesNotMatch(map["Content-Security-Policy"], /unsafe-inline|unsafe-eval/);
  });

  it("validates robots.txt without UTF-8 BOM and valid sitemap.xml", () => {
    const robotsBuf = fs.readFileSync(path.join(ROOT, "robots.txt"));
    assert.notEqual(
      robotsBuf.subarray(0, 3).toString("hex"),
      "efbbbf",
      "robots.txt must not contain UTF-8 BOM"
    );
    const robots = robotsBuf.toString("utf8");
    assert.match(robots, /^User-agent: \*/);
    assert.match(robots, /Sitemap: https:\/\/hermes-hesgrid\.vercel\.app\/sitemap\.xml/);

    const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
    assert.match(sitemap, /<loc>https:\/\/hermes-hesgrid\.vercel\.app\/<\/loc>/);
  });

  it("validates .vercelignore isolates test & CI artifacts from production edge", () => {
    const ignore = fs.readFileSync(path.join(ROOT, ".vercelignore"), "utf8");
    for (const pattern of ["tests/", ".github/", "node_modules/", "package.json", "playwright.config.mjs"]) {
      assert.match(ignore, new RegExp(`^${pattern.replace(".", "\\.")}$`, "m"));
    }
  });

  it("validates LICENSE All Rights Reserved and bilingual README parity", () => {
    const license = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8");
    assert.match(license, /All Rights Reserved/);
    assert.match(license, /Perseu's Bruzaca/);

    const readmeEn = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    const readmePt = fs.readFileSync(path.join(ROOT, "README.pt-BR.md"), "utf8");
    assert.match(readmeEn, /https:\/\/hermes-hesgrid\.vercel\.app/);
    assert.match(readmeEn, /README\.pt-BR\.md/);
    assert.match(readmePt, /https:\/\/hermes-hesgrid\.vercel\.app/);
    assert.match(readmePt, /README\.md/);
  });
});
