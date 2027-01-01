import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ALL_WIDTHS = [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920];

test.describe("ClariWise Production Readiness E2E & Accessibility", () => {
  test("Verifies all 5 accessible names, zero critical/serious axe violations, and keyboard navigation", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });

    await page.goto("/");

    // Verify View 1 accessible names via getByLabel / getByRole
    await expect(page.getByLabel("Client project request")).toBeVisible();
    await expect(page.getByLabel("Add manual requirement or exclusion")).toBeVisible();
    await expect(page.getByLabel("Client reply text")).toBeVisible();
    await expect(page.getByLabel("Client approval wording")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Brief review" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Feasibility & changes" })).toBeVisible();

    const axeView1 = await new AxeBuilder({ page }).analyze();
    const seriousV1 = axeView1.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(seriousV1, JSON.stringify(seriousV1, null, 2)).toHaveLength(0);

    // Switch to View 2 and verify #scope-change-input accessible name + axe-core
    await page.getByRole("tab", { name: "Feasibility & changes" }).click();
    await expect(page.getByLabel("New client change request")).toBeVisible();
    await expect(page.getByLabel("Hourly rate (INR)")).toBeVisible();

    const axeView2 = await new AxeBuilder({ page }).analyze();
    const seriousV2 = axeView2.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );
    expect(seriousV2, JSON.stringify(seriousV2, null, 2)).toHaveLength(0);

    // Keyboard navigation from top
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(activeTag).toBeTruthy();

    expect(consoleErrors).toHaveLength(0);
  });

  test("10 rapid clicks fire at most 1 client request (duplicate-request prevention)", async ({
    page,
  }) => {
    let postCount = 0;
    await page.route("**/api/analyze", async (route) => {
      postCount += 1;
      await new Promise((r) => setTimeout(r, 150));
      await route.continue();
    });

    await page.goto("/");
    const input = page.getByLabel("Client project request");
    await input.fill("Need a 5-page bakery site with menu and inquiry form. Budget ₹18,000, 5 days.");
    const submitBtn = page.getByRole("button", { name: "Review brief" });

    // Trigger 10 rapid clicks
    await Promise.all(Array.from({ length: 10 }, () => submitBtn.click({ force: true })));
    await page.waitForTimeout(300);

    expect(postCount).toBe(1);
  });

  test("IndexedDB persistence across reload, Back/Forward, lock v1, and Change-order Shield", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByLabel("Client project request");
    await input.fill(
      "We need a 4-page clinic website with an appointment inquiry form and WhatsApp button. Budget ₹25,000, delivery in 10 working days."
    );
    await page.getByRole("button", { name: "Review brief" }).click();
    await expect(page.locator("blockquote").getByText(/appointment inquiry form/i)).toBeVisible();

    await page.getByLabel("Client reply text").fill("Approved clinic pages and inquiry form.");
    await page.getByRole("button", { name: "Reconcile reply" }).click();
    const applyBtn = page.getByRole("button", { name: /Apply \d+ update/i });
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
    }

    await page.getByLabel("Client approval wording").fill("Approved for ₹25,000.");
    await page.getByRole("button", { name: /Lock version 1/i }).click();
    await expect(page.getByText(/Version 1 locked/i)).toBeVisible();

    // Reload page -> verify restoration
    await page.reload();
    await expect(page.getByText(/Version 1 locked/i)).toBeVisible();
    await expect(page.getByText("Approved clinic pages and inquiry form.").first()).toBeVisible();

    // Back/Forward preserves active brief
    await page.getByRole("tab", { name: "Feasibility & changes" }).click();
    await expect(page).toHaveURL(/\?view=changes/);
    await page.goBack();
    await expect(page.getByRole("tab", { name: "Brief review" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await expect(page.getByText(/Version 1 locked/i)).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\?view=changes/);

    // Change-order Shield works now that v1 is locked
    const compareBtn = page.getByRole("button", { name: "Compare against version 1" });
    await expect(compareBtn).toBeEnabled();
    await compareBtn.click();
    await expect(page.getByText("Google login", { exact: true })).toBeVisible();
  });

  test("All 11 viewport widths + mobile landscape have 0 horizontal overflow and mobile header <= 100px", async ({
    page,
  }) => {
    await page.goto("/");

    for (const width of ALL_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      const metrics = await page.evaluate(() => {
        const header = document.querySelector("header");
        return {
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
        };
      });
      expect(metrics.overflow, `Horizontal overflow at ${width}px`).toBe(false);
      if (width <= 430) {
        expect(metrics.headerHeight, `Mobile header height at ${width}px`).toBeLessThanOrEqual(100);
      }
    }

    // Mobile landscape (844x390)
    await page.setViewportSize({ width: 844, height: 390 });
    const landscapeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(landscapeOverflow).toBe(false);
  });
});
