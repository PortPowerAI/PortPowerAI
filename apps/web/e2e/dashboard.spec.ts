import { test, expect, type Page } from "@playwright/test";

async function mockApi(page: Page, managerPort: string | null = null, sessionStatus = 401) {
  const requests: string[] = [];
  let signedIn = managerPort !== null;
  await page.route("**/api/**", async route => {
    const url = new URL(route.request().url());
    requests.push(url.pathname + url.search);
    let status = 200;
    let body: unknown = {};
    if (url.pathname === "/api/auth/me") {
      status = signedIn ? 200 : sessionStatus;
      body = { manager: { id: "1", name: "Synthetic manager", email: "test@example.invalid", port: managerPort } };
    } else if (url.pathname === "/api/auth/logout") signedIn = false;
    else if (url.pathname === "/api/vessels") {
      const miami = url.searchParams.get("region") === "miami";
      body = { vessels: [{ mmsi: 123456789, name: `Synthetic ${miami ? "Miami" : "Gulfport"} vessel`, latitude: miami ? 25.72 : 30.3, longitude: miami ? -80.04 : -89.075, speedKnots: 0, lastUpdated: new Date().toISOString() }] };
    } else if (url.pathname === "/api/berths") body = { berths: [] };
    else if (url.pathname === "/api/equipment") body = { equipment: [] };
    else if (url.pathname === "/api/arrivals") body = { arrivals: [] };
    await route.fulfill({ status, json: body });
  });
  // Tests depend only on synthetic API fixtures, not external map tiles.
  await page.route("https://**/*", route => route.abort());
  return requests;
}

for (const port of ["gulfport", "miami"]) {
  test(`${port} dashboard and vessel list are public`, async ({ page }) => {
    const requests = await mockApi(page);
    for (const suffix of ["", "/vessels"]) {
      await page.goto(`/${port}${suffix}`);
      await expect(page.getByRole("heading", { name: suffix ? "Vessel intelligence" : "Command overview" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Manager Login" })).toBeVisible();
      await expect(page.getByLabel("Switch port")).toHaveValue(port);
      await expect(page.getByText(`Synthetic ${port === "miami" ? "Miami" : "Gulfport"} vessel`, { exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: "Berths", exact: true })).toHaveCount(0);
    }
    expect(requests.some(url => /\/api\/(berths|equipment|arrivals|optimization)/.test(url))).toBe(false);
  });
}

test("switching ports updates data, preserves list view and supports browser back", async ({ page }) => {
  await mockApi(page);
  await page.goto("/gulfport/vessels");
  await page.getByLabel("Switch port").selectOption("miami");
  await expect(page).toHaveURL(/\/miami\/vessels$/);
  await expect(page.getByText("Synthetic Miami vessel", { exact: true })).toBeVisible();
  await expect(page.getByText("Synthetic Gulfport vessel", { exact: true })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByLabel("Switch port")).toHaveValue("gulfport");
});

test("session service failure does not block Miami visitors", async ({ page }) => {
  await mockApi(page, null, 503);
  await page.goto("/miami");
  await expect(page.getByText("Synthetic Miami vessel", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Manager Login" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("management deep links still require login for both ports", async ({ page }) => {
  await mockApi(page);
  for (const port of ["gulfport", "miami"]) {
    for (const path of ["berths", "equipment", "arrivals", "planning"]) {
      await page.goto(`/${port}/${path}`);
      await expect(page).toHaveURL(/\/login$/);
    }
  }
});

test("manager controls belong only to assigned port and disappear on logout", async ({ page }) => {
  const requests = await mockApi(page, "gulfport");
  await page.goto("/miami");
  await expect(page.getByRole("button", { name: /Sign out/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Operational snapshot" })).toHaveCount(0);
  expect(requests.some(url => url === "/api/berths")).toBe(false);
  await page.getByLabel("Switch port").selectOption("gulfport");
  await expect(page.getByRole("heading", { name: "Operational snapshot" })).toBeVisible();
  await page.getByRole("button", { name: /Sign out/ }).click();
  await expect(page.getByRole("link", { name: "Manager Login" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Operational snapshot" })).toHaveCount(0);
  await expect(page).toHaveURL(/\/gulfport$/);
  await page.goto("/gulfport/berths");
  await expect(page).toHaveURL(/\/login$/);
});

test("mobile visitors can switch ports", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page);
  await page.goto("/miami");
  await expect(page.getByText("Synthetic Miami vessel", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect(page.getByRole("link", { name: "Manager Login" })).toBeVisible();
  await expect(page.locator(".pp-sidebar")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await page.screenshot({ path: testInfo.outputPath("miami-visitor-mobile.png"), fullPage: true });
  await page.getByLabel("Switch port").selectOption("gulfport");
  await expect(page).toHaveURL(/\/gulfport$/);
});
