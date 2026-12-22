# İlerleme

## 22 Aralık 2026: sohbette yapılanlar

- Tasarım dosyası yazıldı (`docs/TASARIM.md`).
- Görsel tarz seçildi: yarı gerçekçi kil maket.
- Tripo'da 12 model üretildi: kedi, 5 bina (manav, bakkal, fırın, pastane, saat kulesi), 6 süs. Kedi iki denemede onaylandı; toplam 13 model kredisi harcandı.
- 12 model aynı açıdan şeffaf WebP'ye çevrildi (`assets/img/`).
- Mahalle önizlemesi yapıldı (`onizleme/index.html`): Fırın ve Meydan çalışıyor, tur bitince süs geliyor, "üst üste gün" sayılıyor.
- İlk çarpım tablosu denemesi `ornek/carpim.html` içinde.

## 22 Aralık 2026: 1. aşama (İskelet)

- [x] Proje yapısı, PWA (manifest ve service worker), internetsiz çalışma
- [x] Soru motoru (`js/motor/`), testleriyle birlikte
- [x] Mahalle ana ekranı. Fırın açık, diğer dükkânlar ve Meydan "Yakında".
- [x] Fırın 1-4. seviyeler: Gör, Birlikte yap, Kendin yap ve çarpım tablosu
- [x] Sınırların MEB sayfasından doğrulanması
- [ ] Netlify'a ilk yayın: ertelendi, Netlify kredisi yok (22 Aralık 2026). Gerçek telefonda deneme de yayını bekliyor.

Kabul şartları:

- Her seviye için 10.000 soru ve 144 saat okunuşu `npm test` ile denendi.
- 360, 820 ve 1920 px'te bütün ekranlar `npm run ekran` ile denendi: yatay kaydırma yok, dokunma alanı en az 48 px, yazı en az 18 px.
- Bağlantı kesikken açılış ve soru ekranı Chromium'da denendi. Gerçek telefonda uçak modu, yayından sonra denenecek.

MEB doğrulaması (22 Aralık 2026, 3. sınıf 3. tema sayfası): çarpım tablosu 10 dâhil 10'a kadar; iki basamaklı × bir ve iki basamaklı; en çok üç basamaklı × bir basamaklı; 10 ve 100 ile kısa yol. Toplamlar 1000'den küçük, iki ya da üç sayıyla. İki basamaklı ÷ bir basamaklı, kalanlı ve kalansız; sonu 0 olanları 10'a bölme. `TASARIM.md` bölüm 4 ile uyuşuyor. Saat sayfası analog ve dijital okuma-yazmayı, saat-dakika-saniyeyi içeriyor; ayrıntısı 2. aşamada okunacak.

Bu aşamada verilen kararlar:

- 1-4. seviyelerde çarpanlar 2-10 arasıdır. 1 ve 0 ile çarpma 5. seviyeye kaldı.
- Yanlış, kırmızı yerine turuncu zeminde "tekrar" okuyla gösterilir. Önizlemedeki kırmızı kullanılmadı.
- İpucuyla doğru cevap, "üst üste 3" sayısını başa döndürür.
- Tur sonuna yakın yanlışlarda araya dolgu sorusu girer. Bir turda en çok yaklaşık 15 ek soru olur; kalanı sonraki turda sık gelir.
- Yeni sürüm yalnızca mahalle ekranındayken devreye girer.
- Yazı tipi Baloo 2, projenin içinde.
- Süsler, "üst üste gün" ve Meydan 5. aşamada yapılacak.

## Sıradaki: 2. aşama (Saat kulesi), onay bekliyor

Okunuş tablosu `js/konular/saat.js` içinde hazır ve testli.

## Açık kararlar

- Uygulamanın adı ("Hesap Mahallesi" çalışma adı).
- Kedinin adı. Çocuklara seçtirilebilir.
- Gece teması (`TASARIM.md` bölüm 3) hiçbir aşamaya yazılmamış. Öneri: 5. aşama.
