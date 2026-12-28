import { test, expect } from "@playwright/test";
test("execute health request through Swagger UI", async ({ page }) => {
  await page.goto("/docs/");
  await expect(
    page.getByRole("heading", { name: /TrustDesk API/ }),
  ).toBeVisible();
  await page
    .locator(".opblock-summary-control")
    .filter({ hasText: "/health" })
    .click();
  await page.getByRole("button", { name: "Try it out" }).click();
  const response = page.waitForResponse((r) => r.url().endsWith("/health"));
  await page.getByRole("button", { name: "Execute", exact: true }).click();
  const result = await response;
  expect(result.status()).toBe(200);
  expect(await result.json()).toEqual({ status: "ok" });
  await expect(page.locator(".live-responses-table")).toContainText('"ok"');
});
