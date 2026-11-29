# Jamoa kanvasi (Shablon 1). Bo'sh "" qolgan maydon PDF'da kulrang ko'rsatma bo'lib chiqadi.
# Hajm: ~2 bet A4 (ko'pi bilan +20%). `python3 build.py kanvas` bet sonini ko'rsatadi.
# Raqam va manbalar faqat haqiqiy: manba havolasi ishlashi kerak. Intervyu insaytlari jurnaldan olinadi.
DATA = {
    "loyiha": "",        # loyiha nomi (sarlavhada katta chiqadi)
    "yonalish": "5-yo'nalish. Oziq-ovqat va qishloq xo'jaligi",
    "vazifa": "",        # vazifa raqami va nomi

    # 2. Muammo
    "muammo": "",        # 3 gap: qanday muammo, kim uchun, qayerda
    "raqam": "",         # bitta mahalliy raqam
    "manba": "",         # ishlaydigan havola

    # 3. Mikro-auditoriya
    "kim": "",
    "geografiya": "",
    "daromadi": "",
    "hozir": "",
    "soni": "",          # taxminiy son + qanday hisoblangani

    # 4. Intervyu insaytlari (kamida 3)
    "insaytlar": [
        {"jurnal": 2, "kim": "To'yxona administratori, Toshkent",
         "dedi": "«Muammo yo'q, xoli.»",
         "tushundik": "Qoldiq axlatga ketadi degan taxminimiz bu joyda tasdiqlanmadi: aytishicha, uni mol boqadiganlar pulsiz olib ketadi. Administrator uchun bu muammo emas."},
        {"jurnal": 3, "kim": "Restoran ish boshqaruvchisi, Toshkent",
         "dedi": "Olib ketishda bir-ikki marta uzilish bo'lsa, restoran bunday hamkor bilan ishlamaydi.",
         "tushundik": "Uzilishsiz olib ketish hal qiluvchi shart."},
        {"jurnal": 6, "kim": "Avval lichinka boqqan tadbirkor, Qo'qon",
         "dedi": "«Yo'q, naborot, zo'r bo'ladi.»",
         "tushundik": "Savol: to'yxona qoldig'i (yog', go'sht) lichinkaga zarar qilmaydimi. Chiqindi bilan boqqan odam yaroqli deydi, lekin bu o'lchov emas. Plastik va salafan ajratilishi kerak."},
        # 29.11: boqadiganlar suhbatidan insaytlar shu yerga qo'shiladi (mikro-auditoriya).
        # {"jurnal": 1, "kim": "...", "dedi": "\"jurnaldagi so'zma-so'z iqtibos\"", "tushundik": "..."},
    ],

    # 5. Yechim
    "yechim": "",        # 4–6 gap
    "mvp_havola": "",

    # 6. Biznes-model
    "kim_tolaydi": "",
    "nima_uchun": "",
    "qancha": "",
    "bepul": "",

    # 7–8. Xavf va tekshirish
    "xavf": "",
    "qadam": "",
    "natija": "",

    # Shakl maydoni "Yechim bir jumlada", 200 belgigacha (kanvasda chiqmaydi)
    "forma_jumla": "",

    # Har raqamning asosi (PDF'da chiqmaydi, tekshir.py o'qiydi). maydon = raqam yozilgan kalit.
    # manba: URL (ochildi sanasi bilan) | "jurnal:N" | "hisob: formula" | "faraz" (muammo/raqamda taqiqlangan)
    "dalillar": [
        # {"maydon": "raqam", "raqam": "...", "manba": "https://...", "ochildi": "YYYY-MM-DD"},
    ],
}
