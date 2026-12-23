import { test, expect } from "@playwright/test";
test("all screens load without browser errors and capture responsive previews", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const route of [
    "/",
    "/jobs",
    "/candidates",
    "/pipeline",
    "/interviews",
    "/analytics",
    "/settings",
    "/portal",
    "/login",
    "/register",
  ]) {
    await page.goto(route);
    await expect(page.locator("h1,h2").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/");
  await page.screenshot({
    path: "artifacts/hireflow-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/hireflow-mobile.png",
    fullPage: true,
  });
});
test("overview renders, candidate details open, and demo data is transparent", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Good morning/ }),
  ).toBeVisible();
  await expect(page.getByText("Demo data · Changes are saved")).toBeVisible();
  await page
    .locator(".table-person")
    .filter({ hasText: "Olivia Rhye" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByText("Illustrative demo score.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
test("create a job and retain it after navigation", async ({ page }) => {
  await page.goto("/jobs");
  await page.getByRole("button", { name: "Create a job", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Job title").fill("Staff Platform Engineer");
  await dialog.getByLabel("Department").selectOption("Engineering");
  await dialog.getByLabel("Location").fill("Remote");
  await dialog.getByLabel("Salary range").fill("$180k - $220k");
  await dialog
    .getByLabel("Description")
    .fill(
      "Build our platform and partner with a thoughtful team to improve reliability and developer experience.",
    );
  await dialog.getByLabel("Required skills").fill("TypeScript, PostgreSQL");
  await dialog.getByRole("button", { name: "Create job", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Staff Platform Engineer" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Staff Platform Engineer" }),
  ).toBeVisible();
});
test("pipeline supports accessible stage changes", async ({ page }) => {
  await page.goto("/pipeline");
  await page.getByRole("button", { name: /Olivia Rhye/ }).click();
  await page.getByLabel("Application stage").selectOption("Hired");
  await page.keyboard.press("Escape");
  await expect(
    page
      .locator(".kanban-column")
      .filter({
        has: page.getByRole("heading", { name: "Hired", exact: true }),
      })
      .getByRole("button", { name: /Olivia Rhye/ }),
  ).toBeVisible();
});
test("schedule and cancel an interview", async ({ page }) => {
  await page.goto("/interviews");
  await page
    .getByRole("button", { name: "Schedule interview", exact: true })
    .click();
  const d = page.getByRole("dialog");
  await d.getByLabel("Interview title").fill("Team introduction");
  await d.getByLabel("Date", { exact: true }).fill("2027-12-31");
  await d.getByLabel("Time", { exact: true }).fill("11:00");
  await d
    .getByRole("button", { name: "Schedule interview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Team introduction" }),
  ).toBeVisible();
  await page
    .locator(".interview-card")
    .filter({ has: page.getByRole("heading", { name: "Team introduction" }) })
    .getByRole("button", { name: /Cancel interview/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "Team introduction" }),
  ).not.toBeVisible();
});
test("resume matcher extracts required keywords in demo mode", async ({
  page,
}) => {
  await page.goto("/candidates");
  await page.getByRole("button", { name: "Match a resume" }).click();
  await page
    .getByLabel("Resume text", { exact: true })
    .fill(
      "Jordan Lee\nExperienced Product Designer with Figma, Product Design, Design Systems, and Prototyping skills developed over five years.",
    );
  await page.getByRole("button", { name: "Analyze resume" }).click();
  await expect(page.getByText("100% match", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jordan Lee" })).toBeVisible();
});
test("candidate can submit a demo application", async ({ page }) => {
  await page.goto("/portal");
  await page.getByRole("button", { name: "Apply now" }).first().click();
  await page.getByLabel("Full name", { exact: true }).fill("Jordan Lee");
  await page
    .getByLabel("Resume text", { exact: true })
    .fill(
      "Experienced frontend engineer with React and TypeScript skills. I enjoy building accessible and reliable software with a thoughtful team.",
    );
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(
    page.getByRole("button", { name: "Applied", exact: true }),
  ).toBeDisabled();
});
test("mobile navigation and page width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Good morning/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Jobs", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Find your next great hire." }),
  ).toBeVisible();
});
test("API exposes demo reads and refuses unconfigured mutations", async ({
  request,
}) => {
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect((await health.json()).mode).toBe("demo");
  const jobs = await request.get("/api/jobs");
  expect(
    (await jobs.json()).jobs.every(
      (j: { status: string }) => j.status === "Open",
    ),
  ).toBe(true);
  const mutation = await request.post("/api/jobs", { data: { title: "Test" } });
  expect(mutation.status()).toBe(503);
});
test("unknown pages return a useful 404", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("link", { name: "Back to workspace" }),
  ).toBeVisible();
});
