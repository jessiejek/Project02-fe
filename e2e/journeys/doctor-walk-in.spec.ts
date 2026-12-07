import { test, expect } from "../support/fixtures";

//JJQR - AI (Dec 7, 2026) - the doctor's "New walk-in consult" on the web (same wizard as the front desk): the Today button opens it, it is titled
// like the desktop page, and the first step is the patient picker.
test.describe("doctor · new walk-in consult", () => {
  test("Today has a New walk-in consult button that opens the wizard", async ({ as }) => {
    const page = await as("doctor");
    await page.goto("/doctor/dashboard");
    await expect(page.getByTestId("new-walkin-link")).toBeVisible();
    await page.getByTestId("new-walkin-link").click();
    await expect(page).toHaveURL(/\/doctor\/walk-in/);
    await expect(page.getByRole("heading", { name: "New walk-in consult" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Who is checking in?" })).toBeVisible();
  });
});
//JJQR - END
