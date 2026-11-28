# Boshqa chat / AI uchun: faqat ma'lumot to'ldiriladi
Dizayn va tuzilma tayyor. `build.py`, `tekshir.py`, `rasmiy.json` **o'zgartirilmaydi**.

| To'ldiriladigan fayl | Nima | Gitda |
|---|---|---|
| `kanvas.py` | kanvas matni, `dalillar`, `forma_jumla` | ha, **ochiq**: kontakt va to'liq ism yozilmaydi |
| `pasport.py` | MVP pasporti | ha |
| `../maxfiy/jurnal.py` | intervyular | **yo'q** |
| `../maxfiy/jamoa.py` | tarkib, telefon | **yo'q** |

`maxfiy/` gitda yo'q. Toza klonda (cloud) u bo'lmaydi: yakuniy PDF **laptopda** yig'iladi. Laptopda yo'q bo'lsa:
`mkdir -p ../maxfiy && cp -n namuna_jamoa.py ../maxfiy/jamoa.py && cp -n namuna_jurnal.py ../maxfiy/jurnal.py`

## Tartib
1. `python3 build.py tekshir`: nima yetishmasligini aytadi.
2. Avval `jurnal.py` (transkripsiya va yozuvlardan), keyin `kanvas.py`, keyin `pasport.py`.
3. `python3 build.py`. Xato qolsa PDF nomida `_QORALAMA` bo'ladi, u topshirilmaydi.
4. PDF'ni ko'z bilan ko'r: kanvas ~2 bet, pasport 1–2 bet.

## Hujjatga asoslanganlik (buzilmaydi)
- **Raqam:** `dalillar` da manbasi bo'lsin. URL bo'lsa, sahifa **ochib o'qiladi**, raqam o'sha yerda borligi ko'riladi, keyin `ochildi` sanasi yoziladi. Qidiruv natijasining qisqa matni manba emas.
- **Insayt:** `jurnal` raqami va jurnaldagi so'zma-so'z iqtibos. Kanvasda kontakt yo'q.
- **`rozilik`:** faqat suhbatdosh aytganini jamoa tasdiqlasa `True`. AI o'zi qo'ymaydi.
- Ma'lumot bo'lmasa maydon **bo'sh qoladi** va foydalanuvchidan so'raladi. To'ldirish uchun o'ylab topilmaydi.
- `docs/A-variant-pashsha.md` va `docs/B-variant-ijara.md` dalil emas, qoralama: har fakt asl manbadan qayta tekshiriladi.
- `tekshir.py` faktning rostligini isbotlamaydi, faqat manba yozilganini tekshiradi.

Etalon: tashkilotchining asl .docx fayllari (`rasmiy.json` ichida sha256). Yangi shablon chiqsa: `python3 rasmiy_ol.py <docx papkasi>`.
