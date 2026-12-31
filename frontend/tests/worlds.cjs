const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({
    baseURL: process.env.BROWSER_URL || "https://reinforcex.vercel.app",
  });
  p.setDefaultTimeout(7000);
  const failures = [];
  p.on("pageerror", (e) => failures.push(e.message));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  try {
    await p.goto("/studio");
    const env = p.getByLabel("Environment", { exact: true }),
      algo = p.getByLabel("Algorithm", { exact: true }),
      replay = p.getByLabel("Replay episode");
    await env.waitFor();
    const names = await env.locator("option").allTextContents();
    assert.equal(names.length, 8);
    // Seed 0 makes the first ice move follow the intended direction.
    await env.selectOption("FrozenLake-v1");
    const seed = p.getByRole("spinbutton", { name: "seed", exact: true });
    await seed.fill("0");
    await click("Human play");
    await p.keyboard.press("ArrowDown");
    const cell = (i) =>
      p.locator('[aria-label^="Cell ' + i + ' "] b').waitFor();
    await cell(4);
    await click("Undo move");
    await cell(0);
    await p.keyboard.press("d");
    await cell(1);
    await click("Restart");
    await cell(0);
    await click("Exit");
    await seed.fill("42");
    const selected = (value) =>
      p.waitForFunction(
        (v) =>
          document.querySelector('[aria-label="Replay episode"]')?.value === v,
        value,
      );
    for (const name of names) {
      await env.selectOption(name);
      const methods = await algo.locator("option").allTextContents();
      for (const method of methods) {
        try {
          await algo.selectOption(method);
          if (method === "Behavior cloning") {
            await click("Human play");
            await click("→");
            await click("Use demo");
          }
          await click("Start training");
          await replay.selectOption("random/1");
          await selected("random/1");
          await replay.selectOption("trained/1");
          await selected("trained/1");
          if (method === "Behavior cloning") {
            await click("First failure");
            await selected("trained/0");
          }
          if (name === "FrozenLake-v1" && method === "Q-Learning") {
            const scores = await replay
              .locator('option[value^="trained/"]')
              .evaluateAll((opts) =>
                opts.map((o) => Number(o.textContent.split("·").at(-1))),
              );
            for (const [label, fn] of [
              ["Best return", Math.max],
              ["Worst return", Math.min],
            ]) {
              await click(label);
              await selected("trained/" + scores.indexOf(fn(...scores)));
            }
          }
          console.log(name, method);
        } catch (e) {
          failures.push([
            name,
            method,
            e.message.slice(0, 130),
            (await p.locator("body").innerText()).slice(0, 350),
          ]);
          await p.goto("/studio");
          await env.selectOption(name);
        }
      }
    }
    assert.deepEqual(failures, []);
  } finally {
    await b.close();
  }
})();
