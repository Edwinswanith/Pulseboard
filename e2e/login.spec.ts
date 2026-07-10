import { expect, test } from "@playwright/test";

test("login navigates to dashboard after successful auth", async ({ page }) => {
  const loginResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/auth/login") &&
      response.request().method() === "POST" &&
      response.status() === 200
  );

  await page.goto("/login");
  await expect(page.getByText("Welcome back")).toBeVisible();

  await page.getByPlaceholder("vicky@gmail.com").fill("vicky@gmail.com");
  await page.locator('input[type="password"]').fill("password123");
  await page.getByRole("button", { name: "Sign In" }).click();

  const response = await loginResponse;
  expect(response.status()).toBe(200);

  await expect(page).toHaveURL(/\/home(?:\/)?$/);
  await expect(page.getByText("Good Morning,")).toBeVisible();
  await expect(page.getByText("Vicky")).toBeVisible();
  await expect(page.getByText("Dashboard")).toBeVisible();
});
