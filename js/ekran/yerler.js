// Açık dükkânlar. Yeni konu eklemek için: konu modülü + görünüm modülü + buraya bir satır.
import { carpma } from '../konular/carpma.js';
import { saat } from '../konular/saat.js';
import * as carpmaEkran from './carpma-ekran.js';
import * as saatEkran from './saat-ekran.js';

export const YERLER = [
  {
    yol: 'firin', ad: 'Fırın', baslik: 'Fırın: çarpma', don: 'Fırına dön', resim: 'firin', konu: carpma, gorunum: carpmaEkran,
    ozet: (q) => `${q.metin} = ${q.cevap}`,
    ek: { yol: 'tablo', ad: 'Çarpım tablom', ac: carpmaEkran.tablo },
  },
  {
    yol: 'saat', ad: 'Saat kulesi', baslik: 'Saat kulesi', don: 'Saat kulesine dön', resim: 'saat', konu: saat, gorunum: saatEkran,
    ozet: (q) => q.metin,
    ek: { yol: 'oyna', ad: 'Saatle oyna', ac: saatEkran.oyna },
  },
];
