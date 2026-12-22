import test from 'node:test';
import assert from 'node:assert/strict';
import { bolme, ipucu, yol } from '../js/konular/bolme.js';
import { carpma, kisaYol } from '../js/konular/carpma.js';
import { carpmaAlt } from '../js/konular/carpma-alt.js';
import * as bolmeEkran from '../js/ekran/bolme-ekran.js';
import * as carpmaEkran from '../js/ekran/carpma-ekran.js';
import { bolCoz, carpCoz } from '../js/konular/islem.js';
import { bosKayit } from '../js/motor/ilerleme.js';
import { turKur } from '../js/motor/tur.js';
import { tohumlu } from '../js/motor/rastgele.js';

const firinda = (acik) => ({ ...bosKayit(), seviye: { carpma: { acik, son: {}, adim: {} } } });
const hane = (n) => String(n).length;

const BOLME = {
  1: (q) => q.n <= 25 && q.r === 0,
  2: (q) => q.n <= 100 && q.r === 0 && q.q >= 2 && q.q <= 10,
  3: (q) => q.n <= 99 && q.r === 0 && hane(q.q) === 2 && hane(q.d) === 1,
  4: (q) => q.n < 100 && q.r > 0 && q.r < q.d,
  5: (q) => q.d === 10 && q.n % 10 === 0 && q.n < 1000,
};
for (const s of bolme.seviyeler)
  test(`bölme ${s.no}. seviye: 10.000 soru doğru ve sınırlar içinde`, () => {
    const rng = tohumlu(s.no);
    const gorulen = new Set();
    for (let i = 0; i < 1000; i++) {
      const { kuyruk } = turKur(bolme, s.no, firinda(5), rng);
      assert.equal(kuyruk.length, 10);
      kuyruk.forEach((q, j) => {
        assert.ok(q.d > 0 && q.d * q.q + q.r === q.n && q.r < q.d, q.metin);
        assert.equal(q.cevap, s.no === 4 ? q.q * 100 + q.r : q.q);
        assert.ok(BOLME[s.no](q), q.metin);
        if (j) assert.notEqual(q.kimlik, kuyruk[j - 1].kimlik);
        gorulen.add(q.anahtar);
      });
    }
    assert.equal(gorulen.size, s.bilgiler.length);
  });

const CARPMA = {
  5: ([a, b]) => [0, 1, 10, 100].some((t) => t === a || t === b),
  6: ([a, b]) => hane(a) === 2 && hane(b) === 1,
  7: ([a, b]) => hane(a) === 3 && hane(b) === 1,
  8: ([a, b]) => hane(a) === 2 && hane(b) === 2,
};
for (const s of carpma.seviyeler.slice(4))
  test(`çarpma ${s.no}. seviye: 10.000 soru doğru ve sınırlar içinde`, () => {
    const rng = tohumlu(s.no);
    const gorulen = new Set();
    for (let i = 0; i < 1000; i++)
      turKur(carpma, s.no, bosKayit(), rng).kuyruk.forEach((q, j, k) => {
        const [a, b] = q.sayilar ?? [q.a, q.b];
        assert.equal(q.cevap, a * b);
        assert.ok(q.cevap < 1000 && CARPMA[s.no]([a, b]), q.metin);
        if (j) assert.notEqual(q.kimlik, k[j - 1].kimlik);
        gorulen.add(q.anahtar);
      });
    assert.equal(gorulen.size, s.bilgiler.length);
  });

test('bölen, Fırın seviyesi geçilince açılır', () => {
  const rng = tohumlu(2);
  const [bir, iki, uc, dort, bes] = bolme.seviyeler;
  assert.equal(bolme.engel(firinda(1), bir), null);
  for (const s of [iki, uc, dort, bes]) assert.ok(bolme.engel(firinda(1), s));
  const izin = { 2: [2, 5, 10], 3: [2, 3, 4, 5, 10], 4: [2, 3, 4, 5, 9, 10] };
  for (const [acik, bolenler] of Object.entries(izin))
    for (const s of [iki, uc, dort]) {
      assert.equal(bolme.engel(firinda(Number(acik)), s), null);
      for (let i = 0; i < 300; i++)
        for (const q of turKur(bolme, s.no, firinda(Number(acik)), rng).kuyruk) assert.ok(bolenler.includes(q.d), `${acik}: ${q.metin}`);
    }
  assert.match(bolme.not(firinda(2), iki), /2, 5 ve 10\./);
  assert.equal(bolme.not(firinda(5), iki), null);
});

test('çengel ve sütun çözümleri doğru', () => {
  for (let n = 10; n < 1000; n++)
    for (let d = 2; d < 10; d++) {
      const t = bolCoz(n, d);
      assert.equal(Number(t.map((x) => x.bolum).join('')), Math.floor(n / d));
      assert.equal(t.at(-1).kalan, n % d);
      const c = carpCoz(n, d);
      assert.equal(c.reduce((s, x, i) => s + x.yazilan * 10 ** i, 0), n * d);
    }
});

test('yanlışların türü tanınır', () => {
  const b = (n, d, y, kalanli) => {
    const q = Math.floor(n / d), r = n % d;
    return bolme.yanlisTani({ tur: kalanli ? 'kalanli' : d === 10 ? 'on' : 'ters', n, d, q, r }, y).tur;
  };
  assert.equal(b(17, 5, 207, true), 'buyuk-kalan');
  assert.equal(b(17, 5, 203, true), 'yer');
  assert.equal(b(17, 5, 301, true), 'kalan');
  assert.equal(b(17, 5, 402, true), 'fazla');
  assert.equal(b(56, 7, 49), 'cikarma');
  assert.equal(b(56, 7, 7), 'eksik');
  assert.equal(b(56, 7, 9), 'fazla');
  assert.equal(b(600, 10, 6), 'cok-sifir');
  const c = (x, y, z) => carpma.yanlisTani({ sayilar: [x, y], cevap: x * y }, z).tur;
  assert.equal(c(24, 3, 62), 'elde-unutma');
  assert.equal(c(24, 3, 27), 'toplama');
  assert.equal(c(24, 3, 48), 'sira');
  assert.equal(c(23, 14, 115), 'kaydirma');
  assert.equal(c(23, 14, 92), 'eksik-satir');
  const k = (t, n, y) => carpma.yanlisTani({ tur: 'kisa', t, n, a: t, b: n }, y).tur;
  assert.equal(k(0, 7, 7), 'sifir');
  assert.equal(k(1, 7, 8), 'toplama');
  assert.equal(k(100, 7, 70), 'sifir-sayisi');
});

const hesapla = (i) => {
  const p = i.split(' ').map((x) => ({ '×': '*', '÷': '/', '−': '-' }[x] ?? x)).join(' ');
  assert.match(p, /^[\d +*/-]+$/);
  return Function(`return ${p}`)();
};
test('bütün açıklamalardaki eşitlikler doğru, boş yazı yok', () => {
  const rng = tohumlu(8);
  let n = 0;
  const bak = (m, nerede) => {
    assert.doesNotMatch(m, /undefined|NaN|null|^$/, `${m} (${nerede})`);
    for (const [, i, c] of m.matchAll(/(?<![\d+−×÷] ?)(\d+(?: [+−×÷] \d+)+) = (\d+)(?! [+−×÷])/g)) { assert.equal(hesapla(i), Number(c), `${m} (${nerede})`); n++; }
  };
  for (const konu of [bolme, carpma])
    for (const s of konu.seviyeler) {
      if (konu === carpma && s.no < 5) continue;
      for (const g of s.gor) bak([g.metin, g.oldu, g.islem, ...(g.liste ?? [])].filter(Boolean).join(' | '), 'gör');
      for (const k of s.bilgiler)
        for (let i = 0; i < 40; i++) {
          const q = konu.soruYap(k, rng);
          const yazilar = konu === bolme ? [...yol(q), ipucu(q)] : q.sayilar ? [...carpmaAlt.yol(q), carpmaAlt.ipucu(q)] : [kisaYol(q)];
          yazilar.forEach((m) => bak(m, q.metin));
          for (let j = 0; j < 30; j++) {
            const y = Math.floor(rng() * (j % 2 ? 1000 : 30));
            if (y !== q.cevap) bak(konu.yanlisTani(q, y).metin, `${q.metin} → ${y}`);
          }
        }
    }
  assert.ok(n > 1000);
});

test('Birlikte yap örnekleri çizilir ve tutarlı', () => {
  const rng = tohumlu(4);
  for (const [konu, ekran] of [[bolme, bolmeEkran], [carpma, carpmaEkran]])
    for (const s of konu.seviyeler) {
      if (konu === carpma && s.no < 5) continue;
      for (let i = 0; i < 60; i++) {
        const o = ekran.ornekler(s, rng);
        assert.ok(o.length >= 2);
        for (const x of o) {
          for (const a of x.adimlar) {
            assert.ok(Number.isInteger(a.cevap) && a.cevap >= 0 && a.cevap < 1000, a.soru);
            const m = a.soru.match(/(\d+(?: [+−×÷] \d+)+) =/);
            if (m) assert.equal(hesapla(m[1]), a.cevap, a.soru);
          }
          for (let j = 0; j <= x.adimlar.length; j++)
            assert.doesNotMatch(typeof x.resim === 'function' ? x.resim(j) : x.resim, /undefined|NaN|null/);
        }
      }
    }
});
