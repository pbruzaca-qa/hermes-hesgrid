import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");

describe("Quiet Precision CSS design tokens and rules", () => {
  it("defines exact Quiet Precision palette tokens and typography variables", () => {
    assert.match(css, /--navy:\s*#101C2B;/i);
    assert.match(css, /--ivory:\s*#F2EFE7;/i);
    assert.match(css, /--graphite:\s*#252B31;/i);
    assert.match(css, /--bronze:\s*#B49A72;/i);
    assert.match(css, /--transition:\s*0\.4s ease;/);
    assert.match(css, /max-width:\s*65ch;/);
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });

  it("enforces non-circular 4:5 portrait framing and footer motto typography", () => {
    assert.match(css, /\.portrait-frame\s*\{[\s\S]*?aspect-ratio:\s*4\s*\/\s*5;/);
    assert.match(css, /\.site-footer\s*\{[\s\S]*?border-top:\s*1px solid var\(--slate-line\);/);
    assert.match(css, /\.footer-motto\s*\{[\s\S]*?font-family:\s*var\(--font-serif\);[\s\S]*?font-style:\s*italic;[\s\S]*?font-size:\s*16px;/);
  });
});

describe("Binary & vector media asset integrity", () => {
  it("verifies assets/og-image.png is a valid 1200x630 PNG", () => {
    const buf = fs.readFileSync(path.join(ROOT, "assets/og-image.png"));
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Invalid PNG signature");
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    assert.equal(width, 1200);
    assert.equal(height, 630);
  });

  it("verifies JPEG portraits exist, have valid headers, and stay lightweight (<= 150 KiB)", () => {
    const jpegs = [
      "assets/hermes-portrait.jpg",
      "assets/hermes-study-analytical.jpg",
      "assets/hermes-study-questioning.jpg"
    ];
    for (const rel of jpegs) {
      const buf = fs.readFileSync(path.join(ROOT, rel));
      assert.equal(buf[0], 0xff, `${rel} missing JPEG SOI`);
      assert.equal(buf[1], 0xd8, `${rel} missing JPEG SOI`);
      assert.ok(buf.length <= 150 * 1024, `${rel} too large (${buf.length} bytes)`);
    }
  });

  it("verifies assets/favicon.svg is well-formed SVG", () => {
    const svg = fs.readFileSync(path.join(ROOT, "assets/favicon.svg"), "utf8");
    assert.match(svg, /^<svg\b[\s\S]*<\/svg>\s*$/);
  });
});
