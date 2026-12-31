import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const errors: string[] = [];
const point = (p: Page, id: string) => p.locator('[data-point="' + id + '"]');
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const heading = (p: Page, text: string) =>
  expect(p.getByRole("heading", { name: text, exact: true })).toBeVisible();
const back = async (p: Page) => {
  await button(p, "Back to workspace").click();
  await expect(p.getByRole("dialog")).toHaveCount(0);
};
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.setDefaultTimeout(6500);
  await page.goto("/");
  await expect(page.locator("main")).toHaveClass(/loaded/);
});
test.afterEach(() => expect(errors).toEqual([]));
test("geometry, light, labels, audio, and camera return", async ({ page }) => {
  await expect(page.locator("main")).toHaveClass(/gpu/, { timeout: 20000 });
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator("h1")).toHaveText("Hello, I'm Sifat Ahmed.");
  await button(page, "Day mode").click();
  await expect(page.locator("main")).toHaveClass(/day/);
  await page.locator(".lamp").click();
  await expect(page.locator("main")).toHaveClass(/night/);
  await page.locator(".instruction").click();
  await expect(page.locator(".tag").first()).toHaveCSS("opacity", "1");
  await button(page, "Hide object names").click();
  await button(page, "Play studio ambience").click();
  await button(page, "Mute studio ambience").click();
  await page.locator(".headset").click();
  await expect(button(page, "Mute studio ambience")).toBeVisible();
  for (const id of [
    "about",
    "projects",
    "syncora",
    "server",
    "notes",
    "terminal",
    "coffee",
    "roadmap",
  ]) {
    await point(page, id).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("main")).toHaveClass(/focused/);
    await back(page);
  }
});
test("gallery opens four case studies and mobile demo", async ({ page }) => {
  await point(page, "projects").click();
  await expect(page.locator(".gallery button")).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await page.locator(".gallery button").nth(i).click();
    await heading(page, "A design decision");
    await expect(page.locator("article img")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await page.locator(".gallery button").nth(1).click();
  await button(page, "Try the demo").click();
  for (const title of ["Today", "To-do", "Calendar", "Focus", "Chats"]) {
    await expect(page.locator(".device img")).toHaveAttribute(
      "alt",
      new RegExp(title),
    );
    await button(page, "Next screen").click();
  }
  await button(page, "Show focus in app").click();
  await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
});
test("terminal commands, unknown input and history", async ({ page }) => {
  await point(page, "terminal").click();
  const input = page.getByRole("textbox");
  for (const [cmd, out] of [
    ["help", "Available commands"],
    ["about", "Bangladesh"],
    ["skills", "Docker"],
    ["github", "github.com/hellosifat-dev"],
    ["contact", "hello@sifat.email"],
    ["projects", "CogNova"],
    ["constructor", "Unknown command"],
  ]) {
    await input.fill(cmd);
    await input.press("Enter");
    await expect(page.getByRole("log").locator("p").last()).toContainText(out);
  }
  await input.press("ArrowUp");
  await expect(input).toHaveValue("constructor");
  await button(page, "clear").click();
  await expect(page.getByRole("log")).toBeEmpty();
});
test("direct menu, notes, home lab, contact and keyboard", async ({ page }) => {
  await button(page, "Menu").click();
  await page.locator(".direct button").filter({ hasText: "Notes" }).click();
  for (let i = 0; i < 3; i++) {
    await page.locator(".notesList button").nth(i).click();
    await expect(page.locator("article section")).toHaveCount(3);
    await page.locator(".back").click();
  }
  await page.locator(".back").click();
  await page.locator(".direct button").filter({ hasText: "Home lab" }).click();
  await button(page, "PocketNode").click();
  await expect(page.getByText(/restartable jobs/)).toBeVisible();
  await page.locator(".back").click();
  await page.locator(".direct button").filter({ hasText: "Contact" }).click();
  await expect(page.locator("dialog a").first()).toHaveAttribute(
    "href",
    "mailto:hello@sifat.email",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("accessibility scan", async ({ page }) => {
  for (const route of ["home", "menu", "terminal"]) {
    if (route === "menu") await button(page, "Menu").click();
    if (route === "terminal")
      await page
        .locator(".direct button")
        .filter({ hasText: "Terminal" })
        .click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        results.violations.map((v) => [v.id, ...v.nodes.map((n) => n.target)]),
      )
      .toEqual([]);
  }
});
test("compact layout and non-WebGL fallback", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
    }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.locator("main")).toHaveClass(/flat/);
  await expect(page.locator(".shortcuts")).toBeVisible();
  await page.locator(".shortcuts button").nth(1).click();
  await page.locator(".gallery button").first().click();
  await expect(page.locator("article")).toBeVisible();
  await back(page);
  await button(page, "Day mode").click();
  await expect(page.locator("main")).toHaveClass(/day/);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
});

test("cinematic entrance, labelled targets, fullscreen and keyboard shortcut", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(page.locator("main")).toHaveClass(/loaded/);
  await expect(page.locator(".markers")).toHaveCSS("opacity", "1");
  await expect(page.locator(".intro h1")).toHaveCSS("opacity", "1");
  await expect(page.locator("main")).toHaveClass(/gpu/);
  await point(page, "about").hover();
  await expect(point(page, "about").locator(".tag")).toHaveCSS("opacity", "1");
  if (await button(page, "Fullscreen").count()) {
    await button(page, "Fullscreen").click();
    await button(page, "Exit fullscreen").click();
  }
  await button(page, "Skip to navigation").focus();
  await page.keyboard.press("Enter");
  await heading(page, "Explore the studio");
  await page.keyboard.press("Escape");
  await expect(button(page, "Skip to navigation")).toBeFocused();
});
test("mobile WebGL, horizontal browsing and project access", async ({
  browser,
  baseURL,
}) => {
  const mobile = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  await mobile.goto("/");
  await expect(mobile.locator("main")).toHaveClass(/gpu/, { timeout: 15000 });
  const pan = mobile.locator(".pan");
  expect(await pan.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
  await pan.evaluate((el) => (el.scrollLeft = 0));
  await point(mobile, "about").tap();
  await heading(mobile, "About me");
  await back(mobile);
  await mobile.locator(".shortcuts button").nth(1).tap();
  await mobile.locator(".gallery button").last().tap();
  await heading(mobile, "SI Agent");
  await mobile.close();
});
