import { test, expect } from "@playwright/test";

test.describe("Hero & Anchor Navigation", () => {
  test("renders uncluttered 100vh hero without buttons, forms, or chatbots", async ({ page }) => {
    await page.goto("/");

    const hero = page.locator("header.hero");
    await expect(hero).toBeVisible();

    const viewport = page.viewportSize();
    const heroBox = await hero.boundingBox();
    expect(heroBox.height).toBeGreaterThanOrEqual(viewport.height - 2);

    await expect(hero.locator("h1.hero-title")).toHaveText("HERMES HESGRID");
    await expect(hero.locator("button, input, textarea, iframe")).toHaveCount(0);

    const navLinks = hero.locator(".hero-links a");
    await expect(navLinks).toHaveCount(3);
    await expect(navLinks.nth(0)).toHaveAttribute("href", "#profile");
    await expect(navLinks.nth(1)).toHaveAttribute("href", "#in-action");
    await expect(navLinks.nth(2)).toHaveAttribute("href", "#qa-inspection");
  });

  test("navigates via skip link and top anchors cleanly", async ({ page }) => {
    await page.goto("/");
    const skipLink = page.locator("a.skip-link");
    await expect(skipLink).toHaveAttribute("href", "#main-content");

    await page.locator('.hero-links a[href="#qa-inspection"]').click();
    await expect(page.locator("#qa-inspection")).toBeInViewport();
  });
});
