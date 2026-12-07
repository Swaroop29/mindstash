let feedCache;
export async function discover(req, res) {
  if (req.method !== "GET") {res.writeHead(405).end();return;}
  try {
    if (!feedCache || Date.now()-feedCache.time > 900000) {
      const feed = await fetch("https://www.nasa.gov/news-release/feed/", {redirect:"error",signal:AbortSignal.timeout(12000)});
      if (!feed.ok) throw Error();
      const chunks = []; let size = 0;
      for await (const chunk of feed.body) {
        size += chunk.length;
        if (size > 2000000) throw Error();
        chunks.push(chunk);
      }
      feedCache = {time:Date.now(),xml:Buffer.concat(chunks).toString("utf8")};
    }
    res.writeHead(200,{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}).end(feedCache.xml);
  } catch { res.writeHead(503).end("Feed unavailable"); }
}
