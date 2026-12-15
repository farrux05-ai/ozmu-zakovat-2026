// Yemish ilovasi: bitta havola = bitta qatnashchi = bitta sodda ekran.
// Ekran qoidasi: yuqorida bitta gap, o'rtada idishlar yoki ro'yxat, pastda ko'pi bilan bitta asosiy tugma. Rang faqat idishlarda.
// Har yozuv avval telefonga, keyin serverga tushadi: internet uzilsa ham ish to'xtamaydi.
import * as U from "./umumiy.js";
import { qrSvg } from "./qr.js";
import { SERVER } from "./sozlama.js";
import { tarjima } from "./kirill.js";

const { TOIFA, TOIFALAR, ROL, MANBA, bir, yig, soat, sana } = U;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const verg = n => String(bir(n)).replace(".", ",");
const kg = n => `<span class="son">${verg(n)} kg</span>`;
const pul = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, " ");
const som = n => `<span class="son">${pul(n)} so'm</span>`;
const raqam = s => { const t = String(s ?? "").trim().replace(/\s/g, "").replace(",", "."); return /^\d+(\.\d+)?$/.test(t) ? +t : NaN; };
const OY = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"], HAFTA = ["Yak", "Du", "Se", "Chor", "Pay", "Jum", "Shan"];
const kunNom = s => { const b = sana(vaqt()); return s === b ? "bugun" : s === U.kunSur(b, -1) ? "kecha" : s === U.kunSur(b, 1) ? "ertaga" : `${+s.slice(8)}-${OY[+s.slice(5, 7) - 1]}`; };
const katta = s => s[0].toUpperCase() + s.slice(1);
const qachon = ms => `${sana(ms) === sana(vaqt()) ? "" : kunNom(sana(ms)) + " "}${soat(ms)}`;
const yangiId = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
const rang = t => `--rang:${TOIFA[t].rang};--och:${TOIFA[t].och}`;
const nuqta = t => `<i class="nuqta" style="${rang(t)}"></i>`;

// ---------- belgilar ----------
const sv = b => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const B = {
  idish: sv(`<path d="M5 8h14l-1.3 11.2a2 2 0 0 1-2 1.8H8.300a2 2 0 0 1-2-1.800zM7.500 8C7.500 2.500 16.500 2.500 16.500 8"/>`),
  mashina: sv(`<path d="M2.500 16.500V7H14v9.500M14 10h4l3.500 3.500v3H20M15.300 16.500H9.300M4.700 16.500H2.500"/><circle cx="7" cy="17" r="2.200"/><circle cx="17.500" cy="17" r="2.200"/>`),
  hisob: sv(`<path d="M5 20v-6M12 20V5M19 20v-9"/>`),
  tarix: sv(`<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.300l3.500 2"/>`),
  pul: sv(`<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.700"/>`),
  kuz: sv(`<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>`),
  uy: sv(`<path d="M4 11l8-7 8 7v8.500H4z"/>`),
  soz: sv(`<path d="M4 7.500h9.500M18.500 7.500H20M4 16.500h1.500M10.500 16.500H20"/><circle cx="16" cy="7.500" r="2.500"/><circle cx="8" cy="16.500" r="2.500"/>`),
  qr: sv(`<path d="M4 8.500V4h4.500M15.500 4H20v4.500M20 15.500V20h-4.500M8.500 20H4v-4.500M8.500 8.500H11V11H8.500zM13.500 8.500h2V11h-2zM8.500 13.500h2v2h-2zM13.500 13.500h2v2h-2z"/>`),
  tel: sv(`<path d="M5 4h4l1.700 4.500-2.200 1.700a12 12 0 0 0 5.300 5.300l1.700-2.200L20 15v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/>`),
  joy: sv(`<path d="M12 21c4.500-4.600 6.800-8 6.800-11a6.800 6.800 0 0 0-13.600 0c0 3 2.300 6.400 6.800 11z"/><circle cx="12" cy="10" r="2.400"/>`),
  oq: sv(`<path d="M9 5.500l6.500 6.500L9 18.500"/>`), orqa: sv(`<path d="M15 5.500L8.500 12l6.500 6.500"/>`), qosh: sv(`<path d="M12 5v14M5 12h14"/>`),
};
// idish yorlig'idagi rasm: yozuvni o'qimasdan ham tanilsin
const RASM = {
  non: `<circle cx="24" cy="24" r="20" fill="#DC9840"/><circle cx="24" cy="23" r="18.500" fill="#EBB05A"/><circle cx="24" cy="24" r="10.500" fill="#F7DBA7"/><g fill="#A9651D"><circle cx="24" cy="24" r="1.700"/><circle cx="24" cy="18" r="1.500"/><circle cx="29.200" cy="21" r="1.500"/><circle cx="29.200" cy="27" r="1.500"/><circle cx="24" cy="30" r="1.500"/><circle cx="18.800" cy="27" r="1.500"/><circle cx="18.800" cy="21" r="1.500"/></g><g stroke="#FFF0D0" stroke-width="2" stroke-linecap="round"><path d="M12 14l1.500-1.500M35 12.500l1.300 1.700M38.500 28l-.7 2M11 33l1.500 1.700M24 8.200h1.800M26.500 39.300l-2 .2"/></g>`,
  sabzavot: `<g fill="#23934B"><path d="M30 18C25 12 26 6 30 2c4 4 4 10 2 16z"/><path d="M31 18c2-7 8-10 14-9-1 6-6 10-13 10z"/><path d="M31 18c6-1 11 2 13 7-5 1-11-1-13-6z"/></g><path d="M32.500 15.500c5.500 5.500 2 12.500-5 18.500C21 39.500 11 44.500 5 45c.5-6 5-16 10.500-22.500 6-7 12-11.500 17-7z" fill="#F07F2B"/><path d="M19.500 22l5 5M13.500 30l4 4M26.500 16.500l4.500 4.500" stroke="#C75B12" stroke-width="2.200" stroke-linecap="round"/>`,
  ovqat: `<path d="M7.500 25C9 14 16 9 24 9s15 5 16.500 16z" fill="#F4C64F"/><path d="M15 17l6-2 .7 2-6 2zM27 13l5.500 3-1 1.800-5.500-3zM20 20.500l6.500.5-.2 2-6.500-.5zM33 20l3.500 2.500-1.200 1.700-3.500-2.500z" fill="#E6722A"/><g fill="#B9791B"><circle cx="24" cy="17.500" r="1.500"/><circle cx="14.500" cy="22" r="1.500"/><circle cx="30" cy="20" r="1.400"/></g><path d="M3.500 24.500h41c0 10.500-7 18-15 18h-11c-8 0-15-7.500-15-18z" fill="#3A6FE0"/><path d="M6.500 31c10 3.500 25 3.500 35 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`,
};
const TANA = "M10 32H90L83.5 116a11 11 0 0 1-11 10H27.500a11 11 0 0 1-11-10z"; let nk = 0;
const sathY = d => d ? 128 - d * .9 : 136;
function chelakSvg(t, d, { dan = d, belgi = "" } = {}) {   // idish: ichidagi yem ko'z oldida ko'tariladi
  const k = "ck" + ++nk;
  return `<svg class="ch" viewBox="0 0 100 132" style="${rang(t)}" aria-hidden="true"><clipPath id="${k}"><path d="${TANA}"/></clipPath><path class="ch-tut" d="M15 30C17 3 83 3 85 30"/><path class="ch-tana" d="${TANA}"/><g clip-path="url(#${k})"><path class="ch-suv ${dan !== d ? "yur" : ""}" style="--a:${sathY(dan)}px;--b:${sathY(d)}px" d="M-30 0q12-5 24 0t24 0 24 0 24 0 24 0 24 0 24 0V140H-30z"/></g><rect class="ch-lab" x="5" y="27" width="90" height="9" rx="4.500"/><circle cx="50" cy="80" r="26" fill="#fff"/><svg x="30" y="60" width="40" height="40" viewBox="0 0 48 48">${RASM[t]}</svg>`
    + (belgi === "rad" ? `<circle cx="82" cy="25" r="15" fill="#C5301C" stroke="#fff" stroke-width="3"/><path d="M82 17.500v8.500M82 31.500v.1" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>` : belgi === "oldi" ? `<circle cx="82" cy="25" r="15" fill="#0F2A1F" stroke="#fff" stroke-width="3"/><path d="M75.500 25.500l4.500 4.500 8.500-9" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>` : "") + `</svg>`;
}

// ---------- telefon xotirasi: har yozuv alohida kalitda, ikki oyna birga ochilsa ham yo'qolmaydi ----------
const xot = {
  ol(k) { try { return JSON.parse(localStorage.getItem("yemish." + k)); } catch { return null; } },
  qoy(k, v) { try { v == null ? localStorage.removeItem("yemish." + k) : localStorage.setItem("yemish." + k, JSON.stringify(v)); return true; } catch { return false; } },
};
let KOD = null, D = null, H = null, korinish = null, ochiqIdish = null, aloqa = "kutish", band = false, yuborilmoqda = new Set(), period = 7, imzo = "";
const navbat = () => {
  const p = `yemish.q.${KOD}.`, r = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(p)) r.push(JSON.parse(localStorage.getItem(k))); } } catch { /* xotira yopiq */ }
  return r.sort((a, b) => a.vaqt - b.vaqt);
};
const vaqt = () => Date.now() + ((D && D.farq) || 0);
const bosh0 = () => ({ men: null, ishtirokchilar: [], idishlar: [], sozlama: {}, voqealar: [], oxirgi: 0, farq: 0 });

// ---------- server bilan gaplashish ----------
async function api(x) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await fetch(SERVER || "/api", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kod: KOD, keyin: (D && D.oxirgi) || 0, ...x }), signal: c.signal });
    return { status: r.status, j: await r.json() };
  } finally { clearTimeout(t); }
}
function qabulQil(j, t0) {
  const bor = new Map(D.voqealar.map(v => [v.id, v])); j.voqealar.forEach(v => bor.set(v.id, v));
  const farq = j.vaqt - (t0 + Date.now()) / 2;
  D = { men: j.men, ishtirokchilar: j.ishtirokchilar, idishlar: j.idishlar, sozlama: j.sozlama, voqealar: [...bor.values()], oxirgi: j.oxirgi, farq: Math.abs(farq) > 5000 ? farq : 0 };
  xot.qoy("d." + KOD, D);
}
async function sinx() {
  if (!KOD || band) return;
  band = true; let qayta = false; const kod = KOD, q = navbat().slice(0, 40); yuborilmoqda = new Set(q.map(v => v.id));
  try {
    const t0 = Date.now(), { status, j } = await api({ yangi: q });
    if (kod !== KOD) return;
    if (status === 401) { aloqa = "uzuq"; if (!D.men) return chiqish("Bu kod topilmadi. Havolani qayta oching yoki Yemish jamoasidan so'rang."); D.eskirgan = true; hisobla(); return; }
    if (status !== 200) throw new Error("server " + status);
    for (const n of j.natija) {
      if (!n.ok) xot.qoy("rad." + KOD, [...(xot.ol("rad." + KOD) || []), { sabab: n.sabab, vaqt: vaqt() }].slice(-5));
      xot.qoy(`q.${KOD}.${n.id}`, null);
    }
    qabulQil(j, t0); aloqa = "ok"; qayta = j.yana || navbat().length > 0; hisobla();
  } catch { aloqa = "uzuq"; boshChiz(); } finally { band = false; yuborilmoqda = new Set(); }
  if (qayta) sinx();
}
function yoz(tur, data = {}, q = {}) {
  const v = { id: yangiId(), vaqt: Math.round(vaqt()), tur, data, ...q };
  if (!xot.qoy(`q.${KOD}.${v.id}`, v)) { xabar("Telefon xotirasi to'lgan, yozilmadi"); return null; }
  hisobla(); sinx(); return v.id;
}
function bekorQil(id) {
  if (navbat().some(v => v.id === id) && !yuborilmoqda.has(id)) { xot.qoy(`q.${KOD}.${id}`, null); hisobla(); } else yoz("bekor", { voqea: id });
  xabar("Bekor qilindi");
}
async function boshqar(nima, data) {
  try {
    const t0 = Date.now(), { status, j } = await api({ boshqar: { nima, data } });
    if (status !== 200) return "Server javob bermadi. Qayta urinib ko'ring.";
    qabulQil(j, t0); aloqa = "ok"; hisobla(); return j.boshXato;
  } catch { return "Internet yo'q. Bu amal uchun aloqa kerak."; }
}
// serverdagi jurnal + hali yuborilmagan yozuvlar = ekrandagi holat
function hisobla(majbur) {
  if (!D || !D.men) return;
  const men = D.men, q = navbat().map(v => {
    const b = D.idishlar.find(x => x.id === v.data.idish), y = { kim: men.id, manba: MANBA.includes(men.rol) ? men.id : null, oluvchi: men.rol === "fermer" ? men.id : null, ...v, kutmoqda: true };
    if (b) { y.manba = b.manba; y.data = { ...v.data, toifa: b.toifa }; if (v.tur === "olindi") y.data.netto = Math.round((v.data.brutto - b.tara) * 100) / 100; }
    if (v.tur === "jonatildi") y.data = { narx: D.sozlama.narx ?? U.FARAZ.narx, ...v.data };
    return y;
  });
  H = U.holat({ ...D, voqealar: [...D.voqealar, ...q] });
  const yangi = JSON.stringify([D.oxirgi, q.map(v => v.id), D.ishtirokchilar, D.idishlar, D.sozlama, korinish, Math.floor(vaqt() / 60000), D.eskirgan, period]);
  if (majbur || yangi !== imzo) { imzo = yangi; chiz(); } else boshChiz();
}

// ---------- umumiy bo'laklar ----------
const odam = id => H.kim[id] || { nom: "?" };
const fermalar = () => D.ishtirokchilar.filter(x => x.rol === "fermer" && x.faol), manbalar = () => D.ishtirokchilar.filter(x => MANBA.includes(x.rol) && x.faol);
const idishlari = m => Object.values(H.idish).filter(b => b.manba === m && b.faol).sort((a, b) => TOIFALAR.indexOf(a.toifa) - TOIFALAR.indexOf(b.toifa) || a.id.localeCompare(b.id, "en", { numeric: true }));
const faolQ = () => H.faolQatnov && vaqt() - H.faolQatnov.boshlandi < 18 * 3600e3 ? H.faolQatnov : null;
const qatnovId = () => { const q = faolQ(); if (q) return q.id; const id = yangiId(); return yoz("qatnov_boshlandi", { qatnov: id }) ? id : null; };   // QR'dan kelganda qatnov o'zi ochiladi
const buyurtma = f => H.buyurtma[f] || null;
const kunda = ms => U.ishKuni(ms, H.S.kun_boshi);
const yoqmi = (m, b) => H.yoq[m] && kunda(H.yoq[m]) === kunda(vaqt()) && !b.some(x => x.holat === "tola");
const ulangan = a => a.filter(Boolean).join(" · ");

const gap = (h, p = "") => `<div class="gap"><h1>${h}</h1>${p ? `<p>${p}</p>` : ""}</div>`;                                       // ekranning bitta asosiy gapi
const asosiy = (act, yozuv, q = "") => `<div class="asosiy"><button class="tug" data-a="${act}" ${q}>${yozuv}</button></div>`;   // ekranning bitta asosiy tugmasi
const eslat = (a, b = "", sinf = "") => `<div class="eslat ${sinf}"><b>${a}</b>${b ? `<span>${b}</span>` : ""}</div>`;
const qat = (a, b, kichik = "") => `<div class="qat"><span>${a}${kichik ? `<small>${kichik}</small>` : ""}</span><b>${b}</b></div>`;
const bqat = (act, a, kichik = "", q = "", ong = "") => `<button class="qat bos" data-a="${act}" ${q}><span>${a}${kichik ? `<small>${kichik}</small>` : ""}</span>${ong || B.oq}</button>`;
const royxat = s => s ? `<div class="royxat">${s}</div>` : "";
const telRaqam = t => esc(t.replace(/[^\d+]/g, ""));
const aloqaB = x => (x.telefon ? `<a class="doira" href="tel:${telRaqam(x.telefon)}" aria-label="Qo'ng'iroq">${B.tel}</a>` : "") + (Number.isFinite(x.lat) && Number.isFinite(x.lng) ? `<a class="doira" href="https://yandex.uz/maps/?rtext=~${x.lat},${x.lng}&rtt=auto" target="_blank" rel="noopener" aria-label="Xaritada yo'l">${B.joy}</a>` : "");
const joyimB = nega => D.men.lat == null ? royxat(bqat("joyim", "Joyimni belgilash", nega)) : "";
const radXabar = () => { const r = xot.ol("rad." + KOD) || []; return r.length ? `<div class="eslat xato"><b>${r.length} ta amal qabul qilinmadi</b><span>${esc(r[r.length - 1].sabab)}</span><button class="matnli" data-a="radYop">Tushundim</button></div>` : ""; };
const toifaQator = o => TOIFALAR.filter(t => o[t] > 0).map(t => qat(nuqta(t) + TOIFA[t].nom, kg(o[t]))).join("");
const ulush = o => `<div class="ulush">${TOIFALAR.filter(t => o[t] > 0).map(t => `<i style="${rang(t)};flex:${o[t]}"></i>`).join("")}</div>` + royxat(toifaQator(o));

const sath = {};                                     // idishning oldingi ko'rsatilgan to'laligi: o'zgargandagina harakatlanadi
// Rad sababi bazada o'zgarmay saqlanadi (server shu ro'yxat bilan tekshiradi), faqat ko'rinishi yangilangan:
// 13.12 dan qoida: faqat ovqat, go'shtlisi ham; suyak, plastik, salfetka solinmaydi.
const SABAB_NOM = { "Go'sht yoki suyak bor": "Suyak bor" }, sababNom = s => esc(SABAB_NOM[s] || s || "");
const idishNom = b => TOIFA[b.toifa].qisqa + (idishlari(b.manba).filter(x => x.toifa === b.toifa).length > 1 ? " " + b.id.replace(/^.*-\D+/, "") : "");
function chelak(b, { o, act = "toldi", bashorat } = {}) {
  const tola = b.holat === "tola" && !o, d = tola ? b.daraja : 0, dan = sath[b.id] ?? d; sath[b.id] = d;
  const [sinf, yozuv] = o ? ["oldi", `${verg(yig(o, x => x.netto))} kg`] : tola ? ["tola", bashorat ? `≈ ${verg(U.bashorat(H, b).kg)} kg` : b.daraja === 50 ? "Yarim" : "To'la"] : b.holat === "rad" ? ["rad", "Olinmadi"] : ["", "Bo'sh"];
  return `<button class="chelak ${sinf}" data-a="${act}" data-id="${esc(b.id)}">${chelakSvg(b.toifa, d, { dan, belgi: sinf === "rad" || sinf === "oldi" ? sinf : "" })}<b>${idishNom(b)}</b><span>${yozuv}</span></button>`;
}
const chelaklar = (b, q = () => ({})) => `<div class="chelaklar">${b.map(x => chelak(x, q(x))).join("")}</div>`;
const minilar = b => `<span class="minilar">${b.map(x => `<i class="${x.holat}" style="${rang(x.toifa)};--d:${x.holat === "tola" ? x.daraja : 0}%" title="${TOIFA[x.toifa].nom}"></i>`).join("")}</span>`;

const V = {};   // ekranlar

// ---------- RESTORAN, TO'YXONA ----------
V.bugun = () => {
  const m = D.men, b = idishlari(m.id), q = faolQ(), old = H.olindi.filter(o => o.manba === m.id && kunda(o.vaqt) === kunda(vaqt())), tola = b.filter(x => x.holat === "tola").length, yoq = yoqmi(m.id, b), rad = b.filter(x => x.holat === "rad");
  const keladi = `Mashina ${esc(H.S.yigish)} atrofida keladi`;
  return (!b.length ? gap("Idishlar hali yo'q", "Yemish jamoasi qo'shgach, shu yerda chiqadi")
    : q && !tola && old.some(o => o.qatnov === q.id) ? gap("Olib ketildi, rahmat", "Idish yana to'lsa, uni bosing")
    : q ? gap("Mashina yo'lga chiqdi", tola ? "To'lgan idishlarni tayyor qo'ying" : "To'lgan idish bo'lsa, uni bosing")
    : yoq ? gap("Bugun qoldiq yo'q", "Idish to'lsa, uni bosing")
    : tola ? gap(`${tola} ta idish tayyor`, keladi) : gap("Qaysi idish to'ldi?", keladi))
    + chelaklar(b) + rad.map(x => eslat(`${idishNom(x)} olinmadi`, `${sababNom(x.sabab)}. Qayta ajratib, idishni yana bosing.`, "xato")).join("")
    + (old.length ? royxat(qat("Bugun olib ketildi", kg(yig(old, o => o.netto)))) : "") + (m.rol === "toyxona" ? toylar(m.id) : "") + joyimB("Haydovchi adashmaydi. Hozir shu binoda bo'ling.")
    + (b.length && !tola && !yoq && !q ? `<button class="matnli" data-a="yoq">Bugun qoldiq yo'q</button>` : "");
};
function toylar(m) {
  const o = U.mehmonKg(H, m), kel = H.toylar.filter(t => t.manba === m && t.sana >= U.kunSur(sana(vaqt()), -1)).sort((a, b) => a.sana.localeCompare(b.sana));
  return `<h2>To'ylar</h2>` + royxat(kel.map(t => `<div class="qat"><span>${katta(kunNom(t.sana))}, ${t.payt === "nahor" ? "nahorgi osh" : "kechki to'y"}<small>${t.mehmon} mehmon${o ? `, ≈ ${verg(t.mehmon * o.kg)} kg qoldiq` : ""}</small></span><button class="matnli" data-a="bekor" data-id="${t.id}">O'chirish</button></div>`).join(""))
    + (o ? `<p class="izoh">O'lchangan: bir mehmonga ${pul(o.kg * 1000)} g qoldiq</p>` : "") + `<button class="tug ikki" data-a="toy" data-id="${m}">To'y qo'shish</button>`;
}
V.hisobot = () => hisobotHtml(D.men.id);
function hisobotHtml(m) {
  const r = U.hisobot(H, m, period, vaqt()), kunlik = r.kun.map(k => yig(TOIFALAR, t => k[t]));
  const davr = `<div class="tanla teng chopsiz">${[7, 30].map(n => `<label><input type="radio" name="per" value="${n}" data-c="period" ${period === n ? "checked" : ""}><span>${n} kun</span></label>`).join("")}</div>`;
  if (!r.kg) return gap("Hisobot hali bo'sh", "Birinchi qatnovdan keyin qaysi turdan necha kilo qolgani chiqadi") + davr;
  const eng = [...TOIFALAR].sort((a, b) => r.jami[b] - r.jami[a])[0];
  return gap(`${verg(r.kg)} kg qoldiq`, `Oxirgi ${period} kunda${r.rad ? `, ${r.rad} marta olinmadi` : ""}`) + davr + ulush(r.jami)
    + `<h2>Kunlar bo'yicha, kg</h2>${ustunlar(r.kun)}<p class="izoh chopsiz" id="ustmat">Ustunni bosing: o'sha kunning kilosi chiqadi</p>`
    + eslat(`Qoldiqning ${Math.round(r.jami[eng] / r.kg * 100)} foizi ${TOIFA[eng].nom.toLowerCase()}`, "Tayyorlash miqdorini shu turdan boshlab qayta hisoblab ko'ring.")
    + `<details><summary>Jadval</summary><table><thead><tr><th>Kun</th>${TOIFALAR.map(t => `<th>${TOIFA[t].qisqa}</th>`).join("")}<th>Jami</th></tr></thead><tbody>${r.kun.filter((k, i) => kunlik[i]).reverse().map(k => `<tr><td>${kunNom(k.sana)}</td>${TOIFALAR.map(t => `<td>${k[t] ? verg(k[t]) : "–"}</td>`).join("")}<td>${verg(yig(TOIFALAR, t => k[t]))}</td></tr>`).join("")}</tbody></table></details><button class="matnli chopsiz" data-a="chop">Chop etish yoki PDF</button>`;
}
function ustunlar(kun) {
  const W = 340, E = 150, P = 28, jam = kun.map(k => yig(TOIFALAR, t => k[t])), max = Math.max(...jam);
  const q = [.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find(x => max / x <= 3) || max / 3, top = Math.ceil(max / q) * q, w = (W - P) / kun.length, bw = Math.min(24, w * .62), y = v => E - v / top * (E - 14);
  let s = "";
  for (let v = 0; v <= top + 1e-9; v += q) s += `<line class="chiz" x1="${P}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${P - 7}" y="${y(v) + 4}" text-anchor="end">${verg(v)}</text>`;
  kun.forEach((k, i) => {
    const x = P + w * i + (w - bw) / 2, bor = TOIFALAR.filter(t => k[t] > 0); let past = 0;
    bor.forEach((t, j) => {   // ustma-ust bo'laklar orasida 2px oq chiziq, faqat eng yuqorisi yumaloq
      const y1 = y(past), h = Math.max(1, y1 - y(past + k[t]) - (j < bor.length - 1 ? 2 : 0)), yt = y1 - h, r = j === bor.length - 1 ? Math.min(4, h) : 0;
      s += `<path fill="${TOIFA[t].rang}" d="M${x} ${y1}V${yt + r}q0 ${-r} ${r} ${-r}H${x + bw - r}q${r} 0 ${r} ${r}V${y1}z"/>`; past += k[t];
    });
    if (kun.length <= 7 || (kun.length - 1 - i) % 5 === 0) s += `<text x="${P + w * i + w / 2}" y="${E + 18}" text-anchor="middle">${kun.length <= 7 ? HAFTA[new Date(k.sana + "T00:00:00Z").getUTCDay()] : +k.sana.slice(8) + "." + k.sana.slice(5, 7)}</text>`;
    const m = `${katta(kunNom(k.sana))}: ${jam[i] ? `${verg(jam[i])} kg (${bor.map(t => `${TOIFA[t].qisqa.toLowerCase()} ${verg(k[t])}`).join(", ")})` : "olib ketilmagan"}`;
    s += `<rect class="nish" tabindex="0" role="img" aria-label="${m}" data-a="ustun" data-m="${m}" x="${P + w * i}" y="0" width="${w}" height="${E + 22}"><title>${m}</title></rect>`;
  });
  return `<svg class="ust" viewBox="0 0 ${W} ${E + 24}">${s}</svg>`;
}

// ---------- HAYDOVCHI (rol nomi kodda: yiguvchi) ----------
V.qatnov = () => faolQ() ? qatnovKetyapti(faolQ()) : qatnovReja();
const joyQ = (x, n, kichik, ich = "") => `<div class="joy ${n ? "" : "kut"}"><i>${n || ""}</i><div class="t"><b>${esc(x.nom)}</b>${kichik ? `<small>${kichik}</small>` : ""}${ich}</div>${aloqaB(x)}</div>`;
function qatnovReja() {
  const mb = manbalar(), fm = fermalar(), tola = Object.values(H.idish).filter(b => b.holat === "tola" && b.faol && mb.some(m => m.id === b.manba)), p = U.jamBashorat(H, tola);
  const kerak = yig(fm, f => (buyurtma(f.id) || {}).kg), bor = mb.filter(m => tola.some(b => b.manba === m.id)), y = U.yol(bor, fm), kam = kerak - p.kg;
  const tart = [...y.yol.filter(x => x.rol !== "fermer"), ...bor.filter(x => y.joysiz.includes(x))], qolgan = mb.filter(m => !bor.includes(m)), joysiz = x => x.lat == null && "joyi belgilanmagan";
  if (tola.length && y.yol.length > 1 && yolKm(y.yol) == null) yolOl(y.yol).then(v => { if (v) hisobla(true); });   // yo'l kelgach, km yo'l bo'yicha ko'rinadi
  return gap(tola.length ? `${tola.length} ta idish tayyor` : "Tayyor idish hali yo'q", tola.length ? ulangan([`≈ ${verg(p.kg)} kg (± ${verg(p.xato)})`, y.km > 0 && `${verg(yolKm(y.yol) ?? y.km)} km`]) : `Odatda ${esc(H.S.yigish)} atrofida yig'iladi`)
    + (!kerak ? eslat("Fermer hali buyurtma bermagan") : !tola.length ? "" : kam > p.xato ? eslat("Fermerga yetmaydi", `${kg(kerak)} so'ragan, taxminan ${kg(kam)} kam. O'rniga ≈ ${kg(kam / H.S.nisbat)} kepak kerak bo'ladi.`, "ogoh") : eslat(kam > 0 ? "Zo'rg'a yetadi" : "Yetadi", `Fermer ${kg(kerak)} so'ragan`))
    + (p.kg > H.S.mashina_kg ? eslat("Bitta mashinaga sig'maydi", `Chegara ${kg(H.S.mashina_kg)}, ${Math.ceil(p.kg / H.S.mashina_kg)} ta qatnov kerak.`, "ogoh") : "")
    + `<div class="yol">` + tart.map((m, i) => joyQ(m, i + 1, ulangan([esc(m.manzil), joysiz(m)]), minilar(idishlari(m.id)))).join("") + (bor.length ? fm.map((f, i) => joyQ(f, tart.length + i + 1, ulangan([buyurtma(f.id) && `${verg(buyurtma(f.id).kg)} kg so'ragan`, joysiz(f)]))).join("") : "") + qolgan.map(m => joyQ(m, 0, yoqmi(m.id, idishlari(m.id)) ? "Bugun qoldiq yo'q" : "Hali belgilamagan")).join("") + `</div>`
    + (y.yol.length > 1 ? `<button class="matnli" data-a="xaritaOch">Xaritada ko'rish</button>` : "") + asosiy("boshla", "Qatnovni boshlash", tola.length ? "" : `data-bosh="1"`);
}
function qatnovKetyapti(q) {
  const mb = manbalar(), fm = fermalar(), jam = yig(Object.values(U.yuk(q))), tart = U.yol(mb, fm).yol.map(x => x.id), sar = [...mb].sort((a, b) => (tart.indexOf(a.id) + 1 || 99) - (tart.indexOf(b.id) + 1 || 99)), bosh = jam <= .05, tugat = bosh && q.jonatma.length > 0;
  return gap(!bosh ? `${verg(jam)} kg mashinada` : tugat ? "Yem yo'lga chiqdi" : "Idishlarni torting", tugat ? "Mashina pulini yozib, qatnovni yakunlang" : "Tortilgan idishni bosib, kilosini yozing")
    + (skanBor() && !tugat ? `<button class="tug ikki" data-a="skan">${B.qr} QR kodni skanerlash</button>` : "")
    + q.jonatma.map(j => { const f = odam(j.oluvchi); return `<div class="joy jon"><div class="t"><b>${esc(f.nom)}: ${kg(j.kg)}</b><small>${j.qabul ? `qabul qildi: ${verg(j.qabul.kg)} kg` : ulangan([`${soat(j.vaqt)} da chiqdi`, j.mashina && `<span class="lot">${esc(j.mashina)}</span>`])}</small>${j.qabul ? "" : `<button class="matnli" data-a="bekorSora" data-id="${j.id}">Jo'natishni bekor qilish</button>`}</div>${j.qabul ? "" : aloqaB(f)}</div>`; }).join("")
    + sar.map(m => `<section><div class="joy bosh"><div class="t"><b>${esc(m.nom)}</b>${m.manzil ? `<small>${esc(m.manzil)}</small>` : ""}</div>${aloqaB(m)}</div>${chelaklar(idishlari(m.id), b => { const o = q.olindi.filter(x => x.idish === b.id); return { act: "tort", o: o.length ? o : null, bashorat: true }; })}</section>`).join("")
    + (tugat ? asosiy("yakun", "Qatnovni yakunlash") : `<button class="matnli" data-a="yakun">Qatnovni yakunlash</button>` + (bosh ? "" : asosiy("jonat", "Fermerga jo'natish")));
}
V.tarix = () => {
  const q = [...H.qatnovlar].reverse().slice(0, 40);
  return (q.length ? gap(`${H.qatnovlar.length} ta qatnov`, `Jami ${kg(yig(H.olindi, o => o.netto))}`) : gap("Hali qatnov bo'lmagan"))
    + royxat(q.map(x => { const n = kg(yig(x.olindi, o => o.netto)), k = ulangan([`${x.olindi.length} ta idish`, x.radlar.length && `${x.radlar.length} ta olinmadi`]), nom = `${katta(kunNom(sana(x.boshlandi)))}, ${soat(x.boshlandi)}`; return x.tugadi && x.narx == null ? bqat("yakun", nom, `${k}<br><u>Mashina pulini yozish</u>`, `data-id="${x.id}"`, `<b>${n}</b>`) : qat(nom, `${n}<small>${x.tugadi ? som(x.narx) : "ketyapti"}</small>`, k); }).join("")) + amallar(10);
};

// ---------- FERMER ----------
V.yem = () => {
  const f = D.men.id, by = buyurtma(f), meniki = H.jonatmalar.filter(j => j.oluvchi === f), kel = meniki.filter(j => !j.qabul), bor = meniki.filter(j => j.qabul).reverse(), q = faolQ(), yig1 = q && !meniki.some(j => j.qatnov === q.id), j = kel[0], mash = q ? yig(q.olindi, o => o.netto) : 0;
  return (j ? gap(`${verg(j.kg)} kg yem yo'lda`, ulangan([`${qachon(j.vaqt)} da chiqdi`, j.mashina && `<span class="lot">${esc(j.mashina)}</span>`])) + ulush(j.toifalar) + (by && by.kg - j.kg > by.kg * .05 ? eslat(`Buyurtmadan ${kg(by.kg - j.kg)} kam`, `O'rniga taxminan ${kg((by.kg - j.kg) / H.S.nisbat)} kepak kerak bo'ladi.`) : "")
    : yig1 ? gap("Yem yig'ilyapti", mash ? `Hozircha mashinada ${kg(mash)}` : `${soat(q.boshlandi)} da boshlandi`) : by ? gap("Hozir yo'lda yem yo'q", `Odatda ${esc(H.S.yigish)} atrofida yig'iladi`) : gap("Kuniga qancha yem kerak?", "Yig'ish shunga qarab rejalashtiriladi"))
    + (kel.length > 1 ? royxat(kel.slice(1).map(x => bqat("qabul", `Yana ${kg(x.kg)} yo'lda`, `${qachon(x.vaqt)} da chiqdi`, `data-id="${x.id}"`)).join("")) : "")
    + (by ? `<h2>Buyurtmam</h2>` + royxat(bqat("buyurtma", `Har kuni ${kg(by.kg)}`, by.toifalar.map(t => TOIFA[t].qisqa).join(", "))) : "")
    + (bor.length ? `<h2>Olganlarim</h2>` + royxat(bor.slice(0, 7).map(x => qat(`${katta(kunNom(sana(x.qabul.vaqt)))}, ${soat(x.qabul.vaqt)}`, kg(x.qabul.kg), { toza: "toza", plastik: "plastik chiqdi", hidli: "aynigan" }[x.qabul.sifat])).join("")) : "")
    + joyimB("Mashina adashmaydi. Hozir fermada bo'ling.") + (j ? asosiy("qabul", "Yetib keldi, qabul qilaman", `data-id="${j.id}"`) : by ? "" : asosiy("buyurtma", "Buyurtma berish"));
};
V.hisob = () => {
  const h = U.hisob(H, D.men.id), t = H.tolovlar.filter(x => x.oluvchi === D.men.id).reverse();
  return gap(som(Math.abs(h.qoldi)), h.qoldi < 0 ? "To'lashingiz kerak" : h.qoldi ? "Hisobingizda qoldi" : "Qarz ham, qoldiq ham yo'q") + royxat(qat("To'ladingiz", som(h.tolandi)) + qat("Olgan yemingiz", som(h.pul), `${verg(h.kg)} kg, kilosi ${som(H.S.narx)}`))
    + (t.length ? `<h2>To'lovlar</h2>` + royxat(t.map(x => qat(`${katta(kunNom(sana(x.vaqt)))}, ${soat(x.vaqt)}`, som(x.summa), x.usul)).join("")) : "") + `<p class="izoh">Pul ilova orqali o'tmaydi. Naqd yoki kartaga berasiz, jamoa shu yerga yozadi.</p>`;
};
V.kuzatuv = () => {
  const k = H.kuzatuvlar.filter(x => x.oluvchi === D.men.id), n = U.natija({ ...H, kuzatuvlar: k }).nisbat;
  return (n ? gap(`${verg(n)} kg qoldiq = 1 kg kepak`, "Sizning o'lchovingiz") : gap("Qoldiq kepak o'rnini bosadimi?", "Bir xil lichinkani ikki idishga teng bo'ling. Biriga qoldiq, biriga kepak bering, kilosini yozib boring."))
    + royxat([...k].reverse().map(x => qat(x.yem === "kepak" ? "Kepak" : "Qoldiq", kg(x.kg), ulangan([qachon(x.vaqt), x.ortdi != null && `ortdi ${verg(x.ortdi)} kg`, x.lichinka != null && `lichinka ${verg(x.lichinka)} kg`, esc(x.izoh)]))).join("")) + asosiy("kuzatuv", "Kilo yozish");
};

// ---------- BOSHQARUV ----------
const TAVSIF = {
  toldi: (d, b) => `${b} ${d.daraja === 50 ? "yarim to'ldi" : "to'ldi"}`, bosh: (d, b) => `${b} belgisi olindi`, yoq: () => "Bugun qoldiq yo'q", toy: d => `To'y: ${kunNom(d.sana)}, ${d.mehmon} mehmon`, qatnov_boshlandi: () => "Qatnov boshlandi",
  olindi: (d, b) => `${b} tortildi: ${verg(d.netto)} kg`, rad: (d, b) => `${b} olinmadi: ${sababNom(d.sabab)}`, jonatildi: (d, b, o) => `Jo'natildi: ${verg(yig(Object.values(d.toifalar)))} kg, ${o}`, qabul: (d, b, o) => `Qabul qilindi: ${verg(d.kg)} kg, ${o}`,
  qatnov_tugadi: d => `Qatnov tugadi${d.narx != null ? `, ${pul(d.narx)} so'm` : ""}`, buyurtma: (d, b, o) => `Buyurtma: kuniga ${verg(d.kg)} kg, ${o}`, tolov: (d, b, o) => `To'lov: ${pul(d.summa)} so'm, ${o}`, kuzatuv: (d, b, o) => `Kuzatuv: ${d.yem} ${verg(d.kg)} kg, ${o}`,
};
const tavsif = v => TAVSIF[v.tur] ? TAVSIF[v.tur](v.data, `<span class="lot">${esc(v.data.idish)}</span>`, v.oluvchi ? esc(odam(v.oluvchi).nom) : "") : v.tur;
const amallar = n => {
  const a = H.jurnal.filter(v => D.men.rol === "boshqaruv" || v.kim === D.men.id).slice(-n).reverse();
  return a.length ? `<details><summary>So'nggi yozuvlar</summary>${a.map(v => `<div class="qat"><span>${tavsif(v)}<small>${ulangan([qachon(v.vaqt), esc(odam(v.kim).nom), v.kutmoqda && "yuborilmoqda"])}</small></span><button class="matnli" data-a="bekorSora" data-id="${v.id}">Bekor</button></div>`).join("")}</details>` : "";
};
function diqqat() {
  const t = vaqt(), r = [], q = H.faolQatnov;
  for (const b of Object.values(H.idish)) if (b.faol) {
    const n = `${esc(odam(b.manba).nom)}: ${idishNom(b).toLowerCase()}`;
    if (b.holat === "tola" && t - b.vaqt > H.S.max_soat * 3600e3) r.push(["xato", `${n} ${Math.floor((t - b.vaqt) / 3600e3)} soatdan beri to'la`, "Bugun olib ketilsin"]);
    if (b.holat === "rad") r.push(["xato", `${n} olinmadi`, sababNom(b.sabab)]);
  }
  for (const j of H.jonatmalar) if (j.qabul && t - j.qabul.vaqt < 3 * 86400e3) {
    if (j.kg && Math.abs(j.qabul.kg - j.kg) / j.kg > .05) r.push(["ogoh", "Kilo to'g'ri kelmadi", `${esc(odam(j.oluvchi).nom)}: jo'natildi ${verg(j.kg)}, qabul ${verg(j.qabul.kg)} kg`]);
    if (j.qabul.sifat !== "toza") r.push(["xato", j.qabul.sifat === "plastik" ? "Yemdan plastik chiqdi" : "Yem aynigan", `${esc(odam(j.oluvchi).nom)}${j.qabul.izoh ? ": " + esc(j.qabul.izoh) : ""}`]);
  }
  if (q && t - q.boshlandi > 6 * 3600e3) r.push(["ogoh", "Qatnov yakunlanmagan", `${qachon(q.boshlandi)} da boshlangan`]);
  return r.map(x => eslat(x[1], x[2], x[0])).join("");
}
V.holat = () => {
  const mb = manbalar(), fm = fermalar(), bugun = kunda(vaqt()), qadam = [[mb.length, "Restoran yoki to'yxona"], [D.idishlar.some(b => b.faol), "Idishlar"], [fm.length, "Fermer"], [D.ishtirokchilar.some(x => x.rol === "yiguvchi" && x.faol), "Yig'uvchi"]];
  if (qadam.slice(0, 3).some(x => !x[0])) return gap("Boshlaymiz", "Avval qatnashchilarni qo'shing") + royxat(qadam.map(x => qat(x[1], x[0] ? "tayyor" : `<span class="sust">kerak</span>`)).join("")) + asosiy("koz", "Sozlashga o'tish", `data-v="sozlash"`);
  const yigildi = yig(H.olindi.filter(o => kunda(o.vaqt) === bugun), o => o.netto), tola = Object.values(H.idish).filter(b => b.holat === "tola" && b.faol).length, yolda = yig(H.jonatmalar.filter(j => !j.qabul), j => j.kg), qabul = yig(H.jonatmalar.filter(j => j.qabul && kunda(j.qabul.vaqt) === bugun), j => j.qabul.kg);
  return (yigildi ? gap(`Bugun ${verg(yigildi)} kg yig'ildi`, katta(ulangan([tola || yolda || qabul ? "" : "Olib ketish tugadi", tola && `${tola} ta idish to'la`, yolda && `${verg(yolda)} kg yo'lda`, qabul && `fermer ${verg(qabul)} kg oldi`]))) : tola ? gap(`${tola} ta idish tayyor`, `Olib ketish vaqti ${esc(H.S.yigish)}`) : gap("Bugun hali yig'ilmadi", "Idishlar bo'sh")) + diqqat()
    + royxat(mb.map(m => bqat("koz", `<b>${esc(m.nom)}</b>`, "", `data-v="m:${m.id}"`, minilar(idishlari(m.id)) + B.oq)).join("") + fm.map(f => { const b = buyurtma(f.id); return bqat("koz", `<b>${esc(f.nom)}</b>`, "", `data-v="m:${f.id}"`, `<span class="sust">${b ? `kuniga ${verg(b.kg)} kg` : "buyurtma yo'q"}</span>${B.oq}`); }).join("")) + amallar(15);
};
function birQatnashchi(x) {                           // boshqaruv: bitta manba yoki ferma sahifasi
  const orqa = `<button class="matnli orqa chopsiz" data-a="koz" data-v="holat">${B.orqa}Orqaga</button>`;
  if (x.rol !== "fermer") return orqa + gap(esc(x.nom), "Qo'ng'iroq qilib aytishsa, idishni o'zingiz belgilang") + chelaklar(idishlari(x.id)) + (x.rol === "toyxona" ? toylar(x.id) : "") + `<hr>` + hisobotHtml(x.id);
  const b = buyurtma(x.id), h = U.hisob(H, x.id);
  return orqa + gap(esc(x.nom), b ? `Kuniga ${kg(b.kg)} so'ragan` : "Hali buyurtma yo'q") + royxat(qat(h.qoldi < 0 ? "Qarzi" : "Hisobida", som(Math.abs(h.qoldi))) + qat("Olgan yemi", kg(h.kg)) + H.jonatmalar.filter(j => j.oluvchi === x.id && !j.qabul).map(j => bqat("qabul", `${kg(j.kg)} yo'lda`, "Qabulni uning o'rniga yozish", `data-id="${j.id}"`)).join("") + bqat("buyurtma", b ? "Buyurtmani o'zgartirish" : "Buyurtma yozish", "", `data-id="${x.id}"`)) + asosiy("tolov", "To'lov yozish", `data-id="${x.id}"`);
}
V.natija = () => {
  const n = U.natija(H), yq = `<span class="sust">hali yo'q</span>`, tug = H.qatnovlar.filter(q => q.tugadi && q.narx != null).length, qop = n.birKg != null && H.S.narx > 0 ? n.birKg <= H.S.narx : null;
  return (n.birKg != null ? gap(som(n.birKg), "1 kg yemni yetkazish narxi") : gap("O'lchov hali yo'q", "Birinchi qatnov yakunlangach chiqadi"))
    + (qop == null ? "" : qop ? eslat("Narx qatnovni qoplaydi", `1 kg ${som(H.S.narx)}dan sotilyapti`) : eslat("Narx qatnovni hali qoplamaydi", `1 kg ${som(H.S.narx)}dan sotilyapti. Bir qatnovda kamida ${kg(Math.ceil(n.xarajat / tug / H.S.narx))} bo'lishi kerak.`, "ogoh"))
    + royxat(qat("Qatnovlar", n.qatnov) + qat("Yig'ilgan yem", kg(n.kg)) + qat("Fermer qabul qildi", n.jonKg ? kg(n.qabulKg) : yq) + qat("Fermer to'ladi", n.tolandi ? som(n.tolandi) : yq) + qat("Olinmagan idish", n.rad) + qat("Idish kutgan vaqt", n.kutdi != null ? `${verg(n.kutdi)} soat` : yq) + qat("1 kg kepak o'rniga", n.nisbat ? `${verg(n.nisbat)} kg qoldiq` : yq))
    + `<h2>Kilo bashorati</h2>` + (n.xatoN ? royxat(qat("O'rganib borgan ilova", `± ${kg(n.xato)}`) + qat(`Oddiy qoida, 1 litr = ${String(H.S.k0).replace(".", ",")} kg`, `± ${kg(n.oddiyXato)}`)) + `<p class="izoh">O'rtacha xato, ${n.xatoN} ta tortishda</p>` : `<p class="izoh">Idish ikkinchi marta tortilgach, bashorat xatosi chiqadi</p>`)
    + (H.bashoratlar.length ? `<details><summary>Har tortish</summary><table><thead><tr><th>Idish</th><th>Bashorat</th><th>Tarozi</th><th>Xato</th></tr></thead><tbody>${[...H.bashoratlar].reverse().slice(0, 60).map(o => `<tr><td><span class="lot">${esc(o.idish)}</span></td><td>${verg(o.bashorat)}</td><td>${verg(o.netto)}</td><td>${verg(Math.abs(o.bashorat - o.netto))}</td></tr>`).join("")}</tbody></table></details>` : "") + `<button class="matnli" data-a="csv">Jadvalni yuklab olish</button><p class="izoh ort">Faqat ilovaga kiritilgan yozuvlardan hisoblanadi</p>`;
};
V.sozlash = () => {
  const s = H.S, oz = (k, t) => t + (D.sozlama[k] === undefined ? ` <span class="teg">faraz</span>` : ""), kasr = x => String(x).replace(".", ","), sar = (a, act) => `<h2>${a}<button class="doira" data-a="${act}" aria-label="${a}: qo'shish">${B.qosh}</button></h2>`;
  return sar("Qatnashchilar", "odam") + royxat(D.ishtirokchilar.map(x => `<div class="qat"><button class="nomi" data-a="odam" data-id="${x.id}">${esc(x.nom)}<small>${ulangan([ROL[x.rol], !x.faol && "o'chirilgan", x.lat == null && (MANBA.includes(x.rol) || x.rol === "fermer") && "joyi yo'q"])}</small></button><button class="doira" data-a="havola" data-id="${x.id}" aria-label="Shaxsiy havola">${B.qr}</button></div>`).join(""))
    + sar("Idishlar", "idishYangi") + (D.idishlar.length ? royxat(manbalar().flatMap(m => idishlari(m.id)).concat(D.idishlar.filter(b => !b.faol)).map(b => bqat("idishYangi", `${nuqta(b.toifa)}${TOIFA[b.toifa].nom}`, ulangan([esc(odam(b.manba).nom), `${verg(b.litr)} litr`, !b.faol && "o'chirilgan"]), `data-id="${b.id}"`, `<span class="sust lot">${esc(b.id)}</span>`)).join("")) + `<button class="tug ikki" data-a="koz" data-v="stiker">${B.qr} Stikerlarni chop etish</button>` : `<p class="izoh">Har restoranga uch idish: non, sabzavot, ovqat</p>`)
    + `<h2>Hisob-kitob</h2>` + royxat(qat(oz("narx", "1 kg narxi"), som(s.narx)) + qat(oz("nisbat", "1 kg kepak o'rniga"), kg(s.nisbat)) + qat(oz("k0", "1 litr idishda"), kasr(s.k0) + " kg") + qat(oz("mashina_kg", "Mashina sig'imi"), kg(s.mashina_kg)) + qat(oz("max_soat", "Idish ko'pi bilan turadi"), s.max_soat + " soat") + qat(oz("yigish", "Olib ketish vaqti"), esc(s.yigish)) + qat("Aloqa telefoni", esc(s.aloqa) || `<span class="sust">yo'q</span>`)) + `<button class="tug ikki" data-a="parametr">O'zgartirish</button>`;
};
V.stiker = () => `<div class="chopsiz"><button class="matnli orqa" data-a="koz" data-v="sozlash">${B.orqa}Orqaga</button>${gap("QR yorliqlar", "Katta rasmli stikerdagi uzuq chiziqli joyga yopishtiring")}<button class="tug" data-a="chop">Chop etish</button><p class="izoh">Rasmli stiker: ilova papkasidagi rasmli-stiker.html</p></div><div class="stikerlar">${manbalar().flatMap(m => idishlari(m.id)).map(b => `<div class="stiker" data-t="${b.toifa}" style="${rang(b.toifa)}"><div class="r"><svg viewBox="-8 -8 64 64" aria-hidden="true"><circle cx="24" cy="24" r="31" fill="#fff"/>${RASM[b.toifa]}</svg><b>${TOIFA[b.toifa].qisqa.toUpperCase()}</b></div><div class="q">${qrSvg(manzil() + "#i=" + b.id, 180)}<b class="lot">${esc(b.id)}</b><small>${esc(odam(b.manba).nom)}</small><small>Haydovchi: skanerlab torting</small></div></div>`).join("")}</div>`;
const manzil = () => location.origin + location.pathname.replace(/index\.html$/, ""), havolasi = x => `${manzil()}#k=${x.kod}`;

// ---------- chizish ----------
const NAV = {
  restoran: [["bugun", "Idishlar", "idish"], ["hisobot", "Hisobot", "hisob"]], toyxona: [["bugun", "Idishlar", "idish"], ["hisobot", "Hisobot", "hisob"]],
  fermer: [["yem", "Yem", "mashina"], ["hisob", "Hisob", "pul"], ["kuzatuv", "Kuzatuv", "kuz"]], yiguvchi: [["qatnov", "Qatnov", "mashina"], ["tarix", "Tarix", "tarix"]],
  boshqaruv: [["holat", "Holat", "uy"], ["qatnov", "Qatnov", "mashina"], ["natija", "Natija", "hisob"], ["sozlash", "Sozlash", "soz"]],
};
const kirillmi = () => xot.ol("til") === "k", ogir = el => { if (kirillmi()) tarjima(el); };
function boshChiz() {
  const n = KOD ? navbat().length : 0, [k, m] = D && D.eskirgan ? ["uzuq", "Havola eskirgan"] : !navigator.onLine || aloqa === "uzuq" ? ["uzuq", n ? `${n} ta yuborilmagan` : "Aloqa yo'q"] : n ? ["kutish", "Yuborilmoqda"] : aloqa === "ok" ? ["ok", ""] : ["kutish", "Ulanmoqda"], bor = D && D.men;
  document.documentElement.classList.toggle("kir", kirillmi());
  $("#bosh").innerHTML = bor ? `<div class="ich"><b>${esc(D.men.nom)}</b><button class="sinx ${k}" data-a="sinx" aria-label="${m || "Saqlandi"}"><i></i>${m}</button><button class="menyu" data-a="menyu" aria-label="Menyu">${sv(`<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>`)}</button></div>` : `<div class="ich"></div>`;
  ogir($("#bosh"));
}
function chiz() {
  const nav = NAV[D.men.rol], m = korinish && korinish.startsWith("m:") && H.kim[korinish.slice(2)];
  if (!korinish || !(m || V[korinish])) korinish = nav[0][0];
  boshChiz(); const tab = m ? "holat" : korinish === "stiker" ? "sozlash" : korinish;
  $("#ekran").innerHTML = radXabar() + (m ? birQatnashchi(m) : V[korinish]());
  $("#nav").hidden = false; $("#nav").innerHTML = nav.map(x => `<button data-a="koz" data-v="${x[0]}" ${tab === x[0] ? 'aria-current="page"' : ""}>${B[x[2]]}${x[1]}</button>`).join("");
  ogir($("#ekran")); ogir($("#nav"));
  if (ochiqIdish) { const i = ochiqIdish; ochiqIdish = null; idishOch(i); }
}
function idishOch(id) {                              // QR'dan kelgan idish
  if (!H.idish[id]) xabar(`${id} idishi sizga biriktirilmagan`);
  else if (MANBA.includes(D.men.rol)) A.toldi({ dataset: { id } });
  else if (D.men.rol === "fermer") xabar("Bu QR kod haydovchi uchun");
  else { korinish = "qatnov"; hisobla(true); A.tort({ dataset: { id } }); }          // qatnov boshlanmagan bo'lsa ham: saqlanganda o'zi boshlanadi
}
let xaritaEl = null, xarita = null, qatlam = null;
const yukla = (teg, o) => new Promise((ok, yoq) => { const e = document.createElement(teg); Object.assign(e, o); e.onload = ok; e.onerror = yoq; document.head.append(e); });
// Haqiqiy yo'l: OpenStreetMap ma'lumoti, OSRM (routing.openstreetmap.de). Faqat nuqtalar boradi, nomlar emas.
// Internet yo'q yoki xizmat javob bermasa, null: to'g'ri chiziq va uning km'i qoladi, 1 daqiqadan keyin qayta uriniladi.
const YOL_URL = "https://routing.openstreetmap.de/routed-car/route/v1/driving/", yolX = new Map();
const yolKalit = p => p.map(x => `${(+x.lng).toFixed(5)},${(+x.lat).toFixed(5)}`).join(";");
const yolKm = p => { const b = p.length > 1 && yolX.get(yolKalit(p)); return b && b.v ? b.v.km : null; };
function yolOl(p) {
  if (p.length < 2) return Promise.resolve(null);
  const k = yolKalit(p), b = yolX.get(k);
  if (b && (b.v || Date.now() - b.t < 60000)) return b.p;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
  const pr = fetch(YOL_URL + k + "?overview=full&geometries=geojson", { signal: c.signal }).then(r => r.json()).then(j => {
    const r = j.code === "Ok" && j.routes && j.routes[0]; if (!r) return null;
    const v = { km: r.distance / 1000, daq: Math.max(1, Math.round(r.duration / 60)), chiziq: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]) };
    yolX.set(k, { v, p: Promise.resolve(v) }); return v;
  }).catch(() => null).finally(() => clearTimeout(t));
  yolX.set(k, { t: Date.now(), p: pr }); return pr;
}
const yolIzoh = m => { const e = $("#yolIzoh"); if (e) { e.textContent = m; ogir(e); } };
async function xaritaChiz() {                        // xarita qo'shimcha: yuklanmasa, qolgan hamma narsa ishlayveradi
  const p = U.yol(manbalar().filter(m => idishlari(m.id).some(b => b.holat === "tola")), fermalar()).yol;
  if (!xaritaEl) { xaritaEl = document.createElement("div"); xaritaEl.id = "xarita"; }
  const j = $("#xaritaJoy"); if (!j) return; j.replaceChildren(xaritaEl);
  const yo = yolOl(p);                               // xarita yuklanayotganda yo'l ham so'raladi
  try { if (!window.L) await Promise.all([yukla("link", { rel: "stylesheet", href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" }), yukla("script", { src: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" })]); } catch { xaritaEl.remove(); yolIzoh("Xarita yuklanmadi: internet yo'q. Masofa to'g'ri chiziq bo'yicha."); return; }
  if (!xaritaEl.isConnected || !p.length) return;
  if (!xarita) { xarita = L.map(xaritaEl, { zoomControl: false, scrollWheelZoom: false }); L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(xarita); qatlam = L.layerGroup().addTo(xarita); }
  qatlam.clearLayers(); const tog = L.polyline(p.map(x => [x.lat, x.lng]), { color: "#0F2A1F", weight: 3, opacity: .45, dashArray: "6 8" }).addTo(qatlam);
  p.forEach((x, i) => L.marker([x.lat, x.lng], { title: x.nom, icon: L.divIcon({ className: "", iconSize: [26, 26], html: `<div style="width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 13px sans-serif;color:#fff;background:${x.rol === "fermer" ? "#178F4B" : "#0F2A1F"};border:2px solid #fff;box-shadow:0 1px 4px #0006">${i + 1}</div>` }) }).addTo(qatlam));
  xarita.invalidateSize(); xarita.fitBounds(p.map(x => [x.lat, x.lng]), { padding: [30, 30], maxZoom: 14 });
  const v = await yo;
  if (!xaritaEl.isConnected) return;
  if (!v) return yolIzoh("Yo'l ma'lumoti yuklanmadi: chiziq va masofa to'g'ri chiziq bo'yicha.");
  qatlam.removeLayer(tog); const l = L.polyline(v.chiziq, { color: "#0F2A1F", weight: 5, opacity: .85 }).addTo(qatlam);
  xarita.fitBounds(l.getBounds(), { padding: [30, 30], maxZoom: 15 });
  const s = $("#yolKm"); if (s) s.textContent = verg(v.km);
  yolIzoh(`Yo'l bo'yicha, tirbandliksiz ≈ ${v.daq} daqiqa`);
}
const xabarEl = $("#xabar"); let xabarT;
function xabar(m, bekor) {                           // oyna ochiq bo'lsa, xabar uning ustida chiqadi
  ($("#oyna").open ? $("#oyna") : document.body).append(xabarEl);
  xabarEl.innerHTML = `<span>${esc(m)}</span>${bekor ? `<button data-a="bekor" data-id="${bekor}">Bekor qilish</button>` : ""}`; ogir(xabarEl);
  xabarEl.classList.add("on"); clearTimeout(xabarT); xabarT = setTimeout(() => xabarEl.classList.remove("on"), bekor ? 8000 : 3200);
}
function oyna(sarlavha, ich, forma, tugma = "Saqlash") {
  const d = $("#oyna"); document.body.append(xabarEl);
  xabarEl.classList.remove("on"); d.innerHTML = `<button class="yop" data-a="yop" aria-label="Yopish">×</button><div class="ich"><h3>${sarlavha}</h3>${forma ? `<form data-f="${forma}" novalidate>${ich}<p class="fxato" role="alert"></p><button class="tug">${tugma}</button></form>` : ich}</div>`;
  ogir(d); if (!d.open) d.showModal(); d.scrollTop = 0; const i = d.querySelector("[data-fokus]"); if (i) i.focus();
}
const yop = () => $("#oyna").close();
const tanla = (nom, a, bor, tur = "radio", sinf = "") => `<div class="tanla ${sinf}">${a.map(([v, t]) => `<label><input type="${tur}" name="${nom}" value="${v}" ${[].concat(bor).map(String).includes(String(v)) ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
const maydon = (nom, yozuv, qiymat = "", q = `inputmode="decimal"`) => `<label for="m_${nom}">${yozuv}</label><input id="m_${nom}" name="${nom}" value="${esc(qiymat)}" autocomplete="off" ${q}>`;
const yashir = (nom, v) => `<input type="hidden" name="${nom}" value="${esc(v)}">`;
const belgicha = (nom, yozuv, bor) => `<label class="belgicha"><input type="checkbox" name="${nom}" ${bor ? "checked" : ""}> ${yozuv}</label>`;
const IZOH = `<label for="m_izoh">Izoh</label><textarea id="m_izoh" name="izoh" maxlength="300"></textarea>`;

// ---------- tugmalar ----------
const A = {
  xaritaOch() {
    const y = U.yol(manbalar().filter(m => idishlari(m.id).some(b => b.holat === "tola")), fermalar());
    oyna(`Yo'l, <span id="yolKm">${verg(yolKm(y.yol) ?? y.km)}</span> km`, `<div id="xaritaJoy"></div><p class="izoh ort" id="yolIzoh">Yo'l hisoblanmoqda…</p><a class="tug" target="_blank" rel="noopener" href="https://yandex.uz/maps/?rtext=${y.yol.map(x => x.lat + "," + x.lng).join("~")}&rtt=auto">Yandex xaritada ochish</a>`); xaritaChiz();
  },
  koz(e) { korinish = e.dataset.v; scrollTo(0, 0); hisobla(true); }, yop, chop() { print(); }, skan() { skanBoshla(); },
  sinx() { aloqa = "kutish"; boshChiz(); sinx(); },
  ustun(e) { $("#ustmat").textContent = e.dataset.m; ogir($("#ustmat")); },
  radYop() { xot.qoy("rad." + KOD, null); hisobla(true); },
  bekor(e) { xabarEl.classList.remove("on"); bekorQil(e.dataset.id); },
  bekorYop(e) { yop(); bekorQil(e.dataset.id); },
  bekorSora(e) { const v = H.jurnal.find(x => x.id === e.dataset.id); if (v) oyna("Bekor qilinsinmi?", `<p>${tavsif(v)}<br><span class="izoh">${qachon(v.vaqt)}, ${esc(odam(v.kim).nom)}</span></p><button class="tug xavf" data-a="bekorYop" data-id="${v.id}">Ha, bekor qilaman</button><button class="tug ikki" data-a="yop">Qolsin</button>`); },
  menyu() { oyna("Menyu", `${H && H.S.aloqa ? `<a class="tug" href="tel:${telRaqam(H.S.aloqa)}">${B.tel} Jamoaga qo'ng'iroq</a>` : ""}<button class="tug ikki" data-a="til">${kirillmi() ? "Lotin yozuviga o'tish" : `<span class="lot">Кирилл ёзувига ўтиш</span>`}</button><button class="matnli qizil" data-a="chiqSora">Bu telefondan chiqish</button><p class="izoh ort">Nomingizni faqat Yemish jamoasi ko'radi. Fermerga kilolar nomsiz boradi.</p>`); },
  til() { xot.qoy("til", kirillmi() ? null : "k"); yop(); hisobla(true); },
  chiqSora() { const n = navbat().length; oyna("Chiqasizmi?", `<p>${n ? `<b>${n} ta yozuv hali yuborilmagan</b> va yo'qoladi. Avval internetga ulaning.` : "Qayta kirish uchun shaxsiy havolangiz kerak bo'ladi."}</p><button class="tug xavf" data-a="chiq">Ha, chiqaman</button><button class="tug ikki" data-a="yop">Qolaman</button>`); },
  chiq() { yop(); navbat().forEach(v => xot.qoy(`q.${KOD}.${v.id}`, null)); chiqish(); },

  toldi(e) {
    const b = H.idish[e.dataset.id];
    if (b.holat === "tola") return oyna(`${idishNom(b)}, ${b.daraja === 50 ? "yarim" : "to'la"}`, `<p>${katta(qachon(b.vaqt))} da belgilangan</p>${b.daraja === 50 ? `<button class="tug" data-a="belgila" data-id="${b.id}" data-n="100">Endi to'la bo'ldi</button>` : ""}<button class="tug ikki" data-a="boshat" data-id="${b.id}">Adashdim, hali bo'sh</button>`);
    oyna(`${idishNom(b)}: qancha to'ldi?`, `${b.holat === "rad" ? eslat("O'tgan safar olinmadi", sababNom(b.sabab), "xato") : ""}<p>Faqat ovqat, go'shtlisi ham. Suyak, plastik va salfetka solmang.</p><div class="ikkita">${[[50, "Yarim"], [100, "To'la"]].map(([n, t]) => `<button data-a="belgila" data-id="${b.id}" data-n="${n}">${chelakSvg(b.toifa, n)}<b>${t}</b></button>`).join("")}</div>`);
  },
  belgila(e) { yop(); const i = yoz("toldi", { idish: e.dataset.id, daraja: +e.dataset.n }); if (i) xabar("Belgilandi", i); },
  boshat(e) { yop(); if (yoz("bosh", { idish: e.dataset.id })) xabar("Belgi olindi"); },
  yoq() { const i = yoz("yoq"); if (i) xabar("Belgilandi", i); },
  toy(e) { oyna("To'y qo'shish", yashir("manba", e.dataset.id || D.men.id) + maydon("sana", "Sana", sana(vaqt()), `type="date" min="${U.kunSur(sana(vaqt()), -2)}"`) + `<label>Payti</label>${tanla("payt", [["kechki", "Kechki to'y"], ["nahor", "Nahorgi osh"]], "kechki")}` + maydon("mehmon", "Mehmonlar soni", "", `class="katta" inputmode="numeric"`), "toy"); },
  joyim() {
    if (!navigator.geolocation) return xabar("Telefon joyni aniqlay olmadi");
    xabar("Joy aniqlanmoqda…");
    navigator.geolocation.getCurrentPosition(async p => xabar(await boshqar("joy", { lat: p.coords.latitude, lng: p.coords.longitude }) || "Joyingiz belgilandi"), () => xabar("Joyga ruxsat berilmadi"), { enableHighAccuracy: true, timeout: 15000 });
  },

  boshla(e) {
    if (e.dataset.bosh) return oyna("To'lgan idish yo'q", `<p>Hech kim idishini to'ldi deb belgilamagan. Shunda ham borsangiz, idishlarni joyida tortib yozasiz.</p><button class="tug" data-a="boshla">Baribir boshlash</button>`);
    if ($("#oyna").open) yop(); const i = yoz("qatnov_boshlandi", { qatnov: yangiId() }); if (i) xabar("Qatnov boshlandi", i); scrollTo(0, 0);
  },
  tort(e) {
    const b = H.idish[e.dataset.id], q = faolQ(), o = q ? q.olindi.filter(x => x.idish === b.id) : [], p = U.bashorat(H, b, 100);
    const qachon = t => kunda(t) === kunda(vaqt()) ? soat(t) : `${kunNom(sana(t))} ${soat(t)}`;
    const hol = b.holat === "tola" ? `${b.daraja === 50 ? "Yarim to'la" : "To'la"}, ${qachon(b.vaqt)} dan beri` : b.holat === "rad" ? `Oldin olinmagan: ${sababNom(b.sabab)}` : "To'ldi deb belgilanmagan";
    oyna(`${idishNom(b)} <span class="sust lot">${esc(b.id)}</span>`, `<div class="idbosh">${chelakSvg(b.toifa, b.holat === "tola" ? b.daraja : 0)}<div><b>${esc(odam(b.manba).nom)}</b><span>${hol}</span></div></div>${o.length ? `<div class="eslat"><b>Tortilgan: ${verg(yig(o, x => x.netto))} kg</b><span>Yana yozsangiz, ustiga qo'shiladi</span><button type="button" class="matnli" data-a="bekorYop" data-id="${o[o.length - 1].id}">Oxirgisini bekor qilish</button></div>` : ""}${yashir("idish", b.id)}`
      + maydon("brutto", "Tarozi ko'rsatgani, kg", "", `class="katta" inputmode="decimal" data-fokus data-i="netto" data-tara="${b.tara}"`) + `<p class="hk" id="netto">Bo'sh idish ${verg(b.tara)} kg ayiriladi</p>${tanla("daraja", [[50, "Yarim edi"], [100, "To'la edi"]], b.holat === "tola" ? b.daraja : 100, "radio", "teng")}<p class="izoh ort">To'la idishda taxminan ${kg(p.kg)} bo'ladi${q ? "" : ". Saqlasangiz, qatnov o'zi boshlanadi"}</p>`, "olindi", "Yuklandi");
    $("#oyna .ich").insertAdjacentHTML("beforeend", `<button class="matnli qizil" data-a="radSora" data-id="${b.id}">Bu idishni olmayman</button>`); ogir($("#oyna"));
  },
  radSora(e) { oyna("Nega olinmadi?", U.RAD_SABAB.map((s, i) => `<button class="tug ikki" data-a="radYoz" data-id="${e.dataset.id}" data-n="${i}">${sababNom(s)}</button>`).join("") + `<p class="izoh ort">Sabab restoranning telefonida ko'rinadi</p>`); },
  radYoz(e) { yop(); const yangi = !faolQ(), qid = qatnovId(); if (!qid) return; const i = yoz("rad", { idish: e.dataset.id, qatnov: qid, sabab: U.RAD_SABAB[+e.dataset.n] }, yangi ? { vaqt: Math.round(vaqt()) + 1 } : {}); if (i) xabar("Olinmadi deb yozildi", i); },
  jonat() {
    const yk = U.yuk(faolQ()), fm = fermalar(), t = U.taqsim(H, yk, fm); if (!fm.length) return xabar("Fermer qo'shilmagan");
    oyna("Fermerga jo'natish", fm.map(f => { const b = buyurtma(f.id); return `<p><b>${esc(f.nom)}</b>${b ? `, ${verg(b.kg)} kg so'ragan` : ""}</p>${TOIFALAR.filter(x => yk[x] > 0).map(x => maydon(`${f.id}|${x}`, `${nuqta(x)}${TOIFA[x].nom}, kg`, verg(t[f.id][x] || 0))).join("")}`; }).join("") + maydon("mashina", "Mashina raqami yoki haydovchi telefoni", "", `maxlength="60"`), "jonatildi", "Mashina yo'lga chiqdi");
  },
  yakun(e) {
    const q = H.qatnovlar.find(x => x.id === e.dataset.id) || faolQ(), yk = yig(Object.values(U.yuk(q)));
    oyna(q.tugadi ? "Mashina puli" : "Qatnovni yakunlash", `${yashir("qatnov", q.id)}${yk > .05 ? eslat(`Mashinada ${verg(yk)} kg yem qolgan`, "", "ogoh") : ""}${q.jonatma.some(j => !j.qabul) ? eslat("Fermer hali qabul qilmagan", "Keyin ham tasdiqlay oladi") : ""}` + maydon("narx", "Mashinaga to'langan pul, so'm", "", `class="katta" inputmode="numeric" data-fokus`) + `<p class="izoh">Chekdagi summa. Bilmasangiz, bo'sh qoldiring.</p>${IZOH}`, "qatnov_tugadi", q.tugadi ? "Saqlash" : "Yakunlash");
  },

  qabul(e) { const j = H.jonatmalar.find(x => x.id === e.dataset.id); oyna("Yemni qabul qilish", yashir("jonatma", j.id) + yashir("oluvchi", j.oluvchi) + maydon("kg", "Necha kilo keldi?", verg(j.kg), `class="katta" inputmode="decimal"`) + `<p class="izoh ort">Jo'natilgani ${verg(j.kg)} kg. O'zingiz tortib yozing.</p><label>Ahvoli</label>${tanla("sifat", [["toza", "Toza"], ["plastik", "Plastik chiqdi"], ["hidli", "Aynigan"]], "")}<div class="izohq">${IZOH}</div>`, "qabul", "Qabul qildim"); },
  buyurtma(e) { const f = e.dataset.id || D.men.id, b = buyurtma(f); oyna("Kunlik buyurtma", yashir("oluvchi", f) + maydon("kg", "Kuniga necha kilo kerak?", b ? verg(b.kg) : "", `class="katta" inputmode="decimal"`) + `<p class="izoh ort">1 kg kepak o'rniga taxminan ${verg(H.S.nisbat)} kg qoldiq ketadi</p><label>Qaysi turlari?</label>${tanla("toifa", TOIFALAR.map(t => [t, nuqta(t) + TOIFA[t].nom]), b ? b.toifalar : TOIFALAR, "checkbox")}`, "buyurtma"); },
  tolov(e) { oyna("To'lov yozish", yashir("oluvchi", e.dataset.id) + `<p class="izoh">Pul qo'lingizga tekkandan keyin yozing.</p>` + maydon("summa", "Summa, so'm", "", `class="katta" inputmode="numeric" data-fokus`) + `<label>Usuli</label>${tanla("usul", [["naqd", "Naqd"], ["karta", "Kartaga"]], "naqd")}`, "tolov"); },
  kuzatuv() { oyna("Kuzatuv yozuvi", `<label>Qaysi idish?</label>${tanla("yem", [["qoldiq", "Qoldiq berilgan"], ["kepak", "Kepak berilgan"]], "")}` + maydon("kg", "Jami berilgan yem, kg") + maydon("ortdi", "Yeyilmay ortgani, kg (bo'lsa)") + maydon("lichinka", "Chiqqan lichinka, kg (tortilgan bo'lsa)") + IZOH, "kuzatuv"); },

  odam(e) {
    const x = D.ishtirokchilar.find(y => y.id === e.dataset.id) || {};
    oyna(x.id ? "Tahrirlash" : "Yangi qatnashchi", yashir("id", x.id) + (x.id ? yashir("rol", x.rol) : `<label>Kim?</label>${tanla("rol", ["restoran", "toyxona", "fermer", "yiguvchi", "boshqaruv"].map(r => [r, ROL[r]]), "")}`) + maydon("nom", "Nomi yoki ismi", x.nom, `maxlength="80"`) + maydon("telefon", "Telefon", x.telefon, `type="tel" maxlength="30"`) + maydon("manzil", "Manzil, mo'ljal", x.manzil, `maxlength="200"`)
      + maydon("joy", "Joyi: xaritadan nusxalangan raqamlar, masalan 41.311, 69.279", x.lat != null ? `${x.lat}, ${x.lng}` : "", "") + `<p class="izoh">Bo'sh qolsa, qatnashchi o'z telefonida bitta tugma bilan belgilaydi.</p>${x.id && x.id !== D.men.id ? belgicha("faol", "Faol", x.faol) : ""}`, "odam");
  },
  havola(e) {
    const x = D.ishtirokchilar.find(y => y.id === e.dataset.id), h = havolasi(x);
    oyna(`${esc(x.nom)}`, `<p>Telefon kamerasini shu kodga tutsin. Havolani guruhga tashlamang: kimda bo'lsa, shu odam nomidan yozadi.</p><div class="qrkod">${qrSvg(h, 230)}<b class="lot">${x.kod}</b></div><button class="tug" data-a="nusxa" data-m="${esc(h)}">Havolani nusxalash</button>${navigator.share ? `<button class="tug ikki" data-a="ulash" data-m="${esc(h)}">Yuborish</button>` : ""}${x.id !== D.men.id ? `<button class="matnli qizil" data-a="kodYangi" data-id="${x.id}">Havolani almashtirish</button><p class="izoh ort">Telefon yo'qolsa almashtiring, eskisi ishlamay qoladi</p>` : ""}`);
  },
  async nusxa(e) { try { await navigator.clipboard.writeText(e.dataset.m); xabar("Nusxalandi"); } catch { xabar("Nusxalab bo'lmadi, kodni qo'lda yozing"); } },
  ulash(e) { navigator.share({ title: "Yemish", text: "Yemish: shaxsiy havolangiz", url: e.dataset.m }).catch(() => {}); },
  async kodYangi(e) { const x = await boshqar("kod", { id: e.dataset.id }); if (!x) A.havola(e); xabar(x || "Yangi havola tayyor, eskisi o'chdi"); },
  idishYangi(e) {
    const b = D.idishlar.find(x => x.id === e.dataset.id), mb = manbalar(); if (!b && !mb.length) return xabar("Avval restoran yoki to'yxona qo'shing");
    const ol = maydon("litr", "Hajmi, litr", String(b ? b.litr : 30).replace(".", ",")) + maydon("tara", "Bo'sh idish og'irligi, kg (qopqog'i bilan)", b ? String(b.tara).replace(".", ",") : "") + `<p class="izoh">Bo'shini bir marta torting: yuk paytida ilova uni o'zi ayiradi.</p>`;
    oyna(b ? `Idish <span class="lot">${esc(b.id)}</span>` : "Yangi idish", b ? yashir("id", b.id) + yashir("toifa", b.toifa) + ol + belgicha("faol", "Ishlatilyapti", b.faol) : `<label>Kimga beriladi?</label>${tanla("manba", mb.map(m => [m.id, esc(m.nom)]), mb.length === 1 ? mb[0].id : "")}<label>Ichiga nima solinadi?</label>${tanla("toifa", TOIFALAR.map(t => [t, nuqta(t) + TOIFA[t].nom]), TOIFALAR, "checkbox")}<p class="izoh">Nechta turni belgilasangiz, shuncha idish qo'shiladi.</p>` + ol, "idish");
  },
  parametr() { const s = H.S, k = x => String(x).replace(".", ","); oyna("Hisob-kitob", maydon("narx", "1 kg yem narxi, so'm", k(s.narx)) + maydon("nisbat", "1 kg kepak o'rniga qoldiq, kg", k(s.nisbat)) + maydon("k0", "1 litr idishda, kg (boshlang'ich)", k(s.k0)) + maydon("mashina_kg", "Mashina sig'imi, kg", k(s.mashina_kg)) + maydon("max_soat", "To'lgan idish ko'pi bilan necha soat tursin", k(s.max_soat)) + maydon("yigish", "Olib ketish vaqti", s.yigish, `type="time"`) + maydon("aloqa", "Aloqa telefoni (qatnashchilarga ko'rinadi)", s.aloqa, `type="tel" maxlength="30"`), "sozlama"); },
  csv() {
    const q = [["vaqt", "kim", "amal", "manba", "oluvchi", "idish", "toifa", "kg", "malumot"], ...H.jurnal.map(v => [`${sana(v.vaqt)} ${soat(v.vaqt)}`, v.kim, v.tur, v.manba, v.oluvchi, v.data.idish, v.data.toifa, v.tur === "jonatildi" ? yig(Object.values(v.data.toifalar)) : v.data.netto ?? v.data.kg, JSON.stringify(v.data)])];
    const s = q.map(r => r.map(x => { const t = String(x ?? ""); return `"${(/^[=+\-@]/.test(t) ? "'" : "") + t.replace(/"/g, '""')}"`; }).join(";")).join("\r\n"), a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + s], { type: "text/csv" })); a.download = `yemish-${sana(vaqt())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};

// ---------- formalar: matn qaytsa, u xato va oyna ochiq qoladi ----------
const oluv = d => D.men.rol === "fermer" ? {} : { oluvchi: d.oluvchi };
const F = {
  toy(d) { const n = raqam(d.mehmon); if (!/^\d{4}-/.test(d.sana)) return "Sanani tanlang"; if (!(Number.isInteger(n) && n >= 1 && n <= 3000)) return "Mehmon sonini yozing, masalan 250"; if (yoz("toy", { sana: d.sana, payt: d.payt, mehmon: n }, { manba: d.manba })) xabar("To'y qo'shildi"); },
  olindi(d) {
    const b = H.idish[d.idish], n = raqam(d.brutto), t = n - b.tara;
    if (!(n > 0)) return "Tarozi ko'rsatgan kiloni yozing, masalan 12,5"; if (t <= 0) return `Bo'sh idishning o'zi ${verg(b.tara)} kg. Tarozini tekshiring`; if (t > b.litr * 1.3) return `${verg(t)} kg ${verg(b.litr)} litrlik idishga sig'maydi. Raqamni tekshiring`;
    const yangi = !faolQ(), qid = qatnovId(); if (!qid) return;
    const i = yoz("olindi", { idish: b.id, qatnov: qid, daraja: +d.daraja, brutto: n }, yangi ? { vaqt: Math.round(vaqt()) + 1 } : {}); if (i) xabar(`Yuklandi: ${verg(t)} kg${yangi ? ". Qatnov boshlandi" : ""}`, i);
  },
  jonatildi(d) {
    const q = faolQ(), yk = U.yuk(q), r = {}, jam = {}, mashina = d.mashina.trim();
    for (const [k, x] of Object.entries(d)) { if (!k.includes("|")) continue; const [f, t] = k.split("|"), n = x.trim() === "" ? 0 : raqam(x); if (!(n >= 0)) return "Kiloni raqam bilan yozing"; jam[t] = (jam[t] || 0) + n; if (n > 0) (r[f] = r[f] || {})[t] = n; }
    for (const t in jam) if (jam[t] > yk[t] + .051) return `${TOIFA[t].nom}: mashinada ${verg(yk[t])} kg bor, siz ${verg(jam[t])} kg yozdingiz`;
    if (!Object.keys(r).length) return "Kamida bitta kilo yozing";
    for (const f in r) yoz("jonatildi", { qatnov: q.id, toifalar: r[f], mashina }, { oluvchi: f }); xabar("Jo'natildi, fermer telefonida ko'rinadi");
  },
  qatnov_tugadi(d) { const n = d.narx.trim() === "" ? null : raqam(d.narx); if (n !== null && !(n >= 0)) return "Summani raqam bilan yozing"; const i = yoz("qatnov_tugadi", { qatnov: d.qatnov, narx: n, izoh: d.izoh.trim() }); if (i) xabar("Yozildi", i); scrollTo(0, 0); },
  qabul(d) { const n = raqam(d.kg); if (!(n >= 0)) return "Necha kilo kelganini yozing"; if (!d.sifat) return "Yemning ahvolini tanlang"; const i = yoz("qabul", { jonatma: d.jonatma, kg: n, sifat: d.sifat, izoh: d.izoh.trim() }, oluv(d)); if (i) xabar("Qabul qilindi, rahmat", i); },
  buyurtma(d, f) { const n = raqam(d.kg), t = f.getAll("toifa"); if (!(n >= 1)) return "Kuniga necha kilo kerakligini yozing"; if (!t.length) return "Kamida bitta turini tanlang"; const i = yoz("buyurtma", { kg: n, toifalar: t }, oluv(d)); if (i) xabar("Buyurtma saqlandi", i); },
  tolov(d) { const n = raqam(d.summa); if (!(n >= 1)) return "Summani yozing"; const i = yoz("tolov", { summa: n, usul: d.usul }, { oluvchi: d.oluvchi }); if (i) xabar("To'lov yozildi", i); },
  kuzatuv(d) { const n = raqam(d.kg), bo = s => s.trim() === "" ? null : raqam(s), o = bo(d.ortdi), l = bo(d.lichinka); if (!d.yem) return "Qaysi idish ekanini tanlang"; if (!(n > 0)) return "Berilgan yem kilosini yozing"; if (Number.isNaN(o) || Number.isNaN(l)) return "Kiloni raqam bilan yozing"; if (o > n) return "Ortgani berilganidan ko'p bo'lmaydi"; const i = yoz("kuzatuv", { yem: d.yem, kg: n, ortdi: o, lichinka: l, izoh: d.izoh.trim() }); if (i) xabar("Yozildi", i); },
  async odam(d) { if (!d.rol) return "Kimligini tanlang"; if (!d.nom.trim()) return "Nomini yozing"; const j = joyOqi(d.joy); if (j === false) return "Joyni tushunmadim. Xaritadan 41.311, 69.279 ko'rinishidagi ikki raqamni nusxalang"; const x = await boshqar("ishtirokchi", { id: d.id || undefined, rol: d.rol, nom: d.nom, telefon: d.telefon, manzil: d.manzil, ...(j || {}), faol: d.id && d.id !== D.men.id ? d.faol === "on" : true }); if (x) return x; xabar("Saqlandi"); },
  async idish(d, f) { const l = raqam(d.litr), t = raqam(d.tara), tt = f.getAll("toifa"); if (!d.id && !d.manba) return "Kimga berilishini tanlang"; if (!tt.length) return "Ichiga nima solinishini tanlang"; if (!(l >= 1)) return "Hajmini yozing"; if (!(t >= 0)) return "Bo'sh idishni tortib, og'irligini yozing"; for (const x of tt) { const r = await boshqar("idish", { id: d.id || undefined, manba: d.manba, toifa: x, litr: l, tara: t, faol: d.id ? d.faol === "on" : true }); if (r) return r; } xabar("Saqlandi"); },
  async sozlama(d) { const r = {}; for (const k of ["narx", "nisbat", "k0", "mashina_kg", "max_soat"]) { const n = raqam(d[k]); if (Number.isNaN(n)) return "Hamma maydonga raqam yozing"; if (n !== H.S[k]) r[k] = n; } if (d.yigish !== H.S.yigish) r.yigish = d.yigish; if (d.aloqa.trim() !== H.S.aloqa) r.aloqa = d.aloqa.trim(); const x = Object.keys(r).length ? await boshqar("sozlama", r) : null; if (x) return x; xabar("Saqlandi"); },
  kirish(d) { return kir(d.kod); },
};
function joyOqi(s) {                                 // "41.31, 69.28" yoki Yandex/Google xarita havolasi
  try { s = decodeURIComponent(String(s || "").trim()); } catch { return false; }
  if (!s) return null;
  let m = s.match(/[?&](?:ll|pt)=(-?[\d.]+),(-?[\d.]+)/), a, b;
  if (m) [a, b] = [+m[2], +m[1]]; else if ((m = s.match(/@(-?[\d.]+),(-?[\d.]+)/) || s.match(/(\d{2}\.\d+)\s*[,;~ ]\s*(\d{2}\.\d+)/))) [a, b] = [+m[1], +m[2]]; else return false;
  if (a > 50 && b < 50) [a, b] = [b, a];
  return a >= 37 && a <= 46 && b >= 55 && b <= 74 ? { lat: a, lng: b } : false;
}

// ---------- QR skaner: brauzer qo'llasa, ilova ichida; bo'lmasa telefonning oddiy kamerasi QR'ni shu ilovada ochadi ----------
let oqim = null, skanT = 0;
const tg = () => window.Telegram && Telegram.WebApp && Telegram.WebApp.initData ? Telegram.WebApp : null, skanBor = () => "BarcodeDetector" in window || !!(tg() && tg().showScanQrPopup);
const skanTo = () => { skanT++; if (oqim) { oqim.getTracks().forEach(t => t.stop()); oqim = null; } };
const qrIdish = s => { const m = String(s).match(/[#&]i=([A-Z]\d+-[A-Z]\d+)/); return m && m[1]; };
async function skanBoshla() {
  if (tg() && tg().showScanQrPopup) return tg().showScanQrPopup({ text: "Idishdagi QR" }, s => { const i = qrIdish(s); if (i) { setTimeout(() => idishOch(i), 50); return true; } });
  oyna("QR kodni ramkaga tuting", `<video id="skan" playsinline muted></video><p class="izoh">O'qimasa, oynani yopib idishni ro'yxatdan bosing.</p>`); const k = ++skanT;
  try {
    const o = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); if (k !== skanT) return o.getTracks().forEach(t => t.stop());
    oqim = o; const v = $("#skan"); v.srcObject = o; await v.play(); const d = new BarcodeDetector({ formats: ["qr_code"] });
    while (k === skanT) { const i = (await d.detect(v).catch(() => [])).map(x => qrIdish(x.rawValue)).find(Boolean); if (i) { yop(); if (navigator.vibrate) navigator.vibrate(60); return idishOch(i); } await new Promise(f => setTimeout(f, 180)); }
  } catch { if (k === skanT) { yop(); xabar("Kamera ochilmadi. Idishni ro'yxatdan bosing"); } }
}

// ---------- kirish ----------
function kir(kod) {
  const k = String(kod).toUpperCase().replace(/[^A-Z0-9]/g, ""); if (k.length !== 12) return "Kod 12 belgidan iborat";
  KOD = k.replace(/(.{4})(.{4})(.{4})/, "$1-$2-$3"); xot.qoy("kod", KOD); D = xot.ol("d." + KOD) || bosh0(); H = null; korinish = null; imzo = ""; aloqa = "kutish"; boshChiz();
  if (D.men) hisobla(true); else $("#ekran").innerHTML = `<p class="kut">Ulanmoqda…</p>`;
  sinx().then(() => { if (KOD && D && !D.men) { $("#ekran").innerHTML = gap("Aloqa yo'q", "Internet tiklansa, o'zi ochiladi") + `<button class="tug" data-a="sinx">Qayta urinish</button>`; ogir($("#ekran")); } });
}
function chiqish(sabab) {
  if (KOD) xot.qoy("d." + KOD, null); xot.qoy("kod", null); KOD = null; D = H = null; imzo = ""; $("#nav").hidden = true; boshChiz();
  $("#ekran").innerHTML = `<div class="kirish"><img src="belgi.svg" alt="" width="72" height="72">${gap(ochiqIdish ? `Idish <span class="lot">${esc(ochiqIdish)}</span>` : "Yemish", "Shaxsiy havolangizni oching yoki undagi kodni yozing")}${sabab ? eslat(esc(sabab), "", "xato") : ""}<form data-f="kirish" novalidate>${maydon("kod", "Kod", "", `class="katta kod" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"`)}<p class="fxato" role="alert"></p><button class="tug">Kirish</button></form></div>`; ogir($("#ekran"));
}
function havolaOqi() {                               // kod manzil satrida va brauzer tarixida qolmasin
  const p = new URLSearchParams(location.hash.slice(1)), k = p.get("k"), i = p.get("i");
  if (i && /^[A-Z]\d+-[A-Z]\d+$/.test(i)) ochiqIdish = i; if (k || i) history.replaceState(null, "", location.pathname + location.search); return k;
}

document.addEventListener("click", e => { const t = e.target.closest("[data-a]"); if (t) { e.preventDefault(); if (A[t.dataset.a]) A[t.dataset.a](t); } else if (e.target === $("#oyna")) yop(); });
document.addEventListener("change", e => { if (e.target.dataset.c === "period") { period = +e.target.value; hisobla(true); } });
document.addEventListener("input", e => { const x = e.target.closest("form")?.querySelector(".fxato"); if (x) x.textContent = ""; if (e.target.dataset.i === "netto") { const n = raqam(e.target.value), t = +e.target.dataset.tara; $("#netto").innerHTML = n > t ? `Sof yem: <b>${verg(n - t)} kg</b>` : `Bo'sh idish ${verg(t)} kg ayiriladi`; ogir($("#netto")); } });
document.addEventListener("submit", async e => {
  const f = e.target.closest("[data-f]"); if (!f) return; e.preventDefault();
  const b = f.querySelector(":scope > .tug"); if (b.disabled) return; b.disabled = true;
  const fd = new FormData(f), x = await F[f.dataset.f](Object.fromEntries(fd), fd); b.disabled = false;
  if (x) { const p = f.querySelector(".fxato"); p.textContent = x; ogir(p); p.scrollIntoView({ block: "center" }); } else if ($("#oyna").open) yop();
});
$("#oyna").addEventListener("close", () => { skanTo(); document.body.append(xabarEl); });
addEventListener("online", sinx); addEventListener("offline", () => { aloqa = "uzuq"; boshChiz(); });
addEventListener("storage", e => { if (e.key && e.key.startsWith("yemish.q.")) hisobla(); });
addEventListener("hashchange", () => { const k = havolaOqi(); if (k) kir(k); else if (ochiqIdish && H) { const i = ochiqIdish; ochiqIdish = null; idishOch(i); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden) sinx(); });
setInterval(() => { if (!document.hidden) sinx(); }, 7000);
setInterval(() => { if (!document.hidden) hisobla(); }, 60000);

if (/tgWebApp/.test(location.hash) || window.TelegramWebviewProxy) yukla("script", { src: "https://telegram.org/js/telegram-web-app.js" }).then(() => { Telegram.WebApp.ready(); Telegram.WebApp.expand(); hisobla(true); }).catch(() => {});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
const kod0 = havolaOqi() || xot.ol("kod");
if (!kod0) chiqish(); else if (kir(kod0)) chiqish("Havoladagi kod to'liq emas.");
