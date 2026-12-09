const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function run() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(),"mindstash-sync-test-"));
  const server = spawn(process.execPath,["app/serve.mjs"],{env:{...process.env,PORT:"18766",MINDSTASH_DATA_DIR:directory},stdio:["ignore","pipe","pipe"]});
  let browser;
  try {
    await new Promise((resolve,reject)=>{server.stdout.once("data",resolve);server.once("error",reject);server.once("exit",code=>reject(Error("Fixture server exited "+code)));});
    browser = await chromium.launch({channel:"msedge"});
    async function device() {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto("http://localhost:18766");
      await page.locator('#desktop-nav [data-tab="You"]').click();
      await page.getByText("Sync notes and saved ideas",{exact:true}).click();
      return page;
    }
    const a = await device(), b = await device();
    const note = (page,text) => page.evaluate(text=>writeList("notes",[["first-step",text]]),text);
    const sync = async page=>{
      await page.getByRole("button",{name:"Sync now"}).click();
      await page.waitForFunction(()=>!Array.from(document.querySelectorAll("button")).find(x=>x.textContent==="Sync now").disabled);
    };
    await a.getByRole("button",{name:"Create pairing code"}).click();
    await a.waitForFunction(()=>document.querySelector('[aria-label="Private pairing code"]').value.length===64);
    await b.getByLabel("Private pairing code").fill(await a.getByLabel("Private pairing code").inputValue());
    await a.evaluate(()=>{
      writeList("atomic-habits-lessons",[0,1]);
      writeList("reviews",[["first-step",{due:"2027-01-02",interval:3}]]);
      writeList("collections",[["Plans / Friday",["first-step"]]]);
    });
    await note(a,"Original"); await sync(a); await sync(b);
    assert.equal(await b.evaluate(()=>readList("notes",[])[0][1]),"Original");
    assert.deepEqual(await b.evaluate(()=>readList("atomic-habits-lessons",[])),[0,1]);
    assert.deepEqual(await b.evaluate(()=>readList("collections",[])),[["Plans / Friday",["first-step"]]]);
    assert.equal(await b.evaluate(()=>readList("reviews",[])[0][1].interval),3);
    await b.context().setOffline(true); await note(b,"Phone edit"); await sync(b);
    assert.equal(await b.evaluate(()=>readList("notes",[])[0][1]),"Phone edit");
    await note(a,"Laptop edit"); await sync(a); await b.context().setOffline(false);
    await sync(b); await b.getByLabel(/This device · Phone edit/).check(); await sync(b); await sync(a);
    assert.equal(await a.evaluate(()=>readList("notes",[])[0][1]),"Phone edit");
    await b.evaluate(()=>writeList("notes",[])); await sync(b); await sync(a); await sync(a);
    assert.deepEqual(await a.evaluate(()=>readList("notes",[])),[]);
    const rejected = await fetch("http://localhost:18766/api/sync",{method:"POST",headers:{Origin:"https://example.invalid","Content-Type":"application/json"},body:"{}"});
    assert.equal(rejected.status,403);
    console.log("Passed two-profile SQLite sync, offline edits, conflict resolution, deletion, retry and origin check.");
  } finally {
    if (browser) await browser.close();
    if (server.exitCode===null) { const exit=new Promise(resolve=>server.once("exit",resolve));server.kill();await exit; }
    await fs.rm(directory,{recursive:true,force:true});
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
