/* Run against a local MindStash server with Playwright Core and Edge installed. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

async function run() {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const tab = name => page.locator('#desktop-nav [data-tab="'+name+'"]').click();
    await page.goto("http://localhost:8766");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.locator(".hero [data-open]").click();
    await page.locator("#reader [data-save]").click();
    await page.getByText("Notes and collections", {exact:true}).click();
    await page.getByLabel("My note").fill("Reread on Sunday.");
    await page.getByPlaceholder("New collection name").fill("Weekend");
    await page.getByRole("button", {name:"Create collection"}).click();
    await page.locator("[data-close]").click();
    await tab("Library");
    await page.locator("input[type=file]").setInputFiles({
      name:"source.txt", mimeType:"text/plain", buffer:Buffer.from("Cedar Library enrolled 37 readers.")
    });
    await page.getByRole("button", {name:"source.txt"}).waitFor();
    const fixture = await context.newPage();
    await fixture.setContent("<p>Orchid observations from Tuesday.</p>");
    const pdf = await fixture.pdf();
    await fixture.close();
    await page.locator("input[type=file]").setInputFiles({name:"orchid.pdf",mimeType:"application/pdf",buffer:pdf});
    await page.getByRole("button",{name:"orchid.pdf",exact:true}).waitFor();
    await page.getByPlaceholder("Keywords to find in your documents").fill("orchid");
    await page.getByText("Search passages",{exact:true}).click();
    await page.getByText("orchid.pdf · page 1 · passage 1").click();
    await page.getByText("Orchid observations from Tuesday.",{exact:true}).first().waitFor();
    await context.setOffline(true);
    await page.reload();
    await tab("Library");
    await page.getByRole("heading", {name:"Weekend"}).waitFor();
    await page.getByRole("button", {name:"source.txt"}).click();
    assert.equal(await page.locator("dialog[open] .reader-body > p").innerText(),"Cedar Library enrolled 37 readers.");
    await page.getByText("Close document").click();
    for (const format of ["json","md","csv"]) {
      await page.locator("#export-format").selectOption(format);
      const download = page.waitForEvent("download");
      await page.getByRole("button",{name:"Export library"}).click();
      const file = await download;
      assert.equal(file.suggestedFilename(),"mindstash-library."+format);
      assert.match(await fs.readFile(await file.path(),"utf8"), /Reread on Sunday/);
    }
    await tab("Review");
    await page.getByRole("button",{name:"Show takeaway"}).click();
    await page.getByRole("button",{name:"Remembered"}).click();
    await page.getByText("You’re caught up for today.").waitFor();
    await page.reload();
    await tab("Review");
    await page.getByText("You’re caught up for today.").waitFor();
    assert.deepEqual(errors, []);
    console.log("Passed desktop library, offline reading, source import, exports and review.");
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
