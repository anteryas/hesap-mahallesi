# Hesap Mahallesi

3. sınıf çocukları için ücretsiz, Türkçe, internetsiz çalışan matematik uygulaması: toplama, çıkarma, çarpma, bölme ve saat okuma.

**Uygulama:** https://anteryas.github.io/hesap-mahallesi/

- Tasarım: `docs/TASARIM.md`
- İlerleme: `docs/ILERLEME.md`
- Code'a ilk mesaj: `BASLAT.md`
- Görseller: `assets/img/` (Tripo'da üretilmiş, kil maket tarzı)
- Çalışan önizleme: `onizleme/index.html`

## Geliştirme

Derleme adımı ve bağımlılık yok. Bir dosya sunucusu yeter:

```bash
python3 -m http.server 8000
```

- `npm test`: soru motoru, 144 saat okunuşu ve önbellek testleri (Node 22).
- `npm run surum`: uygulama dosyası değişince `sw.js` sürümünü yeniler. Unutulursa test uyarır.
- `npm run ekran`: telefon, tablet ve tahta boyunda tarayıcı denetimi ve ekran görüntüleri, sonuna bölüm adı (`firin`, `meydan`, `gece`, `buyukler` gibi) yazılırsa yalnız o denenir (Playwright gerekir).

Yazı tipi: Baloo 2, SIL Open Font License (`assets/font/LICENSE.txt`).
