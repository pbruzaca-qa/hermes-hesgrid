import { test, expect } from "@playwright/test";

test.describe("Profile, Portrait & Integrity Principles", () => {
  test("loads official 4:5 rectangular portrait with non-rounded frame", async ({ page }) => {
    await page.goto("/");

    const frame = page.locator(".portrait-frame");
    const img = frame.locator("img");
    await expect(img).toBeVisible();

    const metrics = await img.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        complete: el.complete,
        naturalWidth: el.naturalWidth,
        naturalHeight: el.naturalHeight,
        borderRadius: style.borderRadius,
        ratio: rect.width / rect.height
      };
    });

    expect(metrics.complete).toBe(true);
    expect(metrics.naturalWidth).toBe(640);
    expect(metrics.naturalHeight).toBe(800);
    expect(metrics.borderRadius).toBe("0px");
    expect(Math.abs(metrics.ratio - 0.8)).toBeLessThan(0.02);

    const captionText = await page.locator(".portrait-caption").innerText();
    expect(captionText).toContain("HERMES HESGRID");
    expect(captionText).toContain("COLLABORATION · HESPERIS GRID");
    expect(captionText).not.toContain("SUT");
  });

  test("renders 3 governance boundaries and 10 numbered integrity principles", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(".governance-list .spec-row")).toHaveCount(3);
    const principles = page.locator(".principles-list li");
    await expect(principles).toHaveCount(10);
    await expect(principles.first()).toContainText("01");
    await expect(principles.last()).toContainText("10");
  });
});
