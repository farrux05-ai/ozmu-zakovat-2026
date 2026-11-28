#!/usr/bin/env python3
"""Rasmiy .docx shablonlardan o'zbekcha sarlavha va jadval yorliqlarini oladi -> rasmiy.json (etalon).
Faqat tashkilotchi shablonni yangilasa kerak:  python3 rasmiy_ol.py <docx papkasi>"""
import hashlib, json, pathlib, re, sys, zipfile
import xml.etree.ElementTree as ET
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
HERE = pathlib.Path(__file__).resolve().parent
NOM = {"kanvas": "1-jamoa-kanvasi", "jurnal": "2-intervyu-jurnali", "pasport": "3-mvp-layt-pasporti"}
txt = lambda p: "".join(t.text or "" for t in p.iter(W + "t")).strip()
out = {}
for key, f in NOM.items():
    raw = (pathlib.Path(sys.argv[1]) / f"{f}.docx").read_bytes()
    body = ET.fromstring(zipfile.ZipFile(pathlib.Path(sys.argv[1]) / f"{f}.docx").read("word/document.xml")).find(W + "body")
    lab = []
    for el in body:
        if el.tag == W + "p":
            st = el.find(f"{W}pPr/{W}pStyle")
            if st is not None and re.search(r"Heading2$", st.get(W + "val")) and txt(el): lab.append(txt(el))
        elif el.tag == W + "tbl":
            rows = el.findall(W + "tr")
            if len(rows[0].findall(W + "tc")) == 1: continue          # ko'rsatma bloki
            cells = lambda r: [" / ".join(filter(None, map(txt, c.iter(W + "p")))) for c in r.findall(W + "tc")]
            grid = cells(rows[0])[0].startswith(("№", "Qadam")) and len(rows) > 2
            lab += cells(rows[0]) if grid else [cells(r)[0] for r in rows]
    lab = [re.sub(r"^\d+\.\s*", "", x.split(" / ")[0]).strip() for x in lab]
    out[key] = {"fayl": f + ".docx", "sha256": hashlib.sha256(raw).hexdigest(),
                "yorliqlar": [x for x in lab if x and "Intervyuni qanday" not in x]}
(HERE / "rasmiy.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print({k: len(v["yorliqlar"]) for k, v in out.items()})
