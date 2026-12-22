import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { carpma } from '../js/konular/carpma.js';
import { acikSeviye, adimBitti, adimIsaretle, agirlik, bosKayit, cevapIsle, durum, temizle } from '../js/motor/ilerleme.js';
import { EK_SINIRI, turIlerle, turKur } from '../js/motor/tur.js';
import { tohumlu } from '../js/motor/rastgele.js';
import { yerelGun } from '../js/motor/tarih.js';
import { depoAc } from '../js/depo.js';
import { tusla } from '../js/ekran/ortak.js';

const K = 'carpma:7x8';
const cevap = (kayit, x = {}) =>
  cevapIsle(kayit, { konu: 'carpma', seviye: 1, anahtar: K, dogru: true, ipucu: false, ilk: true, gun: '2026-12-22', ...x });
const uygula = (kayit, ...liste) => liste.reduce((k, x) => cevap(k, x).kayit, kayit);

test('yanlış soru 2-3 soru sonra gelir, aynı soru art arda gelmez', () => {
  for (const s of carpma.seviyeler.slice(0, 4))
    for (let t = 0; t < 1000; t++) {
      const rng = tohumlu(t);
      let tur = turKur(carpma, s.no, bosKayit(), rng);
      let onceki = null;
      let adet = 0;
      while (tur.kuyruk.length) {
        const q = tur.kuyruk[0];
        assert.notEqual(q.anahtar, onceki);
        onceki = q.anahtar;
        const dogru = rng() > 0.35;
        const eskiEk = tur.ek;
        tur = turIlerle(tur, carpma, { dogru, ipucu: false }, rng);
        if (!dogru && eskiEk < EK_SINIRI) {
          const yer = tur.kuyruk.findIndex((x) => x.anahtar === q.anahtar);
          assert.ok(yer >= 1, 'tekrar gelmeli, hemen değil');
          // 3. seviyede yalnız 9 bilgi var: aynı bilgi turda ikinci kez zaten bulunabilir.
          if (s.no !== 3) assert.ok(yer === 2 || yer === 3, `yer ${yer}`);
        }
        assert.ok(++adet < 40, 'tur bitmeli');
      }
      assert.equal(tur.isaret.length, 10);
    }
});

test('hep yanlış yapan çocukta da tur biter', () => {
  const rng = tohumlu(1);
  let tur = turKur(carpma, 3, bosKayit(), rng);
  let n = 0;
  while (tur.kuyruk.length) { tur = turIlerle(tur, carpma, { dogru: false, ipucu: false }, rng); assert.ok(++n < 40); }
});

test('öğrenildi: üst üste 3, ipucusuz, ilk denemede', () => {
  const d = {};
  assert.equal(durum(uygula(bosKayit(), d, d), K), 'ogreniyor');
  assert.equal(durum(uygula(bosKayit(), d, d, d), K), 'ogrenildi');
  assert.equal(durum(uygula(bosKayit(), d, d, { ipucu: true }, d), K), 'ogreniyor');
  assert.equal(durum(uygula(bosKayit(), d, d, { ilk: false }), K), 'ogreniyor');
  assert.equal(durum(uygula(bosKayit(), d, d, d, { dogru: false }), K), 'zor');
  assert.equal(durum(uygula(bosKayit(), { dogru: false }, { ilk: false }), K), 'zor');
});

test('zorlanılan bilgi daha sık sorulur', () => {
  const zor = uygula(bosKayit(), { dogru: false });
  assert.ok(agirlik(zor, K) > agirlik(bosKayit(), K));
  const say = (kayit) => {
    const rng = tohumlu(9);
    let n = 0;
    for (let i = 0; i < 2000; i++) n += turKur(carpma, 4, kayit, rng).kuyruk.some((q) => q.anahtar === K);
    return n;
  };
  assert.ok(say(zor) > say(bosKayit()) * 1.2);
});

test('seviye: son 10 sorunun 8 tanesi ipucusuz doğruysa açılır', () => {
  const y = { dogru: false }, i = { ipucu: true }, d = {}, r = { ilk: false };
  assert.equal(acikSeviye(uygula(bosKayit(), ...Array(9).fill(d)), 'carpma'), 1);
  assert.equal(acikSeviye(uygula(bosKayit(), y, i, ...Array(8).fill(d)), 'carpma'), 2);
  assert.equal(acikSeviye(uygula(bosKayit(), y, i, i, ...Array(7).fill(d)), 'carpma'), 1);
  assert.equal(acikSeviye(uygula(bosKayit(), ...Array(9).fill(d), r, r), 'carpma'), 1);
  const iki = uygula(bosKayit(), ...Array(20).fill(d));
  assert.equal(acikSeviye(iki, 'carpma'), 2, 'eski seviye yenisini iki kez açmaz');
});

test('depo: bozuk, eski ya da kapalı depoda uygulama açılır', () => {
  const sahte = (ilk) => { const m = new Map(ilk ? [['hesap-mahallesi', ilk]] : []); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
  for (const ham of ['{bozuk', '[]', 'null', '5', '{"surum":99}']) {
    const d = sahte(ham);
    assert.deepEqual(depoAc(d).kayit, bosKayit());
    assert.equal(d.m.get('hesap-mahallesi-yedek'), ham);
  }
  assert.deepEqual(depoAc(null).kayit, bosKayit());
  assert.doesNotThrow(() => depoAc(null).yaz(bosKayit()));
  assert.deepEqual(temizle({ bilgi: { a: 1, b: null, c: { seri: 'x' } }, seviye: { carpma: { acik: 'x', son: 4, adim: { 1: 3 } } } }),
    { ...bosKayit(), seviye: { carpma: { acik: 1, son: {}, adim: {} } } });

  const d = sahte();
  const kayit = adimIsaretle(uygula(bosKayit(), {}, { dogru: false }), 'carpma', 1, 'gor');
  depoAc(d).yaz(kayit);
  assert.deepEqual(depoAc(d).kayit, kayit);
  assert.ok(adimBitti(kayit, 'carpma', 1, 'gor'));
});

test('gün yerel saate göre', () => {
  const betik = `import('${new URL('../js/motor/tarih.js', import.meta.url)}').then(m=>console.log(m.yerelGun(new Date('2026-12-21T22:30:00Z'))))`;
  const gun = (TZ) => execFileSync(process.execPath, ['-e', betik], { env: { ...process.env, TZ } }).toString().trim();
  assert.equal(gun('Europe/Istanbul'), '2026-12-22');
  assert.equal(gun('America/New_York'), '2026-12-21');
  assert.match(yerelGun(), /^\d{4}-\d\d-\d\d$/);
});

test('tuş takımı', () => {
  assert.equal(tusla('', '5'), '5');
  assert.equal(tusla('0', '5'), '5');
  assert.equal(tusla('123', '4'), '123');
  assert.equal(tusla('12', 'sil'), '1');
});
