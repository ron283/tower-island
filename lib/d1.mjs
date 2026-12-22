// Key-value store on top of Cloudflare D1, with the same small interface the core logic uses.
let ready = null;
function init(db) {
  if (!ready) ready = db.prepare("CREATE TABLE IF NOT EXISTS kv (ns TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (ns, k))").run().catch((e) => { ready = null; throw e; });
  return ready;
}
export function d1store(db, ns) {
  return {
    async get(k, o) {
      await init(db);
      const r = await db.prepare("SELECT v FROM kv WHERE ns = ? AND k = ?").bind(ns, String(k)).first();
      if (!r) return null;
      return o && o.type === "json" ? JSON.parse(r.v) : r.v;
    },
    async set(k, v) {
      await init(db);
      await db.prepare("INSERT OR REPLACE INTO kv (ns, k, v) VALUES (?, ?, ?)").bind(ns, String(k), String(v)).run();
    },
    async setJSON(k, v) { return this.set(k, JSON.stringify(v)); },
  };
}
