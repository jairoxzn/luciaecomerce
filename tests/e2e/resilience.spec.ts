import { expect, test } from "@playwright/test";

test.describe("resiliencia tras un despliegue", () => {
  test("una pestaña desactualizada avisa y ofrece recargar, en vez de dejar el formulario sin respuesta", async ({ page }) => {
    // Simula lo que ocurre cuando se publica una versión nueva: el servidor ya no conoce la acción de la pestaña vieja
    await page.route("**/login", (route) => {
      const r = route.request();
      if (r.method() === "POST" && r.headers()["next-action"]) {
        return route.fulfill({ status: 404, headers: { "x-nextjs-action-not-found": "1", "content-type": "text/plain" }, body: "Server action not found." });
      }
      return route.continue();
    });
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill("cliente@example.com");
    await page.getByLabel("Contraseña", { exact: true }).fill("Clave-12345");
    const notice = page.getByText("Actualizamos la tienda");
    // Se reintenta el clic: uno dado antes de que React hidrate la página no envía nada
    await expect(async () => {
      if (!(await notice.isVisible())) await page.getByRole("button", { name: "Iniciar sesión" }).click({ timeout: 10_000 });
      await expect(notice).toBeVisible({ timeout: 10_000 });
    }).toPass({ timeout: 90_000 });
    await expect(page.getByRole("button", { name: "Recargar" })).toBeVisible();
    await expect(page.getByText(/quedó desactualizada/)).toBeVisible();
  });

  test("el navegador encuentra /favicon.ico (antes daba 404 en la consola)", async ({ request }) => {
    const res = await request.get("/favicon.ico");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/image\//);
  });
});
