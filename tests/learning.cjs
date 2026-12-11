const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");

async function run() {
  const browser=await chromium.launch({channel:"msedge"});
  try {
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
    const page=await context.newPage();
    await page.route("https://api.crossref.org/**",route=>{
      const topic=route.request().url().includes("0001-0782")?"Technology":"Psychology";
      return route.fulfill({json:{message:{items:Array.from({length:7},(_,i)=>({title:[topic+" paper "+i],DOI:"10.1234/"+topic+i}))}}});
    });
    await page.clock.install({time:new Date(2027,0,2,12)});
    await page.goto("http://localhost:8766");
    await page.locator("#daily-reading a").first().waitFor();
    const catalog=await page.evaluate(()=>cards.map(card=>({id:card.key,source:card.source})));
    assert.equal(new Set(catalog.map(c=>c.id)).size,65);
    const coverKeys=await page.evaluate(()=>[...cards.map(c=>c.key),...books.flatMap(b=>b.lessons.map((_,i)=>b.id+"-lesson-"+i))]);
    const coverHashes=await Promise.all(coverKeys.map(async key=>require("node:crypto").createHash("sha256").update(await fs.readFile("app/covers/"+key+".webp")).digest("hex")));
    assert.equal(new Set(coverHashes).size,coverKeys.length,"Each published lesson needs its own artwork");
    assert.ok(catalog.every(c=>c.source));
    // Repeated navigation must never count the same lesson twice.
    await page.locator('button[data-book="elements-of-computing-systems"]').click();
    for(let i=0;i<2;i++){
      await page.locator('.book-chapter[data-lesson="0"]').click();
      await page.locator('[data-step="1"]').click();await page.locator('[data-step="1"]').click();
      await page.locator('[data-finish]').click();await page.locator('[data-contents]').click();
    }
    await page.getByRole("button",{name:"Close book"}).click();
    assert.equal(await page.evaluate(()=>readList("reading-days",[]).length),1);
    assert.equal(await page.evaluate(()=>readList("recent-reading",[]).filter(item=>item.source==="book").length),1);
    await page.clock.setSystemTime(new Date(2027,0,3,12));await page.reload();
    await page.locator("#daily-reading a").first().waitFor();
    assert.match(await page.locator("#daily-reading a").first().innerText(),/Technology/);
    assert.equal((await page.locator("#daily-reading a").allTextContents()).filter(t=>t.startsWith("Technology")).length,2);
    await page.evaluate(()=>{writeList("less-like-this",["design-for-failure"]);renderScreen();});
    assert.equal(await page.locator('#for-you [data-open="0"]').count(),0);
    const diverse=await page.evaluate(()=>diversifyFeed(["A","A","A","B","B"].map((topic,i)=>({topic,key:String(i)})),new Set()).map(c=>c.key));
    assert.deepEqual(diverse,["0","1","3","2","4"]);
    const nav=name=>page.locator('#mobile-nav [data-tab="'+name+'"]').click();
    await nav("Explore");
    await page.getByRole("searchbox",{name:"Search ideas"}).fill("MindStash Field Notes");
    assert.ok((await page.locator("#results .poster-time").allTextContents()).every(source=>source.includes("Field Notes")));
    await nav("You");
    const download=page.waitForEvent("download");
    await page.getByRole("button",{name:"Add daily calendar reminder"}).click();
    const calendar=await fs.readFile(await (await download).path(),"utf8");
    assert.match(calendar,/RRULE:FREQ=DAILY/);assert.match(calendar,/BEGIN:VALARM/);
    assert.match(calendar,/DTSTART:20270103T200000/);
    console.log("Passed catalog, streak, lesson feedback, next-day recommendations, search provenance and opt-in calendar export.");
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
