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
- [x] İlk yayın: Netlify kredisi olmadığı için GitHub Pages'te yapıldı (23 Aralık 2026)

Kabul şartları:

- Her seviye için 10.000 soru ve 144 saat okunuşu `npm test` ile denendi.
- 360, 820 ve 1920 px'te bütün ekranlar `npm run ekran` ile denendi: yatay kaydırma yok, dokunma alanı en az 48 px, yazı en az 18 px.
- Bağlantı kesikken açılış ve soru ekranı Chromium'da denendi. Gerçek telefonda uçak modu, yayından sonra denenecek.

MEB doğrulaması (22 Aralık 2026, 3. sınıf 3. tema sayfası): çarpım tablosu 10 dâhil 10'a kadar; iki basamaklı × bir ve iki basamaklı; en çok üç basamaklı × bir basamaklı; 10 ve 100 ile kısa yol. Toplamlar 1000'den küçük, iki ya da üç sayıyla. İki basamaklı ÷ bir basamaklı, kalanlı ve kalansız; sonu 0 olanları 10'a bölme. `TASARIM.md` bölüm 4 ile uyuşuyor. Saat sayfası için 2. aşamaya bak.

Bu aşamada verilen kararlar:

- 1-4. seviyelerde çarpanlar 2-10 arasıdır. 1 ve 0 ile çarpma 5. seviyeye kaldı.
- Yanlış, kırmızı yerine turuncu zeminde "tekrar" okuyla gösterilir. Önizlemedeki kırmızı kullanılmadı.
- İpucuyla doğru cevap, "üst üste 3" sayısını başa döndürür.
- Tur sonuna yakın yanlışlarda araya dolgu sorusu girer. Bir turda en çok yaklaşık 15 ek soru olur; kalanı sonraki turda sık gelir.
- Yeni sürüm yalnızca mahalle ekranındayken devreye girer.
- Yazı tipi Baloo 2, projenin içinde.
- Süsler, "üst üste gün" ve Meydan 5. aşamada yapılacak.

## 22 Aralık 2026: 2. aşama (Saat kulesi)

- [x] 1-6. seviyeler: tam saat, buçuk, çeyrek geçiyor, çeyrek var, 5'er dakikalar, 24 saatlik gösterim
- [x] Akrep ve yelkovanı parmakla çevirme. Yelkovan dönünce akrep de yürür. Parmakla zorlananlar için + ve − düğmeleri var.
- [x] "Saatle oyna": serbest saat, okunuşu ve dijital yazılışı anında gösterir
- [x] Ekranlar ortaklaştırıldı. Yeni dükkân `js/ekran/yerler.js` dosyasına bir satırla eklenir.

Kabul şartları: 6 seviyenin her biri için 10.000 soru ve 144 okunuş `npm test` ile, bütün ekranlar 360, 820 ve 1920 px'te `npm run ekran` ile denendi. Kollar bu denetimde sürüklenerek çevrildi. Gerçek telefonda parmakla deneme yayını bekliyor.

MEB doğrulaması (3. sınıf ölçme teması sayfası, MAT.3.1.12 ve 13): analog ve dijital saati okuma ve yazma, dijital saati analog saatte gösterme, öğleden önce ve öğleden sonra. `TASARIM.md` ile uyuşuyor.

Bu aşamada verilen kararlar:

- Soru türleri: 1-5. seviyede kadranı okuma (dört şık) ve saati kurma; 6. seviyede 24 saatlik yazma ve okuma.
- Yanlış şıklar sık yapılan yanlışlardan seçilir (akrep-yelkovan karıştırma, önceki saat, geçiyor-var). Açıklama buna göre değişir.
- 5. seviyede "öğrenildi" dakikaya göre sayılır (8 bilgi), saat her seferinde değişir.
- 6. seviyede 00 ve 12 ile başlayan saatler anlatılır ama sorulmaz. Gece yarısından sonraki saatler (01-06) da sorulmaz.
- 12.30 soruda "yarım" diye geçer. "On iki buçuk" anlatımda doğru diye gösterilir, yanlış şık olarak hiç çıkmaz.

## 22 Aralık 2026: 3. aşama (Manav ve Bakkal)

- [x] Alt alta işlem ekranı: rakamlar sağdan sola yazılır, elde ve bozulan basamak üstteki kutulara yazılabilir
- [x] Manav 1-5. seviyeler (toplama), Bakkal 1-5. seviyeler (çıkarma)
- [x] Onluk bozma ve kasalama, dokunarak: 10 elma bir kasa olur, bir onluk 10 birliğe bozulur

Kabul şartları: 10 seviyenin her biri için 10.000 soru `npm test` ile; ekranlar 360, 820 ve 1920 px'te `npm run ekran` ile denendi. Yalnız bir dükkânı denemek için: `node tools/ekran.mjs klasör manav`.

Bu aşamada verilen kararlar:

- Birlikte yap'ta eldeyi ve bozulan onluğu çocuk yazar. Kendin yap'ta üst kutular isteğe bağlıdır, boş bırakmak yanlış sayılmaz.
- Üstteki kutular seviyede elde ya da bozma olmasa da görünür; gerekip gerekmediğine çocuk karar verir.
- İpucu, eldeleri ve bozulanları üste yazar.
- Bu iki dükkânda "öğrenildi" tek tek işlemlere göre değil, işlem türüne göre sayılır (seviye başına 4 tür, ör. sonu sıfır olanlar).
- Tanınan yanlışlar: eldeyi unutma, 12'yi tek kutuya yazma, küçüğü büyükten ters çıkarma, bozulan onluğu azaltmama, işareti karıştırma.
- 2. seviye toplamada sonuç 100'ü geçebilir (52 + 73).
- 3. ve 4. seviyelerde üç basamaklı ile iki basamaklı işlemler de var.

## 22 Aralık 2026: 4. aşama (Pastane ve Fırın'ın kalan seviyeleri)

- [x] Pastane 1-5. seviyeler (bölme): dokunarak tabaklara dağıtma, sıralar, bölme çengeli, bölüm ve kalan kutuları
- [x] Fırın 5-8. seviyeler: 0, 1, 10 ve 100 ile çarpma, sonra alt alta çarpma

Kabul şartları: 9 yeni seviyenin her biri için 10.000 soru `npm test` ile; ekranlar 360, 820 ve 1920 px'te `npm run ekran` ile denendi.

Bu aşamada verilen kararlar:

- Pastane'nin 1. seviyesi baştan açık. 2-4. seviyelerde bir sayıyla bölme, o sayının Fırın'daki seviyesi geçilince gelir (2, 5, 10; sonra 3, 4; sonra 9; sonra 6, 7, 8). 2-5. seviyeler için en az Fırın 1. seviye geçilmiş olmalı.
- Çarpma sonuçları 1000'den küçük tutulur (3. sınıf sayı sınırı).
- İki basamaklıyla çarpmada ara satırlar isteğe bağlıdır; yalnız sonucu yazmak da yeter.
- 10'a bölmede sayılar 990'a kadar çıkar, sonuçlar kalansızdır. Öteki seviyelerde bölünen en çok 100'dür.
- Tanınan yanlışlar: kalanın bölenden büyük olması, bölüm ile kalanın yer değiştirmesi, çıkarma ya da çarpma yapma, eldeyi unutma, onluk satırında 0'ı unutma, tek satırda kalma, fazla 0 silme.

## 22 Aralık 2026: 5. aşama (Meydan, aralıklı tekrar, süsler, sesler, gece)

- [x] Meydan: günün karışığı, beş konudan 10 soru
- [x] Aralıklı tekrar: öğrenilen bilgi 1, 3, 7 ve 21 gün sonra yeniden sorulur, yanlışta başa döner
- [x] Süsler: Meydan'ı bitirilen her gün için bir süs
- [x] Sesler: doğru cevapta kısa tını, "Sesli oku" düğmesi, ana ekrandan kapatma
- [x] Gece teması (bu aşamaya eklendi)
- [x] Gerçek telefonda Türkçe ses denendi (Android, 23 Aralık 2026)

Kabul şartları: 10.000'den çok Meydan sorusu `npm test` ile; ekranlar 360, 820 ve 1920 px'te gündüz ve gece `npm run ekran` ile denendi. Denetim artık yazı-zemin karşıtlığını da ölçer (WCAG AA).

Bu aşamada verilen kararlar:

- Meydan'da 5 zorlanılan, 3 tekrar günü gelen, 2 son öğrenilen bilgi sorulur. Yetmezse boş yerler en az sorulan konudan dolar. Yeni çocukta her konudan 2 soru gelir.
- Yeni açılan ama "Gör" ekranına hiç girilmemiş seviye Meydan'da sorulmaz (1. seviyeler hariç).
- Meydan cevapları "öğrenildi" sayısına ve tekrar takvimine işler, seviye açmaya sayılmaz.
- Günde bir süs gelir. Aynı gün yeniden oynanabilir. Gün kaçırınca sayı durur, silinmez. Ekranda son 24 süs görünür.
- Tekrar günü gelmeden doğru bilmek takvimi değiştirmez. 21 günlük aralık yinelenir.
- Yalnızca cihazdaki Türkçe ses kullanılır. İnternetten gelen Türkçe ses, metni dışarı gönderdiği için kullanılmaz; o cihazlarda düğme gizlenir.
- Gece görünümü 19.00-06.00 arasında kendiliğinden gelir; ana ekrandan "gece" ya da "gündüz" seçilebilir.

## 22 Aralık 2026: 6. aşama (Büyükler bölümü)

- [x] Durum: konu konu öğrenilenler ve en çok takılınan 5 şey
- [x] Ben sorayım: büyük okur, çocuk sözlü cevaplar, "Bildi" ya da "Bilemedi"
- [x] Tahta modu: tam ekran, dev yazıyla tek soru, cevap dokununca açılır
- [x] Çalışma kâğıdı: konu, seviye ve 10/20/30 soru; A4, siyah-beyaz, cevap anahtarı ayrı sayfada
- [x] Seviyeleri elle açma (`TASARIM.md` bölüm 6)
- [x] Yedek: dosyaya kaydetme ve geri yükleme
- [x] Sıfırla: onay ister
- [x] Bir cihazda en çok 4 çocuk, hayvan simgesiyle
- [ ] Gerçek yazıcı, akıllı tahta ve telefonda dosya indirme denenecek (yayından sonra)

Kabul şartları: her seviyede çalışma kâğıdı ve tahta soruları `npm test` ile; ekranlar 360, 820 ve 1920 px'te, yazdırılan sayfalar PDF olarak `npm run ekran` ile denendi.

Bu aşamada verilen kararlar:

- Kayıt biçimi 2. sürüme geçti (`js/depo.js`). Eski kayıt birinci çocuğa kendiliğinden taşınır.
- Birden çok çocuk varsa açılışta "Kim oynuyor?" sorulur. Hayvanlar emojidir, yeni görsel üretilmedi.
- "Büyükler için" şifresizdir. Silen işler ayrıca onay ister.
- "Ben sorayım" cevapları öğrenme kaydına işler, seviye açmaz.
- Bölme seviyesi elle açılınca Fırın koşulu aranmaz.
- Yedek dosyası cihazdaki bütün çocukları içerir ve yüklenince hepsinin yerine geçer. Önceki kayıt cihazda bir kez kenara alınır, ama bunu geri getiren bir düğme yok.
- Sıfırlama yalnız seçili çocuğu siler, ses ve görünüm ayarı kalır.
- Az bilgili seviyelerde (örneğin 9 ile çarpma) kâğıtta istenenden az soru çıkar; aynı soru tekrarlanmaz.

## 23 Aralık 2026: Dükkânların canlanması ve kedinin adı

- [x] Dükkân üç adımda canlanır: ilk seviye geçilince tente renklenir, seviyelerin yarısında tabela yanar, hepsinde çiçekler çıkar
- [x] Saat kulesinde tente ve tabela olmadığı için bayrak çekilir, kadran yanar
- [x] Yeni adım sonuç ekranında kutlanır; dükkân ekranı sıradakini söyler
- [x] Kedinin adı Kedicik oldu; yeni çocuğa kendini tanıtır

Kararlar:

- Yeni görsel üretilmedi. Hazır resimlerde tenteler açık çizili olduğu için "açılma" yerine soluktan renkliye geçilir. Tabela, bayrak ve kadran ışığı SVG/CSS, çiçek hazır saksı resmidir (`js/ekran/canli.js`).
- Büyüğün elle açtığı seviyeler de dükkânı canlandırır.

## 23 Aralık 2026: Yayın (GitHub Pages)

- [x] Site yayında: https://anteryas.github.io/hesap-mahallesi/ (`main` dalı, kök klasör)
- [x] Yayındaki dosyalar depodakiyle karşılaştırıldı, aynı; bağlantı kesikken çalıştı
- [x] Android telefonda ana ekrana eklendi; uçak modunda açıldı, "Sesli oku" Türkçe okudu (kullanıcı denedi)
- [ ] iPhone, gerçek yazıcı, akıllı tahta ve telefonda yedek indirme denenmedi

Notlar:

- `main` dalına giren her değişiklik birkaç dakikada kendiliğinden yayına çıkar.
- GitHub Pages `netlify.toml` dosyasını okumaz: oradaki güvenlik başlıkları uygulanmaz, `docs/` gibi klasörler de adresten açılabilir. Depo zaten herkese açıktır.
- Netlify yayını isteğe bağlı kaldı.

## Açık kararlar

Şu an yok. Uygulamanın adı "Hesap Mahallesi" olarak kesinleşti (23 Aralık 2026); telefonda simgenin altında da tam ad yazar.
