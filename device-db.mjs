import sqlite3InitModule from "./vendor/sqlite/index.mjs";

self.onmessage = async event => {
  let db, pool;
  try {
    const sqlite = await sqlite3InitModule({print:()=>{},printErr:()=>{}});
    pool = await sqlite.installOpfsSAHPoolVfs({name:"mindstash-private",initialCapacity:4});
    db = new pool.OpfsSAHPoolDb("/reader.sqlite3");
    db.exec("CREATE TABLE IF NOT EXISTS reading (field TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS metadata (id INTEGER PRIMARY KEY CHECK(id=1), saved TEXT NOT NULL)");
    let result;
    if (event.data.type === "save") {
      db.transaction(()=>{
        db.exec("DELETE FROM reading");
        for (const [field,value] of Object.entries(event.data.state)) {
          db.exec({sql:"INSERT INTO reading VALUES(?,?)",bind:[field,JSON.stringify(value)]});
        }
        db.exec({sql:"INSERT OR REPLACE INTO metadata VALUES(1,?)",bind:[new Date().toISOString()]});
      });
      result = {saved:db.selectValue("SELECT saved FROM metadata WHERE id=1")};
    } else if (event.data.type === "read") {
      const saved=db.selectValue("SELECT saved FROM metadata WHERE id=1");
      if (!saved) throw Error("Save a device checkpoint first.");
      const state=Object.fromEntries(db.selectArrays("SELECT field,value FROM reading").map(([field,text])=>[field,JSON.parse(text)]));
      result={saved,state};
    } else throw Error("Unknown checkpoint operation.");
    self.postMessage({result});
  } catch(error) {
    self.postMessage({error:error.message || "Device storage unavailable."});
  } finally {if(db) db.close();if(pool) pool.pauseVfs();self.close();}
};
