// Büyükler için: durum, seviyeler, çocuklar, yedek, sıfırlama.
import { kayitOku } from '../depo.js';
import { EN_COK_COCUK, HAYVANLAR, hayvanYazisi } from '../hayvanlar.js';
import { etiket } from '../konular/etiket.js';
import { acikSeviye, konuOzeti, seviyeSec, takilinan } from '../motor/ilerleme.js';
import { yerelGun } from '../motor/tarih.js';
import { bildir, cubuk, kedi, simge, ust } from './ortak.js';
import { YERLER } from './yerler.js';

const sayfa = (baslik, ic) => `<div class="ic">${ust(baslik, '#/buyukler', 'Büyükler', 'bank')}${ic}</div>`;
const etkinCocuk = (depo) => (depo.cocuklar.length > 1 ? `<p>Çocuk: <b>${hayvanYazisi(depo.cocuklar[depo.etkin].hayvan)}</b></p>` : '');

const MENU = [
  ['durum', 'Durum', 'Neler öğrenildi, nerede takılıyor?'],
  ['sor', 'Ben sorayım', 'Sen oku, çocuk sözlü cevaplasın.'],
  ['tahta', 'Tahta modu', 'Sınıf için dev yazıyla tek soru.'],
  ['kagit', 'Çalışma kâğıdı', 'A4 yazdır, cevap anahtarı ayrı.'],
  ['seviyeler', 'Seviyeleri aç', 'Açık seviyeyi elle seç.'],
  ['cocuklar', 'Çocuklar', `Bir cihazda en çok ${EN_COK_COCUK} çocuk.`],
  ['yedek', 'Yedek', 'İlerlemeyi dosyaya kaydet, geri yükle.'],
  ['sifirla', 'Sıfırla', 'İlerlemeyi sil, baştan başla.'],
];

export function menu(kok) {
  kok.innerHTML = `<div class="ic">${ust('Büyükler için', '#/', 'Mahalle', 'bank')}
    ${MENU.map(([yol, ad, alt]) => `<a class="dugme seviye" href="#/buyukler/${yol}"><span><b>${ad}</b>${alt}</span></a>`).join('')}
    <p class="orta">Bu uygulama hiçbir bilgi toplamaz. İlerleme yalnızca bu cihazda durur.</p></div>`;
  return {};
}

export function durum(kok, { depo }) {
  const { kayit } = depo;
  const takilan = takilinan(kayit, YERLER.map((y) => y.konu));
  const yer = (k) => YERLER.find((y) => k.startsWith(`${y.konu.id}:`));
  kok.innerHTML = sayfa('Durum', `${etkinCocuk(depo)}
    <div class="kart"><h2>Konular</h2>${YERLER.map((y) => {
      const o = konuOzeti(kayit, y.konu);
      const acik = acikSeviye(kayit, y.konu.id);
      return `<div class="konu"><b>${y.konuAd}</b><span>${acik > y.konu.seviyeler.length ? 'Bütün seviyeler geçildi' : `${acik}. seviyede: ${y.konu.seviyeler[acik - 1].ad}`}</span>
        <span>Öğrenilen: ${o.ogrenilen} / ${o.toplam}${o.zor ? `, zorlandığı: ${o.zor}` : ''}</span>${cubuk(o.ogrenilen, o.toplam)}</div>`;
    }).join('')}</div>
    <div class="kart"><h2>En çok takıldıkları</h2>${takilan.length
      ? `<ol class="takilan">${takilan.map((k) => `<li><b>${yer(k).konuAd}:</b> ${etiket(k)}<br>${kayit.bilgi[k].yanlis ?? 1} kez yanlış</li>`).join('')}</ol><p>Bunlar turlarda daha sık sorulur.</p>`
      : '<p>Şu an takıldığı bir şey yok.</p>'}</div>
    <div class="kart"><h2>Meydan</h2><p>${kayit.meydan.sayi ? `Günün karışığını ${kayit.meydan.sayi} gün bitirdi.` : 'Günün karışığını henüz bitirmedi.'}</p></div>`);
  return {};
}

export function seviyeler(kok, { depo }) {
  const ciz = () => {
    kok.innerHTML = sayfa('Seviyeleri aç', `${etkinCocuk(depo)}<p>Seçtiğin seviye ve öncekiler açılır.</p>
      ${YERLER.map((y) => {
        const acik = Math.min(acikSeviye(depo.kayit, y.konu.id), y.konu.seviyeler.length);
        return `<div class="kart"><h2>${y.konuAd}</h2><p>Açık: ${acik}. seviye, ${y.konu.seviyeler[acik - 1].ad}</p>
          <div class="sayilar">${y.konu.seviyeler.map((s) => `<button class="sari" data-a="sec" data-n="${y.yol}/${s.no}" aria-pressed="${s.no === acik}" aria-label="${y.konuAd} ${s.no}. seviye: ${s.ad}">${s.no}</button>`).join('')}</div></div>`;
      }).join('')}<button class="ana" data-a="hepsi">Bütün seviyeleri aç</button>`);
  };
  ciz();
  return {
    eylem: {
      sec: (n) => {
        const [yol, no] = n.split('/');
        depo.yaz(seviyeSec(depo.kayit, YERLER.find((y) => y.yol === yol).konu.id, Number(no)));
        ciz();
        kok.querySelector(`[data-n="${n}"]`).focus({ preventScroll: true });
      },
      hepsi: () => {
        depo.yaz(YERLER.reduce((k, y) => (acikSeviye(k, y.konu.id) > y.konu.seviyeler.length ? k : seviyeSec(k, y.konu.id, y.konu.seviyeler.length)), depo.kayit));
        ciz();
        bildir('Bütün seviyeler açıldı.');
      },
    },
  };
}

export function cocuklar(kok, { depo }) {
  let secilen = null, silinecek = null;
  const ciz = () => {
    const liste = depo.cocuklar;
    kok.innerHTML = sayfa('Çocuklar', `<p>İsim yok: her çocuğun bir hayvan simgesi var.</p>
      ${liste.map((c, i) => `<div class="kart"><h2>${hayvanYazisi(c.hayvan)}</h2>
        ${silinecek === i ? `<p>Bu çocuğun bütün ilerlemesi silinecek. Geri alınamaz.</p>
          <div class="ikili"><button class="sari" data-a="vazgec">Vazgeç</button><button class="ana" data-a="sil" data-n="${i}">Evet, sil</button></div>`
          : secilen === i ? `<div class="hayvanlar">${HAYVANLAR.filter((h) => !liste.some((x) => x.hayvan === h.id)).map((h) => `<button class="sari" data-a="simge" data-n="${h.id}">${hayvanYazisi(h.id)}</button>`).join('')}</div>
            <button data-a="vazgec" class="sari">Vazgeç</button>`
            : `<div class="ikili"><button class="sari" data-a="degistir" data-n="${i}">Simgesini değiştir</button>${liste.length > 1 ? `<button class="sari" data-a="silSor" data-n="${i}">Sil</button>` : ''}</div>`}</div>`).join('')}
      ${liste.length < EN_COK_COCUK ? '<button class="ana" data-a="ekle">Çocuk ekle</button>' : `<p>En çok ${EN_COK_COCUK} çocuk eklenebilir.</p>`}`);
  };
  const ayar = (s, x) => { secilen = s; silinecek = x; ciz(); };
  ciz();
  return {
    eylem: {
      ekle: () => { depo.ekle(); ayar(null, null); bildir('Yeni çocuk eklendi ve seçildi.'); },
      degistir: (i) => ayar(Number(i), null),
      silSor: (i) => ayar(null, Number(i)),
      vazgec: () => ayar(null, null),
      simge: (id) => { depo.simge(secilen, id); ayar(null, null); },
      sil: (i) => { depo.sil(Number(i)); ayar(null, null); },
    },
  };
}

/** Birden çok çocuk varsa açılışta sorulur. */
export function kimOynuyor(kok, { depo }) {
  kok.innerHTML = `<div class="ic"><div class="karsila">${kedi()}<p class="balon">Merhaba, ben Kedicik! Kim oynuyor?</p></div>
    ${depo.cocuklar.map((c, i) => `<button class="kim" data-a="sec" data-n="${i}">${hayvanYazisi(c.hayvan)}</button>`).join('')}</div>`;
  return { eylem: { sec: (i) => { depo.sec(Number(i)); location.hash = '#/'; } } };
}

export function yedek(kok, { depo }) {
  let gelen = null;
  const ciz = () => {
    kok.innerHTML = sayfa('Yedek', gelen
      ? `<div class="kart"><h2>Bu yedek yüklensin mi?</h2><p>İçinde: ${gelen.cocuklar.map((c) => `${hayvanYazisi(c.hayvan)}, ${Object.keys(c.kayit.bilgi).length} bilgi çalışılmış`).join('<br>')}</p>
          <p>Bu cihazdaki bütün ilerlemenin yerine geçer.</p>
          <div class="ikili"><button class="sari" data-a="vazgec">Vazgeç</button><button class="ana" data-a="yukle">Evet, yükle</button></div></div>`
      : `<div class="kart"><h2>Dosyaya kaydet</h2><p>Bu cihazdaki bütün çocukların ilerlemesi bir dosyaya yazılır.</p><button class="ana" data-a="indir">Yedeği indir</button></div>
        <div class="kart"><h2>Geri yükle</h2><p>Başka cihazda kaydettiğin dosyayı seç.</p>
          <label class="dugme sari dosya">Yedek dosyası seç<input type="file" accept=".json,application/json" data-d="dosya"></label></div>`);
  };
  ciz();
  return {
    eylem: {
      indir: () => {
        const adres = URL.createObjectURL(new Blob([depo.yedek()], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = adres;
        a.download = `hesap-mahallesi-${yerelGun()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(adres), 10000);
      },
      vazgec: () => { gelen = null; ciz(); },
      yukle: () => { depo.yukle(gelen); gelen = null; ciz(); bildir('Yedek yüklendi.'); },
    },
    degisti: async (ad, e) => {
      const dosya = e.files[0];
      if (!dosya) return;
      try {
        if (dosya.size > 2e6) throw new Error('çok büyük');
        gelen = kayitOku(await dosya.text());
      } catch { bildir('Bu dosya Hesap Mahallesi yedeği değil.'); }
      // Dosya okunurken başka ekrana geçilmiş olabilir.
      if (e.isConnected) ciz();
    },
  };
}

export function sifirla(kok, { depo }) {
  let bitti = false;
  const ciz = () => {
    kok.innerHTML = sayfa('Sıfırla', `${etkinCocuk(depo)}<div class="kart">${bitti
      ? `<p class="mesaj iyi">${simge('tik')} İlerleme sıfırlandı.</p><a class="dugme ana" href="#/">Mahalleye dön</a>`
      : `<h2>İlerleme silinsin mi?</h2><p>Öğrenilenler, açılan seviyeler ve süsler silinir. Geri alınamaz. Önce yedek almanı öneririz.</p>
        <a class="dugme ana" href="#/buyukler/yedek">Önce yedek al</a><button class="sari" data-a="sil">Evet, sıfırla</button>`}</div>`);
  };
  ciz();
  return { eylem: { sil: () => { depo.sifirla(); bitti = true; ciz(); } } };
}
