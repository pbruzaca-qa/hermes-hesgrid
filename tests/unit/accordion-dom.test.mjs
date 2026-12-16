import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "../..");
const mainJsCode = fs.readFileSync(path.join(ROOT, "main.js"), "utf8");

function createMockElement(attrs = {}) {
  const attributes = new Map(Object.entries(attrs));
  const listeners = new Map();
  return {
    inert: false,
    getAttribute(key) {
      return attributes.has(key) ? attributes.get(key) : null;
    },
    setAttribute(key, value) {
      attributes.set(key, String(value));
    },
    addEventListener(event, fn) {
      listeners.set(event, fn);
    },
    click() {
      const handler = listeners.get("click");
      if (handler) handler();
    }
  };
}

describe("main.js accordion controller unit behavior", () => {
  it("initializes all triggers/panels closed and toggles independently on click", () => {
    const t1 = createMockElement({ "aria-controls": "audit-panel-1" });
    const t2 = createMockElement({ "aria-controls": "audit-panel-2" });
    const p1 = createMockElement();
    const p2 = createMockElement();

    const panels = new Map([
      ["audit-panel-1", p1],
      ["audit-panel-2", p2]
    ]);

    const mockDocument = {
      querySelectorAll(selector) {
        assert.equal(selector, ".inspection-trigger");
        return [t1, t2];
      },
      getElementById(id) {
        return panels.get(id) || null;
      }
    };

    vm.runInNewContext(mainJsCode, { document: mockDocument });

    assert.equal(t1.getAttribute("aria-expanded"), "false");
    assert.equal(p1.getAttribute("data-open"), "false");
    assert.equal(p1.getAttribute("aria-hidden"), "true");
    assert.equal(p1.inert, true);

    t1.click();
    assert.equal(t1.getAttribute("aria-expanded"), "true");
    assert.equal(p1.getAttribute("data-open"), "true");
    assert.equal(p1.getAttribute("aria-hidden"), "false");
    assert.equal(p1.inert, false);
    assert.equal(t2.getAttribute("aria-expanded"), "false");

    t1.click();
    assert.equal(t1.getAttribute("aria-expanded"), "false");
    assert.equal(p1.inert, true);
  });

  it("handles empty trigger lists or missing target panels gracefully without throwing", () => {
    const orphanTrigger = createMockElement({ "aria-controls": "missing-panel" });
    vm.runInNewContext(mainJsCode, {
      document: {
        querySelectorAll: () => [orphanTrigger],
        getElementById: () => null
      }
    });
    vm.runInNewContext(mainJsCode, {
      document: {
        querySelectorAll: () => [],
        getElementById: () => null
      }
    });
    assert.equal(orphanTrigger.getAttribute("aria-expanded"), null);
  });
});
