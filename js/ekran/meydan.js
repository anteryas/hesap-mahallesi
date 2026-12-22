// Meydan: günün karışığı.
import { bekleyenTekrar, bugunBitti, karisik, meydanBitir, meydanTuru, susBul } from '../motor/meydan.js';
import { yerelGun } from '../motor/tarih.js';
import { kedi, simge, ust } from './ortak.js';
import { soruTuru } from './soru-turu.js';
import { YERLER } from './yerler.js';

const KONULAR = YERLER.map((y) => y.konu);
const KONU = karisik(KONULAR);
const yeri = (q) => YERLER.find((y) => y.konu === KONU.konuBul(q.anahtar));
const susResmi = (s) => `<img class="odul" src="assets/img/${s.resim}.webp" alt="${s.ad}">`;

export function meydan(kok, { depo }) {
  const { kayit } = depo;
  const gun = yerelGun();
  const bitti = bugunBitti(kayit, gun);
  const n = kayit.meydan.sayi;
  const bekleyen = bekleyenTekrar(kayit, KONULAR, gun);
  const siradaki = susBul(n + 1);
  kok.innerHTML = `<div class="ic">${ust('Meydan', '#/', 'Mahalle', 'simitci')}
    <div class="karsila">${kedi()}<p class="balon">${bitti ? 'Bugünkü karışığı bitirdin! Yarın yeni sorular ve yeni bir süs var.'
      : 'Bugünün karışığı hazır: açtığın seviyelerden 10 soru.'}</p></div>
    <div class="kart orta">
      ${bitti ? `<p class="mesaj iyi">${simge('tik')} Bugün bitti</p>` : `<h2>Bitirince mahalleye gelecek süs: ${siradaki.ad}</h2>${susResmi(siradaki)}`}
      ${n ? `<p>Meydanı bitirdiğin günler: <b>${n}</b></p>` : ''}
      ${bekleyen && !bitti ? `<p>Unutmamak için tekrar edeceklerin: <b>${bekleyen}</b></p>` : ''}
      <a class="dugme ${bitti ? 'sari' : 'ana'}" href="#/meydan/tur">${bitti ? '10 soru daha çöz' : 'Başla'}</a>
    </div></div>`;
  return {};
}

export function meydanTur(kok, baglam) {
  const { depo, rng } = baglam;
  let sus = null;
  return soruTuru(kok, baglam, {
    baslik: 'Meydan',
    geri: '#/meydan',
    geriAd: 'Meydan',
    resim: 'simitci',
    konu: KONU,
    yeri,
    seviye: null,
    kur: () => meydanTuru(depo.kayit, KONULAR, yerelGun(), rng),
    bitti: () => {
      const b = meydanBitir(depo.kayit, yerelGun());
      sus = b.sus;
      depo.yaz(b.kayit);
    },
    sonuc: () => ({
      ust: sus ? `<div class="ipucu"><b>Mahalleye yeni süs geldi: ${sus.ad}!</b>${susResmi(sus)}</div>` : '',
      alt: `<a class="dugme ana" href="#/">Mahalleye dön</a><button class="sari" data-a="yeniden">10 soru daha</button>`,
    }),
  });
}
