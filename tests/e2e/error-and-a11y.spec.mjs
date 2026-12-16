import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Error Route, Runtime Stability & WCAG AA Compliance", () => {
  test("serves zero console errors, zero failed assets, and zero horizontal overflow", async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const failedResponses = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.url().startsWith("http://127.0.0.1") && res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto("/");
    await page.goto("/", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });

  test("passes AxeBuilder WCAG 2.1 AA with zero violations (closed and expanded states)", async ({ page }) => {
    await page.goto("/");

    const closedScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(closedScan.violations).toEqual([]);

    await page.locator("#audit-trigger-1").click();
    await expect
      .poll(() =>
        page.locator("#audit-panel-1").evaluate((el) => getComputedStyle(el).opacity)
      )
      .toBe("1");
    
    const expandedScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(expandedScan.violations).toEqual([]);
  });

  test("renders branded 404 route cleanly, navigates home, and passes WCAG 2.1 AA", async ({ page }) => {
    const res = await page.goto("/non-existent-audit-route");
    expect(res.status()).toBe(404);

    await expect(page.locator("h1.error-title")).toHaveText("Route Not Found");
    const a11y404 = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(a11y404.violations).toEqual([]);

    await page.locator("a.error-back").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("h1.hero-title")).toHaveText("HERMES HESGRID");
  });
});
