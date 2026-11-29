# Qoldiq: MVP-layt

Restorandagi ovqat qoldig'i yaqin lichinka fermeriga yem bo'lib yetib boradi. Telefon brauzerida ochiladigan bitta fayl, ro'yxatdan o'tish kerak emas.

Ochiq havola: https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/

1. **Fermer:** kepak xarajatini qoldiq bilan solishtiradi va yem buyurtma qiladi.
2. **Restoran:** idish sonini kiritadi, plastik ajratilganini belgilaydi.
3. **Yetkazish:** buyurtmalar bitta qatnovga yig'iladi, qatnov oqlanish-oqlanmasligi ko'rinadi (asosiy xavf).

## Ishga tushirish (lokal)
```bash
python3 -m http.server 8765 --directory mvp
```

## Taxminlar
| Taxmin | Asosi |
|---|---|
| 800 so'm/kg | faraz |
| Qatnov 60 000 so'm | faraz |
| 1 kg kepak o'rniga 2,9 kg qoldiq | suhbatdoshlar gapidan (5 / 1,7), o'lchov emas |
| Idishning yarmi ovqat | suhbatdosh gapidan |
| 1 l ≈ 1 kg | faraz |

## Taqlid
Server yo'q, ma'lumot `localStorage` da. Restoran va ferma **namuna**. Yetkazish, xabar va to'lov yo'q.
