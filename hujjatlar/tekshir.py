#!/usr/bin/env python3
"""Topshirishdan oldingi tekshiruv. build.py har yig'ishda chaqiradi. Xato bo'lsa PDF nomiga _QORALAMA qo'shiladi.
Faktning to'g'riligini isbotlamaydi: har raqamning manbasi yozilganini va insayt jurnaldan olinganini tekshiradi."""
import html, json, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
FORMA = ("maket", "lending", "prototip", "metodika", "huquqiy")
norm = lambda s: re.sub(r"\s+", " ", re.sub("['‘’ʻʼ`]", "'", html.unescape(str(s)))).strip().lower()
bosh = lambda v: not (any(str(x).strip() for x in v) if isinstance(v, (list, tuple)) else str(v or "").strip())


def rasmiy(nom, doc):
    """Rasmiy shablondagi har yorliq hujjatda shu tartibda bormi?"""
    t = norm(re.sub(r"<[^>]+>", " ", doc.split("<body>", 1)[1])); pos, err = 0, []
    for y in json.loads((HERE / "rasmiy.json").read_text())[nom]["yorliqlar"]:
        i = t.find(norm(y), pos)
        if i < 0: err.append(f"rasmiy yorliq yo'q yoki tartibi buzilgan: {y}")
        else: pos = i + len(norm(y))
    return err


def boshlar(d, skip=()):
    return [f"bo'sh maydon: {k}" for k, v in d.items() if k not in skip and bosh(v)]


def qatorlar(nom, rows, keys, lo, hi=99):
    e = [] if lo <= len(rows) <= hi else [f"{nom}: {len(rows)} ta, kerak {lo}" + (f"–{hi}" if hi < 99 else "+")]
    return e + [f"{nom}[{i}]: '{k}' bo'sh" for i, r in enumerate(rows, 1) for k in keys if bosh(r.get(k, ""))]


def jurnal(jr):
    rows = jr.get("intervyular", [])
    e = boshlar(jr, ("intervyular",)) + qatorlar("intervyu", rows, ("kim", "kontakt", "dedi", "tushundik"), 3)
    for i, r in enumerate(rows, 1):
        if not re.search(r"\+?\d[\d \-()]{7,}|@\w+|t\.me/", r.get("kontakt", "")): e.append(f"intervyu[{i}]: telefon/Telegram yo'q")
        if r.get("rozilik") is not True: e.append(f"intervyu[{i}]: nazorat qo'ng'irog'iga rozilik tasdiqlanmagan (rozilik=True emas)")
    return e


def kanvas(k, jr, j):
    e = boshlar(k, ("insaytlar", "dalillar", "forma_jumla")) + boshlar({x: j.get(x, "") for x in ("jamoa", "otm", "tarkib")})
    rows = jr.get("intervyular", [])
    e += qatorlar("insayt", k.get("insaytlar", []), ("kim", "dedi", "tushundik"), 3)
    for i, x in enumerate(k.get("insaytlar", []), 1):
        n = x.get("jurnal")
        if not isinstance(n, int) or not 1 <= n <= len(rows): e.append(f"insayt[{i}]: 'jurnal' raqami jurnalda yo'q"); continue
        for q in re.findall(r"[\"«“]([^\"»”]+)[\"»”]", x.get("dedi", "")) or [x.get("dedi", "")]:
            if norm(q) not in norm(rows[n - 1].get("dedi", "")): e.append(f"insayt[{i}]: iqtibos {n}-intervyuda so'zma-so'z yo'q: {q[:40]}")
    dal = k.get("dalillar", [])
    for i, d in enumerate(dal, 1):
        m = str(d.get("manba", "")); g = re.fullmatch(r"jurnal:(\d+)", m)
        if g:
            if not 1 <= int(g[1]) <= len(rows): e.append(f"dalil[{i}]: {m} jurnalda yo'q")
        elif not re.match(r"https?://|faraz$|hisob: .+", m): e.append(f"dalil[{i}]: manba URL, jurnal:N, hisob: ... yoki faraz bo'lsin")
        if re.match("https?://", m) and not d.get("ochildi"): e.append(f"dalil[{i}]: manba sahifasi ochib o'qilmagan (ochildi=YYYY-MM-DD)")
        if m == "faraz" and d.get("maydon") in ("muammo", "raqam"): e.append(f"dalil[{i}]: '{d['maydon']}' da faraz bo'lmaydi")
    raq = lambda s: {re.sub(r"[   ]", "", x) for x in re.findall(r"\d+(?:[   ]\d{3})*(?:[.,]\d+)?", s)}
    for f in ("muammo", "raqam", "kim", "geografiya", "daromadi", "hozir", "soni", "yechim", "kim_tolaydi", "nima_uchun", "qancha", "bepul", "xavf", "qadam", "natija", "forma_jumla"):
        v = re.sub(r"https?://\S+", "", str(k.get(f, "")))
        bor = set().union(*[raq(str(d.get("raqam", ""))) for d in dal if d.get("maydon") == f] or [set()])
        e += [f"{f}: '{n}' raqamiga dalil yozilmagan" for n in sorted(raq(v) - bor)]
    if not bosh(k.get("manba", "")) and not re.search("https?://", str(k["manba"])): e.append("manba: ishlaydigan havola kerak")
    if bosh(k.get("forma_jumla", "")): e.append("forma_jumla bo'sh (shakl: Yechim bir jumlada)")
    elif len(k["forma_jumla"]) > 200: e.append(f"forma_jumla {len(k['forma_jumla'])} belgi, 200 gacha")
    gap = len(re.findall(r"[.!?](?:\s|$)", str(k.get("yechim", ""))))
    if not bosh(k.get("yechim", "")) and not 4 <= gap <= 6: e.append(f"yechim: {gap} gap, kerak 4–6")
    return e


def pasport(p):
    e = boshlar(p, ("ssenariy", "tekshirish")) + qatorlar("ssenariy", p.get("ssenariy", []), ("qiladi", "oladi"), 3, 7)
    e += qatorlar("tekshirish", p.get("tekshirish", []), ("harakat",), 3, 5)
    if not bosh(p.get("turi", "")) and not any(x in p["turi"].lower() for x in FORMA): e.append("turi rasmiy 5 turdan biri emas")
    if not bosh(p.get("mvp_havola", "")) and not p["mvp_havola"].startswith("http"): e.append("mvp_havola URL emas")
    return e
