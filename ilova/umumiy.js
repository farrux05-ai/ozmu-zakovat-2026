// Yemish: ilova, server va sinovlar uchun UMUMIY mantiq. Faqat sof funksiyalar: DOM ham, tarmoq ham yo'q.
// Hamma narsa voqealardan (append-only jurnal) hisoblanadi, shuning uchun har raqamning izi bor.

export const TOIFA = {
  non:      { nom: "Non va xamir",    qisqa: "Non",      belgi: "N", rang: "#EFA500", och: "#FDF0CF", izoh: "non, somsa, xamir" },
  sabzavot: { nom: "Sabzavot, meva",  qisqa: "Sabzavot", belgi: "S", rang: "#178F4B", och: "#DDF0E4", izoh: "po'choq, xom qoldiq" },
  ovqat:    { nom: "Tayyor ovqat",    qisqa: "Ovqat",    belgi: "O", rang: "#2F5FE3", och: "#E1E9FC", izoh: "osh, qozon va likopdan" },
};
export const TOIFALAR = Object.keys(TOIFA);
export const ROL = { boshqaruv: "Boshqaruv", yiguvchi: "Haydovchi", restoran: "Restoran", toyxona: "To'yxona", fermer: "Fermer" };
export const MANBA = ["restoran", "toyxona"];
export const RAD_SABAB = ["Plastik yoki salfetka bor", "Go'sht yoki suyak bor", "Aynigan, hidi bor", "Idish yopilmagan"];

// FARAZ: o'lchanmagan boshlang'ich qiymatlar. Boshqaruv sozlamada almashtiradi.
export const FARAZ = {
  narx: 800,          // so'm/kg
  nisbat: 2.9,        // 1 kg kepak o'rniga necha kg qoldiq
  k0: 0.5,            // boshlang'ich kg/litr
  qatnov: 200000,     // bir qatnov, so'm
  yigish: "22:00",    // odatdagi olib ketish vaqti
  max_soat: 12,       // to'lgan idish shundan ortiq turmasin
  mashina_kg: 500,    // bir qatnovga sig'adigan yuk
  kun_boshi: 4,       // ish kuni soat nechada almashadi (yarim tundan keyingi olib ketish kechagi kunga yoziladi)
  aloqa: "",          // qatnashchilar qo'ng'iroq qiladigan raqam
};
export const ISHONCH = 2;   // boshlang'ich kg/litr nechta kuzatuvga teng
export const SIGMA = 0.1;   // kunlik tebranish, kg/litr (faraz)
const TOSHKENT = 5 * 3600e3, KUN = 86400e3;

// ---------- vaqt (Toshkent, UTC+5, yozgi vaqt yo'q) ----------
export const sana = ms => new Date(ms + TOSHKENT).toISOString().slice(0, 10);
export const soat = ms => new Date(ms + TOSHKENT).toISOString().slice(11, 16);
export const ishKuni = (ms, boshi = FARAZ.kun_boshi) => sana(ms - boshi * 3600e3);
export const sanaMs = (s, h = 0) => Date.parse(s + "T00:00:00Z") - TOSHKENT + h * 3600e3;
export const kunSur = (s, n) => new Date(Date.parse(s + "T00:00:00Z") + n * KUN).toISOString().slice(0, 10);

export const yig = (a, f = x => x) => a.reduce((t, x) => t + (+f(x) || 0), 0);
export const bir = n => Math.round(n * 10) / 10;

// ---------- kilo bashorati: har manba va toifa uchun kg/litr (Bayes o'rtachasi) ----------
export const koef = (kuz, k0 = FARAZ.k0) => (k0 * ISHONCH + yig(kuz)) / (ISHONCH + kuz.length);
export const xato = (litr, kuz) => litr * SIGMA * Math.sqrt(1 + 1 / (ISHONCH + kuz.length));

// ---------- yo'l ----------
export function km(a, b) {           // to'g'ri chiziq, haversine
  const x = v => v * Math.PI / 180;
  const h = Math.sin(x(b.lat - a.lat) / 2) ** 2 + Math.cos(x(a.lat)) * Math.cos(x(b.lat)) * Math.sin(x(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const uzunlik = p => p.slice(1).reduce((t, x, i) => t + km(p[i], x), 0);
export function yol(manbalar, fermalar) {       // eng yaqin qo'shni + 2-opt; avval manbalar, keyin fermalar
  const joyli = x => Number.isFinite(x.lat) && Number.isFinite(x.lng);
  const m = manbalar.filter(joyli), f = fermalar.filter(joyli), joysiz = [...manbalar, ...fermalar].filter(x => !joyli(x));
  const tart = [];
  if (f.length) { let q = [...f], hoz = m[0] || f[0]; while (q.length) { q.sort((a, b) => km(a, hoz) - km(b, hoz)); hoz = q.shift(); tart.push(hoz); } }
  let p = [...tart], qol = [...m], hoz = tart[0] || m[0];
  while (qol.length) { qol.sort((a, b) => km(a, hoz) - km(b, hoz)); hoz = qol.shift(); p.unshift(hoz); }
  for (let on = true; on;) { on = false;
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
      const q = [...p.slice(0, i), ...p.slice(i, j + 1).reverse(), ...p.slice(j + 1)];
      if (uzunlik(q) < uzunlik(p) - 1e-9) { p = q; on = true; } } }
  return { yol: p, km: uzunlik(p), joysiz };
}

// ---------- jurnaldan holat ----------
export function holat({ ishtirokchilar = [], idishlar = [], sozlama = {}, voqealar = [] }) {
  const S = { ...FARAZ, ...sozlama };
  const bekor = new Set(voqealar.filter(v => v.tur === "bekor").map(v => v.data.voqea));
  const jurnal = voqealar.filter(v => v.tur !== "bekor" && !bekor.has(v.id))
    .sort((a, b) => a.vaqt - b.vaqt || String(a.id).localeCompare(String(b.id)));
  const kim = Object.fromEntries(ishtirokchilar.map(x => [x.id, x]));
  const idish = Object.fromEntries(idishlar.map(x => [x.id, { ...x, holat: "bosh" }]));
  const H = { S, kim, idish, jurnal, qatnovlar: [], jonatmalar: [], olindi: [], radlar: [], toylar: [], buyurtma: {}, tolovlar: [], kuzatuvlar: [], yoq: {}, kuz: {}, bashoratlar: [] };
  const qat = {}, jon = {};
  const q = (id, v) => qat[id] || (H.qatnovlar.push(qat[id] = { id, kim: v.kim, boshlandi: v.vaqt, olindi: [], radlar: [], jonatma: [], tugadi: null, narx: null }), qat[id]);

  for (const v of jurnal) {
    const d = v.data || {}, b = idish[d.idish];
    if (v.tur === "toldi" && b) Object.assign(b, { holat: "tola", daraja: d.daraja, vaqt: v.vaqt, voqea: v.id, sabab: null }), delete H.yoq[b.manba];
    if (v.tur === "bosh" && b) Object.assign(b, { holat: "bosh", vaqt: v.vaqt, sabab: null });
    if (v.tur === "yoq") H.yoq[v.manba] = v.vaqt;
    if (v.tur === "toy") H.toylar.push({ id: v.id, manba: v.manba, ...d });
    if (v.tur === "qatnov_boshlandi") q(d.qatnov, v);
    if (v.tur === "olindi") {
      const o = { ...d, id: v.id, vaqt: v.vaqt, kim: v.kim, manba: v.manba };
      if (b) {
        const key = b.manba + "|" + b.toifa, kz = H.kuz[key] = H.kuz[key] || [], litr = b.litr * (d.daraja || 100) / 100;
        o.litr = litr; o.bashorat = litr * koef(kz, S.k0); o.oddiy = litr * S.k0; o.organgan = kz.length;
        o.kutdi = b.holat === "tola" ? v.vaqt - b.vaqt : null;
        H.bashoratlar.push(o); kz.push(d.netto / litr);
        Object.assign(b, { holat: "bosh", vaqt: v.vaqt, sabab: null, oxirgi: d.netto });
      }
      H.olindi.push(o); q(d.qatnov, v).olindi.push(o);
    }
    if (v.tur === "rad") {
      const r = { ...d, id: v.id, vaqt: v.vaqt, manba: v.manba, toifa: b ? b.toifa : d.toifa };
      H.radlar.push(r); q(d.qatnov, v).radlar.push(r);
      if (b) Object.assign(b, { holat: "rad", vaqt: v.vaqt, sabab: d.sabab });
    }
    if (v.tur === "jonatildi") { const j = { id: v.id, vaqt: v.vaqt, oluvchi: v.oluvchi, ...d, kg: yig(Object.values(d.toifalar || {})), qabul: null }; jon[v.id] = j; H.jonatmalar.push(j); q(d.qatnov, v).jonatma.push(j); }
    if (v.tur === "qabul" && jon[d.jonatma]) jon[d.jonatma].qabul = { id: v.id, vaqt: v.vaqt, ...d };
    if (v.tur === "qatnov_tugadi") Object.assign(q(d.qatnov, v), { tugadi: q(d.qatnov, v).tugadi || v.vaqt, narx: d.narx ?? q(d.qatnov, v).narx, izoh: d.izoh || q(d.qatnov, v).izoh || "" });
    if (v.tur === "buyurtma") H.buyurtma[v.oluvchi] = { vaqt: v.vaqt, ...d };
    if (v.tur === "tolov") H.tolovlar.push({ id: v.id, vaqt: v.vaqt, oluvchi: v.oluvchi, ...d });
    if (v.tur === "kuzatuv") H.kuzatuvlar.push({ id: v.id, vaqt: v.vaqt, oluvchi: v.oluvchi, ...d });
  }
  H.faolQatnov = H.qatnovlar.filter(x => !x.tugadi).pop() || null;
  return H;
}

// to'lgan (yoki so'ralgan) idishning kutilgan kilosi
export function bashorat(H, b, daraja = b.daraja || 100) {
  const kz = H.kuz[b.manba + "|" + b.toifa] || [], litr = b.litr * daraja / 100;
  return { kg: litr * koef(kz, H.S.k0), xato: xato(litr, kz), kuzatuv: kz.length };
}
export const jamBashorat = (H, ids) => {
  const p = ids.map(b => bashorat(H, b));
  return { kg: yig(p, x => x.kg), xato: Math.sqrt(yig(p, x => x.xato ** 2)) };
};
export const toifaYig = (a, f = x => x.netto) => Object.fromEntries(TOIFALAR.map(t => [t, bir(yig(a.filter(x => x.toifa === t), f))]));

// mashinadagi yuk: olingan minus jo'natilgan
export const yuk = qt => Object.fromEntries(TOIFALAR.map(t => [t, bir(yig(qt.olindi.filter(o => o.toifa === t), o => o.netto) - yig(qt.jonatma, j => (j.toifalar || {})[t] || 0))]));

// yukni fermalarga taqsimlash: har ferma faqat o'zi oladigan toifani oladi, buyurtmasi ko'proqqa ko'proq
export function taqsim(H, yk, fermalar) {
  const nat = Object.fromEntries(fermalar.map(f => [f.id, {}]));
  for (const t of TOIFALAR) {
    const oladi = fermalar.filter(f => ((H.buyurtma[f.id] || {}).toifalar || TOIFALAR).includes(t)), kg = yk[t] || 0;
    if (!oladi.length || kg <= 0) continue;
    const ogir = oladi.map(f => (H.buyurtma[f.id] || {}).kg || 1), jam = yig(ogir); let qol = kg;
    oladi.forEach((f, i) => { const x = i === oladi.length - 1 ? bir(qol) : bir(kg * ogir[i] / jam); nat[f.id][t] = x; qol -= x; });
  }
  return nat;
}

// to'yxona: bir mehmonga necha kg (faqat haqiqiy o'lchovdan; o'lchov bo'lmasa null)
export const toyOyna = t => t.payt === "nahor" ? [sanaMs(t.sana, 4), sanaMs(t.sana, 16)] : [sanaMs(t.sana, 16), sanaMs(t.sana, 36)];
export function mehmonKg(H, manba) {
  const bor = H.toylar.filter(t => t.manba === manba && t.mehmon > 0).map(t => {
    const [a, b] = toyOyna(t), kg = yig(H.olindi.filter(o => o.manba === manba && o.vaqt >= a && o.vaqt < b), o => o.netto);
    return { ...t, kg };
  }).filter(t => t.kg > 0);
  return bor.length ? { kg: yig(bor, t => t.kg) / yig(bor, t => t.mehmon), soni: bor.length } : null;
}

// fermer hisobi: to'langan pul, qabul qilingan yem
export function hisob(H, fermer) {
  const tol = yig(H.tolovlar.filter(t => t.oluvchi === fermer), t => t.summa);
  const j = H.jonatmalar.filter(x => x.oluvchi === fermer);
  const oldi = j.filter(x => x.qabul);
  const kg = yig(oldi, x => x.qabul.kg), pul = yig(oldi, x => x.qabul.kg * (x.narx ?? H.S.narx));
  return { tolandi: tol, kg: bir(kg), pul: Math.round(pul), qoldi: Math.round(tol - pul) };
}

// manba hisoboti: kunlar kesimida toifa bo'yicha kg
export function hisobot(H, manba, kunlar, hozir) {
  const oxir = ishKuni(hozir, H.S.kun_boshi), bosh = kunSur(oxir, -(kunlar - 1));
  const o = H.olindi.filter(x => x.manba === manba && ishKuni(x.vaqt, H.S.kun_boshi) >= bosh);
  const kun = []; for (let i = 0; i < kunlar; i++) { const s = kunSur(bosh, i); kun.push({ sana: s, ...toifaYig(o.filter(x => ishKuni(x.vaqt, H.S.kun_boshi) === s)) }); }
  return { kun, jami: toifaYig(o), kg: bir(yig(o, x => x.netto)), soni: new Set(o.map(x => ishKuni(x.vaqt, H.S.kun_boshi))).size, rad: H.radlar.filter(r => r.manba === manba && ishKuni(r.vaqt, H.S.kun_boshi) >= bosh).length };
}

// sinov natijasi: faqat haqiqiy yozuvlardan
export function natija(H) {
  const b = H.bashoratlar, qab = H.jonatmalar.filter(j => j.qabul), tug = H.qatnovlar.filter(q => q.tugadi && q.narx != null);
  const tugKg = yig(tug, q => yig(q.olindi, o => o.netto)), kut = H.olindi.filter(o => o.kutdi != null);
  const bIz = b.filter(o => o.organgan > 0);
  const gr = y => { const k = H.kuzatuvlar.filter(x => x.yem === y && x.lichinka > 0); return k.length ? yig(k, x => x.kg - (x.ortdi || 0)) / yig(k, x => x.lichinka) : null; };
  const qold = gr("qoldiq"), kep = gr("kepak");
  return {
    qatnov: H.qatnovlar.filter(q => q.olindi.length).length, kg: bir(yig(H.olindi, o => o.netto)), toifa: toifaYig(H.olindi), idish: H.olindi.length, rad: H.radlar.length,
    qabulKg: bir(yig(qab, j => j.qabul.kg)), jonKg: bir(yig(qab, j => j.kg)),
    xarajat: yig(tug, q => q.narx), xarajatKg: tugKg, birKg: tugKg > 0 ? yig(tug, q => q.narx) / tugKg : null,
    xato: bIz.length ? yig(bIz, o => Math.abs(o.bashorat - o.netto)) / bIz.length : null, oddiyXato: bIz.length ? yig(bIz, o => Math.abs(o.oddiy - o.netto)) / bIz.length : null, xatoN: bIz.length,
    kutdi: kut.length ? yig(kut, o => o.kutdi) / kut.length / 3600e3 : null,
    tolandi: yig(H.tolovlar, t => t.summa), nisbat: qold && kep ? qold / kep : null,
  };
}
