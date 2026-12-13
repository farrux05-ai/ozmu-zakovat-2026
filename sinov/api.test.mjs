// node sinov/api.test.mjs     Ma'lumotlar to'qima (sinov uchun), haqiqiy qatnashchilar emas.
import test from "node:test";
import assert from "node:assert/strict";
import { baza, birinchi } from "../server/lokal.mjs";
import * as U from "../ilova/umumiy.js";
const { sorov } = await import("../server/mantiq.js");

const T0 = U.sanaMs("2026-12-12", 21);      // 21:00, Toshkent
let t = T0; const dq = n => (t += n * 60e3);
const id = () => crypto.randomUUID();

async function tayyor() {
  t = T0;
  const db = baza(), B = await birinchi(db);
  const chaqir = async (kod, x = {}) => (await sorov(db, { kod, keyin: 0, ...x }, t));
  const bosh = async (nima, data) => { const r = await chaqir(B, { boshqar: { nima, data } }); assert.equal(r.json.boshXato, null, r.json.boshXato); return r.json; };
  await bosh("ishtirokchi", { rol: "restoran", nom: "Sinov restoran", telefon: "+998 00 000 00 01", lat: 41.31, lng: 69.28 });
  await bosh("ishtirokchi", { rol: "toyxona", nom: "Sinov to'yxona", lat: 41.28, lng: 69.21 });
  await bosh("ishtirokchi", { rol: "fermer", nom: "Sinov fermer", lat: 41.11, lng: 69.05 });
  let j = await bosh("ishtirokchi", { rol: "yiguvchi", nom: "Sinov haydovchi" });
  for (const m of ["R1", "T1"]) for (const toifa of U.TOIFALAR) j = await bosh("idish", { manba: m, toifa, litr: 30, tara: 1.5 });
  const K = Object.fromEntries(j.ishtirokchilar.map(x => [x.id, x.kod]));
  const yoz = async (kim, tur, data = {}, q = {}) => { const v = { id: id(), vaqt: t, tur, data, ...q }; const r = await chaqir(K[kim], { yangi: [v] }); return { ...r.json.natija[0], v }; };
  const ok = async (...a) => { const r = await yoz(...a); assert.ok(r.ok, r.sabab); return r.v; };
  const yoq = async (...a) => { const r = await yoz(...a); assert.equal(r.ok, false, "rad etilishi kerak edi: " + JSON.stringify(a)); return r.sabab; };
  const H = async kim => U.holat((await chaqir(K[kim])).json);
  return { db, B, K, chaqir, bosh, yoz, ok, yoq, H };
}

test("to'liq qatnov: restoran + to'yxona → mashina → fermer", async () => {
  const s = await tayyor(), q = id();
  await s.bosh("sozlama", { narx: 800 });
  await s.ok("F1", "buyurtma", { kg: 60, toifalar: ["non", "sabzavot", "ovqat"] });
  await s.ok("B1", "tolov", { summa: 50000, usul: "naqd" }, { oluvchi: "F1" });
  await s.ok("R1", "toldi", { idish: "R1-N1", daraja: 100 }); await s.ok("R1", "toldi", { idish: "R1-O1", daraja: 50 });
  await s.ok("T1", "toy", { sana: "2026-12-12", payt: "kechki", mehmon: 200 });
  await s.ok("T1", "toldi", { idish: "T1-O1", daraja: 100 }); dq(60);
  let h = await s.H("Y1");
  assert.deepEqual(Object.values(h.idish).filter(b => b.holat === "tola").map(b => b.id).sort(), ["R1-N1", "R1-O1", "T1-O1"]);
  assert.equal(U.bashorat(h, h.idish["R1-O1"]).kg, 7.5);
  await s.ok("Y1", "qatnov_boshlandi", { qatnov: q });
  assert.ok((await s.H("R1")).faolQatnov, "restoran mashina chiqqanini ko'radi");
  await s.ok("Y1", "olindi", { idish: "R1-N1", qatnov: q, daraja: 100, brutto: 9.5 }); await s.ok("Y1", "olindi", { idish: "R1-O1", qatnov: q, daraja: 50, brutto: 11 });
  await s.ok("Y1", "olindi", { idish: "T1-O1", qatnov: q, daraja: 100, brutto: 25.5 });
  h = await s.H("Y1");
  assert.deepEqual(U.yuk(h.faolQatnov), { non: 8, sabzavot: 0, ovqat: 33.5 });
  const tq = U.taqsim(h, U.yuk(h.faolQatnov), [h.kim.F1]); assert.deepEqual(tq.F1, { non: 8, ovqat: 33.5 });
  const jo = await s.ok("Y1", "jonatildi", { qatnov: q, toifalar: tq.F1, mashina: "01 A 000 AA" }, { oluvchi: "F1" }); dq(50);
  assert.equal(U.yig(Object.values(U.yuk((await s.H("Y1")).faolQatnov))), 0, "mashina bo'shadi");
  h = await s.H("F1"); assert.equal(h.jonatmalar[0].kg, 41.5); assert.equal(h.jonatmalar[0].qabul, null);
  await s.ok("F1", "qabul", { jonatma: jo.id, kg: 41, sifat: "toza" }); await s.ok("Y1", "qatnov_tugadi", { qatnov: q, narx: 120000 });
  h = await s.H("F1"); assert.deepEqual(U.hisob(h, "F1"), { tolandi: 50000, kg: 41, pul: 32800, qoldi: 17200 });
  h = await s.H("B1"); const n = U.natija(h);
  assert.equal(n.kg, 41.5); assert.equal(n.qabulKg, 41); assert.equal(n.qatnov, 1); assert.equal(Math.round(n.birKg), Math.round(120000 / 41.5)); assert.equal(n.kutdi, 1);
  assert.deepEqual(U.mehmonKg(h, "T1"), { kg: 24 / 200, soni: 1 }); assert.equal(h.faolQatnov, null);
  const r = U.hisobot(await s.H("R1"), "R1", 7, t); assert.equal(r.kg, 17.5); assert.equal(r.kun.at(-1).sana, "2026-12-12"); assert.equal(r.jami.ovqat, 9.5);
});

test("maxfiylik: har kim faqat o'ziga tegishlisini ko'radi", async () => {
  const s = await tayyor(), q = id();
  await s.ok("R1", "toldi", { idish: "R1-N1", daraja: 100 }); await s.ok("Y1", "qatnov_boshlandi", { qatnov: q });
  await s.ok("Y1", "olindi", { idish: "R1-N1", qatnov: q, daraja: 100, brutto: 10 }); await s.ok("Y1", "qatnov_tugadi", { qatnov: q, narx: 99999 });
  const R = JSON.stringify((await s.chaqir(s.K.R1)).json), F = JSON.stringify((await s.chaqir(s.K.F1)).json), T = JSON.stringify((await s.chaqir(s.K.T1)).json), Y = JSON.stringify((await s.chaqir(s.K.Y1)).json);
  assert.ok(!F.includes("Sinov restoran") && !F.includes("R1") && F.includes("8.5"), "fermer kiloni ko'radi, restoranni emas");
  assert.ok(!R.includes("Sinov fermer") && !R.includes("99999") && !F.includes("99999")); assert.ok(!T.includes("R1-N1"));
  for (const x of [R, F, T, Y]) for (const k of Object.values(s.K)) assert.ok(!x.includes(k), "kod tashqariga chiqmasin");
  for (const kod of ["", "XXXX-XXXX-XXXX", null, "' or 1=1 --"]) assert.equal((await s.chaqir(kod)).status, 401);
});

test("ruxsat va xato ma'lumot rad etiladi", async () => {
  const s = await tayyor(), q = id(), o = { idish: "R1-N1", qatnov: q, daraja: 100 };
  await s.yoq("R1", "toldi", { idish: "T1-N1", daraja: 100 }); await s.yoq("R1", "olindi", { ...o, brutto: 9 }); await s.yoq("F1", "tolov", { summa: 1e6, usul: "naqd" }); await s.yoq("F1", "buyurtma", { kg: 0, toifalar: ["non"] });
  await s.yoq("F1", "buyurtma", { kg: 5, toifalar: [] }); await s.yoq("R1", "toldi", { idish: "YOQ", daraja: 100 }); await s.yoq("R1", "toldi", { idish: "R1-N1", daraja: 70 });
  assert.match(await s.yoq("Y1", "olindi", { ...o, brutto: 400 }), /sig'maydi/); assert.match(await s.yoq("Y1", "olindi", { ...o, brutto: 1.5 }), /yem chiqmadi/); await s.yoq("Y1", "olindi", { ...o, brutto: "9" }); await s.yoq("Y1", "olindi", { ...o, brutto: NaN });
  await s.yoq("T1", "toy", { sana: "2026-13-45", payt: "kechki", mehmon: 10 }); await s.yoq("T1", "toy", { sana: "2026-12-12", payt: "kechki", mehmon: 1.5 }); await s.yoq("Y1", "buzg'unchi", {});
  const b = await s.chaqir(s.K.R1, { boshqar: { nima: "sozlama", data: { narx: 1 } } }); assert.ok(b.json.boshXato);
  const x = await s.chaqir(s.B, { boshqar: { nima: "ishtirokchi", data: { id: "B1", rol: "boshqaruv", nom: "B", faol: false } } }); assert.match(x.json.boshXato, /o'chira olmaysiz/);
});

test("internet uzilsa: qayta yuborish ikki marta yozilmaydi, bekor qilish ishlaydi", async () => {
  const s = await tayyor(), q = id(); await s.ok("Y1", "qatnov_boshlandi", { qatnov: q });
  const v = { id: id(), vaqt: t, tur: "olindi", data: { idish: "R1-N1", qatnov: q, daraja: 100, brutto: 9.5 } };
  for (let i = 0; i < 3; i++) assert.ok((await s.chaqir(s.K.Y1, { yangi: [v] })).json.natija[0].ok);
  assert.equal((await s.H("Y1")).olindi.length, 1);
  await s.yoq("R1", "bekor", { voqea: v.id }); await s.ok("Y1", "bekor", { voqea: v.id }); assert.equal((await s.H("Y1")).olindi.length, 0); assert.equal((await s.H("F1")).olindi.length, 0);
  const a = { id: id(), vaqt: t, tur: "toldi", data: { idish: "R1-N1", daraja: 100 } }, b = { id: id(), vaqt: t, tur: "bekor", data: { voqea: a.id } };
  assert.deepEqual((await s.chaqir(s.K.R1, { yangi: [a, b] })).json.natija.map(x => x.ok), [true, true]); assert.equal((await s.H("R1")).idish["R1-N1"].holat, "bosh");
  await s.yoq("Y1", "toldi", { idish: "R1-N1", daraja: 100 });
  const eski = { id: id(), vaqt: t - 5 * 3600e3, tur: "toldi", data: { idish: "R1-S1", daraja: 100 } }; assert.ok((await s.chaqir(s.K.R1, { yangi: [eski] })).json.natija[0].ok, "kech yetib kelgan oflayn yozuv");
});

test("rad etilgan idish manbaga sababi bilan qaytadi; kod almashsa eski havola o'ladi", async () => {
  const s = await tayyor(), q = id(); await s.ok("R1", "toldi", { idish: "R1-O1", daraja: 100 }); dq(5);
  await s.ok("Y1", "rad", { idish: "R1-O1", qatnov: q, sabab: U.RAD_SABAB[0] });
  let h = await s.H("R1"); assert.equal(h.idish["R1-O1"].holat, "rad"); assert.equal(h.idish["R1-O1"].sabab, U.RAD_SABAB[0]); dq(5);
  await s.ok("R1", "toldi", { idish: "R1-O1", daraja: 100 }); assert.equal((await s.H("R1")).idish["R1-O1"].holat, "tola");
  await s.bosh("kod", { id: "R1" }); assert.equal((await s.chaqir(s.K.R1)).status, 401);
});

test("bashorat haqiqiy tarozidan o'rganadi", async () => {
  const s = await tayyor(), q = id();
  for (const b of [7.5, 7.8, 7.2, 7.5]) { dq(60); await s.ok("R1", "toldi", { idish: "R1-N1", daraja: 100 }); dq(10); await s.ok("Y1", "olindi", { idish: "R1-N1", qatnov: q, daraja: 100, brutto: b }); }
  const h = await s.H("Y1"), n = U.natija(h), p = U.bashorat(h, { ...h.idish["R1-N1"], daraja: 100 });
  assert.ok(p.kg < 10 && p.kg > 6, "15 kg dan haqiqiyga yaqinlashdi: " + p.kg); assert.ok(n.xato < n.oddiyXato); assert.equal(n.xatoN, 3);
});

test("yarim tundan keyingi olib ketish kechagi kunga yoziladi; yo'l tartibi", () => {
  assert.equal(U.ishKuni(U.sanaMs("2026-12-13", 1)), "2026-12-12"); assert.equal(U.ishKuni(U.sanaMs("2026-12-13", 5)), "2026-12-13");
  const y = U.yol([{ id: "a", lat: 41.2, lng: 69 }, { id: "b", lat: 41.4, lng: 69 }], [{ id: "f", lat: 41, lng: 69 }]); assert.deepEqual(y.yol.map(x => x.id), ["b", "a", "f"]);
  assert.equal(U.yol([{ id: "a", lat: null, lng: null }], []).joysiz.length, 1);
});

test("jurnal tartibi va 900 tadan ko'p yozuv", async () => {
  const s = await tayyor(); const q = []; for (let i = 0; i < 1000; i++) q.push({ id: id(), vaqt: t - i, kelgan: t, kim: "R1", tur: "yoq", manba: "R1", oluvchi: null, data: {} }); await s.db.qosh(q);
  const a = (await s.chaqir(s.K.R1)).json; assert.ok(a.yana); const b = (await s.chaqir(s.K.R1, { keyin: a.oxirgi })).json; assert.equal(b.yana, false);
  assert.equal(new Set([...a.voqealar, ...b.voqealar].map(x => x.id)).size, 1000);
});

test("mashina puli keyin yozilsa ham qatnovga tushadi", async () => {
  const s = await tayyor(), q = id(); await s.ok("Y1", "olindi", { idish: "R1-N1", qatnov: q, daraja: 100, brutto: 11.5 }); await s.ok("Y1", "qatnov_tugadi", { qatnov: q, narx: null });
  let h = await s.H("Y1"); const tug = h.qatnovlar[0].tugadi; assert.equal(h.faolQatnov, null); assert.equal(U.natija(h).birKg, null); dq(300);
  await s.ok("Y1", "qatnov_tugadi", { qatnov: q, narx: 90000 }); h = await s.H("Y1"); assert.equal(h.qatnovlar.length, 1); assert.equal(h.qatnovlar[0].tugadi, tug); assert.equal(U.natija(h).birKg, 9000);
});
