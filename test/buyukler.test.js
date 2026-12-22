import test from 'node:test';
import assert from 'node:assert/strict';
import { depoAc, kayitOku } from '../js/depo.js';
import { YERLER } from '../js/ekran/yerler.js';
import { kagitSorusu, kagitTuru, kart } from '../js/ekran/kart.js';
import { EN_COK_COCUK, HAYVANLAR } from '../js/hayvanlar.js';
import { etiket } from '../js/konular/etiket.js';
import { acikBolenler } from '../js/konular/bolme.js';
import { acikSeviye, bosKayit, canlilik, cevapIsle, konuOzeti, seviyeSec, takilinan } from '../js/motor/ilerleme.js';
import { canlandi, canliResim, siradakiCanlanma } from '../js/ekran/canli.js';
import { soruListesi, soruSirasi } from '../js/motor/liste.js';
import { tohumlu } from '../js/motor/rastgele.js';

const KONULAR = YERLER.map((y) => y.konu);
const HER = KONULAR.flatMap((k) => k.seviyeler.map((s) => [k, s]));
const sahte = (ilk) => { const m = new Map(ilk ? [['hesap-mahallesi', ilk]] : []); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const cevap = (k, konu, anahtar, dogru) => cevapIsle(k, { konu, seviye: null, anahtar, dogru, ipucu: false, ilk: true, gun: '2026-12-22' }).kayit;

test('her bilginin okunur bir adı var, adlar konu içinde ayrı', () => {
  for (const konu of KONULAR) {
    const hepsi = [...new Set(konu.seviyeler.flatMap((s) => s.bilgiler))];
    for (const k of hepsi) assert.doesNotMatch(etiket(k), /undefined|NaN|\/|:/, k);
    if (konu.id !== 'bolme') assert.equal(new Set(hepsi.map(etiket)).size, hepsi.length, konu.id);
  }
});

test('çalışma kâğıdı: her seviyede 30 farklı soru, cevabı ve tek tip düzeni var', () => {
  const rng = tohumlu(6);
  for (const [konu, s] of HER)
    for (const n of [10, 20, 30]) {
      const liste = soruListesi(konu, s, n, rng);
      const ad = `${konu.id} ${s.no}, ${n}`;
      assert.equal(new Set(liste.map((q) => `${q.tur} ${q.metin}`)).size, liste.length, ad);
      assert.ok(liste.length >= Math.min(n, 9), `${ad}: ${liste.length}`);
      if (konu.id !== 'saat') assert.equal(new Set(liste.map(kagitTuru)).size, 1, ad);
      for (const q of liste) {
        const k = kart(q);
        assert.doesNotMatch(kagitSorusu(q) + k.soru + k.cevap + k.metin + k.sozlu, /undefined|NaN|\[object/, ad);
        assert.ok(k.metin, ad);
      }
    }
});

test('tahta: soru art arda gelmez ve hiç bitmez', () => {
  const rng = tohumlu(3);
  for (const [konu, s] of HER) {
    const sonraki = soruSirasi(konu, s, rng);
    let son = null;
    for (let i = 0; i < 100; i++) {
      const q = sonraki();
      const kim = `${q.tur} ${q.metin}`;
      assert.notEqual(kim, son, `${konu.id} ${s.no}`);
      son = kim;
    }
  }
});

test('takıldıkları: en çok 5, öğrenilen ve hiç yanlış yapılmayan girmez', () => {
  let k = bosKayit();
  for (const n of [3, 4, 5, 6, 7, 8]) k = cevap(k, 'carpma', `carpma:2x${n}`, false);
  k = cevap(k, 'carpma', 'carpma:2x8', false);
  k = cevap(k, 'carpma', 'carpma:2x2', true);
  let t = takilinan(k, KONULAR);
  assert.equal(t.length, 5);
  assert.equal(t[0], 'carpma:2x8');
  assert.equal(k.bilgi['carpma:2x8'].yanlis, 2);
  for (let i = 0; i < 9; i++) k = cevap(k, 'carpma', 'carpma:2x8', true);
  t = takilinan(k, KONULAR);
  assert.ok(!t.includes('carpma:2x8'));
  assert.equal(konuOzeti(k, KONULAR[0]).ogrenilen, 1);
  assert.deepEqual(kayitOku(JSON.stringify({ surum: 1, ...k })).cocuklar[0].kayit, k, 'yanlış sayısı saklanır');
});

test('seviye elle açılır; bölmede Fırın koşulu da kalkar', () => {
  const once = bosKayit();
  const k = seviyeSec(once, 'bolme', 5);
  assert.equal(acikSeviye(k, 'bolme'), 5);
  assert.equal(acikSeviye(k, 'carpma'), 1);
  assert.deepEqual(acikBolenler(once), []);
  assert.ok(acikBolenler(k).length >= 8);
  assert.equal(kayitOku(JSON.stringify({ surum: 1, ...k })).cocuklar[0].kayit.seviye.bolme.elle, true);
});

test('eski kayıt birinci çocuğa taşınır', () => {
  const eski = cevap(bosKayit(), 'carpma', 'carpma:2x3', true);
  const depo = depoAc(sahte(JSON.stringify({ surum: 1, ...eski })));
  assert.deepEqual(depo.kayit, eski);
  assert.equal(depo.cocuklar.length, 1);
});

test('çocuklar: en çok 4, kayıtları ayrı, simgeleri farklı, sonuncusu silinmez', () => {
  const d = sahte();
  const depo = depoAc(d);
  depo.yaz(cevap(depo.kayit, 'carpma', 'carpma:2x3', true));
  const ilk = depo.kayit;
  for (let i = 0; i < 6; i++) depo.ekle();
  assert.equal(depo.cocuklar.length, EN_COK_COCUK);
  assert.deepEqual(depo.kayit.bilgi, {});
  depo.simge(3, HAYVANLAR[0].id);
  assert.equal(new Set(depo.cocuklar.map((c) => c.hayvan)).size, 4, 'başkasının simgesi alınamaz');
  depo.simge(3, 'panda');
  assert.equal(depo.cocuklar[3].hayvan, 'panda');
  depo.sec(0);
  assert.deepEqual(depo.kayit, ilk);
  depo.sec(2);
  depo.sil(0);
  assert.equal(depo.etkin, 1);
  assert.deepEqual(depoAc(d).cocuklar, depo.cocuklar);
  for (let i = 0; i < 6; i++) depo.sil(0);
  assert.equal(depo.cocuklar.length, 1);
  assert.ok(depo.kayit);
});

test('yedek: başka cihazda aynen açılır, yabancı dosya yüklenmez, eski kayıt kenara alınır', () => {
  const bir = depoAc(sahte());
  bir.yaz(cevap(bir.kayit, 'saat', 'saat:1.00', false));
  bir.ekle();
  const d = sahte();
  const iki = depoAc(d);
  iki.yaz(seviyeSec(iki.kayit, 'carpma', 3));
  const once = d.m.get('hesap-mahallesi');
  iki.yukle(kayitOku(bir.yedek()));
  assert.deepEqual(iki.cocuklar, bir.cocuklar);
  assert.equal(iki.etkin, 1);
  assert.equal(d.m.get('hesap-mahallesi-yedek'), once);
  for (const x of ['', 'merhaba', '{}', '[]', 'null', '{"surum":9}', '{"surum":2,"cocuklar":[]}', '{"surum":2}']) assert.throws(() => kayitOku(x), x);
  const bozuk = kayitOku('{"surum":2,"etkin":7,"cocuklar":[null,{"hayvan":"<b>"},{"hayvan":"ayi"},{"hayvan":"ayi"},{},{}]}');
  assert.equal(bozuk.cocuklar.length, 4);
  assert.equal(new Set(bozuk.cocuklar.map((c) => c.hayvan)).size, 4);
  assert.equal(bozuk.etkin, 0);
});

test('sıfırlama yalnız o çocuğu siler, ayarları korur', () => {
  const depo = depoAc(sahte());
  depo.yaz({ ...cevap(depo.kayit, 'carpma', 'carpma:2x3', true), ayar: { ses: false, gorunum: 'gece' } });
  const ilk = depo.kayit;
  depo.ekle();
  depo.sifirla();
  assert.deepEqual(depo.kayit.ayar, ilk.ayar);
  depo.sec(0);
  assert.deepEqual(depo.kayit, ilk);
  depo.sifirla();
  assert.deepEqual(depo.kayit.bilgi, {});
});

test('dükkân üç adımda canlanır: ilk seviye, yarısı, hepsi', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map((g) => canlilik(g, 8)), [0, 1, 1, 1, 2, 2, 2, 2, 3]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((g) => canlilik(g, 5)), [0, 1, 1, 2, 2, 3]);
  for (const y of YERLER) {
    const n = y.konu.seviyeler.length;
    const kartlar = y.konu.seviyeler.map((s) => canlandi(y, s.no + 1)).filter(Boolean);
    assert.equal(kartlar.length, 3, y.ad);
    assert.doesNotMatch(kartlar.join(''), /undefined/);
    for (let acik = 1; acik <= n; acik++) assert.match(siradakiCanlanma(y, acik), /^(İlk seviyeyi|Bir seviye daha|\d seviye daha) geçince .+\.$/);
    assert.equal(siradakiCanlanma(y, n + 1), '');
    assert.equal(canliResim(y, 3).match(/saksi/g).length, 2);
  }
});
