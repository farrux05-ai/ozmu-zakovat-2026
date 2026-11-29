# MVP-layt pasporti (Shablon 3). 1–2 bet. Muddatdan keyin MVP o'zgartirilmaydi.
DATA = {'nomi': 'Qoldiq',
 'turi': "Ishlaydigan prototip (veb-ilova, Telegram Mini App ko'rinishida)",
 'kim_uchun': "Toshkent shahriga yaqin tumanlarda lichinka boqib sotadigan, yemni sotib oladigan kichik fermer; yem manbai: restoran va to'yxona",
 'muammo': "Fermer yemga har oy pul to'laydi, shaharda esa yemga yaraydigan ovqat qoldig'i tanish orqali, hisobsiz ketadi.",
 'mvp_havola': 'https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/',
 'test_akkaunt': 'kerak emas',
 'ssenariy': [{'qiladi': 'Restoran idish soni, hajmi (20, 30 yoki 40 l) va olib ketish vaqtini tanlaydi', 'oladi': "To'ldirilgan e'lon shakli"},
              {'qiladi': 'Qoldiq turini belgilaydi (plastik, salafan va salfetkasiz) va "E\'lon qilish" ni bosadi',
               'oladi': "E'lon joylanadi, eng yaqin ferma va masofasi ko'rinadi"},
              {'qiladi': 'Fermer "Ferma" bo\'limini ochadi', 'oladi': "Masofa bo'yicha e'lonlar, idishlar va taxminiy kg"},
              {'qiladi': 'Mosini tanlab, "Olib ketaman" ni bosadi', 'oladi': "E'lon unga band bo'ladi"},
              {'qiladi': 'Qabulda "Toza" yoki "Aralash" deb baholaydi, xohlasa aniq kg yozadi', 'oladi': 'Olingan kg hisobi va restoranning sifat reytingi'}],
 'ishlaydi': "E'lon berish, xarita, masofa hisobi, e'lonni band qilish, taxminiy va aniq kg, sifat reytingi. Ro'yxatdan o'tmasdan, telefonda va kompyuterda "
             'ochiladi.',
 'taqlid': "Restoran va fermalar namuna nuqtalar, haqiqiy korxona emas. Ma'lumot faqat shu brauzerda saqlanadi, server yo'q: ikki qurilma bir-birini "
           "ko'rmaydi. Xabar va to'lov yuborilmaydi, yetkazish yo'q. Kg taxminiy: idishning yarmi ovqat (intervyu), 1 l ≈ 1 kg (faraz). Yuklangan rasm tahlil "
           'qilinmaydi.',
 'keyin': "Umumiy server va Telegram bot; fermer tomonida yetkazish narxi; bir haftalik sinov (kanvas, 8-bo'lim).",
 'tekshirish': [{'harakat': "Havolani oching. Xaritada namuna restoran va fermalar, pastda e'lon shakli ko'rinadi."},
                {'harakat': 'Idish sonini 3, hajmini 30 l qiling, "E\'lon qilish" ni bosing. "Mening e\'lonlarim" da 3 ta 30 l idish, ≈ 45 kg chiqadi.'},
                {'harakat': 'Yuqorida "Ferma" ni bosing. Yaqin e\'lonlar masofasi bilan ro\'yxatda turadi.'},
                {'harakat': 'Birinchi e\'londa "Olib ketaman" ni, keyin "Qabul: toza" ni bosing. "kg olindi" raqami oshadi.'}],
 'vositalar': 'HTML, CSS, JavaScript; Leaflet xaritasi; GitHub Pages; Git',
 'si': "Claude (Claude Code): kod, hujjat matnlari qoralamasi, tahlil, manba izlash. Suhbat audiolarini matnga o'girish: ElevenLabs, Google AI Studio va lokal "
       "Ovozify-whisper-small-uz-v1 modeli (faster-whisper). MVP ichida SI yo'q. G'oya, suhbatlar va qarorlar jamoaniki.",
 'begona': "Leaflet 1.9.4 (BSD-2 litsenziyasi); xarita ma'lumoti © OpenStreetMap (ODbL); Telegram Web App skripti. Kanvasdagi raqam: Sustainable Production "
           'and Consumption, 2022 (havolasi kanvasda).',
 'sinov': "Hali foydalanuvchiga ko'rsatilmagan. Reja: avval suhbatdosh fermerlarga havola yuboriladi, ular yordamsiz e'lon topib band qiladi, biz qayerda "
          "to'xtaganini yozamiz. Muddati: sinov haftasining birinchi kuni."}
