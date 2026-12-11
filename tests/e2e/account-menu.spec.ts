import { expect, test } from "@playwright/test";
import { adminPage } from "./helpers";

test.describe("«Mi cuenta» en los menús laterales", () => {
  test("panel admin: la barra lateral lleva a la cuenta", async ({ browser }) => {
    const { ctx, page } = await adminPage(browser, test.info().project.use.baseURL);
    await page.goto("/admin/dashboard");
    const link = page.getByRole("navigation", { name: "Administración" }).locator("xpath=..").getByRole("link", { name: "Mi cuenta" });
    await expect(link).toBeVisible();
    await page.screenshot({ path: "test-results/menu-admin.png" });
    await link.click();
    await expect(page).toHaveURL(/\/mi-cuenta$/);
    await ctx.close();
  });

  test("tienda en el celular: el menú muestra «Mi cuenta» aun sin sesión", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const menu = page.getByRole("dialog", { name: "Menú" });
    // Se reintenta: un clic dado antes de que React hidrate la página no abre nada
    await expect(async () => {
      if (!(await menu.isVisible())) await page.getByRole("button", { name: "Abrir menú" }).click({ timeout: 5_000 });
      await expect(menu).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    const link = menu.getByRole("link", { name: "Mi cuenta" });
    await expect(link).toBeVisible();
    await page.screenshot({ path: "test-results/menu-tienda.png" });
    await link.click();
    await expect(page).toHaveURL(/\/login\?next=%2Fmi-cuenta/);
  });
});
