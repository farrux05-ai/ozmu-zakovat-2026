# MVP-layt pasporti (Shablon 3). 1–2 bet. Muddatdan keyin MVP o'zgartirilmaydi.
DATA = {'nomi': 'Qoldiq',
 'turi': 'Ishlaydigan prototip (telefon brauzerida ochiladigan veb-ilova)',
 'kim_uchun': "Toshkent shahriga yaqin tumanlarda lichinka boqib sotadigan, yemni sotib oladigan kichik fermer; yem manbai: restoran va to'yxona",
 'muammo': "Fermer yemga har oy pul to'laydi, shaharda esa yemga yaraydigan ovqat qoldig'i tanish orqali, hisobsiz ketadi.",
 'mvp_havola': 'https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/',
 'test_akkaunt': 'kerak emas',
 'ssenariy': [{'qiladi': 'Fermer oyiga olgan kepagi va qop narxini yozadi', 'oladi': 'Kepak va qoldiq xarajati, haftalik buyurtma summasi'},
              {'qiladi': "Fermer haftalik yemga oldindan to'laydi (namuna)", 'oladi': 'Yig\'ilgan pul qatnovni qoplasa, "Hafta ochiladi"'},
              {'qiladi': 'Restoran idish soni va hajmini kiritadi, plastik ajratilganini belgilaydi', 'oladi': 'Qatnovga kirish, taxminiy kilosi'},
              {'qiladi': 'Biz "Yo\'lni hisoblash" ni bosamiz', 'oladi': "Kerakli restoranlar, yuk bashorati va yo'l tartibi"},
              {'qiladi': 'Haydovchi har bekatda kilo yozadi', 'oladi': "Ilova o'rganadi: keyingi bashorat shu restoranga moslanadi"}],
 'ishlaydi': "Kepak bilan solishtirish, haftalik buyurtma, hafta ochilish hisobi, restoran e'loni, yo'l tuzish, kilo bashorati va o'rganish. Ro'yxatdan "
             "o'tmasdan, telefonda va kompyuterda ochiladi.",
 'taqlid': "Restoran va fermalar namuna. Ma'lumot faqat shu brauzerda, server yo'q: uch rol bitta ekranda. Haqiqiy to'lov, yetkazish va xabar yo'q. Taxminlar: "
           "800 so'm/kg, qatnov 200 000 so'm, 1 l ≈ 1 kg (faraz); idishning yarmi ovqat, 1 kg kepak o'rniga 2,9 kg qoldiq (suhbatdoshlar gapidan, o'lchov "
           'emas). "Namuna kilolar" o\'ylab topilgan, o\'rganishni ko\'rsatish uchun. Masofa to\'g\'ri chiziq bo\'yicha. Sifat bahosi hali yo\'q.',
 'keyin': "Bir haftalik haqiqiy sinov (kanvas, 8-bo'lim). Tasdiqlansa: server, ko'cha bo'yicha yo'l, sifat bahosi, haydovchi ilovasi.",
 'tekshirish': [{'harakat': 'Havolani oching ("1. Fermer"). Pastda "Hafta ochilmaydi: kuniga yana 56 kg buyurtma kerak".'},
                {'harakat': '"Oldindan to\'lash (namuna)" ni bosing: 3 fermer, 291 kg/kun, "Hafta ochiladi".'},
                {'harakat': '"3. Qatnov" → "Yo\'lni hisoblash": 15 restorandan 9 tasi tanlanadi, ≈ 310 kg, yo\'l xaritada chiziladi.'},
                {'harakat': '"Kilolarni namuna bilan to\'ldirish" → "Qatnov tugadi": o\'rtacha xato 7.8 kg dan 5.2 kg ga tushadi (shu bekatlarning o\'zida).'},
                {'harakat': '"2. Restoran" da o\'rganilgan kg/litr ko\'rinadi. Qaytadan: pastdagi "Namunani boshidan boshlash".'}],
 'vositalar': 'HTML, CSS, JavaScript; Leaflet xaritasi; GitHub Pages; Git',
 'si': "Claude (Claude Code): kod, hujjat matnlari qoralamasi, tahlil, manba izlash. Suhbat audiolarini matnga o'girish: ElevenLabs, Google AI Studio va lokal "
       "Ovozify-whisper-small-uz-v1 modeli (faster-whisper). MVP ichida chatbot yoki tashqi SI xizmati yo'q: kilo bashorati har restoran bo'yicha o'rganadigan "
       "oddiy statistik model (Bayes o'rtachasi), yo'l optimallashtirish algoritmi (eng yaqin qo'shni va 2-opt). G'oya, suhbatlar va qarorlar jamoaniki.",
 'begona': "Leaflet 1.9.4 (BSD-2 litsenziyasi); xarita ma'lumoti © OpenStreetMap (ODbL). Kanvasdagi raqam: Sustainable Production and Consumption, 2022 "
           '(havolasi kanvasda).',
 'sinov': "Hali foydalanuvchiga ko'rsatilmagan. Reja: avval suhbatdosh fermerlarga havola yuboriladi, ular yordamsiz e'lon topib band qiladi, biz qayerda "
          "to'xtaganini yozamiz. Muddati: sinov haftasining birinchi kuni."}
