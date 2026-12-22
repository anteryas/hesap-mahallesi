import test from 'node:test';
import assert from 'node:assert/strict';
import { anahtar, carpma, kolayYol, yol } from '../js/konular/carpma.js';
import { ornekler } from '../js/ekran/carpma-ekran.js';
import { bosKayit } from '../js/motor/ilerleme.js';
import { turKur } from '../js/motor/tur.js';
import { tohumlu } from '../js/motor/rastgele.js';

const SAYILAR = { 1: [2, 5, 10], 2: [3, 4], 3: [9], 4: [6, 7, 8] };
const hesapla = (ifade) => {
  const [a, im, b] = ifade.split(' ');
  if (ifade.endsWith('sayısının yarısı')) return a / 2;
  if (ifade.endsWith('tane onluk')) return a * 10;
  return { '×': a * b, '+': +a + +b, '−': a - b }[im];
};

const TABLO = carpma.seviyeler.slice(0, 4);
for (const s of TABLO) {
  test(`${s.no}. seviye: 10.000 soru doğru ve sınırlar içinde`, () => {
    const rng = tohumlu(s.no);
    const gorulen = new Set();
    for (let i = 0; i < 1000; i++) {
      const { kuyruk } = turKur(carpma, s.no, bosKayit(), rng);
      assert.equal(kuyruk.length, 10);
      kuyruk.forEach((q, j) => {
        assert.equal(q.cevap, q.a * q.b);
        assert.equal(q.metin, `${q.a} × ${q.b}`);
        for (const x of [q.a, q.b]) assert.ok(Number.isInteger(x) && x >= 2 && x <= 10);
        assert.ok(SAYILAR[s.no].some((t) => t === q.a || t === q.b), q.metin);
        if (j) assert.notEqual(q.anahtar, kuyruk[j - 1].anahtar);
        gorulen.add(q.anahtar);
      });
    }
    assert.equal(gorulen.size, s.bilgiler.length, 'her bilgi sorulmalı');
  });
}

test('7 × 8 ile 8 × 7 aynı bilgi', () => assert.equal(anahtar(7, 8), anahtar(8, 7)));

test('kolay yolların her basamağı doğru', () => {
  for (let t = 2; t <= 10; t++)
    for (let n = 2; n <= 10; n++) {
      for (const y of [yol(t, n), kolayYol(t, n).adimlar]) {
        for (const x of y) assert.equal(hesapla(x.ifade), x.cevap, x.ifade);
        assert.equal(y.at(-1).cevap, t * n);
      }
    }
});

test('Gör anlatımındaki bütün eşitlikler doğru', () => {
  let n = 0;
  for (const s of TABLO)
    for (const g of s.gor)
      for (const m of [g.metin, g.islem ?? '', ...(g.liste ?? [])].join(' | ').matchAll(/(\d+ [×+−] \d+) = (\d+)/g)) {
        assert.equal(hesapla(m[1]), Number(m[2]), m[0]);
        n++;
      }
  assert.ok(n > 30);
});

test('Birlikte yap örnekleri tutarlı', () => {
  const rng = tohumlu(5);
  for (const s of TABLO)
    for (let i = 0; i < 200; i++) {
      const o = ornekler(s, rng);
      assert.equal(o.length, 3);
      assert.ok(s.sayilar.every((t) => o.some((x) => x.a === t)));
      for (const x of o) assert.equal(x.adimlar.at(-1).cevap, x.a * x.b);
    }
});

test('yanlışın türü tanınır', () => {
  const q = { a: 7, b: 8, cevap: 56 };
  const tur = (y) => carpma.yanlisTani(q, y).tur;
  assert.equal(tur(48), 'sira-eksik');
  assert.equal(tur(49), 'sira-eksik');
  assert.equal(tur(64), 'sira-fazla');
  assert.equal(tur(63), 'sira-fazla');
  assert.equal(tur(15), 'toplama');
  assert.equal(tur(65), 'basamak');
  assert.equal(tur(3), 'genel');
});
