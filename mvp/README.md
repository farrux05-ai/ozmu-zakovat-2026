# Yemish: MVP-layt

Bir yo'nalishdagi lichinka fermerlari haftalik yemga birga oldindan to'laydi, restoranlarning saralangan qoldig'i bitta qatnovda yetkaziladi. Bitta fayl, ro'yxatdan o'tish kerak emas. Telegram ichida ochilsa, to'liq ekranga o'tadi; oddiy brauzerda ham xuddi shunday ishlaydi.

Ochiq havola: https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/

Telegram Mini App (qo'shimcha): https://t.me/yemish_uzbot, pastdagi tugma. Bot xabarlarga javob bermaydi.

1. **Fermer:** kepak bilan solishtirish, haftalik buyurtma, "Hafta ochiladimi?".
2. **Restoran:** idish soni va hajmi, plastik ajratilgani; shu restoran uchun o'rganilgan kg/litr.
3. **Qatnov:** kerakli restoranlarni tanlab yo'l tuzadi, haydovchi kilo yozadi, ilova o'rganadi.

## Hisoblash
- **Kilo bashorati:** har restoran uchun kg/litr, Bayes o'rtachasi (boshlang'ich 0,5 ikkita kuzatuvga teng). Chatbot yoki tashqi SI yo'q. Zaxira: bashorat noaniqligi. Batafsil: `docs/bashorat.md`.
- **Yo'l:** eng yaqin qo'shni + 2-opt; yuk yetguncha eng ko'p yo'l tejaydigan restoran chiqariladi. Masofa to'g'ri chiziq bo'yicha.

## Taxminlar
| Taxmin | Asosi |
|---|---|
| 800 so'm/kg, qatnov 200 000 so'm, 1 l ≈ 1 kg | faraz |
| 1 kg kepak o'rniga 2,9 kg qoldiq; idishning yarmi ovqat | suhbatdoshlar gapidan, o'lchov emas |

## Taqlid
Server yo'q (`localStorage`). Restoran va fermalar, "namuna kilolar" o'ylab topilgan. To'lov, yetkazish, xabar va sifat bahosi yo'q.

```bash
python3 -m http.server 8765 --directory mvp
```
