const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    baseURL: process.env.BROWSER_URL || "https://reinforcex.vercel.app",
  });
  page.setDefaultTimeout(12000);
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/")) issues.push(r.url());
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  try {
    await page.goto("/");
    await click("Train 5,000 steps in browser");
    await page.getByText(/Inspect run/).click();
    await page.getByLabel("Replay episode").selectOption("random/1");
    const download = page.waitForEvent("download");
    await click("↓ Model");
    assert.equal((await download).suggestedFilename(), "model.json");
    await page.goto("/studio");
    await click("Start training");
    await page.getByLabel("Replay episode").waitFor();
    await page.goto("/benchmarks");
    await click("Queue sweep");
    await page.getByText(/Trial 4/).waitFor();
    await page.goto("/dashboard");
    await page.waitForFunction(
      () => document.querySelectorAll('a[href^="/studio?id="]').length === 6,
    );
    await page.goto("/learn");
    await click("Compare 500 pulls");
    await page
      .getByText(/Thompson/)
      .first()
      .waitFor();
    assert.deepEqual(issues, []);
    console.log(
      "Browser training, replay, model export, sweep, storage and bandits passed",
    );
  } catch (e) {
    console.error(
      issues,
      (await page.locator("body").innerText()).slice(0, 750),
    );
    throw e;
  } finally {
    await browser.close();
  }
})();
