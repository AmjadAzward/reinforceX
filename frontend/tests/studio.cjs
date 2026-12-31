const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    p.setDefaultTimeout(45000);
    const issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url() + r.status());
    });
    const go = async (path) => p.goto("http://127.0.0.1:3000" + path);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await go("/");
    await p
      .locator("main")
      .getByText("Inventory", { exact: false })
      .first()
      .waitFor();
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: "../docs/home.png" });
    await go("/studio");
    await click("Start training");
    await click("Replay");
    await p.waitForTimeout(1300);
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: "../docs/workstation.png" });
    await click("Pause");
    await click("Visit heatmap");
    await p.getByLabel("Replay episode").selectOption("random/9");
    await p.waitForFunction(
      () =>
        document.querySelector('[aria-label="Replay episode"]').value ===
        "random/9",
    );
    await click("Human play");
    await p
      .locator("footer")
      .getByRole("button", { name: "→", exact: true })
      .click();
    await click("Use demo");
    await click("Start training");
    await p.getByText("Replay", { exact: true }).waitFor();
    console.log("clone complete");
    await go("/learn");
    await click("Compare 500 pulls");
    await p
      .getByText(/rewards · pulls/)
      .first()
      .waitFor();
    await go("/studio?env=Team%20rendezvous");
    await click("Start training");
    await click("Replay");
    await p.waitForTimeout(300);
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: "../docs/team.png" });
    await go("/studio?env=Snake");
    await p.getByLabel("Steps", { exact: true }).fill("100");
    await click("Start training");
    await p.getByText(/Experience replay ·/).waitFor();
    await go("/dashboard");
    await p.getByRole("checkbox").nth(1).click();
    await p.getByText(/Episode returns/).waitFor();
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: "../docs/dashboard.png" });
    for (const path of [
      "/",
      "/benchmarks",
      "/dashboard",
      "/learn",
      "/studio",
    ]) {
      await p.setViewportSize({ width: 390, height: 844 });
      await go(path);
      await p.waitForTimeout(500);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        390,
        path,
      );
    }
    assert.deepEqual(issues, []);
    console.log("All browser checks passed");
  } finally {
    await b.close();
  }
})();
