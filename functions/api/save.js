// Cloudflare Pages Function: cloud save  (GET /api/save?id=..&k=..  POST /api/save)
import { cloud, json } from "../../lib/core.mjs";
import { d1store } from "../../lib/d1.mjs";
export async function onRequest({ request, env }) {
  if (!env.DB) return json({ error: "no database" }, 503);
  return cloud(request, d1store(env.DB, "saves"), d1store(env.DB, "keys"));
}
