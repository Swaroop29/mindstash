const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");

async function run(){
  const browser=await chromium.launch({channel:"msedge"});
  try {
    const context=await browser.newContext({serviceWorkers:"block"});
    const p=await context.newPage();
    await p.route("https://reading.example/**",route=>{
      const path=new URL(route.request().url()).pathname;
      const content={
        "/unsupported":["application/octet-stream","fixture"],
        "/story":["text/html","<article><h1>Garden journal</h1><p>The gardener counted five green shoots.</p></article>"],
        "/rss":["application/rss+xml","<rss><channel><item><title>Garden journal</title><link>https://reading.example/story</link></item><item><title>Same link</title><link>https://reading.example/story#intro</link></item></channel></rss>"],
        "/broken":["application/xml","<bad>"]
      }[path];
      return route.fulfill({contentType:content[0],body:content[1]});
    });
    const tab=name=>p.locator('#desktop-nav [data-tab="'+name+'"]').click();
    await p.goto("http://localhost:8766");await tab("Library");
    const importFrom=async path=>{
      const details=p.locator("details").filter({has:p.getByLabel("Public article URL")});
      if(!await details.evaluate(el=>el.open)) await details.locator("summary").click();
      await p.getByLabel("Public article URL").fill("https://reading.example/"+path);
      await p.getByRole("button",{name:"Import article",exact:true}).click();
    };
    await importFrom("unsupported");await p.getByText("Choose an HTML, plain text or Markdown article.",{exact:true}).first().waitFor();
    await importFrom("story");await p.getByRole("button",{name:"Garden journal"}).waitFor();await importFrom("story");
    await p.waitForFunction(()=>readList("import-history",[])[0]?.outcome==="Already in library");
    assert.equal(await p.evaluate(async()=>(await documentOperation("readonly",s=>s.getAll())).length),1);
    const imported=await p.evaluate(async()=>{
      const [doc]=await documentOperation("readonly",s=>s.getAll());
      return {url:doc.sourceUrl,text:await doc.file.text()};
    });
    assert.equal(imported.url,"https://reading.example/story");
    assert.match(imported.text,/five green shoots/);
    await tab("Explore");const addr=p.getByLabel("Public RSS or Atom feed URL");
    await addr.fill("https://reading.example/broken");await p.getByRole("button",{name:"Read feed"}).click();
    await p.getByText("Choose a valid RSS or Atom feed.").waitFor();
    await addr.fill("https://reading.example/rss");await p.getByRole("button",{name:"Read feed"}).click();
    await p.getByRole("link",{name:"Garden journal"}).waitFor();
    assert.equal(await p.getByRole("button",{name:"Save source"}).count(),1);
    console.log("Passed public URL import, attribution, repeated source, persistent status, malformed RSS and duplicate feed links.");
  } finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
