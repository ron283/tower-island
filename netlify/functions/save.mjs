// Tower Island – cloud save (Netlify Function + Netlify Blobs)
// POST /.netlify/functions/save  body: {id,k,data}  -> stores the player's progress
// GET  /.netlify/functions/save?id=..&k=..         -> returns it (only with the right secret key)
import { getStore } from "@netlify/blobs";
import { cloud } from "../../lib/core.mjs";

export default async (req) => cloud(req, getStore("tower-island-saves"), getStore("tower-island-keys"));
