import { carpma, kolayYol } from '../konular/carpma.js';
import { adimIsaretle, cevapIsle } from '../motor/ilerleme.js';
import { TUR_BOYU, turIlerle, turKur } from '../motor/tur.js';
import { yerelGun } from '../motor/tarih.js';
import { bagla, cevabiYaz, cevapKutusu, duyur, kedi, simge, tepsiler, tuslar, tusla, ust } from './ortak.js';

const DOGRU_BEKLE = 900;
const ISARET = {
  dogru: ['dogru', 'tik', 'doğru'],
  ipucu: ['yardimli', 'ampul', 'ipucuyla doğru'],
  tekrar: ['tekrar', 'tekrar', 'tekrar edilecek'],
};

export function kendin(kok, { depo, rng }, s) {
  let tur, yazi, hal, ipucu, acilan, tani, zaman;

  const basla = () => {
    tur = turKur(carpma, s.no, depo.kayit, rng);
    acilan = null;
    yeniSoru();
  };
  const yeniSoru = () => {
    yazi = '';
    hal = 'soru';
    ipucu = false;
    ciz();
  };

  const noktalar = () => `<ol class="noktalar">${Array.from({ length: TUR_BOYU }, (_, i) => {
    const [sinif, im, ad] = ISARET[tur.isaret[i]] ?? [];
    return `<li class="${sinif ?? ''} ${i === tur.isaret.length ? 'simdi' : ''}">${im ? simge(im) : ''}<span class="gizli-yazi">${i + 1}. soru ${ad ?? ''}</span></li>`;
  }).join('')}</ol>`;

  const yolYazisi = ({ a, b }) => {
    const y = kolayYol(a, b);
    return bagla(`${y.cevrik ? `<p>${a} × ${b} ile ${b} × ${a} aynıdır.</p>` : ''}<p>${y.adimlar.map((x) => `${x.ifade} = ${x.cevap}`).join('<br>')}</p>`);
  };

  const sonuc = () => {
    const n = tur.isaret.filter((x) => x === 'dogru').length;
    const baslik = n === TUR_BOYU ? 'Hepsi doğru, harikasın!' : n >= 7 ? 'Çok iyi gidiyorsun!' : 'Güzel çalıştın!';
    const yeniSeviye = carpma.seviyeler.find((x) => x.no === acilan);
    return `<div class="kart orta bitis">${kedi('sevinc')}<h2>${baslik}</h2>
      <p class="puan">${n} / ${TUR_BOYU}</p><p>ipucusuz ve ilk denemede</p>
      ${yeniSeviye ? `<p class="ipucu"><b>Yeni seviye açıldı!</b><br>${yeniSeviye.ad}</p><a class="dugme ana" href="#/firin/${acilan}">${acilan}. seviyeye git</a>` : ''}
      ${acilan && !yeniSeviye ? '<p class="ipucu"><b>Dört seviyeyi de geçtin!</b><br>Fırına yeni seviyeler yakında gelecek.</p>' : ''}
      ${tur.tekrar.length ? `<div class="ipucu"><b>Bunları yine soracağım</b><br>${tur.tekrar.map((x) => `${x.metin} = ${x.cevap}`).join('<br>')}</div>` : ''}
      <button class="${yeniSeviye ? 'sari' : 'ana'}" data-a="yeniden">Yeni 10 soru</button><a class="dugme sari" href="#/firin">Fırına dön</a></div>`;
  };

  const ciz = () => {
    const ustte = ust('Kendin yap', `#/firin/${s.no}`, `${s.no}. seviye`);
    const q = tur.kuyruk[0];
    if (!q) {
      kok.innerHTML = `<div class="ic">${ustte}${sonuc()}</div>`;
      return;
    }
    const ic = hal === 'yanlis'
      ? `<p class="soru">${q.metin} = ${cevapKutusu(q.cevap)}</p>
        <p class="mesaj">Sen ${yazi} yazdın, doğrusu ${q.cevap}.</p>
        <div class="ipucu"><p>${bagla(tani.metin)}</p></div>${tepsiler(q.a, q.b)}
        <div class="ipucu"><b>Kolay yolu</b>${yolYazisi(q)}</div>
        <button class="ana" data-a="anladim">Anladım, devam</button>`
      : `<p class="soru">${q.metin} = ${cevapKutusu(yazi)}</p>
        <p class="mesaj ${hal === 'dogru' ? 'iyi' : ''}">${hal === 'dogru' ? `${simge('tik')} Doğru!` : q.ilk || q.dolgu ? '' : 'Bunu bir daha deneyelim.'}</p>
        ${ipucu ? `${tepsiler(q.a, q.b)}<p class="ipucu">${kolayYol(q.a, q.b).cevrik ? bagla(`${q.b} × ${q.a} diye düşün. `) : ''}${kolayYol(q.a, q.b).puf}</p>` : ''}
        ${tuslar()}
        ${ipucu ? '' : `<button class="sari" data-a="ipucu">${simge('ampul')} İpucu</button>`}`;
    kok.innerHTML = `<div class="ic">${ustte}<div class="kart cozum ${ipucu ? 'ipuclu' : ''}">${noktalar()}${ic}</div></div>`;
    if (hal === 'soru') duyur(`${q.a} çarpı ${q.b}`);
  };

  const cevapla = () => {
    const q = tur.kuyruk[0];
    const dogru = Number(yazi) === q.cevap;
    // Tur içinde boşluk doldurmak için eklenen sorular ilk deneme sayılmaz.
    const sonuclar = cevapIsle(depo.kayit, {
      konu: carpma.id, seviye: s.no, anahtar: q.anahtar, dogru, ipucu, ilk: q.ilk, gun: yerelGun(),
    });
    depo.yaz(sonuclar.kayit);
    acilan ??= sonuclar.acilan;
    hal = dogru ? 'dogru' : 'yanlis';
    if (dogru) {
      duyur('Doğru!');
      zaman = setTimeout(ilerle, DOGRU_BEKLE);
    } else {
      tani = carpma.yanlisTani(q, Number(yazi));
      duyur(`Doğrusu ${q.cevap}. ${tani.metin}`);
    }
    ciz();
    if (!dogru) scrollTo(0, 0);
  };
  const ilerle = () => {
    tur = turIlerle(tur, carpma, { dogru: hal === 'dogru', ipucu }, rng);
    if (!tur.kuyruk.length) depo.yaz(adimIsaretle(depo.kayit, carpma.id, s.no, 'kendin'));
    yeniSoru();
  };
  const tus = (t) => {
    if (hal !== 'soru' || !tur.kuyruk.length) return;
    if (t === 'tamam') {
      if (yazi) cevapla();
      return;
    }
    yazi = tusla(yazi, t);
    cevabiYaz(yazi);
  };
  const anladim = () => { if (hal === 'yanlis') ilerle(); };

  basla();
  return {
    eylem: { tus, anladim, ipucu: () => { if (hal === 'soru') { ipucu = true; ciz(); } }, yeniden: basla },
    tus: (t) => (t === 'tamam' && hal === 'yanlis' ? anladim() : tus(t)),
    kapat: () => clearTimeout(zaman),
  };
}
