// 10 soruluk tur: Kendin yap ve Meydan. Sorunun kendisi yer.gorunum'dan gelir; akış her konuda aynıdır.
import { cevapIsle } from '../motor/ilerleme.js';
import { TUR_BOYU, turIlerle } from '../motor/tur.js';
import { yerelGun } from '../motor/tarih.js';
import { dinleDugmesi, duyur, kedi, simge, ust } from './ortak.js';

const DOGRU_BEKLE = 900;
const ISARET = {
  dogru: ['dogru', 'tik', 'doğru'],
  ipucu: ['yardimli', 'ampul', 'ipucuyla doğru'],
  tekrar: ['tekrar', 'tekrar', 'tekrar edilecek'],
};

/**
 * ayar: {
 *   baslik, geri, geriAd,
 *   resim: sonuç ekranının köşesindeki resim
 *   konu: { soruYap, yanlisTani },   yeri(q): sorunun dükkânı
 *   seviye: null ya da no            Meydan'da seviye açılmasına sayılmaz
 *   kur(): yeni tur,   bitti(): tur bitince bir kez,   sonuc(acilan): { ust, alt } sonuç ekranının ekleri
 * }
 */
export function soruTuru(kok, { depo, rng, ses }, ayar) {
  const { konu, yeri } = ayar;
  let tur, soru, hal, ipucu, acilan, yanlis, zaman;
  let resim = '';

  const basla = () => {
    tur = ayar.kur();
    acilan = null;
    yeniSoru();
  };
  const yeniSoru = () => {
    hal = 'soru';
    ipucu = false;
    const q = tur.kuyruk[0];
    ses.sus();
    resim = q ? yeri(q).resim : ayar.resim;
    soru = q && yeri(q).gorunum.soruAc(q, { bitir: cevapla, uyar });
    ciz();
    if (q) duyur(yeri(q).gorunum.seslen(q));
    scrollTo(0, 0);
  };
  const uyar = (metin) => {
    kok.querySelector('.mesaj').textContent = metin;
    duyur(metin);
  };

  const noktalar = () => `<ol class="noktalar">${Array.from({ length: TUR_BOYU }, (_, i) => {
    const [sinif, im, ad] = ISARET[tur.isaret[i]] ?? [];
    return `<li class="${sinif ?? ''} ${i === tur.isaret.length ? 'simdi' : ''}">${im ? simge(im) : ''}<span class="gizli-yazi">${i + 1}. soru ${ad ?? ''}</span></li>`;
  }).join('')}</ol>`;

  const sonuc = () => {
    const n = tur.isaret.filter((x) => x === 'dogru').length;
    const baslik = n === TUR_BOYU ? 'Hepsi doğru, harikasın!' : n >= 7 ? 'Çok iyi gidiyorsun!' : 'Güzel çalıştın!';
    const ek = ayar.sonuc(acilan);
    return `<div class="kart orta bitis">${kedi('sevinc')}<h2>${baslik}</h2>
      <p class="puan">${n} / ${TUR_BOYU}</p><p>ipucusuz ve ilk denemede</p>
      ${ek.ust}
      ${tur.tekrar.length ? `<div class="ipucu"><b>Bunları yine soracağım</b><br>${tur.tekrar.map((q) => yeri(q).ozet(q)).join('<br>')}</div>` : ''}
      ${ek.alt}</div>`;
  };

  const ciz = () => {
    const ustte = ust(ayar.baslik, ayar.geri, ayar.geriAd, resim);
    const q = tur.kuyruk[0];
    if (!q) {
      kok.innerHTML = `<div class="ic">${ustte}${sonuc()}</div>`;
      return;
    }
    const ic = hal === 'yanlis'
      ? `${yeri(q).gorunum.yanlisHtml(q, yanlis.yanit, yanlis.tani)}<button class="ana" data-a="anladim">Anladım, devam</button>`
      : `<p class="mesaj ${hal === 'dogru' ? 'iyi' : ''}">${hal === 'dogru' ? `${simge('tik')} Doğru!` : q.ilk || q.dolgu ? '' : 'Bunu bir daha deneyelim.'}</p>
        ${soru.html({ hal, ipucu })}
        ${ipucu || hal !== 'soru' ? '' : `<button class="sari" data-a="ipucu">${simge('ampul')} İpucu</button>`}`;
    kok.innerHTML = `<div class="ic">${ustte}<div class="kart cozum ${ipucu ? 'ipuclu' : ''}"><div class="ustsira">${noktalar()}${dinleDugmesi()}</div>${ic}</div></div>`;
    if (hal === 'soru') soru.bagla?.(kok);
  };

  function cevapla(yanit) {
    if (hal !== 'soru') return;
    const q = tur.kuyruk[0];
    const dogru = yanit === q.cevap;
    const islenen = cevapIsle(depo.kayit, {
      konu: konu.id, seviye: ayar.seviye, anahtar: q.anahtar, dogru, ipucu, ilk: q.ilk, gun: yerelGun(),
    });
    depo.yaz(islenen.kayit);
    acilan ??= islenen.acilan;
    hal = dogru ? 'dogru' : 'yanlis';
    if (dogru) {
      duyur('Doğru!');
      ses.dogru();
      zaman = setTimeout(ilerle, DOGRU_BEKLE);
    } else {
      yanlis = { yanit, tani: konu.yanlisTani(q, yanit) };
      duyur(aciklama());
    }
    ciz();
    if (!dogru) scrollTo(0, 0);
  }
  const aciklama = () => `Doğrusu: ${yeri(tur.kuyruk[0]).ozet(tur.kuyruk[0])}. ${yanlis.tani.metin}`;
  const dinle = () => {
    const q = tur.kuyruk[0];
    if (q) ses.oku(hal === 'yanlis' ? aciklama() : yeri(q).gorunum.seslen(q));
  };
  const ilerle = () => {
    tur = turIlerle(tur, konu, { dogru: hal === 'dogru', ipucu }, rng);
    if (!tur.kuyruk.length) ayar.bitti();
    yeniSoru();
  };
  const anladim = () => { if (hal === 'yanlis') ilerle(); };
  const sorudaysa = (ad) => (n) => { if (hal === 'soru') soru?.eylem[ad]?.(n); };

  basla();
  return {
    eylem: {
      ...Object.fromEntries(['tus', 'tamam', 'sec', 'cevir', 'hucre', 'dagit'].map((ad) => [ad, sorudaysa(ad)])),
      anladim,
      ipucu: () => { if (hal === 'soru') { ipucu = true; ciz(); } },
      yeniden: basla,
      dinle,
    },
    tus: (t) => {
      if (t === 'tamam' && hal === 'yanlis') anladim();
      else if (hal === 'soru') soru?.tus(t);
    },
    kapat: () => { clearTimeout(zaman); ses.sus(); },
  };
}
