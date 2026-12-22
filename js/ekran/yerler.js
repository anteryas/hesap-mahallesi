// Açık dükkânlar. Yeni konu eklemek için: konu modülü + görünüm modülü + buraya bir satır.
import { carpma } from '../konular/carpma.js';
import { toplama } from '../konular/toplama.js';
import { cikarma } from '../konular/cikarma.js';
import { bolme } from '../konular/bolme.js';
import { saat } from '../konular/saat.js';
import { altAltaGorunum } from './alt-alta.js';
import * as bolmeEkran from './bolme-ekran.js';
import * as carpmaEkran from './carpma-ekran.js';
import * as saatEkran from './saat-ekran.js';

export const YERLER = [
  {
    yol: 'firin', ad: 'Fırın', konuAd: 'Çarpma', baslik: 'Fırın: çarpma', don: 'Fırına dön', resim: 'firin', konu: carpma, gorunum: carpmaEkran,
    ozet: (q) => `${q.metin} = ${q.cevap}`,
    ek: { yol: 'tablo', ad: 'Çarpım tablom', ac: carpmaEkran.tablo },
  },
  {
    yol: 'saat', ad: 'Saat kulesi', konuAd: 'Saat okuma', baslik: 'Saat kulesi', don: 'Saat kulesine dön', resim: 'saat', konu: saat, gorunum: saatEkran,
    ozet: (q) => q.metin,
    ek: { yol: 'oyna', ad: 'Saatle oyna', ac: saatEkran.oyna },
  },
  {
    yol: 'manav', ad: 'Manav', konuAd: 'Toplama', baslik: 'Manav: toplama', don: 'Manava dön', resim: 'manav', konu: toplama, gorunum: altAltaGorunum(toplama, 'manav', '+'),
    ozet: (q) => `${q.metin} = ${q.cevap}`,
  },
  {
    yol: 'bakkal', ad: 'Bakkal', konuAd: 'Çıkarma', baslik: 'Bakkal: çıkarma', don: 'Bakkala dön', resim: 'bakkal', konu: cikarma, gorunum: altAltaGorunum(cikarma, 'bakkal', '−'),
    ozet: (q) => `${q.metin} = ${q.cevap}`,
  },
  {
    yol: 'pastane', ad: 'Pastane', konuAd: 'Bölme', baslik: 'Pastane: bölme', don: 'Pastaneye dön', resim: 'pastane', konu: bolme, gorunum: bolmeEkran,
    ozet: (q) => `${q.metin} = ${q.sonuc}`,
  },
];
