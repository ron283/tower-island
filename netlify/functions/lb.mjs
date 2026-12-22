// Tower Island – friends board API (Netlify Function + Netlify Blobs)
// POST /.netlify/functions/lb   body: {id,k,n,s,b,d,dd,a}  -> saves the player's public record
// GET  /.netlify/functions/lb?ids=a,b,c                   -> returns the records of those ids
import { getStore } from "@netlify/blobs";
import { board } from "../../lib/core.mjs";

export default async (req) => board(req, getStore("tower-island-lb"), getStore("tower-island-keys"));
