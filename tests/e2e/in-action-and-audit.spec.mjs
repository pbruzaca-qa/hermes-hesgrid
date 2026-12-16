import { test, expect } from "@playwright/test";

test.describe("In Action, QA Inspection Accordion & Footer", () => {
  test("displays architectural specs and explicit REAL vs SIMULATED scenarios", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator(".architecture-specs .spec-row")).toHaveCount(5);
    const scenarios = page.locator(".scenario-item");
    await expect(scenarios).toHaveCount(3);
    await expect(scenarios.nth(0)).toContainText("REAL");
    await expect(scenarios.nth(1)).toContainText("REAL");
    await expect(scenarios.nth(2)).toContainText("SIMULATED · MODEL");
  });

  test("expands and collapses all 5 QA Inspection panels via click and keyboard", async ({ page }) => {
    await page.goto("/");

    const items = page.locator(".inspection-item");
    await expect(items).toHaveCount(5);

    for (let i = 0; i < 5; i++) {
      const trigger = items.nth(i).locator(".inspection-trigger");
      const panel = items.nth(i).locator(".inspection-panel");

      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toHaveAttribute("aria-hidden", "true");

      if (i === 0) {
        await trigger.focus();
        await page.keyboard.press("Enter");
      } else {
        await trigger.click();
      }

      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(panel).toHaveAttribute("data-open", "true");
      await expect(panel).toHaveAttribute("aria-hidden", "false");
      await expect(panel.locator(".trace-row")).toHaveCount(5);

      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(panel).toHaveAttribute("aria-hidden", "true");
    }
  });

  test("renders footer monochrome studies, 16px Cormorant motto, and right-aligned GitHub button", async ({ page }) => {
    await page.goto("/");

    const footerImgs = page.locator(".footer-portraits img");
    await expect(footerImgs).toHaveCount(2);

    for (let i = 0; i < 2; i++) {
      const img = footerImgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }

    const motto = page.locator(".footer-motto");
    await expect(motto).toHaveText("Every oracle needs someone to doubt the answer.");
    const mottoStyle = await motto.evaluate((el) => ({
      fontSize: getComputedStyle(el).fontSize,
      fontStyle: getComputedStyle(el).fontStyle
    }));
    expect(mottoStyle.fontSize).toBe("16px");
    expect(mottoStyle.fontStyle).toBe("italic");

    const repoBtn = page.locator(".footer-repo-btn");
    await expect(repoBtn).toHaveText("GitHub");
    await expect(repoBtn).toHaveAttribute("href", "https://github.com/pbruzaca-qa/hermes-hesgrid");
  });
});
