import { adimIsaretle } from '../motor/ilerleme.js';
import { bagla, duyur, kedi, ust } from './ortak.js';

export function gor(kok, { depo }, yer, s) {
  let i = 0;
  let sahne;
  const ciz = () => {
    const g = s.gor[i];
    const bekleyen = sahne.bekliyor();
    const son = i === s.gor.length - 1;
    kok.innerHTML = `<div class="ic">${ust(`Gör ${i + 1} / ${s.gor.length}`, `#/${yer.yol}/${s.no}`, `${s.no}. seviye`, yer.resim)}
      <div class="karsila">${kedi(bekleyen ? 'salla' : '')}<p class="balon">${bagla(sahne.metin())}</p></div>
      <div class="kart">${sahne.resim()}
      ${g.liste ? `<ul class="liste">${g.liste.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
      <div class="ikili">${i ? '<button class="sari" data-a="geri">Geri</button>' : ''}
      ${bekleyen && bekleyen !== 'atla' ? `<button class="ana" data-a="bekle">${bekleyen}</button>`
        : son ? `<a class="dugme ana" href="#/${yer.yol}/${s.no}/birlikte">Birlikte yapalım</a>`
          : `<button class="${bekleyen ? 'sari' : 'ana'}" data-a="ileri">Devam</button>`}</div></div></div>`;
    sahne.bagla?.(kok);
    duyur(sahne.sesli?.() ?? sahne.metin());
    if (son) depo.yaz(adimIsaretle(depo.kayit, yer.konu.id, s.no, 'gor'));
  };
  const git = (n) => {
    i = n;
    sahne = yer.gorunum.sahne(s.gor[i], ciz);
    ciz();
    scrollTo(0, 0);
  };
  git(0);
  const sahneye = (ad) => (n) => sahne.eylem[ad]?.(n);
  return {
    eylem: { bekle: sahneye('bekle'), cevir: sahneye('cevir'), ileri: () => git(i + 1), geri: () => git(i - 1) },
  };
}
