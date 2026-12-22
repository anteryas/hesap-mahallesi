# Hesap Mahallesi: tasarım dosyası

Uygulamanın adı "Hesap Mahallesi"dir (kesinleşti, 23 Aralık 2026).

## 1. Amaç

3. sınıf çocuklarının toplama, çıkarma, çarpma, bölme ve saat okumayı **anlayarak** öğrenmesi ve her gün kısa tekrarla pekiştirmesi.

- Ücretsiz. Reklam, satın alma, üyelik yok.
- Kullanıcı sırası: önce evde bir 3. sınıf öğrencisi, sonra yakın çevredeki çocuklar, sonra okul. Google Play en son, belki hiç.
- Başarı ölçüsü: çocuk günde 5-10 dakika kendi isteğiyle açıyor ve takıldığı konular azalıyor.

## 2. Değişmez kurallar

1. **Kişisel veri yok.** İsim, e-posta, şifre, okul bilgisi istenmez. Takip, analiz, üçüncü taraf betik yok. İlerleme yalnızca cihazda durur.
2. **İnternetsiz çalışır.** İlk açılıştan sonra bağlantı istemez. Yazı tipi ve görseller dahil her şey projenin içindedir.
3. **Yanlış ceza değildir.** Can, puan düşmesi, kırmızı çarpı, üzgün surat yok. Yanlışta doğrusu gösterilir, nedeni anlatılır, soru biraz sonra tekrar gelir.
4. **Süre baskısı yok.** İlk sürümde geri sayım bulunmaz.
5. Bütün metinler Türkçe, kısa ve 9 yaşındaki çocuğun anlayacağı dilde.
6. Dokunma alanı en az 48 px, gövde yazısı en az 18 px. 360 px genişlikte yatay kaydırma olmaz.
7. Renk tek başına bilgi taşımaz, yanında yazı ya da şekil bulunur.

## 3. Görsel dünya: mahalle

Ana ekran, gündüz vakti çizilmiş bir mahalle sokağıdır. Her dükkân bir konudur. Konu ilerledikçe dükkân canlanır: tente açılır, tabela yanar, çiçekler çıkar.

| Yer | Konu | Anlatım nesnesi |
|---|---|---|
| Manav | Toplama | Kasalar: 10 tane birlik 1 onluk kasa olur |
| Bakkal | Çıkarma | Para üstü, onluk bozma |
| Fırın | Çarpma | Tepside sıra sıra ekmek |
| Pastane | Bölme | Kurabiyeleri tabaklara eşit paylaştırma |
| Saat kulesi | Saat | Akrep ve yelkovanı parmakla çevirme |
| Meydan | Günün karışığı | Beş konudan karışık 10 soru |

- **Rehber:** Mahallenin kedisi Kedicik. Özgün çizim olacak, bilinen bir karaktere benzemeyecek. İpucunu ve tebriği o verir.
- **Çizim:** Düz renkli, kalın hatlı SVG. Dış görsel kullanılmaz.
- **Renk:** Sıcak sarı zemin, koyu lacivert yazı, mavi ana düğme. Her dükkânın kendi vurgu rengi olur.
- Geceleri koyu tema: aynı mahalle, pencereler ışıklı.

### Görseller: kil maket tarzı (Tripo)

Bütün görseller Tripo'da 3D model olarak üretilir, sonra **hep aynı kamera ve ışıkla** PNG/WebP olarak kaydedilir. Uygulamaya 3D değil, bu resimler girer. Hedef toplam boyut 5 MB'ın altı.

- **Tarz:** El yapımı kil maket. Tombul, yuvarlak köşeli şekiller, mat kil dokusu, parlak plastik değil. Çatı, tente, kapı ve pencereler biraz abartılı büyük.
- **Işık:** Sol üstten sıcak sabah güneşi, yumuşak gölge. Gece teması: aynı resimler koyulaştırılır, pencerelere sarı ışık katmanı eklenir.
- **Kamera:** Hafif yukarıdan (yaklaşık 30°), önden üç çeyrek açı. Bütün modeller aynı açı ve ölçekte.
- **Renkler:**

| Öğe | Ana renk | Vurgu |
|---|---|---|
| Zemin | #ffd02e sıcak sarı | |
| Yazı ve fular | #1b1542 koyu lacivert | |
| Düğme | #2c46f0 mavi | |
| Manav | #3fa34d yeşil tente | #ffffff çizgi |
| Bakkal | #2c7be5 mavi tente | #ffffff çizgi |
| Fırın | #e07b2a turuncu | #7a4a2a kahve |
| Pastane | #f2a0b8 pembe | #ffffff |
| Saat kulesi | #e6d5b8 taş beji | #1b1542 kadran |
| Kaldırım | #f4ead2 krem | |
| Ağaç | #5cbf60 yeşil top | #8a5a3b gövde |

- **Oran:** Yarı gerçekçi. Kil dokusu korunur ama oranlar gerçeğe yakındır, çocuksu "dev kafa" yok.
- **Kedi (rehber), ONAYLANDI:** Yarı gerçekçi turuncu tekir: gerçek kedi oranları, tekir çizgileri, beyaz göğüs ve patiler, bıyıklar, yeşil-sarı gözler, kuyruğu ön patilerine dolanmış oturuyor, boynunda fular. Tripo model kimliği: `01a29ada-38b8-7df9-8f18-0679e7632491`. Fular resme çevrilirken #1b1542 laciverte ayarlanır. Bu model iskeletlenip (rig) pozlar çıkarılır: bekleme, sevinç, düşünme, ipucu (pati kaldırmış), alkış, uyuma.
- **Etkileşimli parçalar** (saat, kasalar, tepsiler, kurabiyeler) SVG kalır, renkleri tablodan alınır.

**Üretilen modeller (Tripo model kimlikleri):**

| Öğe | Model kimliği |
|---|---|
| Kedi | `01a29ada-38b8-7df9-8f18-0679e7632491` |
| Manav | `01a29ae6-aef5-7b75-8088-8362baf87874` |
| Bakkal | `01a29ae6-99b3-7dec-a986-72ca010a625a` |
| Fırın | `01a29ae6-ff06-79d0-a075-dd550480523e` |
| Pastane | `01a29ae7-07ed-7b98-8609-1307823deeac` |
| Saat kulesi | `01a29ae6-432a-7dbe-bbea-3b06a2e0b4c9` |
| Bank | `01a29aef-60ba-7c7f-8eb1-b977f9d3e7da` |
| Sokak lambası | `01a29aee-6224-7228-a47a-ea1cb933aec5` |
| Saksı (sardunya) | `01a29aee-eb57-77e7-b6f7-df46e07c0c4d` |
| Uçurtma | `01a29aee-dab0-7640-981d-eb191bc5ed3e` |
| Kuş evi | `01a29aef-450a-7910-86b0-5c4de8a7caad` |
| Simitçi tezgâhı | `01a29aef-b129-710b-b0f7-efeb41939c17` |

Süsler "Günün karışığı" bitince sırayla mahalleye eklenir: saksı → bank → sokak lambası → kuş evi → simitçi → uçurtma. Sonra baştan, farklı yerlere.

**Resimler HAZIR:** 12 modelin hepsi `assets/img/*.webp` olarak, şeffaf zeminle ve aynı açıdan çevrildi. Toplamı yaklaşık 350 KB, en uzun kenar 480 px. Çeviri ayarları `tools/render.html`: three.js, kamera azimutu 65°, yüksekliği 22°, ACES ton eşleme, pozlama 1.15. Modellerin önü +X yönüne bakıyor. Kedinin fuları resimde #1b1542'ye yakın laciverte boyandı. Yeniden çevirmek gerekirse GLB dosyaları Tripo'dan bu kimliklerle yeniden dışa aktarılır (`tripo_export_model`, glb, texture_size 1024). Dosyalar büyük olduğu için depoya konmadı.

**Kedinin pozları ertelendi:** Tripo'nun iskeletleme aracı iki ayaklı karakterler için yapılmış, dört ayaklı oturan kedide güvenilir değil. İlk sürümde tek resim kullanılır, duygular CSS animasyonuyla verilir: sevinçte zıplama, düşünürken başı yana eğme, ipucunda sallanma, beklerken nefes alma.

**Çalışan önizleme:** `onizleme/index.html` bu resimlerle yapılmış mahalle ana ekranıdır. Fırın (çarpma) ve Meydan çalışıyor, tur bitince süs ekleniyor. Uygulama yazılırken görünüm ve akış için referans alınır, kod olduğu gibi kopyalanmaz. Saat kulesinin kadranı süs içindir; saat okuma ekranı ayrı SVG saattir.

**Üretim sırası:** kedi (deneme) → onay → 5 dükkân + saat kulesi → mahalle süsleri (bank, sokak lambası, saksı, uçurtma, kuş evi, simitçi tezgâhı) → kedinin pozları.

**Kredi:** Önce KUT Destanı, sonra Akıl Kutusu; bu proje artan krediyle yapılır. Yaklaşık 12 model ve 6 poz.

**Tripo tarif kalıbı** (her model için öğe adı değiştirilir):

> Hand-sculpted clay miniature of [ÖĞE], semi-realistic proportions, soft matte clay texture with subtle sculpting marks, warm natural colors ([RENKLER]), cozy Turkish neighborhood diorama for a children's educational app, single object on a small cream sidewalk base, no text, no letters

Negatif: `glossy plastic, chibi, scary, text, letters, logo`. Tabelalardaki yazılar modelde olmaz, uygulamada sonradan eklenir.

## 4. Konular ve seviyeler

Sınırlar MEB 3. sınıf matematik programına (Türkiye Yüzyılı Maarif Modeli) göre kondu. Program 3. sınıfta ilk kez 2026-2027'de uygulanıyor. Seviye sırası ve bölünüşü bizim önerimizdir. Kodlamadan önce bölüm 12'deki MEB sayfaları yeniden açılıp sınırlar doğrulanmalı.

### Toplama (Manav)
1. İki basamaklı, eldesiz
2. İki basamaklı, eldeli
3. Üç basamaklı, eldesiz
4. Üç basamaklı, eldeli
5. Üç sayının toplamı

Kural: sonuç 1000'den küçük. Terimler: toplanan, toplam.

### Çıkarma (Bakkal)
1. İki basamaklı, onluk bozmadan
2. İki basamaklı, onluk bozarak
3. Üç basamaklı, bozmadan
4. Üç basamaklı, onluk ve yüzlük bozarak
5. Ortasında sıfır olanlar (ör. 402 − 157)

Kural: sonuç hiçbir zaman eksi çıkmaz. Terimler: eksilen, çıkan, fark.

### Çarpma (Fırın)
1. 2, 5, 10
2. 3, 4
3. 9
4. 6, 7, 8
5. 1 ve 0 ile çarpma; 10 ve 100 ile kısa yol
6. İki basamaklı × bir basamaklı
7. Üç basamaklı × bir basamaklı
8. İki basamaklı × iki basamaklı

7 × 8 ile 8 × 7 ilerlemede aynı bilgi sayılır. Terimler: çarpan, çarpım, kat.

### Bölme (Pastane)
1. Eşit paylaştırma, görselle
2. Çarpmanın tersi: "56'nın içinde kaç tane 7 var?"
3. Kalansız iki basamaklı ÷ bir basamaklı
4. Kalanlı bölme
5. Sonu 0 olan sayıları 10'a bölme

Bir sayıyla bölme, o sayının çarpımları öğrenilince açılır. Sıfıra bölme hiç sorulmaz. Kalan her zaman bölenden küçüktür. Terimler: bölünen, bölen, bölüm, kalan.

### Saat (Saat kulesi)
1. Tam saatler
2. Buçuk
3. Çeyrek geçiyor
4. Çeyrek var
5. 5'er dakikalar
6. Öğleden önce ve sonra, 24 saatlik dijital gösterim
7. Saat, dakika ve saniye dönüşümü; geçen süre

Okunuşlar birebir doğru olmalı. Ekler elle yazılmış tablodan gelir, kodla türetilmez:

| Saat | "geçiyor" | "var" |
|---|---|---|
| 1 | biri | bire |
| 2 | ikiyi | ikiye |
| 3 | üçü | üçe |
| 4 | dördü | dörde |
| 5 | beşi | beşe |
| 6 | altıyı | altıya |
| 7 | yediyi | yediye |
| 8 | sekizi | sekize |
| 9 | dokuzu | dokuza |
| 10 | onu | ona |
| 11 | on biri | on bire |
| 12 | on ikiyi | on ikiye |

Örnekler: 3.15 "üçü çeyrek geçiyor", 3.45 "dörde çeyrek var", 3.30 "üç buçuk", 12.30 "yarım" ("on iki buçuk" da doğru kabul edilir), 12.45 "bire çeyrek var".

Saatin sağ yarısı "geçiyor", sol yarısı "var" diye ayrı renkte gösterilir. Akrep, dakikaya göre iki sayı arasında gerçekçi yerde durur.

## 5. Her konunun üç adımı

1. **Gör:** 30-60 saniyelik, dokunarak ilerleyen anlatım. Dükkândaki nesneyle yapılır.
2. **Birlikte yap:** Adım adım soru. Alt alta işlemde çocuk basamakları sağdan sola doldurur, eldeyi ya da bozulan onluğu **kendisi** yazar.
3. **Kendin yap:** 10 karışık soru, yardım isteğe bağlı.

Son 10 sorunun en az 8'i ipucusuz ve ilk denemede doğruysa sonraki seviye açılır. Büyükler sayfasından bütün seviyeler elle açılabilir.

## 6. Soru motoru

- Arayüzden bağımsız, saf fonksiyonlarla yazılır ve test edilir.
- Yanlış yapılan soru 2-3 soru sonra tekrar gelir. Aynı soru art arda gelmez.
- Zorlanılan bilgiler sonraki turlarda daha sık sorulur.
- **Aralıklı tekrar:** Öğrenilen bilgi 1, 3, 7 ve 21 gün sonra yeniden sorulur. Yanlış yapılırsa aralık başa döner.
- "Öğrenildi" ölçütü: üst üste 3 kez, ipucusuz ve ilk denemede doğru.
- **Yanlışın türü tanınır** ve ona göre açıklama verilir. Tanınması gerekenler:
  - eldeyi unutma (47 + 38 = 75)
  - büyükten küçüğü çıkarma (52 − 27 = 35)
  - çarpımda bir sıra eksik ya da fazla sayma (7 × 8 = 48 ya da 64)
  - akrep ile yelkovanı karıştırma
  - "var" okurken önceki saati söyleme (3.45 için "üçe çeyrek var")

## 7. Günün karışığı

- Her gün 10 soru. Yalnızca çocuğun açtığı seviyelerden gelir.
- Dağılım: yaklaşık yarısı zorlandıkları, üçte biri tekrar günü gelenler, kalanı son öğrendikleri.
- Bitince mahalleye bir süs eklenir: bank, ağaç, uçurtma, kuş evi...
- Üst üste günler sayılır. Gün kaçırınca seri sıfırlanmaz, yalnızca durur.

## 8. Büyükler ve öğretmen

Ana ekranda küçük bir "Büyükler için" düğmesi:

- **Durum:** Konu konu öğrenilenler ve en çok takılınan 5 şey.
- **Ben sorayım:** Büyük soruyu okur, çocuk sözlü cevaplar, büyük "Bildi" ya da "Bilemedi" der.
- **Tahta modu:** Tam ekran, dev yazıyla tek soru. Cevap dokununca açılır. Akıllı tahta için.
- **Çalışma kâğıdı:** Konu, seviye ve soru sayısı seçilir. A4'e yazdırılır, cevap anahtarı ayrı sayfadadır, siyah-beyaz yazıcıda okunur.
- **Yedek:** İlerleme dosyaya kaydedilir ve başka cihazda geri yüklenir.
- **Sıfırla:** Onay ister.

Bir cihazda en çok 4 çocuk: isim yerine hayvan simgesi seçilir.

## 9. Ses

- Sorular cihazın Türkçe sesiyle okunur (`speechSynthesis`, `tr-TR`). Türkçe ses yoksa düğme gizlenir.
- Doğru cevapta kısa, yumuşak bir ses çalar. Ses ana ekrandan kapatılabilir.

## 10. Teknik

- Sunucusuz PWA: düz HTML, CSS ve JavaScript modülleri. Derleme adımı ve çalışma zamanı bağımlılığı yok. Geliştirme testleri için araç kullanılabilir.
- Yayın: Netlify, yeni ve ayrı bir proje.
- `manifest.webmanifest` ve sürümlü önbellek kullanan bir service worker. Yeni sürüm, çocuk soru çözerken sayfayı yenilemez.
- İlerleme `localStorage`'da, sürüm numaralı tek anahtarda. Okunamazsa uygulama yine açılır.
- Yerel tarih kullanılır. UTC yüzünden gün kayması olmamalı.

Önerilen yapı:

```
index.html
css/
js/motor/      soru üretimi, yanlış tanıma, tekrar takvimi
js/konular/    toplama, cikarma, carpma, bolme, saat
js/ekran/      mahalle, soru, tahta, kagit, buyukler
svg/
test/
docs/TASARIM.md
docs/ILERLEME.md
```

Ekteki `carpim.html` çalışan ilk denemedir. Ağırlıklı soru seçimi, yanlışın tekrar gelmesi, toplarla gösterim ve püf noktaları oradan alınabilir.

## 11. Yapım sırası

Her aşama telefonda denenebilir halde biter. Onay gelmeden sonrakine geçilmez.

1. **İskelet:** Mahalle ekranı, soru motoru, testler, Fırın'ın 1-4. seviyeleri, PWA kurulumu
2. **Saat kulesi:** 1-6. seviyeler
3. **Manav ve Bakkal:** Alt alta işlem ekranı
4. **Pastane** ve Fırın'ın kalan seviyeleri
5. **Günün karışığı**, aralıklı tekrar, mahalle süsleri, sesler
6. **Büyükler bölümü:** Durum, tahta modu, çalışma kâğıdı, yedek

### Her aşamanın kabul şartları

- Her konu ve seviye için 10.000 soru üretilir: cevaplar doğru, sınırlar aşılmamış.
- 12 saatin 5'er dakikalık bütün okunuşları (144 tane) test edilir.
- 360 px telefon, tablet ve 1920 px tahtada ekran görüntüsüyle bakılır.
- Uçak modunda açılır.
- `docs/ILERLEME.md` güncellenir.

### Sonraya bırakılanlar

Problemler, para hesabı, kesirler, iki kişilik düello, süreli yarış, diğer sınıflar, Google Play.

## 12. Kaynaklar

- 3. sınıf temaları: https://tymm.meb.gov.tr/ogretim-programlari/ilkokul-matematik-dersi/4
- Dört işlem teması: https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/264
- Saat ve ölçme teması: https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/254
