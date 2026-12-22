// Tahta modu: tam ekran, dev yazıyla tek soru. Akıllı tahta için.
import { soruSirasi } from '../motor/liste.js';
import { kart } from './kart.js';
import { duyur, simge, ust } from './ortak.js';
import { secici, secildi, secilen } from './secici.js';

export function tahta(kok, { rng }) {
  let q = null, acik = false, sonraki;
  const ciz = () => {
    if (!q) {
      kok.innerHTML = `<div class="ic">${ust('Tahta modu', '#/buyukler', 'Büyükler', 'bank')}
        <div class="kart">${secici()}<p>Soru bütün ekranı kaplar. Cevap, dokununca açılır.</p>
        <button class="ana" data-a="basla">Başla</button></div></div>`;
      return;
    }
    const k = kart(q);
    kok.innerHTML = `<div class="tahta ${k.uzun ? 'uzun' : ''}">
      <div class="tahta-ust"><button class="sari" data-a="kapat">${simge('geri')} Kapat</button><p>${secilen().yer.konuAd}: ${secilen().s.ad}</p></div>
      <div class="dev">${k.soru}</div>
      ${acik ? `<div class="dev-cevap">${k.cevap}</div>` : '<button class="dev-cevap gizli" data-a="goster">Cevap için dokun</button>'}
      <button class="ana" data-a="sonraki">Sonraki soru</button></div>`;
  };
  const yeni = () => { q = sonraki(); acik = false; ciz(); duyur(kart(q).sozlu); };
  const goster = () => { acik = true; ciz(); duyur(kart(q).metin); };
  const kucult = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  ciz();
  return {
    eylem: {
      basla: () => {
        document.documentElement.requestFullscreen?.().catch(() => { /* izin yoksa pencere içinde sürer */ });
        sonraki = soruSirasi(secilen().yer.konu, secilen().s, rng);
        yeni();
      },
      goster,
      sonraki: () => yeni(),
      kapat: () => { kucult(); q = null; ciz(); },
    },
    degisti: (ad, e) => { secildi(ad, e.value); ciz(); kok.querySelector(`[data-d=${ad}]`).focus(); },
    tus: (t) => { if (q && t === 'tamam') (acik ? yeni : goster)(); },
    kapat: kucult,
  };
}
