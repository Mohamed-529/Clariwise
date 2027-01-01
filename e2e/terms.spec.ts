import { test, expect } from "@playwright/test";
test("reviewed fee amendments persist without replacing a budget or charging twice", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByLabel("Client project request")
    .fill(
      "We need 40 banners. Agreed cost is ₹210 per banner. One-time preparation fee ₹300.",
    );
  await page.getByRole("button", { name: "Review brief" }).click();
  const status = page.locator(".guide [role=status]");
  await expect(status).toContainText("Calculated fee ₹8,700");
  const reply = page.getByLabel("Client reply text");
  const change =
    "The client approved an additional fee of ₹600 for rush handling.";
  await reply.fill(change);
  await page.getByRole("button", { name: "Reconcile reply" }).click();
  await expect(status).toContainText("₹8,700");
  await page.getByRole("button", { name: /Apply \d+ update/ }).click();
  await expect(status).toContainText("₹9,300");
  await expect
    .poll(() => page.evaluate(async () => (await indexedDB.databases()).length))
    .toBeGreaterThan(0);
  await page.reload();
  await expect(status).toContainText("₹9,300");
  await reply.fill(change);
  await page.getByRole("button", { name: "Reconcile reply" }).click();
  await expect(
    page.getByRole("button", { name: /Apply \d+ update/ }),
  ).toHaveCount(0);
  await expect(status).toContainText("₹9,300");
  await page.getByRole("tab", { name: "Feasibility & changes" }).click();
  await expect(page.locator("#param-client-budget")).toHaveValue("");
});
