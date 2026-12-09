import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

let database;
function openVaults() {
  if (database) return database;
  const folder = process.env.MINDSTASH_DATA_DIR || join(homedir(),".mindstash");
  mkdirSync(folder,{recursive:true,mode:0o700});
  database = new DatabaseSync(join(folder,"reading-sync.sqlite"));
  database.exec("PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS vaults (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, content TEXT NOT NULL)");
  database.exec("CREATE TABLE IF NOT EXISTS attachments (vault TEXT NOT NULL, digest TEXT NOT NULL, bytes BLOB NOT NULL, PRIMARY KEY(vault,digest))");
  return database;
}

export async function syncReading(req,res,port) {
  const reply = (status,body) => res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}).end(JSON.stringify(body));
  const host = req.headers.host;
  const peer = req.socket.remoteAddress?.replace(/^::ffff:/,"");
  if (!["127.0.0.1","::1"].includes(peer) || !["localhost:"+port,"127.0.0.1:"+port].includes(host) || req.headers.origin !== "http://"+host) return reply(403,{error:"Use the private localhost connection for sync."});
  if (req.url === "/api/sync/blob") {
    if (req.method!=="POST") return reply(405,{error:"Expected POST."});
    const key=req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1], digest=req.headers["x-content-sha256"];
    if (!key || typeof digest!=="string" || !/^[a-f0-9]{64}$/.test(digest)) return reply(400,{error:"Invalid attachment request."});
    const vault=createHash("sha256").update(key).digest("hex"), db=openVaults();
    if (!db.prepare("SELECT 1 FROM vaults WHERE id=?").get(vault)) return reply(404,{error:"Pairing code not found."});
    if (req.headers["x-attachment-action"]==="read") {
      const row=db.prepare("SELECT bytes FROM attachments WHERE vault=? AND digest=?").get(vault,digest);
      if (!row) return reply(404,{error:"Attachment unavailable."});
      return res.writeHead(200,{"Content-Type":"application/octet-stream","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}).end(Buffer.from(row.bytes));
    }
    if (req.headers["content-type"]!=="application/octet-stream" || req.headers["x-attachment-action"]!=="write") return reply(400,{error:"Expected document bytes."});
    const parts=[];let length=0;
    for await (const part of req) {
      length+=part.length;
      if(length>10000000) return reply(413,{error:"Document exceeds 10 MB."});
      parts.push(part);
    }
    const bytes=Buffer.concat(parts);
    if (!length || createHash("sha256").update(bytes).digest("hex")!==digest) return reply(400,{error:"Document checksum mismatch."});
    db.prepare("INSERT OR IGNORE INTO attachments VALUES(?,?,?)").run(vault,digest,bytes);
    return reply(200,{saved:true});
  }
  if (req.method !== "POST" || req.headers["content-type"] !== "application/json") return reply(400,{error:"Expected JSON."});
  const parts=[]; let size=0;
  for await (const part of req) {
    size+=part.length;
    if (size>2000000) return reply(413,{error:"Reading changes exceed the sync limit."});
    parts.push(part);
  }
  let request;
  try {request=JSON.parse(Buffer.concat(parts).toString("utf8"));} catch {return reply(400,{error:"Invalid JSON."});}
  if (!request || typeof request!=="object") return reply(400,{error:"Invalid request."});
  try {
    const db=openVaults();
    const key=request.create===true ? randomBytes(32).toString("hex") : request.key;
    if (typeof key!=="string" || !/^[a-f0-9]{64}$/.test(key)) return reply(400,{error:"Enter the full pairing code."});
    const id=createHash("sha256").update(key).digest("hex");
    if (request.create===true) {
      db.prepare("INSERT INTO vaults VALUES (?,0,'{}')").run(id);
      return reply(201,{key});
    }
    const read=()=>db.prepare("SELECT revision,content FROM vaults WHERE id=?").get(id);
    const current=read();
    if (!current) return reply(404,{error:"Pairing code not found."});
    if (request.state===undefined) return reply(200,{revision:current.revision,state:JSON.parse(current.content)});
    if (!Number.isSafeInteger(request.revision) || !request.state || Array.isArray(request.state) || typeof request.state!=="object" ||
        !Object.values(request.state).every(value=>typeof value==="string" && value.length<=100000)) return reply(400,{error:"Invalid reading changes."});
    const content=JSON.stringify(request.state);
    if (current.content===content) return reply(200,{revision:current.revision});
    const attachmentHashes = state => new Set(Object.entries(state).filter(([key])=>key.startsWith("doc/")).map(([,json])=>JSON.parse(json).digest));
    let keep;
    try {keep=attachmentHashes(request.state);} catch {return reply(400,{error:"Invalid document metadata."});}
    db.exec("BEGIN IMMEDIATE");
    try {
      const result=db.prepare("UPDATE vaults SET revision=revision+1,content=? WHERE id=? AND revision=?").run(content,id,request.revision);
      if(!result.changes) {db.exec("ROLLBACK");return reply(409,{error:"Another device synced. Retry to merge its changes."});}
      const has=db.prepare("SELECT 1 FROM attachments WHERE vault=? AND digest=?");
      for(const digest of keep) {
        if(typeof digest!=="string" || !/^[a-f0-9]{64}$/.test(digest) || !has.get(id,digest)) {
          db.exec("ROLLBACK");return reply(409,{error:"A document has not finished uploading. Retry sync."});
        }
      }
      for(const digest of attachmentHashes(JSON.parse(current.content))) {
        if(!keep.has(digest)) db.prepare("DELETE FROM attachments WHERE vault=? AND digest=?").run(id,digest);
      }
      db.exec("COMMIT");
    } catch(error){db.exec("ROLLBACK");throw error;}
    return reply(200,{revision:request.revision+1});
  } catch {return reply(503,{error:"Sync storage unavailable. Your device copy is still available."});}
}
