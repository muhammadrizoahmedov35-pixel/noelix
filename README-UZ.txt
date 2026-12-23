NOELIX — QISH SAR­GUZASHTI
1. O‘YINNI ISHGA TUSHIRISH
ZIP arxivini oching. Alohida GitHub repozitoriy yarating (Oceanus emas).
public/, api/, tests/, package.json, vercel.json, schema.sql, README-UZ.txt
fayl va papkalarini repozitoriy ildiziga joylang. Vercel’da yangi
loyiha yarating va shu repozitoriyni import qiling. Framework: Other.
Output Directory: public (vercel.json belgilaydi). Deploy qiling.
Statik yakka o‘yin tashqi kutubxona, API kaliti yoki baza talab qilmaydi.
Mahalliy sinov uchun public papkasini HTTP orqali oching:
  python -m http.server 8080 --directory public
Brauzerda http://localhost:8080 oching. HTML faylini bevosita file://
orqali ochish JavaScript modullarini bloklashi mumkin.

2. ONLAYN REJIM (IXTIYORIY)
Haqiqiy o‘yinchilar virtual bellashuvi uchun alohida TiDB/MySQL bazasi
yarating. Oceanus bazasiga tegmang. schema.sql ni yangi bazada bajaring.
Vercel Environment Variables bo‘limida:
  NOELIX_DB_HOST
  NOELIX_DB_PORT          (TiDB uchun ko‘pincha 4000)
  NOELIX_DB_USER
  NOELIX_DB_PASSWORD
  NOELIX_DB_NAME
Parolni GitHub yoki HTML/JS ichiga yozmang. O‘zgarishlardan keyin qayta
deploy qiling. O‘yin 5-bosqichida “Onlayn bellashuv” tugmasi orqali
ixtiyoriy qo‘shiling. Test loyihasida server va DB jonli tekshirilmagan.
Yakka rejimda faqat xayoliy raqiblar bor. Onlayn rejim navbatma-navbat
ishlaydigan asinxron o‘yin, jonli ko‘p o‘yinchili harakat emas.
Mahalliy yulduzlar brauzerdan keladi; raqobatga qarshi to‘liq anti-cheat
tizimi hali yo‘q. Brauzerni tozalash mahalliy progressni o‘chiradi.

3. BOSQICHLAR
1 — 3D labirint, ajdar, botqoq, sovuq hudud; markazda archa.
2 — 5 xonadan tanlash, birinchi shaxsda 30 bezak qidirish.
3 — 6 so‘z yo‘nalishi, 30 to‘g‘ri va 15 chalg‘ituvchi shox, drag/drop,
    burish, yoritish, tozalash, PNG.
4 — 100 kosmik yulduz: 70 xavfsiz, 3 o‘ta xavfli, 5 birinchi va
    7 ikkinchi bosqichga qaytaruvchi, 10 +1, 4 +2, 1 archa yulduzi.
5 — xayoliy qishloq yoki ixtiyoriy onlayn bellashuv; har uy bir marta.
    3 uyda 3 qism to‘plab yangi virtual archa yig‘iladi.
Har bosqichda 5 daqiqa. Vaqt tugasa +5/3/1 daqiqa mos ravishda
3/2/1 yulduz evaziga yoki shu bosqichni qaytadan bepul boshlash.
15 boshlang‘ich yulduz, maksimum 20. Bonuslar takror olinmaydi.
Himoya: 5 yulduz = 1 tashrif, 10 = 3 tashrif, 15 = doimiy.
Himoyalangan yoki bo‘sh uyda -1 yulduz, zaxira nol bo‘lsa 1-bosqich.
Darajalar yig‘ilgan archalar soniga bog‘liq: bronza 1, kumush 3, oltin 5,
platina 10, olmos 20, qirollik 35, afsonaviy 50.

4. KOD BO‘LIMLARI
public/index.html — interfeys, boshqaruv, CV havolasi.
public/style.css — moslashuvchan dizayn, anime avatarlar, mobil panel.
public/engine.js — WebGL geometriya, yorug‘lik, kamera va 3D sahna.
public/rules.js — yulduz, labirint, so‘zlar, ball va daraja qoidalari.
public/game.js — bosqichlar, pointer events, qor canvas animatsiyasi,
    localStorage, taymer, ovoz, PNG va onlayn aloqalar.
public/avatars.png — 20 original portret (5+4+3+3+2+2+1).
api/game.js — server sessiyalari, SQL tranzaksiyasi, reyting, himoya.
schema.sql — yangi jadval tuzilishi.
tests/rules.test.js — 6 avtomatik test. npm test bilan bajariladi.

5. BOSHQARUV
WASD, strelkalar yoki ekrandagi tugmalar: yurish.
Barmoq/sichqoncha bilan kamerani burish. “Olish” yoki yaqin belgi:
buyum tanlash. Bezashda bezakni shoxga sudrang yoki avval bezakni,
keyin shoxni bosing. Inventarni ‹ / › bilan aylantiring.
Kompyuter yoki telefonda WebGL yoqilgan zamonaviy brauzer talab etiladi.
Grafika geometrik 3D; fotorealistik aktivlardan foydalanilmagan.
Platforma muallifi CV havolasi: KomilovaM
https://komilovam-unicv.vercel.app/ (avvalgi loyiha havolasi).
