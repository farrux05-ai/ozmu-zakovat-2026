// Yemish API: bitta so'rov, bitta javob. Muhitga bog'liq emas: lokal (node:sqlite) va Supabase Edge Function shu faylni ishlatadi.
// So'rov: { kod, keyin, yangi:[voqea], boshqar:{nima,data} }  ->  { men, ishtirokchilar, idishlar, sozlama, voqealar, oxirgi, ... }
import { TOIFA, TOIFALAR, MANBA, ROL, RAD_SABAB } from "./umumiy.js";

const XATO = (status, xato) => ({ status, json: { xato } });
const ID = /^[A-Za-z0-9-]{8,60}$/, SANA = /^\d{4}-\d{2}-\d{2}$/;
const son = (x, a, b) => typeof x === "number" && Number.isFinite(x) && x >= a && x <= b;
const matn = (x, n = 200) => typeof x === "string" && x.trim().length <= n;
const tekshir = (shart, xabar) => { if (!shart) throw new Error(xabar); };

const ALIFBO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";      // chalkash belgilarsiz
export function yangiKod() {                          // 12 belgi, ~59 bit
  const b = crypto.getRandomValues(new Uint8Array(48)); let s = "";
  for (const x of b) if (x < 248 && s.length < 12) s += ALIFBO[x % 31];
  return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8);
}
export const kodTozala = k => String(k || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(.{4})(.+)/, "$1-$2-$3");

// har voqea turi: kim yoza oladi va ma'lumot qanday bo'lishi shart
const manbaYoki = (v, c) => { tekshir(MANBA.includes((c.kim[v.manba] || {}).rol), "Manba topilmadi"); tekshir(c.men.rol === "boshqaruv" || c.men.rol === "yiguvchi" || v.manba === c.men.id, "Bu sizning idishingiz emas"); };
const oluvchiYoki = (v, c) => { tekshir((c.kim[v.oluvchi] || {}).rol === "fermer", "Fermer topilmadi"); tekshir(c.men.rol !== "fermer" || v.oluvchi === c.men.id, "Bu boshqa fermerniki"); };
const idishi = (v, c) => { const b = c.idish[v.data.idish]; tekshir(b && b.faol, "Idish topilmadi"); v.manba = b.manba; return b; };
const toifalar = (o, max) => { tekshir(o && typeof o === "object", "Toifalar noto'g'ri"); const r = {}; for (const t of TOIFALAR) if (o[t]) { tekshir(son(o[t], 0, max), "Kilo noto'g'ri"); r[t] = o[t]; } return r; };

const TUR = {
  toldi: { rol: [...MANBA, "boshqaruv"], f(v, c) { idishi(v, c); manbaYoki(v, c); tekshir([50, 100].includes(v.data.daraja), "Daraja noto'g'ri"); return { idish: v.data.idish, daraja: v.data.daraja }; } },
  bosh: { rol: [...MANBA, "boshqaruv"], f(v, c) { idishi(v, c); manbaYoki(v, c); return { idish: v.data.idish }; } },
  yoq: { rol: [...MANBA, "boshqaruv"], f(v, c) { manbaYoki(v, c); return {}; } },
  toy: { rol: ["toyxona", "boshqaruv"], f(v, c) { manbaYoki(v, c); const d = v.data; tekshir(SANA.test(d.sana) && !Number.isNaN(Date.parse(d.sana)), "Sana noto'g'ri"); tekshir(["nahor", "kechki"].includes(d.payt), "Payt noto'g'ri"); tekshir(Number.isInteger(d.mehmon) && son(d.mehmon, 1, 3000), "Mehmon soni noto'g'ri"); return { sana: d.sana, payt: d.payt, mehmon: d.mehmon }; } },
  qatnov_boshlandi: { rol: ["yiguvchi", "boshqaruv"], f(v) { tekshir(ID.test(v.data.qatnov), "Qatnov noto'g'ri"); return { qatnov: v.data.qatnov }; } },
  olindi: { rol: ["yiguvchi", "boshqaruv"], f(v, c) {
    const b = idishi(v, c), d = v.data; tekshir(ID.test(d.qatnov), "Qatnov noto'g'ri"); tekshir([50, 100].includes(d.daraja), "Daraja noto'g'ri");
    tekshir(son(d.brutto, 0.1, 1000), "Tarozi kilosi noto'g'ri");
    const netto = Math.round((d.brutto - b.tara) * 100) / 100;
    tekshir(netto > 0, `Tarozi ${d.brutto} kg, bo'sh idish ${b.tara} kg: yem chiqmadi`);
    tekshir(netto <= b.litr * 1.3, `${netto} kg ${b.litr} litrlik idishga sig'maydi, tekshiring`);
    return { idish: b.id, toifa: b.toifa, qatnov: d.qatnov, daraja: d.daraja, brutto: d.brutto, tara: b.tara, netto }; } },
  rad: { rol: ["yiguvchi", "boshqaruv"], f(v, c) { const b = idishi(v, c); tekshir(RAD_SABAB.includes(v.data.sabab), "Sabab noto'g'ri"); tekshir(ID.test(v.data.qatnov), "Qatnov noto'g'ri"); return { idish: b.id, toifa: b.toifa, qatnov: v.data.qatnov, sabab: v.data.sabab }; } },
  jonatildi: { rol: ["yiguvchi", "boshqaruv"], f(v, c) { oluvchiYoki(v, c); const d = v.data, t = toifalar(d.toifalar, 5000); tekshir(Object.keys(t).length, "Yuk bo'sh"); tekshir(ID.test(d.qatnov), "Qatnov noto'g'ri"); tekshir(matn(d.mashina || "", 60), "Mashina yozuvi uzun"); return { qatnov: d.qatnov, toifalar: t, mashina: (d.mashina || "").trim(), narx: c.S.narx }; } },
  qabul: { rol: ["fermer", "boshqaruv"], f(v, c) { oluvchiYoki(v, c); const d = v.data; tekshir(ID.test(d.jonatma), "Jo'natma noto'g'ri"); tekshir(son(d.kg, 0, 5000), "Kilo noto'g'ri"); tekshir(["toza", "plastik", "hidli"].includes(d.sifat), "Sifat tanlanmagan"); tekshir(matn(d.izoh || "", 300), "Izoh uzun"); return { jonatma: d.jonatma, kg: d.kg, sifat: d.sifat, izoh: (d.izoh || "").trim() }; } },
  qatnov_tugadi: { rol: ["yiguvchi", "boshqaruv"], f(v) { const d = v.data; tekshir(ID.test(d.qatnov), "Qatnov noto'g'ri"); tekshir(d.narx === null || son(d.narx, 0, 1e8), "Narx noto'g'ri"); tekshir(matn(d.izoh || "", 300), "Izoh uzun"); return { qatnov: d.qatnov, narx: d.narx, izoh: (d.izoh || "").trim() }; } },
  buyurtma: { rol: ["fermer", "boshqaruv"], f(v, c) { oluvchiYoki(v, c); const d = v.data; tekshir(son(d.kg, 1, 5000), "Kunlik kilo noto'g'ri"); tekshir(Array.isArray(d.toifalar) && d.toifalar.length && d.toifalar.every(t => TOIFA[t]), "Kamida bitta toifa tanlang"); return { kg: d.kg, toifalar: TOIFALAR.filter(t => d.toifalar.includes(t)) }; } },
  tolov: { rol: ["boshqaruv", "yiguvchi"], f(v, c) { oluvchiYoki(v, c); const d = v.data; tekshir(son(d.summa, 1, 1e9), "Summa noto'g'ri"); tekshir(["naqd", "karta"].includes(d.usul), "To'lov usuli noto'g'ri"); return { summa: d.summa, usul: d.usul }; } },
  kuzatuv: { rol: ["fermer", "boshqaruv"], f(v, c) { oluvchiYoki(v, c); const d = v.data; tekshir(["qoldiq", "kepak"].includes(d.yem), "Yem turi noto'g'ri"); tekshir(son(d.kg, 0.01, 5000), "Yem kilosi noto'g'ri"); tekshir(d.ortdi == null || son(d.ortdi, 0, d.kg), "Ortgan yem berilgandan ko'p"); tekshir(d.lichinka == null || son(d.lichinka, 0, 5000), "Lichinka kilosi noto'g'ri"); tekshir(matn(d.izoh || "", 300), "Izoh uzun"); return { yem: d.yem, kg: d.kg, ortdi: d.ortdi ?? null, lichinka: d.lichinka ?? null, izoh: (d.izoh || "").trim() }; } },
  bekor: { rol: Object.keys(ROL), async f(v, c) {
    tekshir(ID.test(v.data.voqea), "Amal noto'g'ri");
    const a = c.yangi.get(v.data.voqea) || (await c.db.voqeaOl([v.data.voqea]))[0];
    tekshir(a && a.tur !== "bekor", "Bekor qilinadigan amal topilmadi");
    tekshir(c.men.rol === "boshqaruv" || a.kim === c.men.id, "Faqat o'zingiz yozgan amalni bekor qilasiz");
    v.manba = a.manba; v.oluvchi = a.oluvchi; return { voqea: a.id }; } },
};

// kim nimani ko'radi (mijozga ishonmaymiz: ortiqcha ma'lumot umuman yuborilmaydi)
export function korinadi(v, men) {
  if (men.rol === "boshqaruv" || men.rol === "yiguvchi") return v;
  if (v.tur === "bekor") return { ...v, manba: null, oluvchi: null };
  if (v.tur === "qatnov_boshlandi") return { ...v, kim: null };
  if (v.tur === "qatnov_tugadi") return { ...v, kim: null, data: { qatnov: v.data.qatnov, narx: null } };
  if (MANBA.includes(men.rol)) return v.manba === men.id ? v : null;
  if (v.oluvchi === men.id) return v;
  if (v.tur === "olindi") return { ...v, kim: null, manba: null, data: { toifa: v.data.toifa, netto: v.data.netto, qatnov: v.data.qatnov } };   // fermer kilolarni ko'radi, restoranni emas
  return null;
}
const SOZ_KALIT = { narx: [0, 1e5], nisbat: [0.1, 50], k0: [0.05, 1.5], qatnov: [0, 1e8], max_soat: [1, 72], mashina_kg: [10, 20000], kun_boshi: [0, 12] };
const odam = (x, men) => men.rol === "boshqaruv" ? x : men.rol === "yiguvchi" || x.id === men.id ? { ...x, kod: undefined } : null;

async function boshqar(db, men, { nima, data }, hammasi) {
  const d = data || {};
  if (nima === "joy") {                             // har kim faqat o'z joyini belgilaydi (boshqaruv hammanikini)
    const x = hammasi.find(y => y.id === (men.rol === "boshqaruv" && d.id || men.id));
    tekshir(x && son(d.lat, 37, 46) && son(d.lng, 55, 74), "Joy O'zbekistondan tashqarida");
    return db.saqla("ishtirokchi", { ...x, lat: d.lat, lng: d.lng });
  }
  tekshir(men.rol === "boshqaruv", "Bu amal faqat boshqaruvga");
  if (nima === "ishtirokchi") {
    tekshir(ROL[d.rol], "Rol tanlanmagan"); tekshir(matn(d.nom, 80) && d.nom.trim(), "Nom yozilmagan");
    tekshir(matn(d.telefon || "", 30) && matn(d.manzil || "", 200), "Telefon yoki manzil juda uzun");
    tekshir(d.lat == null || (son(d.lat, 37, 46) && son(d.lng, 55, 74)), "Joy O'zbekistondan tashqarida");
    const eski = d.id && hammasi.find(x => x.id === d.id);
    tekshir(!d.id || eski, "Qatnashchi topilmadi");
    tekshir(!eski || eski.id !== men.id || (d.faol !== false && d.rol === "boshqaruv"), "O'zingizni o'chira olmaysiz");
    const harf = { boshqaruv: "B", yiguvchi: "Y", restoran: "R", toyxona: "T", fermer: "F" }[d.rol];
    const n = 1 + Math.max(0, ...hammasi.filter(x => x.id[0] === harf).map(x => +x.id.slice(1) || 0));
    await db.saqla("ishtirokchi", { id: eski ? eski.id : harf + n, rol: eski ? eski.rol : d.rol, nom: d.nom.trim(), telefon: (d.telefon || "").trim(), manzil: (d.manzil || "").trim(),
      lat: d.lat ?? null, lng: d.lng ?? null, faol: d.faol !== false, kod: eski ? eski.kod : yangiKod() });
  } else if (nima === "kod") {
    const x = hammasi.find(y => y.id === d.id); tekshir(x && x.id !== men.id, "Qatnashchi topilmadi");
    await db.saqla("ishtirokchi", { ...x, kod: yangiKod() });
  } else if (nima === "idish") {
    const bor = await db.idishlar(), eski = d.id && bor.find(x => x.id === d.id), m = hammasi.find(x => x.id === (eski ? eski.manba : d.manba));
    tekshir(!d.id || eski, "Idish topilmadi"); tekshir(m && MANBA.includes(m.rol), "Restoran yoki to'yxona tanlanmagan");
    tekshir(TOIFA[d.toifa], "Toifa tanlanmagan"); tekshir(son(d.litr, 1, 1000), "Hajm noto'g'ri"); tekshir(son(d.tara, 0, 200), "Bo'sh idish og'irligi noto'g'ri");
    const bosh = m.id + "-" + TOIFA[d.toifa].belgi, n = 1 + Math.max(0, ...bor.filter(x => x.id.startsWith(bosh)).map(x => +x.id.slice(bosh.length) || 0));
    await db.saqla("idish", { id: eski ? eski.id : bosh + n, manba: m.id, toifa: eski ? eski.toifa : d.toifa, litr: d.litr, tara: d.tara, faol: d.faol !== false });
  } else if (nima === "sozlama") {
    for (const [k, q] of Object.entries(d)) {
      if (SOZ_KALIT[k]) tekshir(son(q, ...SOZ_KALIT[k]), `${k}: qiymat noto'g'ri`);
      else if (k === "yigish") tekshir(/^([01]\d|2[0-3]):[0-5]\d$/.test(q), "Vaqt noto'g'ri");
      else if (k === "aloqa") tekshir(matn(q, 30), "Telefon uzun");
      else throw new Error("Noma'lum sozlama");
      await db.saqla("sozlama", { kalit: k, qiymat: q });
    }
  } else throw new Error("Noma'lum amal");
}

export async function sorov(db, t, hozir = Date.now()) {
  if (!t || typeof t !== "object") return XATO(400, "So'rov noto'g'ri");
  let odamlar = await db.ishtirokchilar();
  const kod = kodTozala(t.kod), men = kod.length === 14 && odamlar.find(x => x.kod === kod && x.faol);
  if (!men) return XATO(401, "Kod topilmadi yoki o'chirilgan");
  let boshXato = null;
  if (t.boshqar) try { await boshqar(db, men, t.boshqar, odamlar); odamlar = await db.ishtirokchilar(); } catch (e) { boshXato = e.message; }

  const idishlar = await db.idishlar(), sozlama = await db.sozlama();
  const natija = [];
  if (Array.isArray(t.yangi) && t.yangi.length) {
    const c = { men, db, S: { narx: 800, ...sozlama }, kim: Object.fromEntries(odamlar.map(x => [x.id, x])), idish: Object.fromEntries(idishlar.map(x => [x.id, x])), yangi: new Map() };
    const bor = new Map((await db.voqeaOl(t.yangi.slice(0, 50).map(v => String(v && v.id)).filter(x => ID.test(x)))).map(x => [x.id, x]));
    for (const x of t.yangi.slice(0, 50)) {
      try {
        tekshir(x && ID.test(x.id), "Amal raqami noto'g'ri");
        if (bor.has(x.id)) { tekshir(bor.get(x.id).kim === men.id, "Amal raqami band"); natija.push({ id: x.id, ok: true }); continue; }   // qayta yuborilgan: ikki marta yozilmaydi
        const q = TUR[x.tur]; tekshir(q, "Noma'lum amal"); tekshir(q.rol.includes(men.rol), "Bu amalga ruxsat yo'q");
        tekshir(son(x.vaqt, hozir - 14 * 86400e3, hozir + 10 * 60e3), "Telefon vaqti noto'g'ri");
        const v = { id: x.id, vaqt: Math.min(Math.round(x.vaqt), hozir), kelgan: hozir, kim: men.id, tur: x.tur, manba: x.manba || null, oluvchi: x.oluvchi || null, data: x.data || {} };
        if (!v.manba && MANBA.includes(men.rol)) v.manba = men.id;
        if (!v.oluvchi && men.rol === "fermer") v.oluvchi = men.id;
        v.data = await q.f(v, c); c.yangi.set(v.id, v); natija.push({ id: v.id, ok: true });
      } catch (e) { natija.push({ id: x && x.id, ok: false, sabab: e.message }); }
    }
    if (c.yangi.size) await db.qosh([...c.yangi.values()]);
  }

  const keyin = Math.max(0, Math.floor(+t.keyin || 0)), qat = await db.voqealar(Math.max(0, keyin - 30), 900);
  const koor = men.rol === "boshqaruv" || men.rol === "yiguvchi";
  const { kod: _, ...m } = odamlar.find(x => x.id === men.id);
  return { status: 200, json: {
    vaqt: hozir, men: m, natija, boshXato,
    ishtirokchilar: odamlar.map(x => odam(x, men)).filter(Boolean),
    idishlar: koor ? idishlar : idishlar.filter(x => x.manba === men.id),
    sozlama,
    voqealar: qat.map(v => korinadi(v, men)).filter(Boolean),
    oxirgi: qat.length ? Math.max(keyin, qat[qat.length - 1].n) : keyin, yana: qat.length === 900,
  } };
}
