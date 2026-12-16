import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const notFoundHtml = fs.readFileSync(path.join(ROOT, "404.html"), "utf8");

function extractVisibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<code[\s\S]*?<\/code>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&middot;/g, "·")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

describe("index.html structural & domain contracts", () => {
  it("enforces English lang attribute, canonical URL, and Open Graph metadata", () => {
    assert.match(indexHtml, /<html lang="en">/);
    assert.match(indexHtml, /<link rel="canonical" href="https:\/\/hermes-hesgrid\.vercel\.app\/">/);
    assert.match(indexHtml, /<meta property="og:image" content="https:\/\/hermes-hesgrid\.vercel\.app\/assets\/og-image\.png">/);
    assert.match(indexHtml, /<meta property="og:image:width" content="1200">/);
    assert.match(indexHtml, /<meta property="og:image:height" content="630">/);
    assert.match(indexHtml, /<meta name="twitter:card" content="summary_large_image">/);
  });

  it("excludes forbidden legacy names and keeps Hermes Hesgrid full-name consistency", () => {
    assert.doesNotMatch(indexHtml, /\b(Hesperia|Kibisis)\b/i);
    assert.doesNotMatch(indexHtml, /transição futura|identificador atual/i);

    const visible = extractVisibleText(indexHtml);
    const bareHermes = visible.match(/\bHermes\b(?!\s*(?:·)?\s*Hesgrid\b|-hesgrid\b)/gi);
    assert.equal(bareHermes, null, `Found bare "Hermes" without "Hesgrid": ${bareHermes}`);
  });

  it("explicitly presents all three functions in Profile and removes SUT from portrait caption", () => {
    assert.match(indexHtml, /<strong>Engineering Review<\/strong>/);
    assert.match(indexHtml, /<strong>QA Analysis<\/strong>/);
    assert.match(indexHtml, /<strong>Oracle Audit<\/strong>/);

    const captionMatch = indexHtml.match(/<figcaption class="portrait-caption[\s\S]*?<\/figcaption>/);
    assert.ok(captionMatch, "Portrait figcaption must exist");
    assert.match(captionMatch[0], /HERMES HESGRID &middot; <a[^>]*href="https:\/\/github\.com\/hermes-hesgrid\/hermes-hesgrid"[^>]*>@hermes-hesgrid<\/a>/);
    assert.match(captionMatch[0], /COLLABORATION &middot; HESPERIS GRID/);
    assert.doesNotMatch(captionMatch[0], /\bSUT\b/);
  });

  it("contains all 10 Non-Negotiable Principles and 5-layer Oracle Audit items", () => {
    const principles = indexHtml.match(/<span class="principle-num">\d{2}<\/span>/g) || [];
    assert.equal(principles.length, 10);

    const auditCodes = indexHtml.match(/<span class="inspection-code">AUD-0\d<\/span>/g) || [];
    assert.equal(auditCodes.length, 5);
    assert.doesNotMatch(indexHtml, /IN AUDIT/);
  });

  it("enforces footer motto and single-line copyright without trailing period", () => {
    assert.match(indexHtml, /<p class="footer-motto">Every oracle needs someone to doubt the answer\.<\/p>/);
    assert.match(indexHtml, /&copy; 2026 Hermes Hesgrid &middot; All Rights Reserved<\/p>/);
    assert.doesNotMatch(indexHtml, /Collaborating does not mean agreeing/);
  });
});

describe("404.html contract", () => {
  it("prevents indexing and mirrors root navigation and footer", () => {
    assert.match(notFoundHtml, /<meta name="robots" content="noindex, nofollow">/);
    assert.match(notFoundHtml, /HTTP 404 \/\/ NOT FOUND/);
    assert.match(notFoundHtml, /<a class="error-back" href="\/">Return to Overview<\/a>/);
    assert.match(notFoundHtml, /<p class="footer-motto">Every oracle needs someone to doubt the answer\.<\/p>/);
    assert.match(notFoundHtml, /&copy; 2026 Hermes Hesgrid &middot; All Rights Reserved<\/p>/);
  });
});
