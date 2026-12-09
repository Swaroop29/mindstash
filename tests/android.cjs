const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");

async function run() {
  const browser = await chromium.connectOverCDP("http://127.0.0.1:"+ (process.env.PHONE_CDP_PORT || "19223"));
  const context = browser.contexts()[0];
  const url = process.env.PHONE_FIXTURE_URL || "http://localhost:18768";
  const page = context.pages().find(tab=>tab.url()===url+"/") || await context.newPage();
  const session = await context.newCDPSession(page);
  async function activate(locator) {
    await locator.click();
  }
  const mobile = name => page.locator('#mobile-nav [data-tab="'+name+'"]');
  try {
    // Use a dedicated forwarded port to keep test data separate from the user's library.
    assert.match(url,/^http:\/\/localhost:187\d\d$/);
    await page.goto(url); await page.locator(".book-entry").first().waitFor();
    await page.evaluate(()=>{for(const name of ["saved","notes","reviews","rich-dad-poor-dad-lessons"])localStorage.removeItem("mindstash.v1."+name);});await page.reload();
    const viewport = await page.evaluate(()=>[innerWidth,innerHeight]);
    await activate(page.locator("#theme"));
    const choice=await page.evaluate(()=>readList("theme",[])[0]);await page.reload();
    assert.equal(await page.evaluate(()=>readList("theme",[])[0]),choice);
    await activate(page.locator(".hero [data-open]"));
    const previousTitle=await page.locator("#reader-title").textContent();
    const rect=await page.locator("#reader .reader-visual").boundingBox();
    const x=rect.x+rect.width*.8,y=rect.y+rect.height/2;
    await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
    for (let n=1;n<=6;n++) await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x-20*n,y}]});
    await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await page.waitForFunction(title=>document.querySelector("#reader-title")?.textContent!==title,previousTitle);
    await activate(page.getByLabel("Close reading view"));
    await page.locator("#reader").waitFor({state:"hidden"});
    await activate(page.locator(".hero [data-open]"));
    await activate(page.locator('[data-beat="1"]'));
    assert.match(await page.locator("#reader-title").innerText(),/Make the first step smaller/);
    await activate(page.locator("#reader [data-save]"));
    await page.waitForFunction(()=>readList("saved",[]).includes("first-step"),null,{timeout:3000});
    await activate(page.getByText("Notes and collections",{exact:true}));
    await page.getByLabel("My note").fill("MindStash phone acceptance fixture");
    await activate(page.getByLabel("Close reading view"));
    await activate(mobile("Explore"));
    await page.getByRole("searchbox",{name:"Search ideas"}).fill("breadcrumb");
    await page.getByRole("button",{name:/Read Leave a breadcrumb/}).waitFor();
    await activate(mobile("Today")); await activate(page.locator(".book-entry").first());
    await activate(page.getByText("Start reading",{exact:true}));
    await activate(page.locator('[data-step="1"]')); await activate(page.locator('[data-step="1"]'));
    await activate(page.locator("[data-finish]")); await activate(page.getByLabel("Close book"));
    await page.evaluate(()=>navigator.serviceWorker.ready); await page.reload();
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await page.reload({waitUntil:"domcontentloaded"});
    await activate(mobile("Library"));await activate(page.getByRole("button",{name:"Read Make the first step smaller, Psychology"}));
    await activate(page.getByText("Notes and collections",{exact:true}));
    assert.equal(await page.getByLabel("My note").inputValue(),"MindStash phone acceptance fixture");
    await activate(page.getByLabel("Close reading view"));await activate(mobile("Review"));
    await activate(page.getByText("Show takeaway",{exact:true}));await activate(page.getByText("Remembered",{exact:true}));
    await page.getByText(/caught up for today/).waitFor();
    console.log("Passed physical Android touch, search, save, note, book lesson, offline reload and FSRS. Viewport",viewport);
  } finally {
    await session.send("Network.emulateNetworkConditions",{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1}).catch(()=>{});
    await session.detach(); await browser.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
