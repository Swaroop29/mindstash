const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function run() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(),"mindstash-sync-test-"));
  const server = spawn(process.execPath,["app/serve.mjs"],{env:{...process.env,PORT:"18766",MINDSTASH_DATA_DIR:directory},stdio:["ignore","pipe","pipe"]});
  let browser, phone, phoneSession, phonePage;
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
    const a = await device();
    let b;
    if (process.env.PHONE_CDP_PORT) {
      phone=await chromium.connectOverCDP("http://127.0.0.1:"+process.env.PHONE_CDP_PORT);
      b=phonePage=await phone.contexts()[0].newPage();
      await b.goto("http://localhost:18766");
      // This origin is reserved for the disposable test server.
      await b.evaluate(()=>localStorage.clear());await b.reload();
      await b.evaluate(()=>setTab("You"));
      await b.getByText("Sync notes and saved ideas",{exact:true}).evaluate(el=>el.click());
      phoneSession=await b.context().newCDPSession(b);await phoneSession.send("Network.enable");
    } else b=await device();
    const offline=async value=>phoneSession
      ? phoneSession.send("Network.emulateNetworkConditions",{offline:value,latency:0,downloadThroughput:value?0:-1,uploadThroughput:value?0:-1})
      : b.context().setOffline(value);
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
    await offline(true); await note(b,"Phone edit"); await sync(b);
    assert.equal(await b.evaluate(()=>readList("notes",[])[0][1]),"Phone edit");
    await note(a,"Laptop edit"); await sync(a); await offline(false);
    await sync(b); await b.getByLabel(/This device.*Phone edit/).check(); await sync(b); await sync(a);
    assert.equal(await a.evaluate(()=>readList("notes",[])[0][1]),"Phone edit");
    await b.evaluate(()=>writeList("notes",[])); await sync(b); await sync(a); await sync(a);
    assert.deepEqual(await a.evaluate(()=>readList("notes",[])),[]);
    await a.evaluate(()=>importDocument({name:"paired.txt",file:new File(["Offline source fixture"],"paired.txt"),pdf:false}));
    const include = page => page.getByRole("checkbox",{name:"Include imported ideas and documents in this sync"}).check();
    await include(a); await sync(a); await sync(b);
    assert.equal(await b.evaluate(async()=>(await documentOperation("readonly",s=>s.getAll())).length),0);
    await include(b); await sync(b);
    assert.equal(await b.evaluate(async()=>(await documentOperation("readonly",s=>s.getAll()))[0].file.text()),"Offline source fixture");
    await b.evaluate(()=>documentOperation("readwrite",s=>s.clear()));await sync(b);await sync(a);
    assert.equal(await a.evaluate(async()=>(await documentOperation("readonly",s=>s.getAll())).length),0);
    await a.evaluate(()=>addPassageCard("Library fixture","Five seedlings opened this week.","Garden log"));
    await sync(a);
    await Promise.all([b.waitForEvent("domcontentloaded"),b.getByRole("button",{name:"Sync now"}).click()]);
    await b.waitForFunction(()=>readList("personal-cards",[]).some(card=>card.title==="Library fixture"));
    const imported=await b.evaluate(()=>readList("personal-cards",[]).find(card=>card.title==="Library fixture"));
    assert.equal(imported.body,"Five seedlings opened this week.");
    assert.ok(await b.evaluate(key=>readList("saved",[]).includes(key),imported.key));
    const rejected = await fetch("http://localhost:18766/api/sync",{method:"POST",headers:{Origin:"https://example.invalid","Content-Type":"application/json"},body:"{}"});
    assert.equal(rejected.status,403);
    console.log("Passed two-profile SQLite sync, offline edits, conflict resolution, deletion, retry and origin check.");
  } finally {
    if (phoneSession) {await phoneSession.send("Network.emulateNetworkConditions",{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});await phoneSession.detach();}
    if (phonePage) await phonePage.close();
    if (phone) await phone.close();
    if (browser) await browser.close();
    if (server.exitCode===null) { const exit=new Promise(resolve=>server.once("exit",resolve));server.kill();await exit; }
    await fs.rm(directory,{recursive:true,force:true});
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
