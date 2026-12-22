// Shared logic for Tower Island server functions (friends board + cloud save).
// Kept free of Netlify imports so it can be tested on its own.

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const ID = /^[a-z0-9]{4,16}$/;
export const KEY = /^[0-9a-f]{24}$/;
const sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)))), (b) => b.toString(16).padStart(2, "0")).join("");

// Each player id is claimed by the first secret key that writes to it.
// Later writes must use the same key, so nobody can overwrite someone else's record.
export async function auth(keys, id, k, { allowLegacy = false } = {}) {
  const stored = await keys.get("k:" + id, { type: "text" }).catch(() => null);
  if (!k) return allowLegacy && !stored;
  if (!KEY.test(String(k))) return false;
  if (!stored) { await keys.set("k:" + id, await sha(k)); return true; }
  return stored === (await sha(k));
}

const clean = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
const cleanName = (n) => String(n || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 16) || "?";

export async function board(req, store, keys) {
  if (req.method === "POST") {
    let o;
    try { o = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    if (!o || !ID.test(String(o.id))) return json({ error: "bad id" }, 400);
    if (!(await auth(keys, String(o.id), o.k, { allowLegacy: true }))) return json({ error: "forbidden" }, 403);
    const rec = {
      id: String(o.id), n: cleanName(o.n), s: clean(o.s, 210), b: clean(o.b, 100000),
      d: clean(o.d, 100000), dd: clean(o.dd, 100000), a: clean(o.a, 60), t: Date.now(),
    };
    const old = await store.get(rec.id, { type: "json" }).catch(() => null);
    if (old && Date.now() - (old.t || 0) < 20000) return json({ ok: true, throttled: true });
    if (old) { rec.s = Math.max(rec.s, old.s || 0); rec.b = Math.max(rec.b, old.b || 0); rec.a = Math.max(rec.a, old.a || 0); }
    await store.setJSON(rec.id, rec);
    return json({ ok: true });
  }
  if (req.method === "GET") {
    const ids = (new URL(req.url).searchParams.get("ids") || "")
      .split(",").map((s) => s.trim()).filter((s) => ID.test(s)).slice(0, 50);
    const out = [];
    for (const id of ids) { const r = await store.get(id, { type: "json" }).catch(() => null); if (r) out.push(r); }
    return json(out);
  }
  return json({ error: "method" }, 405);
}

const MAX_SAVE = 400000; // characters of saved progress
export async function cloud(req, saves, keys) {
  if (req.method === "POST") {
    let o;
    try { o = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    if (!o || !ID.test(String(o.id)) || !KEY.test(String(o.k))) return json({ error: "bad id" }, 400);
    if (typeof o.data !== "string" || o.data.length > MAX_SAVE) return json({ error: "bad data" }, 400);
    try { const d = JSON.parse(o.data); if (!d || typeof d !== "object" || Array.isArray(d)) throw 0; } catch { return json({ error: "bad data" }, 400); }
    if (!(await auth(keys, String(o.id), o.k))) return json({ error: "forbidden" }, 403);
    const old = await saves.get(String(o.id), { type: "json" }).catch(() => null);
    if (old && Date.now() - (old.t || 0) < 10000) return json({ ok: true, throttled: true, t: old.t });
    const t = Date.now();
    await saves.setJSON(String(o.id), { t, data: o.data });
    return json({ ok: true, t });
  }
  if (req.method === "GET") {
    const u = new URL(req.url), id = u.searchParams.get("id") || "", k = u.searchParams.get("k") || "";
    if (!ID.test(id) || !KEY.test(k)) return json({ error: "bad id" }, 400);
    const stored = await keys.get("k:" + id, { type: "text" }).catch(() => null);
    if (!stored || stored !== (await sha(k))) return json({ error: "not found" }, 404);
    const r = await saves.get(id, { type: "json" }).catch(() => null);
    if (!r) return json({ error: "not found" }, 404);
    return json(r);
  }
  return json({ error: "method" }, 405);
}
