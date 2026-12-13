# Yemish: sinov uchun ilova

`mvp/` saralashga topshirilgan prototip, unga tegilmagan. Bu papka uning davomi: har qatnashchi o'z telefonidan kiradi, ma'lumot umumiy.

| Kim | Nima qiladi |
|---|---|
| Restoran, to'yxona | To'lgan idishni bosadi (non, sabzavot, tayyor ovqat). Isrof hisobotini ko'radi. To'yxona to'y va mehmon sonini yozadi |
| Haydovchi | Yo'l va kutilgan kiloni ko'radi, idish QR kodini skanerlab tarozidagi kiloni yozadi, yemni fermerga jo'natadi. Kodda rol nomi `yiguvchi` |
| Fermer | Kunlik buyurtma beradi, yo'ldagi yemni ko'radi, kelgan kilo va sifatini tasdiqlaydi |
| Boshqaruv | Qatnashchi va idish qo'shadi, stiker chop etadi, to'lovni yozadi, natijani ko'radi |

Kirish: har kimning shaxsiy havolasi bor, parol yo'q. Restoran fermerni, fermer restoranni ko'rmaydi. Internet uzilsa, yozuv telefonda qoladi va keyin yuboriladi. Hech narsa o'chirilmaydi: xato yozuv bekor qilinadi.

## Ishga tushirish (Node 24, qo'shimcha paket kerak emas)
```bash
node server/lokal.mjs            # bo'sh baza, boshqaruv havolasini chiqaradi
node server/lokal.mjs --namuna   # to'qima qatnashchilar bilan, ko'rib chiqish uchun
node sinov/api.test.mjs          # sinovlar
```
Umumiy server: `server/supabase/` (baza sxemasi va Edge Function). Manzil `ilova/sozlama.js` ga yoziladi, u yerda maxfiy kalit bo'lmaydi.

## Ko'rinish qoidasi
Har ekranda bitta gap, bitta asosiy tugma. Rang faqat idishlarda: sariq non, yashil sabzavot, ko'k tayyor ovqat. Idish yorlig'idagi rasm stikerdagi bilan bir xil, shuning uchun yozuvni o'qimasdan ham topiladi.

## Stikerlar
Idishlar bir xil rangda, ularni stiker ajratadi. `rasmli-stiker.html`: har idishga bitta A4 (nima solinadi, nima solinmaydi, rasmlar bilan), `?t=non|sabzavot|ovqat` bilan bittasi. QR yorliq ilovadan chop etiladi (60×73 mm) va stikerdagi 62×74 mm joyga yopishadi. QR `…/#i=R1-N1` ni ochadi: haydovchi uchun shu idishning tortish oynasi, restoran uchun «to'ldi» oynasi. Qatnov boshlanmagan bo'lsa, birinchi saqlashda o'zi boshlanadi. Shrift: Golos Text (`golos.woff2`, [SIL OFL 1.1](https://scripts.sil.org/OFL)), kirill yozuvida telefonning o'z shrifti.

## Hisoblash
- **Kilo bashorati:** har manba va toifa uchun alohida kg/litr o'rganiladi (`docs/bashorat.md` dagi usul). Avval bashorat, keyin tarozi: "Natija" sahifasi haqiqiy xatoni "1 litr = 0,5 kg" qoidasi bilan solishtiradi.
- **To'yxona:** bir mehmonga necha kilo chiqishi birinchi to'ydan keyin o'lchovdan olinadi.
- **Yo'l:** eng yaqin qo'shni + 2-opt, to'g'ri chiziq. Bu algoritm, SI emas.

## Taxminlar
800 so'm/kg, 1 kg kepak = 2,9 kg qoldiq, 1 litr = 0,5 kg, mashina 500 kg, idish ko'pi bilan 12 soat turadi. Ilovada "faraz" deb belgilangan, o'lchangach "Sozlash" da almashtiriladi.

## Hozircha yo'q
Pul ilovada o'tmaydi, faqat yozib boriladi. Xabarnoma (push) yo'q: ilova ochiq turganda 7 soniyada yangilanadi, yopiq bo'lsa qo'ng'iroq qilinadi.
