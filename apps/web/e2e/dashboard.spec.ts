import { buildSchedulingInputs } from "../../../packages/core/dist/index.js";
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
    } else if (url.pathname.startsWith("/api/ports/")) {
      const port = url.pathname.split("/")[3];
      const resource = url.pathname.split("/")[4];
      const berth = { id: "1", port_id: "10", berth_number: 1, name: `Synthetic ${port} berth`, status: "available", max_length_m: null, max_draft_m: null };
      if (resource === "berths") body = { berths: [berth] };
      if (resource === "equipment") body = { equipment: [{ id: "2", equipment_code: `SYN-${port}`, equipment_type: "forklift", capacity_tonnes: null, energy_type: "electric", status: "available", assigned_berth_id: null }] };
      if (resource === "arrivals") body = { arrivals: [] };
      if (resource === "planning") body = buildSchedulingInputs({ port: { id: "10", code: port }, berths: [berth], equipment: [], arrivals: [] });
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
      await expect(page.getByRole("link", { name: "Berths", exact: true })).toBeVisible();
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

test("Miami is the default and all operations pages allow public viewing", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page).toHaveURL(/\/miami$/);
  await expect(page.getByRole("heading", { name: "Operational snapshot" })).toBeVisible();
  for (const port of ["gulfport", "miami"]) {
    for (const path of ["berths", "equipment", "arrivals", "planning"]) {
      await page.goto(`/${port}/${path}`);
      await expect(page.getByRole("link", { name: "Manager Login" })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/${port}/${path}$`));
      if (path === "berths") {
        await expect(page.getByRole("heading", { name: `Synthetic ${port} berth` })).toBeVisible();
        await expect(page.getByLabel("Maximum vessel length (m)")).toBeDisabled();
      }
      if (path === "equipment") {
        await expect(page.getByLabel(`Change status for SYN-${port}`)).toBeDisabled();
        await expect(page.getByRole("button", { name: "+ Add Equipment" })).toBeDisabled();
      }
      if (path === "arrivals") await expect(page.getByRole("button", { name: "Save Vessel Arrival" })).toBeDisabled();
      if (path === "planning") await expect(page.getByRole("button", { name: /Generate schedule/ })).toBeEnabled();
    }
  }
});

test("only the assigned manager can edit, and logout returns to public viewing", async ({ page }) => {
  await mockApi(page, "gulfport");
  await page.goto("/miami/berths");
  await expect(page.getByRole("button", { name: /Sign out/ })).toBeVisible();
  await expect(page.getByLabel("Maximum vessel length (m)")).toBeDisabled();
  await page.getByLabel("Switch port").selectOption("gulfport");
  await expect(page.getByRole("heading", { name: "Synthetic gulfport berth" })).toBeVisible();
  await expect(page.getByLabel("Maximum vessel length (m)")).toBeEnabled();
  await page.getByRole("button", { name: /Sign out/ }).click();
  await expect(page.getByRole("link", { name: "Manager Login" })).toBeVisible();
  await expect(page.getByLabel("Maximum vessel length (m)")).toBeDisabled();
  await expect(page).toHaveURL(/\/gulfport\/berths$/);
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
