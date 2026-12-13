// Supabase Edge Function "yemish". Yonida mantiq.js va umumiy.js turadi (server/mantiq.js, ilova/umumiy.js nusxalari).
// Kirish har qatnashchining shaxsiy kodi bilan tekshiriladi, shuning uchun verify_jwt = false.
import { sorov } from "./mantiq.js";

const URL_ = Deno.env.get("SUPABASE_URL") + "/rest/v1/";
const KALIT = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";
const SARLAVHA: Record<string, string> = KALIT.startsWith("sb_") ? { apikey: KALIT } : { apikey: KALIT, authorization: "Bearer " + KALIT };   // yangi sb_ kalitlar faqat apikey da
const rest = async (yol: string, q: RequestInit = {}) => {
  const r = await fetch(URL_ + yol, { ...q, headers: { ...SARLAVHA, "content-type": "application/json", ...(q.headers || {}) } });
  if (!r.ok) throw new Error(`baza ${r.status}: ${await r.text()}`);
  const t = await r.text();   // yangilashda baza bo'sh javob qaytaradi (200, tanasiz): r.json() xato beradi
  return t ? JSON.parse(t) : null;
};
const yoz = (jadval: string, qator: unknown, kalit: string, usul: string) => rest(`${jadval}?on_conflict=${kalit}`, { method: "POST", body: JSON.stringify(qator), headers: { prefer: `resolution=${usul},return=minimal` } });
const KALITI: Record<string, string> = { ishtirokchi: "id", idish: "id", sozlama: "kalit" };
const db = {
  ishtirokchilar: () => rest("ishtirokchi?select=*&order=id"),
  idishlar: () => rest("idish?select=*&order=id"),
  sozlama: async () => Object.fromEntries((await rest("sozlama?select=*")).map((x: { kalit: string; qiymat: unknown }) => [x.kalit, x.qiymat])),
  voqealar: (n: number, lim: number) => rest(`voqea?select=*&n=gt.${n}&order=n&limit=${lim}`),
  voqeaOl: (ids: string[]) => ids.length ? rest(`voqea?select=*&id=in.(${ids.join(",")})`) : Promise.resolve([]),   // idlar mantiq.js da tekshirilgan: faqat harf, raqam, chiziqcha
  qosh: (q: unknown[]) => yoz("voqea", q, "id", "ignore-duplicates"),
  saqla: (j: string, r: unknown) => yoz(j, r, KALITI[j], "merge-duplicates"),
};
const BOSH = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS", "access-control-max-age": "86400", "cache-control": "no-store" };

Deno.serve(async (q: Request) => {
  if (q.method === "OPTIONS") return new Response(null, { status: 204, headers: BOSH });
  if (q.method !== "POST") return Response.json({ xato: "Faqat POST" }, { status: 405, headers: BOSH });
  try {
    const t = await q.text(); if (t.length > 2e5) return Response.json({ xato: "So'rov katta" }, { status: 413, headers: BOSH });
    const { status, json } = await sorov(db, JSON.parse(t)); return Response.json(json, { status, headers: BOSH });
  } catch (e) { console.error(e); return Response.json({ xato: "Server xatosi" }, { status: 500, headers: BOSH }); }
});
