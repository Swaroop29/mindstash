import { syncReading } from "./sync.mjs";
import { discover } from "./discover.mjs";
import { answerFromDocument } from "./answer.mjs";
import http from "node:http";
import { readFile } from "node:fs/promises";

const routes = new Map([
  ["/manifest.webmanifest", ["./manifest.webmanifest", "application/manifest+json"]],
  ["/icons/mindstash-192.png", ["./icons/mindstash-192.png", "image/png"]],
  ["/icons/mindstash-512.png", ["./icons/mindstash-512.png", "image/png"]],
  ["/vendor/pdf.min.mjs", ["../node_modules/pdfjs-dist/build/pdf.min.mjs","text/javascript"]],
  ["/vendor/pdf.worker.min.mjs", ["../node_modules/pdfjs-dist/build/pdf.worker.min.mjs","text/javascript"]],
  ["/offline.js", ["./offline.js", "text/javascript"]],
  ["/vendor/fsrs.js", ["../node_modules/ts-fsrs/dist/index.umd.js","text/javascript"]],
  ["/library.js", ["./library.js", "text/javascript"]],
  ["/", ["./index.html", "text/html; charset=utf-8"]],
  ["/mindstash-ui.html", ["./index.html", "text/html; charset=utf-8"]],
  ["/assets/featured-steps.webp", ["./featured-steps.webp", "image/webp"]],
  ["/assets/idea-covers.webp", ["./idea-covers.webp", "image/webp"]],
  ["/index.html", ["./index.html", "text/html; charset=utf-8"]],
  ["/assets/featured-steps.png", ["../docs/prototypes/assets/featured-steps.png", "image/png"]],
  ["/assets/idea-covers.png", ["../docs/prototypes/assets/idea-covers.png", "image/png"]]
]);
routes.set("/assets/rich-dad-poor-dad.webp", ["./rich-dad-poor-dad.webp", "image/webp"]);
routes.set("/assets/atomic-habits.webp", ["./atomic-habits.webp", "image/webp"]);
routes.set("/assets/elements-of-computing-systems.webp", ["./elements-of-computing-systems.webp", "image/webp"]);
routes.set("/device-db.mjs",["./device-db.mjs","text/javascript"]);
for (const name of ["index.mjs","sqlite3.wasm","sqlite3-opfs-async-proxy.js"]) {
  routes.set("/vendor/sqlite/"+name,["../node_modules/@sqlite.org/sqlite-wasm/dist/"+name,name.endsWith(".wasm")?"application/wasm":"text/javascript"]);
}
routes.set("/covers/index.json",["./covers/index.json","application/json"]);
for (const key of JSON.parse(await readFile(new URL("./covers/index.json",import.meta.url),"utf8"))) routes.set("/covers/"+key+".webp",["./covers/"+key+".webp","image/webp"]);
const port = Number(process.env.PORT || 8766);
http.createServer(async (req, res) => {
  if (req.url === "/api/sync" || req.url === "/api/sync/blob") { try { await syncReading(req,res,port); } catch { res.destroy(); } return; }
  if (req.url === "/api/discover/nasa") { await discover(req,res); return; }
  if (req.url === "/api/answer") { try { await answerFromDocument(req,res,port); } catch { res.destroy(); } return; }
  const route = routes.get(req.url.split("?")[0]);
  if (!route || req.method !== "GET") { res.writeHead(404).end(); return; }
  try {
    const bytes = await readFile(new URL(route[0], import.meta.url));
    res.writeHead(200, {"Content-Type": route[1], "Cache-Control": "no-cache"}).end(bytes);
  } catch { res.writeHead(500).end("Unable to load resource"); }
}).listen(port, "0.0.0.0", () => console.log("MindStash listening on port", port));
