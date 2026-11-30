# Hujjatlar: kanvas, MVP pasporti, intervyu jurnali

Tashkilotchining 1, 2, 3-shablonlari tuzilmasida (bo'limlar, tartib, maydonlar bir xil), O'zMU uslubida A4 PDF. Shrift 11 pt.

```bash
cd hujjatlar
python3 build.py            # hammasi -> ../chiqish/
python3 build.py kanvas     # faqat bittasi: kanvas | pasport | jurnal
python3 build.py shablon    # bo'sh shablonlar (kulrang ko'rsatmalar)
```
Google Chrome kerak (headless PDF), shriftlar uchun internet.

Matn `kanvas.py` va `pasport.py` da. `python3 build.py tekshir` har raqamning asosi va iqtibos jurnalda borligini tekshiradi. Jurnal va tarkib repoda yo'q.
