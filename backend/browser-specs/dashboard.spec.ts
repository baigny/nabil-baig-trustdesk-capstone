import { test, expect } from "@playwright/test";
import { loadFixtures } from "../src/seed/fixtures.js";
const { tickets, customers, orders } = loadFixtures();
for (const width of [1366, 390])
  test("agent workflow at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    const runs: object[] = [];
    await page.route("**/api/**", async (route) => {
      const url = new URL(route.request().url());
      const send = (data: unknown) => route.fulfill({ json: { data } });
      if (url.pathname.endsWith("/login"))
        return send({
          accessToken: "fixture",
          agent: { email: "agent@example.com" },
        });
      expect(route.request().headers().authorization).toBe("Bearer fixture");
      if (url.pathname.endsWith("/triage")) {
        expect(route.request().method()).toBe("POST");
        const run = {
          run_id: "run-" + runs.length,
          created_at: new Date().toISOString(),
          status: "completed",
          category: "refund",
          priority: "medium",
          sentiment: "neutral",
          intent: "Review replacement",
          should_escalate: false,
          reason_summary: "Replacement requested",
        };
        runs.unshift(run);
        return send(run);
      }
      const rows = tickets
        .map((ticket) => ({
          ...ticket,
          customer: customers.find(
            (customer) => customer.customer_id === ticket.customer_id,
          ),
          order: orders.find((order) => order.order_id === ticket.order_id),
        }))
        .sort((a, b) => +b.created_at - +a.created_at);
      if (!url.pathname.endsWith("/tickets"))
        return send({
          ...rows.find((row) => url.pathname.endsWith(row.ticket_id)),
          triage_runs: runs,
        });
      const params = url.searchParams;
      const filtered = rows.filter(
        (row) =>
          (!params.get("channel") || row.channel === params.get("channel")) &&
          row.subject.toLowerCase().includes(params.get("q") ?? ""),
      );
      const limit = Number(params.get("limit")),
        current = Number(params.get("page") ?? 1);
      return send({
        tickets: filtered.slice((current - 1) * limit, current * limit),
        total: filtered.length,
        limit,
        page: current,
      });
    });
    await page.goto("/");
    await page.getByLabel("Email address").fill("agent@example.com");
    await page.locator("input[name=password]").fill("fixture");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("tbody tr")).toHaveCount(6);
    async function check(name: string) {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: "test-results/" + name + width + ".png",
        fullPage: true,
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await check("dashboard");
    await page.getByText("View all").click();
    await page.getByLabel("Next page").click();
    await expect(page.locator("tbody tr")).toHaveCount(2);
    await page.getByLabel("Search tickets").fill("earbuds");
    await page.getByLabel("Search tickets").press("Enter");
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page.getByText("Received damaged earbuds").click();
    await expect(
      page.locator(".product").getByText("BlueBuds Air"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Run triage" }).click();
    await expect(page.getByText("Next step: retrieve policy")).toBeVisible();
    await check("detail");
    await page.getByText("Back to tickets").click();
    await page.getByText("Received damaged earbuds").click();
    await page.getByText("Recent runs (1)").click();
    await expect(page.getByText(/completed.*run-0/)).toBeVisible();
    await page.getByText("Back to tickets").click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page.getByLabel("Sign out").click();
    await expect(
      page.getByRole("heading", { name: "Agent sign in" }),
    ).toBeVisible();
  });
