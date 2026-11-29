# MVP-layt pasporti (Shablon 3). 1–2 bet. Muddatdan keyin MVP o'zgartirilmaydi.
DATA = {'nomi': 'Yemish',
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
 'ishlaydi': "Kepak bilan solishtirish, haftalik buyurtma, hafta ochilish hisobi, restoran e'loni, yo'l tuzish, kilo bashorati. Ro'yxatdan o'tmasdan ochiladi. "
             "Qo'shimcha: Telegram Mini App, t.me/yemish_uzbot (pastdagi tugma).",
 'taqlid': 'Restoran, fermalar va "namuna kilolar" o\'ylab topilgan. Server yo\'q: uch rol bitta brauzerda. To\'lov, yetkazish, xabar va sifat bahosi yo\'q. '
           "Taxminlar: 800 so'm/kg, qatnov 200 000 so'm, 1 l ≈ 1 kg (faraz); idishning yarmi ovqat, 1 kg kepak o'rniga 2,9 kg qoldiq (suhbatdoshlar gapidan). "
           "Masofa to'g'ri chiziq bo'yicha.",
 'keyin': "Bir haftalik sinov (kanvas, 8-bo'lim), keyin server, ko'cha bo'yicha yo'l, sifat bahosi.",
 'tekshirish': [{'harakat': 'Havolani oching ("1. Fermer"). Pastda "Hafta ochilmaydi: kuniga yana 56 kg buyurtma kerak".'},
                {'harakat': '"Oldindan to\'lash (namuna)" ni bosing: 3 fermer, 291 kg/kun, "Hafta ochiladi".'},
                {'harakat': '"3. Qatnov" → "Yo\'lni hisoblash": 15 restorandan 10 tasi, ≈ 340 ± 27 kg (kerak 291), yo\'l xaritada.'},
                {'harakat': '"Kilolarni namuna bilan to\'ldirish" → "Qatnov tugadi": o\'rtacha xato 8.3 kg dan 5.6 kg ga (shu bekatlarning o\'zida). "10 '
                            'kunlik simulyatsiya": 8,2 → 4,1 kg (kilolar to\'qilgan).'},
                {'harakat': '"2. Restoran" da o\'rganilgan kg/litr ko\'rinadi. Qaytadan: pastdagi "Namunani boshidan boshlash".'}],
 'vositalar': 'HTML, CSS, JavaScript; Leaflet xaritasi; GitHub Pages; Git',
 'si': "Claude (Claude Code): kod, hujjat matnlari qoralamasi, tahlil, manba izlash. Suhbat audiolarini matnga o'girish: ElevenLabs, Google AI Studio va lokal "
       "Ovozify-whisper-small-uz-v1 modeli (faster-whisper). MVP ichida tashqi SI yo'q: kilo bashorati har restoran bo'yicha o'rganadigan statistik model "
       "(Bayes o'rtachasi, zaxira bilan), yo'l algoritmi 2-opt. G'oya, suhbatlar va qarorlar jamoaniki.",
 'begona': 'Leaflet 1.9.4 (BSD-2); xarita © OpenStreetMap (ODbL); Telegram Web App skripti. Kanvasdagi raqam manbasi kanvasda.',
 'sinov': "Hali foydalanuvchiga ko'rsatilmagan. Reja: avval suhbatdosh fermerlarga havola yuboriladi, ular yordamsiz haftalik yem buyurtma qilib ko'radi, biz "
          "qayerda to'xtaganini yozamiz. Muddati: sinov haftasining birinchi kuni."}
