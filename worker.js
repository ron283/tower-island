// Cloudflare Worker: serves the game files and the /api/* server (friends board + cloud save).
import { board, cloud, json } from "./lib/core.mjs";
import { d1store } from "./lib/d1.mjs";

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/lb" || path === "/api/save") {
      if (!env.DB) return json({ error: "no database" }, 503);
      const keys = d1store(env.DB, "keys");
      return path === "/api/lb"
        ? board(request, d1store(env.DB, "lb"), keys)
        : cloud(request, d1store(env.DB, "saves"), keys);
    }
    return env.ASSETS.fetch(request);
  },
};
