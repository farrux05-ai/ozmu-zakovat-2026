// Lokal server: node server/lokal.mjs [port] [--namuna]
// Ma'lumot: server/.malumot/ (git'ga tushmaydi). --namuna: to'qima qatnashchilar bilan alohida baza, ilovani ko'rib chiqish uchun.
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerHooks } from "node:module";

const BU = dirname(fileURLToPath(import.meta.url)), ILOVA = join(BU, "..", "ilova");
// mantiq.js Supabase'da umumiy.js bilan yonma-yon turadi; lokalda u ilova/ ichida
registerHooks({ resolve: (s, c, n) => n(s === "./umumiy.js" && (c.parentURL || "").includes("/server/") ? new URL("../ilova/umumiy.js", import.meta.url).href : s, c) });
const { sorov, yangiKod } = await import("./mantiq.js");

export function baza(fayl = ":memory:") {
  const d = new DatabaseSync(fayl);
  d.exec(`create table if not exists ishtirokchi(id text primary key, rol text, nom text, telefon text, manzil text, lat real, lng real, kod text unique, faol int);
    create table if not exists idish(id text primary key, manba text, toifa text, litr real, tara real, faol int);
    create table if not exists sozlama(kalit text primary key, qiymat text);
    create table if not exists voqea(n integer primary key autoincrement, id text unique, vaqt int, kelgan int, kim text, tur text, manba text, oluvchi text, data text);`);
  const voq = r => ({ ...r, data: JSON.parse(r.data) }), bul = r => ({ ...r, faol: !!r.faol });
  const db = {
    ishtirokchilar: async () => d.prepare("select * from ishtirokchi order by id").all().map(bul),
    idishlar: async () => d.prepare("select * from idish order by id").all().map(bul),
    sozlama: async () => Object.fromEntries(d.prepare("select * from sozlama").all().map(x => [x.kalit, JSON.parse(x.qiymat)])),
    voqealar: async (n, lim) => d.prepare("select * from voqea where n>? order by n limit ?").all(n, lim).map(voq),
    voqeaOl: async ids => ids.length ? d.prepare(`select * from voqea where id in (${ids.map(() => "?")})`).all(...ids).map(voq) : [],
    qosh: async q => { const s = d.prepare("insert or ignore into voqea(id,vaqt,kelgan,kim,tur,manba,oluvchi,data) values(?,?,?,?,?,?,?,?)"); for (const v of q) s.run(v.id, v.vaqt, v.kelgan, v.kim, v.tur, v.manba, v.oluvchi, JSON.stringify(v.data)); },
    saqla: async (j, r) => { const x = { ...r }; if ("faol" in x) x.faol = +x.faol; if (j === "sozlama") x.qiymat = JSON.stringify(x.qiymat);
      const k = Object.keys(x); d.prepare(`insert or replace into ${j}(${k}) values(${k.map(() => "?")})`).run(...k.map(y => x[y] ?? null)); },
  };
  return db;
}
export async function birinchi(db) {                 // birinchi ishga tushishda bitta boshqaruv havolasi ochiladi
  const bor = (await db.ishtirokchilar()).find(x => x.rol === "boshqaruv" && x.faol);
  if (bor) return bor.kod;
  const kod = yangiKod(); await db.saqla("ishtirokchi", { id: "B1", rol: "boshqaruv", nom: "Boshqaruv", telefon: "", manzil: "", lat: null, lng: null, kod, faol: true });
  return kod;
}
export async function namuna(db, kod) {               // TO'QIMA qatnashchilar: haqiqiy restoran, to'yxona, ferma emas
  const b = async (nima, data) => { const x = (await sorov(db, { kod, boshqar: { nima, data } })).json; if (x.boshXato) throw new Error(x.boshXato); return x; };
  if ((await db.ishtirokchilar()).length === 1) {
    await b("ishtirokchi", { rol: "restoran", nom: "Namuna restoran", lat: 41.3111, lng: 69.2797 }); await b("ishtirokchi", { rol: "toyxona", nom: "Namuna to'yxona", lat: 41.2858, lng: 69.2163 });
    await b("ishtirokchi", { rol: "fermer", nom: "Namuna ferma", lat: 41.12, lng: 69.06 }); await b("ishtirokchi", { rol: "yiguvchi", nom: "Namuna haydovchi" });
    for (const [manba, litr, tara] of [["R1", 30, 1.5], ["T1", 50, 2]]) for (const toifa of ["non", "sabzavot", "ovqat"]) await b("idish", { manba, toifa, litr, tara });
  }
  return (await db.ishtirokchilar()).map(x => [x.nom, x.kod]);
}
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2" };
export function server(db) {
  return createServer(async (q, r) => {
    const yol = new URL(q.url, "http://x").pathname;
    if (yol === "/api") {
      if (q.method !== "POST") { r.writeHead(405).end(); return; }
      let b = ""; for await (const x of q) { b += x; if (b.length > 2e5) { r.writeHead(413).end(); return; } }
      let j; try { const s = await sorov(db, JSON.parse(b)); j = s; } catch (e) { console.error(e); j = { status: 500, json: { xato: "Server xatosi" } }; }
      r.writeHead(j.status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }).end(JSON.stringify(j.json)); return;
    }
    const f = normalize(join(ILOVA, yol.endsWith("/") ? yol + "index.html" : yol));
    if (!f.startsWith(normalize(ILOVA)) || !existsSync(f) || !extname(f)) { r.writeHead(404).end("topilmadi"); return; }
    r.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream", "cache-control": "no-cache" }).end(readFileSync(f));
  });
}
if (process.argv[1] && normalize(process.argv[1]) === normalize(fileURLToPath(import.meta.url))) {
  const nam = process.argv.includes("--namuna"), port = +process.argv.slice(2).find(x => /^\d+$/.test(x)) || 5210, papka = join(BU, ".malumot"); mkdirSync(papka, { recursive: true });
  const db = baza(process.env.YEMISH_BAZA || join(papka, nam ? "namuna.db" : "yemish.db")), kod = await birinchi(db);
  const havola = nam ? await namuna(db, kod) : [["Boshqaruv", kod]];
  server(db).listen(port, "0.0.0.0", () => {
    const ip = Object.values(networkInterfaces()).flat().filter(x => x.family === "IPv4" && !x.internal).map(x => x.address);
    for (const [nom, k] of havola) console.log(`${nom.padEnd(18)} http://localhost:${port}/#k=${k}`);
    ip.forEach(x => console.log(`Shu Wi-Fi'dagi telefondan: localhost o'rniga ${x}`));
  });
}
