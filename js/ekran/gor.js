import { carpma } from '../konular/carpma.js';
import { adimIsaretle } from '../motor/ilerleme.js';
import { bagla, duyur, kedi, tepsiler, ust } from './ortak.js';

export function gor(kok, { depo }, s) {
  let i = 0;
  let sayilan = 0;
  const ciz = () => {
    const g = s.gor[i];
    const [sira, ekmek] = g.tepsi ?? [];
    const sayiyor = g.say && sayilan < sira;
    const son = i === s.gor.length - 1;
    const metin = g.say && !sayiyor ? `Hepsini saydık: ${sira * ekmek} ekmek!` : g.metin;
    const resim = !g.tepsi ? ''
      : g.say
        ? `<button class="dokun" data-a="say" aria-label="Sıradaki tepsiyi say. Şimdiye kadar ${sayilan * ekmek} ekmek.">${tepsiler(sira, ekmek, { parca: sayilan, toplam: true })}</button>`
        : tepsiler(sira, ekmek, g);
    kok.innerHTML = `<div class="ic">${ust(`Gör ${i + 1} / ${s.gor.length}`, `#/firin/${s.no}`, `${s.no}. seviye`)}
      <div class="karsila">${kedi(sayiyor ? 'salla' : '')}<p class="balon">${bagla(metin)}</p></div>
      <div class="kart">${resim}
      ${g.islem ? `<p class="islem">${g.islem}</p>` : ''}
      ${g.liste ? `<ul class="liste">${g.liste.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
      <div class="ikili">${i ? '<button class="sari" data-a="geri">Geri</button>' : ''}
      ${sayiyor ? '<button class="ana" data-a="say">Sıradaki tepsi</button>'
        : son ? `<a class="dugme ana" href="#/firin/${s.no}/birlikte">Birlikte yapalım</a>`
          : '<button class="ana" data-a="ileri">Devam</button>'}</div></div></div>`;
    duyur(g.say && sayilan ? `${sayilan * ekmek}` : metin);
    if (son) depo.yaz(adimIsaretle(depo.kayit, carpma.id, s.no, 'gor'));
  };
  ciz();
  return {
    eylem: {
      say: () => { if (sayilan < s.gor[i].tepsi[0]) { sayilan++; ciz(); } },
      ileri: () => { i++; sayilan = 0; ciz(); },
      geri: () => { i--; sayilan = 0; ciz(); },
    },
  };
}
