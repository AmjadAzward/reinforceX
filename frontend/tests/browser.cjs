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
    const seed = page.getByRole("spinbutton", { name: "seed", exact: true });
    await seed.fill("123");
    await page.getByText(/Saved setups/).click();
    await page.getByLabel("Setup name").fill("Trial settings");
    await click("Save setup");
    await page.reload();
    await page.getByText(/Saved setups/).click();
    await click("Load setup");
    await page.getByText("Loaded Trial settings").waitFor();
    assert.equal(await seed.inputValue(), "123");
    await click("Start training");
    await page.getByLabel("Replay episode").waitFor();
    await page.goto("/benchmarks");
    await click("Queue sweep");
    await page.getByText(/Trial 4/).waitFor();
    await page.goto("/dashboard");
    await page.waitForFunction(
      () => document.querySelectorAll('a[href^="/studio?id="]').length === 6,
    );
    for (const n of [42, 123]) {
      const row = page
        .locator("tr")
        .filter({
          has: page.getByRole("cell", { name: String(n), exact: true }),
        })
        .first();
      await row.getByRole("checkbox").click();
      await page
        .getByRole("table", { name: "Evaluation results" })
        .getByText(/Q-Learning|SARSA/)
        .nth(n === 42 ? 0 : 1)
        .waitFor();
    }
    await page
      .getByRole("table", { name: "Settings that differ" })
      .getByText("seed", { exact: true })
      .waitFor();
    const csv = page.waitForEvent("download");
    await click("Export episodes CSV");
    const file = await csv;
    assert.equal(file.suggestedFilename(), "evaluation-episodes.csv");
    const rows = require("node:fs")
      .readFileSync(await file.path(), "utf8")
      .trim()
      .split(/\r?\n/);
    assert.equal(rows.length, 21);
    assert.match(rows[0], /trained_success/);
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
