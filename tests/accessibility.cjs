const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

async function scan(page, name) {
  const result = await page.evaluate(() => axe.run(document, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] }
  }));
  const findings = result.violations.map(rule => ({
    id: rule.id, elements: rule.nodes.map(node => node.target)
  }));
  assert.deepEqual(findings, [], name);
}
async function run() {
  const browser = await chromium.launch({channel:"msedge"});
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({viewport:{width,height:850}, reducedMotion:"reduce"});
      await page.goto("http://localhost:8766");
      await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
      const nav = width < 761 ? "#mobile-nav" : "#desktop-nav";
      for (const light of [false, true]) {
        if (light) await page.locator("#theme").click();
        for (const name of ["Today","Explore","Library","Review","You"]) {
          await page.locator(nav+' [data-tab="'+name+'"]').click();
          await scan(page, name+" at "+width+(light?" light":" dark"));
        }
        await page.locator("#brand").click();
        await page.locator(".hero [data-open]").click();
        await page.getByText("Notes and collections",{exact:true}).click();
        await scan(page,"Reader at "+width+(light?" light":" dark"));
        await page.locator("[data-close]").click();
        await page.locator('button[data-book="atomic-habits"]').click();
        await scan(page,"Book overview at "+width);
        await page.getByRole("button",{name:"Start reading"}).click();
        await scan(page,"Book scene at "+width);
        await page.locator('[data-step="1"]').click();
        await page.locator('[data-step="1"]').click();
        await page.locator(".practice-example summary").click();
        await scan(page,"Book practice at "+width);
        await page.getByRole("button",{name:"Close book"}).click();
      }
      await page.close();
    }
    console.log("Passed accessibility scans of five destinations and reader at 390 and 1280 px in both themes.");
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
