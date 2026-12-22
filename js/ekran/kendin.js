// 10 soruluk tur. Sorunun kendisi yer.gorunum'dan gelir; akış her konuda aynıdır.
import { adimIsaretle, cevapIsle } from '../motor/ilerleme.js';
import { TUR_BOYU, turIlerle, turKur } from '../motor/tur.js';
import { yerelGun } from '../motor/tarih.js';
import { duyur, kedi, simge, ust } from './ortak.js';

const DOGRU_BEKLE = 900;
const ISARET = {
  dogru: ['dogru', 'tik', 'doğru'],
  ipucu: ['yardimli', 'ampul', 'ipucuyla doğru'],
  tekrar: ['tekrar', 'tekrar', 'tekrar edilecek'],
};

export function kendin(kok, { depo, rng }, yer, s) {
  const { konu, gorunum } = yer;
  let tur, soru, hal, ipucu, acilan, yanlis, zaman;

  const basla = () => {
    tur = turKur(konu, s.no, depo.kayit, rng);
    acilan = null;
    yeniSoru();
  };
  const yeniSoru = () => {
    hal = 'soru';
    ipucu = false;
    const q = tur.kuyruk[0];
    soru = q && gorunum.soruAc(q, { bitir: cevapla, uyar });
    ciz();
    if (q) duyur(gorunum.seslen(q));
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
    const yeniSeviye = konu.seviyeler.find((x) => x.no === acilan);
    return `<div class="kart orta bitis">${kedi('sevinc')}<h2>${baslik}</h2>
      <p class="puan">${n} / ${TUR_BOYU}</p><p>ipucusuz ve ilk denemede</p>
      ${yeniSeviye ? `<p class="ipucu"><b>Yeni seviye açıldı!</b><br>${yeniSeviye.ad}</p><a class="dugme ana" href="#/${yer.yol}/${acilan}">${acilan}. seviyeye git</a>` : ''}
      ${acilan && !yeniSeviye ? '<p class="ipucu"><b>Bütün seviyeleri geçtin!</b><br>Yeni seviyeler yakında gelecek.</p>' : ''}
      ${tur.tekrar.length ? `<div class="ipucu"><b>Bunları yine soracağım</b><br>${tur.tekrar.map(yer.ozet).join('<br>')}</div>` : ''}
      <button class="${yeniSeviye ? 'sari' : 'ana'}" data-a="yeniden">Yeni 10 soru</button><a class="dugme sari" href="#/${yer.yol}">${yer.don}</a></div>`;
  };

  const ciz = () => {
    const ustte = ust('Kendin yap', `#/${yer.yol}/${s.no}`, `${s.no}. seviye`, yer.resim);
    const q = tur.kuyruk[0];
    if (!q) {
      kok.innerHTML = `<div class="ic">${ustte}${sonuc()}</div>`;
      return;
    }
    const ic = hal === 'yanlis'
      ? `${gorunum.yanlisHtml(q, yanlis.yanit, yanlis.tani)}<button class="ana" data-a="anladim">Anladım, devam</button>`
      : `<p class="mesaj ${hal === 'dogru' ? 'iyi' : ''}">${hal === 'dogru' ? `${simge('tik')} Doğru!` : q.ilk || q.dolgu ? '' : 'Bunu bir daha deneyelim.'}</p>
        ${soru.html({ hal, ipucu })}
        ${ipucu || hal !== 'soru' ? '' : `<button class="sari" data-a="ipucu">${simge('ampul')} İpucu</button>`}`;
    kok.innerHTML = `<div class="ic">${ustte}<div class="kart cozum ${ipucu ? 'ipuclu' : ''}">${noktalar()}${ic}</div></div>`;
    if (hal === 'soru') soru.bagla?.(kok);
  };

  function cevapla(yanit) {
    if (hal !== 'soru') return;
    const q = tur.kuyruk[0];
    const dogru = yanit === q.cevap;
    const islenen = cevapIsle(depo.kayit, {
      konu: konu.id, seviye: s.no, anahtar: q.anahtar, dogru, ipucu, ilk: q.ilk, gun: yerelGun(),
    });
    depo.yaz(islenen.kayit);
    acilan ??= islenen.acilan;
    hal = dogru ? 'dogru' : 'yanlis';
    if (dogru) {
      duyur('Doğru!');
      zaman = setTimeout(ilerle, DOGRU_BEKLE);
    } else {
      yanlis = { yanit, tani: konu.yanlisTani(q, yanit) };
      duyur(`Doğrusu: ${yer.ozet(q)}. ${yanlis.tani.metin}`);
    }
    ciz();
    if (!dogru) scrollTo(0, 0);
  }
  const ilerle = () => {
    tur = turIlerle(tur, konu, { dogru: hal === 'dogru', ipucu }, rng);
    if (!tur.kuyruk.length) depo.yaz(adimIsaretle(depo.kayit, konu.id, s.no, 'kendin'));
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
    },
    tus: (t) => {
      if (t === 'tamam' && hal === 'yanlis') anladim();
      else if (hal === 'soru') soru?.tus(t);
    },
    kapat: () => clearTimeout(zaman),
  };
}
