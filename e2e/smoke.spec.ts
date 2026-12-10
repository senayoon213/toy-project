import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 점심 룰렛을 돌릴 수 있다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("밥먹으러 가자");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("밥먹으러 가자");
  await page.getByRole("button", { name: "룰렛 돌리기" }).click();
  await expect(page.getByText("오늘 점심은")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: "다시 돌리기" })).toBeEnabled();
});
