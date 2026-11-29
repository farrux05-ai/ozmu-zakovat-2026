# Jamoa kanvasi (Shablon 1). Bo'sh "" qolgan maydon PDF'da kulrang ko'rsatma bo'lib chiqadi.
# Hajm: ~2 bet A4 (ko'pi bilan +20%). `python3 build.py kanvas` bet sonini ko'rsatadi.
# Raqam va manbalar faqat haqiqiy: manba havolasi ishlashi kerak. Intervyu insaytlari jurnaldan olinadi.
DATA = {
    "loyiha": "Qoldiq",        # loyiha nomi (sarlavhada katta chiqadi)
    "yonalish": "5-yo'nalish. Oziq-ovqat va qishloq xo'jaligi",
    "vazifa": "Restoran ovqat qoldig'ini lichinka boqadigan kichik fermerga yem qilib yetkazish (muammoni jamoa tanlagan)",        # vazifa raqami va nomi

    # 2. Muammo
    "muammo": "Toshkent viloyatida qora askar pashshasi lichinkasini boqadigan kichik fermer yemga har oy pul to'laydi: suhbatdoshimiz oyiga taxminan 1 tonna bug'doy kepagi oladi. Shu payt Toshkent restoranlarida yemga yaraydigan ovqat qoldig'i tanish orqali, hisobsiz ketadi. Fermer uni doimiy, saralangan va hisobli holda oladigan yo'lni suhbatlarda uchratmadik.",        # 3 gap: qanday muammo, kim uchun, qayerda
    "raqam": "O'zbekistonda o'rta kattalikdagi bitta restoran yiliga 10–23 tonna ovqat chiqindisi chiqaradi (kichigi 3–7, yirigi 20–30 tonna).",         # bitta mahalliy raqam
    "manba": "Food waste and its management in the foodservice sector of Uzbekistan, Sustainable Production and Consumption, 29-jild, 2022: https://doi.org/10.1016/j.spc.2021.09.018",         # ishlaydigan havola

    # 3. Mikro-auditoriya
    "kim": "Lichinkani o'zi boqib sotadigan kichik fermer, yemni sotib oladi. Uch suhbatdosh (32, 38 va 46 yosh): hozir boqib sotayotgani bittasi. Oilaviy holati so'ralmagan.",
    "geografiya": "Toshkent shahriga yaqin tumanlar (Toshkent viloyati, Yangiyo'l yo'nalishi): qoldiq manbai shaharda, masofa qisqa.",
    "daromadi": "Kepakka oyiga taxminan 3,2–3,6 mln so'm ketadi (1 tonna, 25 kg lik qop 80–90 ming so'm). Lichinkani kilosi 35 ming so'mdan sotadi.",
    "hozir": "Bug'doy kepagi sotib oladi. Yemni bir qatnovda kamida 200–300 kg qilib mashinada olib keladi. Ishxonasining oziq-ovqat chiqindisini ham berib ko'rgan.",
    "soni": "Rasmiy statistika topilmadi. OLX'da jamoa sanaganida 4–5 ta sotuvchi chiqdi (29-noyabr). Faol fermer Toshkentda yana kamida 2 ta boqadiganni biladi. Bu eng quyi chegara.",          # taxminiy son + qanday hisoblangani

    # 4. Intervyu insaytlari (kamida 3)
    "insaytlar": [
        {"jurnal": 5, "kim": "Lichinka boqib sotadi, 32 yosh, Toshkent viloyati",
         "dedi": "«Pul to'lanmagan, ishxonamizning o'zi oziq-ovqat chiqindisidan berib ko'rganmiz. Natijalar yomon bo'lmagan.»",
         "tushundik": "Qoldiq yem bo'la oladi. Lekin eng qiyini ishchi kuchi dedi, yem narxini muammo demadi."},
        {"jurnal": 6, "kim": "Avval boqqan, 46 yosh, Farg'ona viloyati",
         "dedi": "«Lichinkani men otxodlar bilan boqqanman osnovnoy.»",
         "tushundik": "Chiqindi bilan boqish amalda bo'lgan. Plastik va salafan ajratilishi shart."},
        {"jurnal": 7, "kim": "3 yil shug'ullangan, 38 yosh, Namangan viloyati",
         "dedi": "«Uni dostavka jarayoni eshagidan tushovi qimmat tushib ketadi.»",
         "tushundik": "Eng zaif joy yetkazish. Uni asosiy xavf qildik va birinchi bo'lib tekshiramiz."},
        {"jurnal": 3, "kim": "Restoran ish boshqaruvchisi (yem manbai), Toshkent",
         "dedi": "Olib ketishda bir-ikki marta uzilish bo'lsa, restoran bunday hamkor bilan ishlamaydi.",
         "tushundik": "Uzilishsiz olib ketish shart. «Qoldiq axlatga ketadi» degan taxminimiz tasdiqlanmadi: to'rtala joyda uni kimdir olib ketadi."},
    ],

    # 5. Yechim
    "yechim": "Qoldiq: bir yo'nalishdagi fermerlar haftalik yemga birga buyurtma berib, oldindan to'laydi. Yig'ilgan pul qatnovni qoplasagina hafta ochiladi va restoranlar bilan jadval tuziladi. Restoran idishini belgilaydi, plastik va salfetkani ajratadi, yollangan mashina har kuni bitta qatnovda yig'ib, fermerlarga tarqatadi. Ilova har restoranning haqiqiy kilosini o'rganib, yukni bashorat qiladi, kerakli restoranlarni tanlab, qisqa yo'l tuzadi. Tanish orqali olib ketishdan farqi: jadval va hisob bor, bir manba to'xtasa boshqasi o'rnini bosadi.",        # 4–6 gap
    "mvp_havola": "https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/",

    # 6. Biznes-model
    "kim_tolaydi": "Lichinka boqadigan fermer, haftalik, oldindan. Restoran to'lamaydi.",
    "nima_uchun": "Saralangan, hisobli va har kuni keladigan yem uchun, yetkazilgan kilogrammiga.",
    "qancha": "Narx 800 so'm/kg (faraz). Yuqori chegara: 5 kg qoldiq va 1,7 kg kepak bittadan kilo lichinka bersa, 1 kg kepak o'rniga 2,9 kg qoldiq ketadi, ya'ni narx 1 100 so'mdan oshmaydi. Fermer oyiga 2,9 t × 800 = 2,3 mln so'm to'laydi (kepakka 3,2–3,6 mln). 4 fermer kuniga 388 kg oladi, buni 15 ta o'rta restoran beradi (biridan kamida 27 kg). Tushum 310 ming so'm/kun: mashina va haydovchi shundan arzon bo'lsa, model ishlaydi.",
    "bepul": "Restoran uchun bepul: foydasi uzilishsiz olib ketish. Xarajatni fermer to'lovi qoplaydi, grantga tayanmaymiz.",

    # 7–8. Xavf va tekshirish
    "xavf": "Taxminimiz: bir yo'nalishda kamida 3 ta fermer haftalik yemga oldindan to'laydi va shu pul qatnovni qoplaydi. Hozir faol fermer bilan bitta suhbatimiz bor. 3 yil shug'ullangan suhbatdosh aksini aytdi: yetkazish qimmat, doimiy oluvchi yo'q. U haq bo'lsa, g'oya ishlamaydi.",
    "qadam": "1–2-kun: 4 ta fermerga bir haftalik yemni oldindan to'lash taklif qilinadi. 3–7-kun: to'laganlarga restoranlardan yollangan mashinada yetkazamiz, har qatnovning pul, km va kilosi yoziladi. Bitta fermer bir xil ikki partiyani (kepak va qoldiq) boqib solishtiradi. Byudjet: mashina va yoqilg'i $300, idish va tarozi $100, kepak $50, zaxira $50.",
    "natija": "Uchalasi bajarilsa: 4 fermerdan 3 tasi oldindan to'ladi; qatnov xarajati yig'ilgan puldan oshmadi; 1 kg kepak o'rnini 3 kg gacha qoldiq bosdi.",

    # Shakl maydoni "Yechim bir jumlada", 200 belgigacha (kanvasda chiqmaydi)
    "forma_jumla": "Qoldiq: lichinka fermerlari haftalik yemga birga oldindan to'laydi, biz restoranlarning saralangan ovqat qoldig'ini bitta jamlangan qatnovda yetkazamiz.",

    # Har raqamning asosi (PDF'da chiqmaydi, tekshir.py o'qiydi). maydon = raqam yozilgan kalit.
    # manba: URL (ochildi sanasi bilan) | "jurnal:N" | "hisob: formula" | "faraz" (muammo/raqamda taqiqlangan)
    "dalillar": [
        {"maydon": "muammo", "raqam": "1", "manba": "jurnal:5"},
        {"maydon": "raqam", "raqam": "10 23 3 7 20 30", "manba": "https://doi.org/10.1016/j.spc.2021.09.018", "ochildi": "2026-11-29"},
        {"maydon": "kim", "raqam": "32", "manba": "jurnal:5"},
        {"maydon": "kim", "raqam": "38", "manba": "jurnal:7"},
        {"maydon": "kim", "raqam": "46", "manba": "jurnal:6"},
        {"maydon": "daromadi", "raqam": "1 25 80 90 35", "manba": "jurnal:5"},
        {"maydon": "daromadi", "raqam": "3,2 3,6", "manba": "hisob: 1000 kg / 25 kg x 80–90 ming so'm"},
        {"maydon": "soni", "raqam": "4 5 29", "manba": "hisob: sardor OLX'da sanagan, 29.11.2026"},
        {"maydon": "hozir", "raqam": "200, 300", "manba": "jurnal:5"},
        {"maydon": "soni", "raqam": "2", "manba": "jurnal:5"},
        {"maydon": "qancha", "raqam": "4, 388", "manba": "hisob: 4 fermer x 2900 kg / 30 = 97 kg/kun"},
        {"maydon": "qancha", "raqam": "15", "manba": "hisob: 388 kg : 27 kg = 14,4; jurnal:3 (kamida 15–20 restoran)"},
        {"maydon": "qancha", "raqam": "310", "manba": "hisob: 388 kg x 800"},
        {"maydon": "xavf", "raqam": "3", "manba": "hisob: rejadagi chegara; jurnal:7 (3 yil)"},
        {"maydon": "qadam", "raqam": "1, 2, 4, 3, 7, 300, 100, 50", "manba": "hisob: sinov rejasi, $500 taqsimoti (xarajatlar faraz)"},
        {"maydon": "natija", "raqam": "4, 3, 1", "manba": "hisob: sinov chegaralari"},
        {"maydon": "qancha", "raqam": "800", "manba": "faraz"},
        {"maydon": "qancha", "raqam": "5", "manba": "hisob: jurnal:7, 20 t qurt 100 t mahsulot yeydi = 5 kg/kg (bitta suhbatdosh gapi, o'lchov emas)"},
        {"maydon": "qancha", "raqam": "1,7", "manba": "jurnal:5"},
        {"maydon": "qancha", "raqam": "2,9", "manba": "hisob: 5 / 1,7"},
        {"maydon": "qancha", "raqam": "1", "manba": "hisob: birlik"},
        {"maydon": "qancha", "raqam": "1 100", "manba": "hisob: 3200 / 2,9 = 1103"},
        {"maydon": "qancha", "raqam": "2,3", "manba": "hisob: 2900 kg x 800"},
        {"maydon": "qancha", "raqam": "3,2 3,6", "manba": "hisob: 1000 kg / 25 kg x 80–90 ming so'm"},
        {"maydon": "qancha", "raqam": "27", "manba": "hisob: 10 t / 365, quyi chegara, https://doi.org/10.1016/j.spc.2021.09.018"},
    ],
}
