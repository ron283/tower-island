// Cloudflare Pages Function: friends board  (GET /api/lb?ids=..  POST /api/lb)
import { board, json } from "../../lib/core.mjs";
import { d1store } from "../../lib/d1.mjs";
export async function onRequest({ request, env }) {
  if (!env.DB) return json({ error: "no database" }, 503);
  return board(request, d1store(env.DB, "lb"), d1store(env.DB, "keys"));
}
