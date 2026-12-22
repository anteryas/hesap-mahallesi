import test from 'node:test';
import assert from 'node:assert/strict';
import { toplama } from '../js/konular/toplama.js';
import { cikarma } from '../js/konular/cikarma.js';
import { altAltaGorunum } from '../js/ekran/alt-alta.js';
import { cikarCoz, toplaCoz } from '../js/konular/islem.js';
import { bosKayit, cevapIsle } from '../js/motor/ilerleme.js';
import { turIlerle, turKur } from '../js/motor/tur.js';
import { tohumlu } from '../js/motor/rastgele.js';

// Elde ve bozma burada uygulamadan bağımsız, rakamlar üzerinden sayılır.
const r = (n, i) => Number(String(n).padStart(4, '0').at(-1 - i));
const eldeVar = (s) => [1, 10, 100].some((b) => s.reduce((t, n) => t + (n % (b * 10)), 0) >= b * 10);
const bozVar = ([a, b]) => [10, 100].some((m) => a % m < b % m);
const ikiB = (n) => n >= 10 && n < 100, ucB = (n) => n >= 100 && n < 1000;

const KURAL = {
  toplama: {
    1: (s) => s.length === 2 && s.every(ikiB) && !eldeVar(s),
    2: (s) => s.length === 2 && s.every(ikiB) && eldeVar(s),
    3: (s) => s.length === 2 && ucB(s[0]) && !eldeVar(s),
    4: (s) => s.length === 2 && ucB(s[0]) && eldeVar(s),
    5: (s) => s.length === 3,
  },
  cikarma: {
    1: (s) => s.every(ikiB) && !bozVar(s),
    2: (s) => s.every(ikiB) && bozVar(s),
    3: (s) => ucB(s[0]) && !bozVar(s),
    4: (s) => ucB(s[0]) && bozVar(s) && r(s[0], 1) !== 0,
    5: (s) => ucB(s[0]) && r(s[0], 1) === 0 && bozVar(s),
  },
};

for (const konu of [toplama, cikarma])
  for (const s of konu.seviyeler)
    test(`${konu.id} ${s.no}. seviye: 10.000 soru doğru ve sınırlar içinde`, () => {
      const rng = tohumlu(s.no);
      const gorulen = new Set();
      for (let i = 0; i < 1000; i++) {
        const { kuyruk } = turKur(konu, s.no, bosKayit(), rng);
        assert.equal(kuyruk.length, 10);
        kuyruk.forEach((q, j) => {
          const [a, b, c = 0] = q.sayilar;
          assert.equal(q.cevap, konu === toplama ? a + b + c : a - b);
          assert.ok(q.cevap > 0 && q.cevap < 1000, q.metin);
          assert.ok(KURAL[konu.id][s.no](q.sayilar), q.metin);
          assert.ok(String(q.cevap).length <= q.hane && q.sayilar.every((n) => String(n).length <= q.hane));
          if (j) assert.notEqual(q.kimlik, kuyruk[j - 1].kimlik);
          gorulen.add(q.anahtar);
        });
      }
      assert.equal(gorulen.size, s.bilgiler.length);
    });

test('sütun çözümleri bütün sayılarda doğru', () => {
  for (let a = 10; a < 1000; a += 7)
    for (let b = 10; b < 1000; b += 3) {
      if (a + b < 1000) assert.equal(toplaCoz([a, b]).reduce((t, x, i) => t + x.yazilan * 10 ** i, 0), a + b);
      if (a > b) {
        const s = cikarCoz(a, b);
        assert.equal(s.reduce((t, x, i) => t + x.fark * 10 ** i, 0), a - b);
        assert.ok(s.every((x) => x.fark >= 0 && x.fark <= 9 && x.ust <= 19));
        const son = s.at(-1).notlar;
        assert.equal(son.reduce((t, x, i) => t + (x ?? r(a, i)) * 10 ** i, 0), a, 'bozunca sayı değişmez');
      }
    }
});

test('toplama yanlışları tanınır', () => {
  const tur = (s, y) => toplama.yanlisTani({ sayilar: s, cevap: s.reduce((a, b) => a + b) }, y).tur;
  assert.equal(tur([47, 38], 75), 'elde-unutma');
  assert.equal(tur([278, 156], 324), 'elde-unutma');
  assert.equal(tur([278, 156], 424), 'elde-unutma');
  assert.equal(tur([52, 73], 25), 'elde-unutma');
  assert.equal(tur([47, 38], 715), 'elde-yazma');
  assert.equal(tur([47, 38], 9), 'cikarma');
  assert.equal(tur([47, 38], 86), 'sutun');
});

test('çıkarma yanlışları tanınır', () => {
  const tur = (a, b, y) => cikarma.yanlisTani({ sayilar: [a, b], cevap: a - b }, y).tur;
  assert.equal(tur(52, 27, 35), 'ters-cikarma');
  assert.equal(tur(523, 178, 455), 'ters-cikarma');
  assert.equal(tur(402, 157, 355), 'ters-cikarma');
  assert.equal(tur(53, 27, 36), 'bozulan-azalmadi');
  assert.equal(tur(53, 27, 80), 'toplama');
  assert.equal(tur(53, 27, 27), 'sutun');
});

const esitlikler = (m) => [...m.matchAll(/(?<![\d+−] ?)(\d+(?: [+−] \d+)+) = (\d+)/g)];
const hesapla = (i) => i.split(' ').reduce(([t, im], x) => (/\d/.test(x) ? [im === '−' ? t - x : t + Number(x), im] : [t, x]), [0, '+'])[0];
test('bütün açıklamalardaki eşitlikler doğru, boş yazı yok', () => {
  const rng = tohumlu(8);
  let n = 0;
  const bak = (m, q) => {
    assert.doesNotMatch(m, /undefined|NaN|null|: \.|^$/, m);
    for (const [, i, c] of esitlikler(m)) { assert.equal(hesapla(i), Number(c), `${m} (${q})`); n++; }
  };
  for (const konu of [toplama, cikarma])
    for (const s of konu.seviyeler) {
      for (const g of s.gor) {
        bak([g.metin, g.oldu, g.islem, ...(g.liste ?? [])].filter(Boolean).join(' | '), 'gör');
        if (g.once) {
          const t = ({ y = 0, o = 0, b = 0 }) => y * 100 + o * 10 + b;
          assert.equal(t(g.once), t(g.sonra));
        }
      }
      for (const k of s.bilgiler)
        for (let i = 0; i < 60; i++) {
          const q = konu.soruYap(k, rng);
          konu.yol(q).forEach((m) => bak(m, q.metin));
          bak(konu.ipucu(q), q.metin);
          for (let j = 0; j < 30; j++) {
            const y = Math.floor(rng() * 1000);
            if (y !== q.cevap) bak(konu.yanlisTani(q, y).metin, `${q.metin} → ${y}`);
          }
        }
    }
  assert.ok(n > 1000);
});

test('Birlikte yap: adımlar işlemi eksiksiz bitirir', () => {
  const rng = tohumlu(4);
  for (const [konu, tema] of [[toplama, 'manav'], [cikarma, 'bakkal']])
    for (const s of konu.seviyeler)
      for (let i = 0; i < 100; i++)
        for (const { adimlar, q, resim } of altAltaGorunum(konu, tema, tema === 'manav' ? '+' : '−').ornekler(s, rng)) {
          let t = 0;
          for (const a of adimlar) {
            assert.ok(Number.isInteger(a.cevap) && a.cevap >= 0, a.soru);
            if (a.yazar === 'sonuc') t += a.cevap * 10 ** a.sutun;
          }
          // Baştaki elde kendiliğinden yazılır.
          const son = adimlar.at(-1);
          if (son.yazar === 'not') t += son.cevap * 10 ** (son.sutun + 1);
          assert.equal(t, q.cevap, q.metin);
          for (let j = 0; j <= adimlar.length; j++) assert.doesNotMatch(resim(j), /undefined|NaN|null/);
        }
});

test('zorlanan çocukta da tur kurulur, aynı soru 2-3 soru sonra gelir', () => {
  const rng = tohumlu(6);
  let kayit = bosKayit();
  for (const s of cikarma.seviyeler)
    kayit = cevapIsle(kayit, { konu: 'cikarma', seviye: 1, anahtar: s.bilgiler[0], dogru: false, ipucu: false, ilk: true, gun: '' }).kayit;
  for (let i = 0; i < 2000; i++) {
    let tur = turKur(cikarma, 1 + (i % 5), kayit, rng);
    const q = tur.kuyruk[0];
    tur = turIlerle(tur, cikarma, { dogru: false, ipucu: false }, rng);
    const yer = tur.kuyruk.findIndex((x) => x.kimlik === q.kimlik);
    assert.ok([2, 3].includes(yer), String(yer));
  }
});
